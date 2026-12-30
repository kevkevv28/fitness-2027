import test from 'node:test';
import assert from 'node:assert/strict';
import { readLocalJournal, writeLocalJournal } from '../src/shared/status/local-journal.js';
import { LOCAL_STATUS as S, statusDetails } from '../src/shared/status/status.js';
import { defaultData, clean, STORAGE } from '../src/lib/core.js';

function storage(initial = null) {
  let raw = initial, writes = 0;
  return {
    getItem(key) { assert.equal(key, STORAGE); return raw; },
    setItem(key, value) { assert.equal(key, STORAGE); raw = value; writes++; },
    get raw() {return raw;}, get writes() {return writes;}
  };
}
const read = s => readLocalJournal({getStorage:()=>s,key:STORAGE,createDefault:defaultData,clean});
const write = (s,data,options={}) => writeLocalJournal({getStorage:()=>s,key:STORAGE,data,...options});

test('empty browser starts with unmodified v1 shape and neutral status', () => {
  const s = storage();
  const initial = read(s);
  assert.deepEqual(initial.data,defaultData());
  assert.equal(initial.status,S.READY);
  assert.equal(initial.writeBlocked,false);
  assert.equal(s.writes,0);
});

test('valid v1 local record loads without rewriting it', () => {
  const data = defaultData();
  data.profile.name = 'Test';
  const s = storage(JSON.stringify(data));
  assert.deepEqual(read(s).data,data);
  assert.equal(s.writes,0);
});

test('malformed original is preserved, ordinary save remains in memory', () => {
  const s = storage('{broken');
  const initial = read(s);
  assert.equal(initial.status,S.READ_ERROR);
  assert.equal(initial.writeBlocked,true);
  const result = write(s,defaultData(),{writeBlocked:initial.writeBlocked});
  assert.equal(result.status,S.PROTECTED);
  assert.equal(result.ok,false);
  assert.equal(s.raw,'{broken');
  assert.equal(s.writes,0);
});

test('explicit recovery may overwrite protected record only when confirmed by caller', () => {
  const s = storage('not json');
  const result = write(s,defaultData(),{writeBlocked:true,allowRecovery:true});
  assert.equal(result.ok,true);
  assert.equal(result.writeBlocked,false);
  assert.equal(result.status,S.SAVED);
  assert.deepEqual(JSON.parse(s.raw),defaultData());
});

test('failed storage read protects unknown contents without claiming loaded', () => {
  const result=readLocalJournal({getStorage:()=>{throw Error('blocked')},key:STORAGE,createDefault:defaultData,clean});
  assert.equal(result.status,S.READ_ERROR);
  assert.equal(result.writeBlocked,true);
  assert.ok(result.warning);
});

test('quota failure returns memory-only warning, never saved status', () => {
  const result=write({setItem(){throw Error('quota')}},defaultData());
  assert.equal(result.ok,false);
  assert.equal(result.status,S.MEMORY_ONLY);
  assert.equal(result.writeBlocked,false);
  assert.ok(result.warning);
});

test('failed recovery keeps write protection enabled', () => {
  const result=write({setItem(){throw Error('quota')}},defaultData(),{writeBlocked:true,allowRecovery:true});
  assert.equal(result.ok,false);
  assert.equal(result.writeBlocked,true);
  assert.equal(result.status,S.MEMORY_ONLY);
});

test('local write success persists exact v1 object and acknowledges only afterward', () => {
  const data=defaultData();
  data.profile.protein=0;
  const s=storage();
  const result=write(s,data);
  assert.equal(result.ok,true);
  assert.equal(result.status,S.SAVED);
  assert.deepEqual(JSON.parse(s.raw),data);
  assert.equal(s.writes,1);
});

test('local status labels distinguish saved, not saved and unknown state', () => {
  assert.equal(statusDetails(S.SAVED).tone,'success');
  assert.equal(statusDetails(S.MEMORY_ONLY).tone,'warning');
  assert.equal(statusDetails(S.PROTECTED).tone,'warning');
  assert.equal(statusDetails('unknown').tone,'neutral');
  assert.equal(statusDetails('__proto__').tone,'neutral');
  assert.match(statusDetails(S.SAVED).label,/browser/);
});
