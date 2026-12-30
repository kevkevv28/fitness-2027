import test from 'node:test';
import assert from 'node:assert/strict';
import { get } from 'svelte/store';
import { defaultData, STORAGE } from '../src/lib/core.js';

test('journal stays unread until explicitly opened and locked mutations are rejected', async () => {
  let reads = 0, writes = 0;
  const sample = defaultData();
  sample.profile.name = 'Local owner';
  let raw = JSON.stringify(sample);
  const original = raw;
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem(key) { assert.equal(key, STORAGE); reads++; return raw; },
    setItem(key, data) { assert.equal(key, STORAGE); writes++; raw = data; }
  }});
  let store;
  try {
    store = await import('../src/lib/store.js');
    assert.equal(reads, 0);
    assert.notEqual(get(store.journal).profile.name, 'Local owner');
    assert.equal(store.change(() => { throw new Error('must not execute'); }).ok, false);
    assert.equal(store.replace(sample).ok, false);
    assert.equal(writes, 0);
    store.openLocalJournal();
    assert.equal(reads, 1);
    assert.equal(writes, 0);
    assert.equal(get(store.journal).profile.name, 'Local owner');
    const generation = store.getJournalGeneration();
    assert.equal(store.isJournalGenerationCurrent(generation), true);
    store.closeLocalJournal();
    assert.notEqual(get(store.journal).profile.name, 'Local owner');
    assert.equal(store.isJournalGenerationCurrent(generation), false);
    assert.equal(store.replace(defaultData()).ok, false);
    assert.equal(raw, original);
    assert.equal(writes, 0);
    store.openLocalJournal();
    assert.equal(store.isJournalGenerationCurrent(generation), false);
    assert.equal(get(store.journal).profile.name, 'Local owner');
    assert.equal(store.change(j => j.profile.name = 'Updated owner').ok, true);
    store.closeLocalJournal();
    assert.equal(JSON.parse(raw).profile.name, 'Updated owner');
    assert.equal(writes, 1);
  } finally {
    store?.closeLocalJournal();
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
