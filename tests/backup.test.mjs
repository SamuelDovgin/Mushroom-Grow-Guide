import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { R } from '../route.js';
import { backupFileName, backupFrom, backupJson, backupNotice, backupStamp, backupStatus, changedSince, holdings, parseBackup, recordsMark } from '../backup.js';
import { addDays, nextTasks, runSheet } from '../calc.js';
import { displayDate, localDate, withDefaults } from '../journal.js';
import { applyLabel, applyGrowAction, addDefaults, addToBoard } from '../planner-moves.js';
import { growsPage } from '../planner.js';
import { recordsPage } from '../records.js';
import { applyPlanAction, runSheetList } from '../today.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;
const today = localDate();
// Two plates with what was written on them, which is what a grower would least like to lose.
function grower() {
  const state = withDefaults();
  const { id } = addToBoard(state, { ...addDefaults(state, 'dishes', { role: 'clone' }), count: '2', date: addDays(today, -2) });
  applyLabel(state, { id, n: 1, text: 'PO1 T0 12/21 A' });
  applyLabel(state, { id, n: 2, text: 'PO1 T0 12/21 “B”, edge' });
  return [state, state.grows.find(grow => grow.id === id)];
}
// What the app does with the records once an export is done.
const exported = (state, day = today) => Object.assign(state, backupStamp(state, new Date(day + 'T12:00:00')));

/* ---------- The file ---------- */
test('a backup file restores exactly, and knows the day it was written', () => {
  const state = withDefaults({ version: 1, grows: [{ id: 'g1', name: 'Bucket 1', harvests: [{ id: 'h', date: '2027-01-20', weight: 412 }] }], bank: [{ id: 'b1', code: 'BO1', left: 20 }] });
  applyPlanAction(state, { arrival: '2026-12-03' });
  applyPlanAction(state, { skip: 'kitbonus' });
  const written = new Date(2027, 0, 21, 10), [restored, exportedAt] = parseBackup(backupJson(state, written));
  assert.deepEqual(restored, { ...state, backupAt: '2027-01-21', backupMark: recordsMark(state) });
  assert.deepEqual(restored.plan.skipped, { kitbonus: today });
  assert.equal(exportedAt, written.toISOString());
  assert.equal(changedSince(restored), false);
  assert.equal(backupFileName(written), 'mushroom-backup-2027-01-21-1000.json');
  assert.equal(backupFileName(new Date(2027, 0, 21, 9, 5)), 'mushroom-backup-2027-01-21-0905.json');
});

test('every field the site saves is in the file, one a later version adds too', () => {
  const filled = { version: 1, grows: [{ id: 'g', name: 'Plates', labels: { 1: 'A' } }], read: { 'card-1': true }, shopping: { 2: true }, tasks: { [today]: { 'g-0': true } }, purchaseQuantities: { rye: 2 },
    bank: [{ id: 'b', type: 'water', left: 3, labels: { 1: 'W-one' } }], trials: [{ id: 't' }], backupAt: '2026-12-20', backupMark: 'x', have: { rye: false }, listVariant: 'diy', listHideHave: true, storeStart: 'plate', storeSort: 'cost',
    plan: { arrival: '2026-12-09', done: { arrive: '2026-12-09' }, loops: { grain: ['2027-02-01'] }, skipped: { kitbonus: today } }, later: { any: ['thing'] } };
  assert.deepEqual(Object.keys(withDefaults()).filter(key => !(key in filled)), [], 'this test fills in every field there is');
  const state = withDefaults(structuredClone(filled)), [restored] = parseBackup(backupJson(state));
  assert.deepEqual(restored, { ...filled, ...backupStamp(state) });
});

