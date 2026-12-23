import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordsPage } from '../records.js';
import { withDefaults, displayDate, localDate } from '../journal.js';
import { checkDue } from '../bank-log.js';
import { applyPlanAction } from '../today.js';
import { applyTrialAction, testedCounts } from '../trials.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

test('a vault check that has come round reads as due, not as the next one', () => {
  assert.equal(checkDue('', '2026-12-02'), '—');
  assert.equal(checkDue('2026-12-10', '2026-12-02'), displayDate('2026-12-10'));
  assert.equal(checkDue('2026-12-02', '2026-12-02'), 'Due today');
  assert.equal(checkDue('2026-11-01', '2026-12-02'), 'Due since ' + displayDate('2026-11-01'));
});

test('run sheet actions record and undo dates', () => {
  const state = withDefaults();
  applyPlanAction(state, { arrival: '2020-01-01' });
  assert.equal(state.plan.done.arrive, '2020-01-01');
  applyPlanAction(state, { arrival: '2999-01-01' });
  assert.equal(state.plan.done.arrive, undefined, 'a future arrival is not done yet');
  applyPlanAction(state, { date: ['clone', '2020-01-06'] });
  assert.equal(state.plan.done.clone, '2020-01-06');
  assert.match(applyPlanAction(state, { date: ['clone', '2999-01-01'] }), /future/);
  applyPlanAction(state, { undo: 'clone' });
  assert.equal(state.plan.done.clone, undefined);
  applyPlanAction(state, { loop: 'jarb' });
  assert.equal(state.plan.loops.jarb.length, 1);
});

test('the optional bonus crop can be skipped and the skip undone; a required task can’t be skipped', () => {
  const state = withDefaults();
  applyPlanAction(state, { arrival: '2020-01-01' });
  assert.equal(applyPlanAction(state, { skip: 'kitbonus' }), 'Try a bonus crop: skipped.');
  assert.equal(state.plan.skipped.kitbonus, localDate());
  assert.equal(applyPlanAction(state, { undo: 'kitbonus' }), 'Try a bonus crop: no longer skipped.');
  assert.deepEqual(state.plan.skipped, {});
  const before = JSON.stringify(state);
  assert.equal(applyPlanAction(state, { skip: 'clone' }), '');
  assert.equal(JSON.stringify(state), before, 'nothing changes');
  applyPlanAction(state, { skip: 'kitbonus' });
  applyPlanAction(state, { date: ['kitbonus', '2020-02-01'] });
  assert.equal(state.plan.done.kitbonus, '2020-02-01');
  assert.equal(state.plan.skipped.kitbonus, undefined, 'recording a done date clears the skip');
  applyPlanAction(state, { undo: 'kitbonus' });
  assert.equal(state.plan.done.kitbonus, undefined);
  applyPlanAction(state, { skip: 'kitbonus' });
  applyPlanAction(state, { done: 'kitbonus' });
  assert.equal(state.plan.skipped.kitbonus, undefined, 'so does Done today');
});

test('the Records page counts lion’s mane buckets with the oyster ones', () => {
  const grows = [
    { id: 'o', name: 'O1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-12-01', harvests: [{ id: 'h1', date: '2027-01-10', weight: 400 }] },
    { id: 'l', name: 'L1', species: 'Lion’s mane', method: 'Lion’s mane bucket', stage: 'Fruiting', started: '2026-12-01', harvests: [{ id: 'h2', date: '2027-01-12', weight: 200 }] }
  ];
  const page = recordsPage(withDefaults({ version: 1, grows }));
  assert.match(page, /<dt>Buckets running<\/dt><dd>2<\/dd>/);
  assert.match(page, /<dt>Harvest per bucket<\/dt><dd>300 g<\/dd>/);
});

test('finished trials count as tested on their plan step', () => {
  const state = withDefaults();
  const [, id] = applyTrialAction(state, { start: 'light' });
  assert.equal(testedCounts(state).harvest, undefined);
  applyTrialAction(state, { finish: id });
  assert.equal(testedCounts(state).harvest, 1);
  applyTrialAction(state, { remove: id });
  assert.equal(state.trials.length, 0);
});
