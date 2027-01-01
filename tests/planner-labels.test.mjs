import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { saveJournal, withDefaults } from '../journal.js';
import { bankAction, entryTubes, saveBank } from '../bank-log.js';
import { backupJson, parseBackup } from '../backup.js';
import { growsPage } from '../planner.js';
import { addSheet, labelFields } from '../planner-add.js';
import { countOn, nextLabel, shortTags, suggestVaultLabels, vaultIdentity, vaultLabelHint } from '../planner-labels.js';
import { unitsOf } from '../planner-model.js';
import { addDefaults, applyGrowAction, applyLabel, applyTube, applyUnit, undoVault } from '../planner-moves.js';
import { act, add, drawer, plain, put, tile, today } from './board.mjs';

const code = R.parent.code, own = item => ('generation' in item ? entryTubes(item) : unitsOf(item)).map(unit => unit.own);
const boxes = html => [...html.matchAll(/<input (?:name="([^"]+)" data-own|data-own="(\d+)" data-id="[^"]+")[^>]*? value="([^"]*)"/g)].map(match => [match[1] ?? match[2], match[3]]);
const options = html => [...html.matchAll(/<option value="([^"]*)"[^>]*>([^<]*)<\/option>/g)].map(match => match.slice(1));
// Two clone plates, labeled in your own words, grown.
function labeled(count = '2', over = {}) {
  const state = withDefaults(), plates = put(state, 'dishes', { role: 'clone' }, { count, source: 'none', 'own-1': 'PO1 P1 12/21 A', 'own-2': 'PO1 P1 12/21 B', ...over });
  act(state, plates, 'ready');
  delete plates.undo;
  return { state, plates };
}

/* ---------- Saving them ---------- */
test('what you wrote is saved word for word, one label for each container, as you add them', () => {
  const state = withDefaults();
  const odd = '  po1 — p1  12/21/26 "A" & <b> №1 ';
  assert.deepEqual(own(put(state, 'dishes', { role: 'clone' }, { count: '3', 'own-1': odd, 'own-3': 'third', 'own-4': 'no such dish' })), [odd.trim(), '', 'third'], 'as typed, spaces, case and all');
  assert.deepEqual(state.grows[0].labels, { 1: odd.trim(), 3: 'third' });
  assert.deepEqual(own(put(state, 'grain', {}, { count: '2', control: true, 'own-1': 'rye 1', 'own-0': 'do not open' })), ['rye 1', '', 'do not open'], 'the control has one too');
  assert.deepEqual(own(put(state, 'broth', {}, { 'own-1': 'LC-A 12/23' })), ['LC-A 12/23']);
  assert.deepEqual(own(put(state, 'block', { vessel: 'bag' }, { 'own-1': 'big bag' })), ['big bag']);
  add(state, 'vault', {}, { source: 'none', vials: '3', slants: '2', 'ownW-2': 'vial two', 'ownS-1': 'slant one' });
  assert.deepEqual(state.bank.map(own), [['', 'vial two', ''], ['slant one', '']]);
  // With none typed, nothing is kept.
  assert.ok(!('labels' in put(state, 'dishes', { role: '' }, { 'own-1': '  ' })));
  assert.equal(own(put(state, 'dishes', { role: '' }, { 'own-1': 'x'.repeat(200) }))[0].length, 80);
});

test('a label can be typed, changed or cleared at any time, on a dish, a jar, a control or a vial', () => {
  const state = withDefaults(), plates = put(state, 'dishes', { role: 'clone' }, { count: '2' }), grain = put(state, 'grain');
  add(state, 'vault', {}, { source: 'none' });
  const type = (item, n, text) => applyLabel(state, { id: item.id, n: String(n), text });
  assert.equal(type(plates, 2, ' B, from the stem '), plates);
  assert.deepEqual(own(plates), ['', 'B, from the stem']);
  type(plates, 2, 'B');
  assert.deepEqual(plates.labels, { 2: 'B' });
  type(plates, 2, '  ');
  assert.ok(!('labels' in plates), 'cleared, it goes by its tag again');
  type(grain, 0, 'control');
  assert.equal(own(grain).at(-1), 'control');
  type(state.bank[0], 7, 'seven');
  assert.equal(own(state.bank[0])[6], 'seven');
  // Used up, it can still be put right.
  act(state, plates, 'finish');
  assert.equal(type(plates, 1, 'A'), plates);
  for (const [id, n] of [['gone', 1], [plates.id, 3], [plates.id, 0], [plates.id, 'x'], [state.bank[0].id, R.bank.vials + 1]]) assert.equal(applyLabel(state, { id, n, text: 'no' }), null, `${id} ${n}`);
});

