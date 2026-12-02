import { test } from 'node:test';
import assert from 'node:assert/strict';
import { backupJson, parseBackup, backupFileName, backupNotice } from '../records.js';
import { withDefaults, displayDate } from '../journal.js';
import { checkDue } from '../bank-log.js';
import { applyPlanAction } from '../today.js';
import { applyTrialAction, testedCounts } from '../trials.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

test('a backup file restores exactly', () => {
  const state = withDefaults({ version: 1, grows: [{ id: 'g1', name: 'Bucket 1', harvests: [{ id: 'h', date: '2027-01-20', weight: 412 }] }], bank: [{ id: 'b1', code: 'BO1', left: 20 }] });
  applyPlanAction(state, { arrival: '2026-12-03' });
  const [restored, exportedAt] = parseBackup(backupJson(state, new Date('2027-01-21T10:00:00Z')));
  assert.deepEqual(restored, state);
  assert.equal(exportedAt, '2027-01-21T10:00:00.000Z');
  assert.equal(backupFileName('2027-01-21'), 'mushroom-lab-backup-2027-01-21.json');
});

test('older saves gain the new fields', () => {
  const [restored] = parseBackup(JSON.stringify({ version: 1, grows: [], read: {}, shopping: {}, tasks: {} }));
  assert.deepEqual(restored.plan, { arrival: '', done: {}, loops: {} });
  assert.deepEqual(restored.trials, []);
  assert.deepEqual(restored.bank, []);
});

test('bad files are refused with a reason', () => {
  assert.throws(() => parseBackup('not json'), /valid JSON/);
  assert.throws(() => parseBackup('{"app":"mushroom-lab","state":{"version":2}}'), /no journal/);
  assert.throws(() => parseBackup('{"version":1,"grows":[],"bank":"x"}'), /bank log/);
});

test('a vault check that has come round reads as due, not as the next one', () => {
  assert.equal(checkDue('', '2026-12-02'), '—');
  assert.equal(checkDue('2026-12-10', '2026-12-02'), displayDate('2026-12-10'));
  assert.equal(checkDue('2026-12-02', '2026-12-02'), 'Due today');
  assert.equal(checkDue('2026-11-01', '2026-12-02'), 'Due since ' + displayDate('2026-11-01'));
});

test('backup reminders appear only when there is something to lose', () => {
  const state = withDefaults();
  assert.equal(backupNotice(state), '');
  state.grows.push({ id: 'g', harvests: [] });
  assert.match(backupNotice(state), /no backup/);
  state.backupAt = '2000-01-01';
  assert.match(backupNotice(state), /days old/);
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

test('finished trials count as tested on their plan step', () => {
  const state = withDefaults();
  const [, id] = applyTrialAction(state, { start: 'light' });
  assert.equal(testedCounts(state).harvest, undefined);
  applyTrialAction(state, { finish: id });
  assert.equal(testedCounts(state).harvest, 1);
  applyTrialAction(state, { remove: id });
  assert.equal(state.trials.length, 0);
});
