import test from 'node:test';
import assert from 'node:assert/strict';
import { ROUTES, NAV_ITEMS, NAV_GROUPS, DEFAULT_ROUTE, matchRoute, resolveRoute, routeLabel, isFitnessRoute } from '../src/config/navigation.js';

test('navigation has unique routes and every item belongs to a group', () => {
  assert.equal(new Set(ROUTES).size, ROUTES.length);
  assert.equal(NAV_ITEMS.length, ROUTES.length);
  assert.deepEqual(NAV_GROUPS.flatMap(g => g.items.map(i => i.id)), ROUTES);
  assert.ok(ROUTES.includes(DEFAULT_ROUTE));
});

test('existing fitness and settings hashes remain compatible', () => {
  const original = ['dashboard','workouts','nutrition','progress','habits','roadmap','settings'];
  for (const id of original) assert.equal(resolveRoute('#' + id), id);
  assert.equal(resolveRoute('#fitness'), 'dashboard');
});

test('new Life OS pages resolve from valid hashes', () => {
  for (const id of ['overview','finance','goals']) {
    assert.equal(matchRoute(id), id);
    assert.equal(resolveRoute('#' + id), id);
  }
  assert.equal(routeLabel('#dashboard'), 'Fitness overview');
  assert.equal(routeLabel('#finance'), 'Finance');
});

test('empty and invalid hashes safely fall back to overview', () => {
  for (const value of ['', '#', '#unknown', '#__proto__', undefined, null]) {
    assert.equal(matchRoute(value), null);
    assert.equal(resolveRoute(value), DEFAULT_ROUTE);
  }
});

test('fitness date controls only appear on fitness routes', () => {
  for (const id of ['dashboard','fitness','workouts','nutrition','progress','habits','roadmap']) {
    assert.equal(isFitnessRoute(id), true);
  }
  for (const id of ['overview','finance','goals','settings','unknown']) {
    assert.equal(isFitnessRoute(id), false);
  }
});