test('labels outlive every other change: a step and its undo, the Edit form, the Bank log’s form and a backup', () => {
  const { state, plates } = labeled(), labels = { ...plates.labels };
  act(state, plates, 'finish');
  act(state, plates, 'undo');
  assert.deepEqual(plates.labels, labels);
  const values = { name: plates.name, species: plates.species, method: plates.method, stage: plates.stage, started: plates.started, count: '2', role: 'clone', source: '', notes: 'checked' };
  assert.match(saveJournal(state, { form: 'grow', id: plates.id, values }), /updated\.$/);
  const [saved] = state.grows;
  assert.deepEqual([saved.labels, saved.notes], [labels, 'checked']);
  add(state, 'vault', {}, { source: 'none', 'ownW-1': 'first vial' });
  const [entry] = state.bank;
  saveBank(state, { id: entry.id, values: { strain: entry.strain, code: entry.code, type: 'water', count: '20', left: '20', generation: '2', banked: entry.banked, location: 'door', notes: '' } });
  assert.deepEqual([entry.location, entry.labels], ['door', { 1: 'first vial' }]);
  const [restored] = parseBackup(backupJson(state));
  assert.deepEqual([restored.grows[0].labels, restored.bank[0].labels], [labels, { 1: 'first vial' }]);
});