test('the site keeps records in that one object and nowhere else', () => {
  const root = new URL('../', import.meta.url), code = readdirSync(root).filter(name => name.endsWith('.js')).map(name => readFileSync(new URL(name, root), 'utf8')).join('\n');
  // The other key is the page you were last on (resume.js), which a backup leaves out on purpose.
  assert.deepEqual([...code.matchAll(/localStorage\.setItem\((\w+)/g)].map(match => match[1]).sort(), ['lastKey', 'storageKey']);
  assert.doesNotMatch(code, /indexedDB|document\.cookie|caches\.open/);
});

test('older saves gain the new fields', () => {
  const [restored, exportedAt] = parseBackup(JSON.stringify({ version: 1, grows: [], read: {}, shopping: {}, tasks: {} }));
  assert.deepEqual(restored.plan, { arrival: '', done: {}, loops: {}, skipped: {} });
  assert.deepEqual([restored.trials, restored.bank, restored.backupAt, exportedAt], [[], [], '', '']);
  const plan = { arrival: '2026-12-03', done: { arrive: '2026-12-03' }, loops: { jarb: ['2027-01-10'] } };
  assert.deepEqual(withDefaults({ version: 1, grows: [], plan }).plan, { ...plan, skipped: {} }, 'a run sheet saved before tasks could be skipped');
});

test('bad files are refused with a reason', () => {
  assert.throws(() => parseBackup('not json'), /valid JSON/);
  for (const text of ['null', '[]', '3', '{"app":"mushroom-lab","state":{"version":2}}', '{"app":"mushroom-lab"}']) assert.throws(() => parseBackup(text), /no journal/, text);
  assert.throws(() => parseBackup('{"version":1,"grows":[],"bank":"x"}'), /bank log/);
  assert.equal(parseBackup('{"app":"mushroom-lab","exportedAt":"soon","state":{"version":1,"grows":[]}}')[1], '', 'a date it can’t read is no date');
});

/* ---------- What has changed since ---------- */
test('a new label, step, tick or date counts as a change, and undoing it doesn’t', () => {
  const [state, plates] = grower();
  exported(state);
  assert.equal(changedSince(state), false);
  const changes = [
    s => applyLabel(s, { id: plates.id, n: 2, text: 'B' }), s => applyGrowAction(s, { id: plates.id, action: 'ready' }), s => s.bank.push({ id: 'b', left: 1 }), s => { s.trials.push({ id: 't' }); },
    s => applyPlanAction(s, { arrival: '2026-12-09' }), s => { s.have.rye = false; }, s => { s.read.first = true; }, s => { s.tasks[today] = { a: true }; }, s => { s.shopping[1] = true; }, s => { s.purchaseQuantities.rye = 2; }
  ];
  for (const change of changes) {
    const copy = structuredClone(state);
    change(copy);
    assert.equal(changedSince(copy), true, String(change));
  }
  applyGrowAction(state, { id: plates.id, action: 'ready' });
  assert.equal(changedSince(state), true);
  applyGrowAction(state, { id: plates.id, action: 'undo' });
  assert.equal(changedSince(state), false);
});

test('how lists are shown, the order fields were saved in and blank new fields are no change', () => {
  const [state] = grower(), mark = recordsMark(state);
  const same = { storeSort: 'cost', storeStart: 'plate', listVariant: 'diy', listHideHave: true, backupAt: today, backupMark: 'x', later: {}, other: '' };
  assert.equal(recordsMark({ ...state, ...same }), mark);
  const backwards = value => Array.isArray(value) ? value.map(backwards) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([key, item]) => [key, backwards(item)])) : value;
  assert.equal(recordsMark(backwards(state)), mark);
  assert.equal(recordsMark(withDefaults(JSON.parse(JSON.stringify(state)))), mark, 'nor is a reload');
  assert.notEqual(recordsMark({ ...state, grows: [...state.grows, ...state.grows] }), mark);
});

/* ---------- What it says ---------- */
test('a backup is due at once for records with none, then only after a week with changes', () => {
  const empty = withDefaults(), [state, plates] = grower(), after = days => addDays(today, days);
  assert.deepEqual([backupStatus(empty).due, backupNotice(empty)], [false, '']);
  assert.deepEqual(backupStatus(state), { title: 'Not backed up yet', note: 'Only on this device', due: true });
  assert.match(backupNotice(state), /no backup yet/);
  exported(state);
  assert.deepEqual(backupStatus(state), { title: 'Backed up today', note: 'Nothing changed since', due: false });
  assert.deepEqual([backupStatus(state, after(400)).due, backupNotice(state, after(400))], [false, ''], 'nothing new, nothing to back up');
  applyLabel(state, { id: plates.id, n: 1, text: 'A2' });
  assert.deepEqual(backupStatus(state, after(R.backupDays - 1)), { title: `Backed up ${displayDate(today)}`, note: 'Changed since then', due: false });
  assert.equal(backupStatus(state, after(R.backupDays)).due, true);
  assert.equal(backupNotice(state, after(R.backupDays)), `You’ve added or changed things since your last backup, ${R.backupDays} days ago.`);
});

