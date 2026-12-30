import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOverview, overviewToday } from '../src/features/overview/overview-model.js';
import { defaultData } from '../src/lib/core.js';

test('dashboard date uses Philippine local day across UTC midnight boundaries', () => {
  assert.equal(overviewToday(new Date('2026-12-31T15:59:59Z')), '2026-12-31');
  assert.equal(overviewToday(new Date('2026-12-31T16:00:00Z')), '2027-01-01');
});

test('pre-plan dates remain real dates with first upcoming session, not clamped', () => {
  const d = buildOverview(defaultData(), '2026-12-30');
  assert.equal(d.today, '2026-12-30');
  assert.equal(d.inYear, false);
  assert.equal(d.beforeStart, true);
  assert.equal(d.next.date, '2027-01-04');
  assert.deepEqual(d.year, { completed: 0, elapsed: 0, total: 156 });
  assert.equal(d.month, null);
  assert.equal(d.habit.checked, null);
});

test('scheduled completion through today excludes future and unplanned logs', () => {
  const data = defaultData();
  data.workouts = {
    '2027-01-04': {completed:true, type:'A'},
    '2027-01-05': {completed:true, type:'B'},
    '2027-01-06': {completed:true, type:'B'},
    '2027-01-08': {completed:true, type:'A'}
  };
  const d = buildOverview(data, '2027-01-06');
  assert.deepEqual(d.year, { completed: 2, elapsed: 2, total: 156 });
  assert.deepEqual(d.month, { completed: 2, total: 12 });
  assert.equal(d.week.completed, 2);
  assert.equal(d.week.total, 3);
  assert.equal(d.week.days.find(p => p.date === '2027-01-08').completed, false);
  assert.equal(d.week.days.find(p => p.date === '2027-01-05').planned, false);
  assert.equal(d.todayLog.completed, true);
});

test('today workout is independent of selected fitness date and overdue days are not next', () => {
  const d = buildOverview(defaultData(), '2027-01-07');
  assert.equal(d.todayPlan, null);
  assert.equal(d.next.date, '2027-01-08');
});

test('missing habit record remains unknown, empty recorded checklist is zero', () => {
  const data = defaultData();
  assert.equal(buildOverview(data, '2027-01-04').habit.checked, null);
  data.habits['2027-01-04'] = { checked: [] };
  assert.equal(buildOverview(data, '2027-01-04').habit.checked, 0);
  data.habits['2027-01-04'].checked = ['protein','sleep','protein','invalid'];
  assert.equal(buildOverview(data, '2027-01-04').habit.checked, 2);
});

test('nutrition and latest recorded weight come from actual entries only', () => {
  const data = defaultData();
  data.profile.startWeight = 71;
  assert.equal(buildOverview(data, '2027-01-04').latestWeight, null);
  data.measurements['2027-01-02'] = { weight: 72 };
  data.measurements['2027-01-10'] = { weight: 73 };
  data.nutrition['2027-01-04'] = [{name:'Example'}, {name:'Example'}];
  const d = buildOverview(data, '2027-01-04');
  assert.equal(d.latestWeight.value, 72);
  assert.deepEqual(d.nutrition, { count: 2, hasEntries: true });
});

test('after 2027 the dashboard shows history but no invented future schedule', () => {
  const data = defaultData();
  data.workouts['2027-12-31'] = {completed:true,type:'B'};
  const d = buildOverview(data, '2028-01-01');
  assert.equal(d.afterEnd, true);
  assert.equal(d.year.completed, 1);
  assert.equal(d.year.elapsed, 156);
  assert.equal(d.next, null);
  assert.equal(d.month, null);
});