/* ---------- Showing them ---------- */
test('your words are on the pictures in place of the tag, on the board and in the drawer, and are read out', () => {
  const { state, plates } = labeled(), html = tile(growsPage(state), plates.id);
  assert.deepEqual([...html.matchAll(/<b class="gp-tag is-own">([^<]+)<\/b>/g)].map(match => match[1]), ['PO1 P1 12/21 A', 'PO1 P1 12/21 B']);
  assert.ok(plain(html).endsWith('2 dishes, labeled PO1 P1 12/21 A, PO1 P1 12/21 B'), plain(html));
  assert.doesNotMatch(html, /is-wide/, 'two have room on a narrow tile');
  const body = drawer(state, plates).body;
  assert.ok(body.includes('<b class="gp-tag is-own">PO1 P1 12/21 A</b>'));
  // The box holds your words, beside the tag; the guide's own label only shows while a box is empty.
  assert.deepEqual(boxes(body), [['1', 'PO1 P1 12/21 A'], ['2', 'PO1 P1 12/21 B']]);
  assert.match(body, /<b class="gp-tag">PL1<\/b>/);
  applyLabel(state, { id: plates.id, n: 2, text: '' });
  assert.match(tile(growsPage(state), plates.id), /<b class="gp-tag is-own">PO1 P1 12\/21 A<\/b>[\s\S]*<b class="gp-tag">PL2<\/b>/);
  // Three or more need the whole width of the lane, and so do two with long ones, which often differ only at the end.
  const long = labeled('2', { 'own-1': 'PO1 P1 12/21/2026 clone plate A', 'own-2': 'PO1 P1 12/21/2026 clone plate B' });
  assert.match(tile(growsPage(long.state), long.plates.id), /class="gp-tile is-dishes is-wide"/);
  const many = labeled('9'), wide = tile(growsPage(many.state), many.plates.id);
  assert.match(wide, /class="gp-tile is-dishes is-wide"[\s\S]*class="gp-shelf has-own is-wide /);
  assert.equal((wide.match(/class="gp-unit"/g) ?? []).length, 8);
  assert.ok(wide.includes('<span class="gp-more">+1</span>'));
  // In History too.
  act(state, plates, 'finish');
  assert.ok(tile(growsPage(state), plates.id).includes('PO1 P1 12/21 A'));
});

test('a vial’s place in the rack has the part of your label that tells it from the next, or its number', () => {
  const units = (...texts) => texts.map((text, i) => ({ tag: `W0${i + 1}`, own: text }));
  for (const [texts, tags] of [
    [['PO1 P2 #1 10/31', 'PO1 P2 #2 10/31', 'PO1 P2 #3 10/31'], ['#1', '#2', '#3']],
    [['A', 'B', ''], ['A', 'B', 'W03']],
    [['', '', ''], ['W01', 'W02', 'W03']],
    [['PO1 10/31', 'PO1 10/31'], ['W01', 'W02']],
    [['1a', '1b'], ['1a', '1b']],
    [['front of the door', 'back of the door'], ['front', 'back']],
    [['the long one', 'the other one'], ['long', 'other']],
    [['somewhere else', 'nowhere'], ['W01', 'W02']],
    [['only this one', ''], ['W01', 'W02']],
    [['#1', ''], ['#1', 'W02']]
  ]) assert.deepEqual(shortTags(units(...texts)), tags, texts.join(' | '));
  const state = withDefaults(), { id } = add(state, 'vault', {}, { source: 'none', vials: '2', slants: '0', 'ownW-1': 'PO1 v1', 'ownW-2': 'PO1 v2' });
  assert.deepEqual([...tile(growsPage(state), id).matchAll(/<b>([^<]+)<\/b><\/span>/g)].map(match => match[1]), ['v1', 'v2']);
  // Its drawer has the whole label of the one you tap, and says it to a screen reader.
  const body = drawer(state, state.bank[0]).body;
  assert.deepEqual(boxes(body), [['1', 'PO1 v1'], ['2', 'PO1 v2']]);
  assert.deepEqual([...body.matchAll(/data-own-row="(\d)"( hidden)?/g)].map(match => [match[1], Boolean(match[2])]), [['1', false], ['2', true]]);
  assert.ok(plain(body).includes('W01 “PO1 v1”, sealed'));
});

test('messages, logs and lists name a container by its tag and your words for it', () => {
  const { state, plates } = labeled();
  assert.equal(applyUnit(state, { id: plates.id, n: 2, value: 'lost:Green mold' })[0], 'Clone plates, PL2 “PO1 P1 12/21 B”: went bad (green mold).');
  add(state, 'vault', {}, { source: 'none', 'ownW-3': 'PO1 v3', 'ownW-1': 'PO1 v1' });
  const [vials] = state.bank, left = R.bank.vials;
  assert.equal(applyTube(state, { id: vials.id, n: 3, action: 'used' })[0], `W03 “PO1 v3” used: ${left - 1} left.`);
  assert.equal(vials.log.at(-1).text, `Used W03 “PO1 v3” · ${left - 1} left`);
  assert.equal(applyTube(state, { id: vials.id, n: 3, action: 'back' })[0], `W03 “PO1 v3” is back in the vault: ${left} left.`);
  assert.equal(bankAction({ dataset: { id: vials.id, bankAction: 'use' } }, state, () => true)[0], `Logged W01 “PO1 v1” as used. ${left - 1} left.`);
  // Plating the third: the list of tubes, the message, and where the new dish came from.
  assert.ok(options(addSheet(state, 'dishes', { role: 'restart', source: vials.id }).body).some(([value, text]) => value === '3' && text === 'W03 · PO1 v3'));
  const plated = add(state, 'dishes', { role: 'restart', source: vials.id, tube: 3 });
  assert.equal(plated.message, 'Restart plate: 1 dish plated today from W03 “PO1 v3”. It’s P3.');
  assert.ok(plain(drawer(state, plated.grow).body).includes(`${code} vault vials, W03 “PO1 v3” P2`));
});

/* ---------- Which one it came from ---------- */
test('a new batch can say exactly which dish or jar it came from, and only that one is crossed off', () => {
  const { state, plates } = labeled('3'), from = `${plates.id}:2`;
  // Each is listed under its batch in the Add form, and in the form for a jar waiting to be inoculated.
  const listed = html => options(html).filter(([value]) => value.startsWith(`${plates.id}:`));
  const each = [[`${plates.id}:1`, 'Clone plates: PL1 · PO1 P1 12/21 A'], [from, 'Clone plates: PL2 · PO1 P1 12/21 B'], [`${plates.id}:3`, 'Clone plates: PL3']];
  for (const [what, preset] of [['dishes', { role: 'cleanup' }], ['vault', {}], ['broth', { step: 'inoculated' }]]) assert.deepEqual(listed(addSheet(state, what, { ...preset, source: plates.id }).body), each, what);
  assert.deepEqual(listed(drawer(state, put(state, 'broth')).body.match(/<select name="from">[\s\S]*?<\/select>/)[0]), each);
  // Named, and used up: that one is crossed off and the rest stay.
  const clean = add(state, 'dishes', { role: 'cleanup', source: from }, { used: true });
  assert.equal(clean.message, `Clean-up plates: ${R.bank.cleanupPlates} dishes transferred today from Clone plates, PL2 “PO1 P1 12/21 B”, now used up. They’re P2.`);
  assert.deepEqual([clean.grow.source, clean.grow.sourceUnit, plates.stage, unitsOf(plates).map(unit => unit.state)], [plates.id, 2, 'Ready', ['', 'used', '']]);
  assert.ok(plain(drawer(state, clean.grow).body).includes('Clone plates, PL2 “PO1 P1 12/21 B” P1'));
  assert.deepEqual(listed(addSheet(state, 'vault', { source: plates.id }).body), [each[0], each[2]], 'it isn’t offered again');
  // Another went bad since; taking the new dishes off brings back only the one they came from.
  applyUnit(state, { id: plates.id, n: 1, value: 'lost' });
  assert.equal(act(state, clean.grow, 'undo'), 'Took Clean-up plates off the board. Clone plates, PL2 “PO1 P1 12/21 B” is back in use.');
  assert.deepEqual(unitsOf(plates).map(unit => unit.state), ['lost', '', '']);
  // Not saying which records none, rather than a guess.
  assert.ok(!('sourceUnit' in put(state, 'broth', { role: 'jarB', step: 'inoculated', source: plates.id })));
});

test('with one left of several it was that one, and using it up closes the batch', () => {
  const { state, plates } = labeled();
  applyUnit(state, { id: plates.id, n: 1, value: 'used' });
  const jar = put(state, 'broth', { role: 'jarA', step: 'inoculated', source: plates.id }, { used: true });
  assert.equal(jar.sourceUnit, 2);
  assert.deepEqual([plates.stage, unitsOf(plates).map(unit => unit.state)], ['Finished', ['used', 'used']]);
  assert.match(act(state, jar, 'undo'), /Clone plates is back to ready\.$/);
  assert.deepEqual([plates.stage, unitsOf(plates).map(unit => unit.state)], ['Ready', ['used', '']]);
  // A batch of one has no number to give, and a step taken later can name the dish as well.
  const single = labeled('1'), next = put(single.state, 'broth', { source: single.plates.id });
  act(single.state, next, 'inoculated', { from: single.plates.id });
  assert.deepEqual([next.source, 'sourceUnit' in next], [single.plates.id, false]);
  const pair = labeled(), later = put(pair.state, 'broth', { role: 'jarA' });
  assert.equal(applyGrowAction(pair.state, { id: later.id, action: 'inoculated', from: `${pair.plates.id}:1` })[0], 'Jar A: inoculated today from Clone plates, PL1 “PO1 P1 12/21 A”, so it’s P2.');
  assert.equal(later.sourceUnit, 1);
  act(pair.state, later, 'undo');
  assert.ok(!('source' in later) && !('sourceUnit' in later));
});

test('the Edit form keeps which dish or vial it was, and can change it', () => {
  const { state, plates } = labeled(), clean = put(state, 'dishes', { role: 'cleanup', source: `${plates.id}:2` });
  const save = (grow, source) => {
    assert.match(saveJournal(state, { form: 'grow', id: grow.id, values: { name: grow.name, species: grow.species, method: grow.method, stage: grow.stage, started: grow.started, role: grow.role, count: String(grow.count), notes: '', source } }), /updated\.$/);
    const saved = state.grows.find(item => item.id === grow.id);
    return [saved.source, saved.sourceUnit];
  };
  const chosen = grow => drawer(state, state.grows.find(item => item.id === grow.id)).body.match(/<select name="source">[\s\S]*?<\/select>/)[0].match(/<option value="([^"]*)" selected>/)?.[1];
  assert.equal(chosen(clean), `${plates.id}:2`);
  assert.deepEqual(save(clean, `${plates.id}:2`), [plates.id, 2]);
  assert.deepEqual(save(clean, `${plates.id}:1`), [plates.id, 1]);
  assert.deepEqual(save(clean, plates.id), [plates.id, undefined]);
  assert.deepEqual(save(clean, ''), [undefined, undefined]);
  // A vial isn't in that list, so its number stays for as long as its bank entry does.
  add(state, 'vault', {}, { source: 'none' });
  const vials = state.bank[0].id, plated = put(state, 'dishes', { role: 'restart', source: vials, tube: 4 });
  assert.equal(chosen(plated), vials);
  assert.deepEqual(save(plated, vials), [vials, 4]);
  assert.deepEqual(save(plated, state.bank[1].id), [state.bank[1].id, undefined]);
});