test('a date the old button saved without a file doesn’t count, but an old file does', () => {
  const [state] = grower();
  const old = JSON.parse(JSON.stringify({ ...state, backupAt: addDays(today, -1) }));
  delete old.backupMark;
  assert.deepEqual([withDefaults(old).backupAt, backupStatus(withDefaults(old)).title], ['', 'Not backed up yet']);
  const [restored] = parseBackup(JSON.stringify({ app: 'mushroom-lab', format: 1, exportedAt: new Date(addDays(today, -1) + 'T12:00:00').toISOString(), state: old }));
  assert.deepEqual([restored.backupAt, changedSince(restored)], [addDays(today, -1), false]);
});

test('what a file holds, in words', () => {
  assert.equal(holdings(withDefaults()), '');
  const [state] = grower();
  assert.equal(holdings(state), '1 batch');
  state.bank.push({ id: 'w', type: 'water', left: 18 }, { id: 's', type: 'slant', left: 1 });
  state.grows.push({ id: 'k', harvests: [{ id: 'h1' }, { id: 'h2' }] });
  state.trials.push({ id: 't' });
  applyPlanAction(state, { arrival: '2026-12-09' });
  Object.assign(state, { have: { rye: true }, read: { first: true }, tasks: { [today]: { a: true } } });
  assert.equal(holdings(state), '2 batches, 18 vault vials, 1 slant, 2 harvests, 1 trial, your run sheet, your shopping list, your checklists and your reading progress');
});

/* ---------- Where it shows ---------- */
const row = state => growsPage(state).match(/<section class="gp-backup[\s\S]*?<\/section>/)[0];
test('the planner says where the backup stands beside its Export button, and offers a restore on an empty board', () => {
  const none = row(withDefaults());
  assert.match(none, /Records missing\?/);
  assert.match(none, /<input type="file"[^>]* data-backup-load>/);
  assert.doesNotMatch(none, /data-backup-save|is-due/);
  const [state] = grower();
  assert.match(row(state), /is-due[\s\S]*Not backed up yet[\s\S]*href="#records\/backup">Restore<\/a>[\s\S]*data-backup-save>Export</);
  assert.match(row(exported(state)), /Backed up today[\s\S]*Nothing changed since/);
  assert.doesNotMatch(row(state), /is-due/);
});

test('Records says what the file will hold, and has both buttons', () => {
  const [state] = grower(), page = recordsPage(state);
  assert.match(page, /<span class="status-pill due">Not backed up yet<\/span> The file will hold 1 batch\./);
  for (const part of [/data-backup-save>Export a backup file</, /data-backup-load>/, /data-backup-undo hidden>Undo the last restore</, /Save to Files/, /webkit\.org\/tracking-prevention/]) assert.match(page, part);
  assert.match(recordsPage(exported(state)), /<strong>Backed up today\.<\/strong> Nothing changed since\. The file will hold 1 batch\./);
  assert.match(recordsPage(withDefaults()), /There is nothing to export yet\./);
});

test('the run sheet has a row for the backup only when something has changed, and it never leads the next tasks', () => {
  const [state, plates] = grower();
  applyPlanAction(state, { arrival: addDays(today, -20) });
  assert.equal(backupFrom(state), '');
  assert.match(runSheetList(state), /id="today-backup-loop"[\s\S]*?data-backup-save>Export now</);
  exported(state);
  assert.equal(backupFrom(state), null);
  assert.doesNotMatch(runSheetList(state), /today-backup-loop/);
  applyLabel(state, { id: plates.id, n: 1, text: 'A2' });
  assert.equal(runSheet(state.plan, today, backupFrom(state)).find(item => item.id === 'backup').date, addDays(today, R.backupDays));
  assert.ok(!nextTasks(state.plan, today, 99).some(item => item.id === 'backup'));
});
