import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePlan } from './planner.mjs';

test('three vacation days connect the always-free eves into an eleven-day Christmas break', () => {
  assert.deepEqual(calculatePlan(['2026-12-28', '2026-12-29', '2026-12-30']), {
    vacationDays: 3,
    totalBreakDays: 11,
    breaks: [{ start: '2026-12-24', end: '2027-01-03', days: 11, returnToWork: '2027-01-04' }],
    longestBreak: { start: '2026-12-24', end: '2027-01-03', days: 11, returnToWork: '2027-01-04' },
  });
});
test('only valid calendar dates in the selectable period are accepted', () => {
  for (const date of ['2026-12-32', '2027-01-00', '2026-11-30', '2027-02-01', '2026-12-1', 'invalid', null]) {
    assert.throws(() => calculatePlan([date]), RangeError);
  }
});
test('January vacation connects Christmas through Epiphany', () => {
  const plan = calculatePlan(['2026-12-28', '2026-12-29', '2026-12-30', '2027-01-04', '2027-01-05']);
  assert.equal(plan.vacationDays, 5);
  assert.equal(plan.totalBreakDays, 14);
  assert.deepEqual(plan.breaks, [{ start: '2026-12-24', end: '2027-01-06', days: 14, returnToWork: '2027-01-07' }]);
  assert.deepEqual(plan.longestBreak, plan.breaks[0]);
});

test('weekend, eve and public holiday selections alone create no selected breaks', () => {
  const empty = { vacationDays: 0, totalBreakDays: 0, breaks: [], longestBreak: null };
  assert.deepEqual(calculatePlan(), empty);
  assert.deepEqual(calculatePlan(['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03', '2027-01-06']), empty);
});

test('separate breaks are counted once, sorted, and equal longest breaks choose the earliest', () => {
  const dates = ['2027-01-15', '2026-12-04', '2026-12-04', '2026-12-05'];
  const original = [...dates];
  const plan = calculatePlan(dates);
  assert.deepEqual(dates, original);
  assert.equal(plan.vacationDays, 2);
  assert.equal(plan.totalBreakDays, 6);
  assert.deepEqual(plan.breaks, [
    { start: '2026-12-04', end: '2026-12-06', days: 3, returnToWork: '2026-12-07' },
    { start: '2027-01-15', end: '2027-01-17', days: 3, returnToWork: '2027-01-18' },
  ]);
  assert.deepEqual(plan.longestBreak, plan.breaks[0]);
});

test('a break may extend beyond January when the final Friday is selected', () => {
  assert.deepEqual(calculatePlan(['2027-01-29']).longestBreak, {
    start: '2027-01-29', end: '2027-01-31', days: 3, returnToWork: '2027-02-01',
  });
});