test('undoing a banking gives back the dish it was cut from', () => {
  const { state, plates } = labeled(), banked = add(state, 'vault', { source: `${plates.id}:1` }, { used: true });
  assert.match(banked.message, /from Clone plates, PL1 “PO1 P1 12\/21 A”, at P1\.$/);
  assert.deepEqual(state.bank.map(entry => [entry.source, entry.sourceUnit]), [[plates.id, 1], [plates.id, 1]]);
  assert.ok(plain(drawer(state, state.bank[0]).body).includes('Cut from Clone plates, PL1 “PO1 P1 12/21 A”.'));
  undoVault(state, state.bank[0].id);
  assert.deepEqual([state.bank.length, unitsOf(plates).map(unit => unit.state)], [0, ['', '']]);
});

/* ---------- Typing them ---------- */
test('the Add form has a box for each one you are adding, and keeps what you typed as the number changes', () => {
  const names = v => boxes(labelFields(v)).map(([name]) => name);
  assert.deepEqual(names({ what: 'dishes', count: '3' }), ['own-1', 'own-2', 'own-3']);
  assert.deepEqual(names({ what: 'dishes', count: '1' }), ['own-1']);
  assert.deepEqual(names({ what: 'dishes', count: '' }), ['own-1'], 'while the number is being typed');
  assert.deepEqual(names({ what: 'grain', count: '2', control: true }), ['own-1', 'own-2', 'own-0']);
  assert.deepEqual(names({ what: 'vault', vials: '2', slants: '1' }), ['ownW-1', 'ownW-2', 'ownS-1']);
  assert.deepEqual(names({ what: 'vault', vials: '0', slants: '1' }), ['ownS-1']);
  assert.deepEqual(boxes(labelFields({ what: 'dishes', count: '2', 'own-1': 'A "1"', 'own-5': 'not yet' })), [['own-1', 'A &quot;1&quot;'], ['own-2', '']]);
  // Every kind but the kit asks, says it is optional, and says so in the words for what it is.
  const state = withDefaults(), ask = what => plain(addSheet(state, what).body.match(/<div data-labels>[\s\S]*?<\/div>/)?.[0] ?? '');
  for (const [what, words] of [['dishes', 'What you wrote on each dish optional'], ['broth', 'What you wrote on it optional'], ['grain', 'What you wrote on each jar optional'], ['block', 'What you wrote on it optional'], ['vault', 'What you wrote on each vial optional'], ['kit', '']]) assert.ok(ask(what).startsWith(words), `${what}: ${ask(what)}`);
  // What the form sends is what is saved: its boxes by the numbers unitsOf gives them.
  const values = addDefaults(state, 'grain');
  assert.deepEqual(names(values), unitsOf(put(state, 'grain')).map(unit => `own-${unit.n}`));
});

test('filling in the rest counts on from the label before, and leaves dates, P numbers and codes alone', () => {
  for (const [text, next] of [
    [`${code} P1 12/21 A`, `${code} P1 12/21 B`], [`${code} · P2 · W07 · 2026-10-31`, `${code} · P2 · W08 · 2026-10-31`], ['#9', '#10'], ['W09', 'W10'], ['vial 19 10/31', 'vial 20 10/31'],
    ['Dec 21 plate 1', 'Dec 21 plate 2'], ['1 of 6, Dec 21', '1 of 7, Dec 21'], ['21 Dec 2026 a', '21 Dec 2026 b'], ['12.21.26 #3', '12.21.26 #4'], [`${code} P1 2026 C`, `${code} P1 2026 D`], [`${code}-A`, `${code}-B`],
    ['X7 P3 1', 'X7 P3 2'], ['Z', ''],
    // Nothing in it to count.
    [`${code} P1 12/21`, `${code} P1 12/21`], ['from the stem', 'from the stem']
  ]) assert.equal(nextLabel(text, ['X7']), next, text);
  assert.equal(nextLabel('X7 P3', ['X7']), 'X7 P3', 'a culture’s own code isn’t a count');
  assert.deepEqual(countOn(['#1', '', '', '']), ['#1', '#2', '#3', '#4']);
  assert.deepEqual(countOn(['', 'b', '', 'x', '']), ['', 'b', 'c', 'x', 'y'], 'from the one before, over nothing you typed');
  assert.deepEqual(countOn(['', '']), ['', '']);
});

test('vault suggestions retain the exact source plate passage and written plate ID, and count water and slants separately', () => {
  const { state, plates } = labeled('2', { 'own-2': 'PO1 P1 PL7 12/21/26' });
  const values = { ...addDefaults(state, 'vault', { source: plates.id + ':2' }), date: today, vials: '2', slants: '1' };
  const date = today.slice(5, 7) + '/' + today.slice(8) + '/' + today.slice(2, 4);
  const first = `PO1 P1 PL7 W01 ${date}`, second = `PO1 P1 PL7 W02 ${date}`, slant = `PO1 P1 PL7 S01 ${date}`;
  assert.deepEqual(suggestVaultLabels(state, values), { 'ownW-1': first, 'ownW-2': second, 'ownS-1': slant });
  const html = addSheet(state, 'vault', {}, values).body;
  assert.ok(html.includes('data-vault-suggest'));
  assert.ok(html.includes('Banked at <strong>P1</strong>'));
  assert.ok(html.includes('Source plate: <strong>PL7</strong>'));
  assert.ok(html.includes(`placeholder="${first}"`));
  assert.equal(nextLabel(first), second);
  const result = add(state, 'vault', {}, { ...values, 'ownW-1': first, 'ownS-1': slant });
  assert.ok(result.id);
  const [vials] = state.bank;
  assert.equal(vials.generation, 1);
  assert.equal(vials.sourceUnit, 2);
  assert.equal(vials.sourcePlate, 'PL7');
  assert.equal(vials.labels[1], first);
  assert.equal(vaultLabelHint(state, vials, entryTubes(vials)[1]), second);
  assert.deepEqual(suggestVaultLabels(state, { ...values, 'ownW-1': `PO1 P1 PL7 W03 ${date}` }), { 'ownW-1': `PO1 P1 PL7 W03 ${date}`, 'ownW-2': `PO1 P1 PL7 W04 ${date}`, 'ownS-1': `PO1 P1 PL7 S02 ${date}` });
  assert.equal(parseBackup(backupJson(state))[0].bank[0].sourcePlate, 'PL7');
});

test('vault suggestions do not invent a plate number for an ambiguous source; an untracked P1 plate is editable', () => {
  const { state, plates } = labeled();
  const defaults = addDefaults(state, 'vault', { source: plates.id });
  assert.equal(vaultIdentity(state, defaults).sourcePlate, '');
  assert.equal(vaultIdentity(state, defaults).generation, 1);
  const values = { ...defaults, source: 'none', generation: '1', sourcePlate: 'PL1', vials: '1', slants: '0' };
  const label = suggestVaultLabels(state, values)['ownW-1'];
  assert.match(label, /^PO1 P1 PL1 W01 /);
  const result = add(state, 'vault', {}, { ...values, 'ownW-1': 'Actual handwritten label' });
  assert.ok(result.id);
  assert.equal(state.bank[0].generation, 1);
  assert.equal(state.bank[0].sourcePlate, 'PL1');
  assert.equal(state.bank[0].labels[1], 'Actual handwritten label');
  assert.equal(add(state, 'vault', {}, { ...values, generation: '1.5' }).field, 'generation');
});

test('grain and vault actions are available directly on the planner board, with another grain action in its lane', () => {
  const html = growsPage(withDefaults());
  const actions = html.match(/<div class="gp-board-actions">([\s\S]*?)<\/div>/)?.[1];
  assert.match(actions, /href="#grows\/add-grain"[\s\S]*?Start a grain soak/);
  assert.match(actions, /href="#grows\/add-vault"[\s\S]*?Bank cultures/);
  assert.match(html, /class="button secondary gp-lane-start" href="#grows\/add-grain">Start a grain soak/);
});
