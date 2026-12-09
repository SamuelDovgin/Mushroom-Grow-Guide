import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { addDays } from '../calc.js';
import { localDate, withDefaults } from '../journal.js';
import { growsPage } from '../planner.js';
import { isClosed, journeyOf, laneKeys, laneOf, methods, stages } from '../planner-model.js';
import { bankArt, batchArt, laneArt, planArt, rackArt, rackLimit, stepArt, sunArt } from '../planner-art.js';
import { icons } from '../plan-art.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const today = localDate();
// A picture is one decorative 64 × 64 drawing colored only by the drawing classes over the --sg-* tokens: no id, defs,
// style, text, title, role or hex color, since the same picture appears many times on a page.
const drawingClasses = new Set(['sg-icon', 'sg-i', 'sg-f-surface', 'sg-f-bg', 'sg-f-soft', 'sg-f-agar', 'sg-f-myc', 'sg-f-water', 'sg-f-accent', 'sg-f-warn',
  'sg-fuzz', 'sg-dots', 'sg-dash', 'sg-myc-line']);
function assertDrawing(svg, what) {
  assert.equal(svg.match(/<svg\b/g)?.length, 1, what);
  for (const banned of [' id=', '<defs', '<style', '<text', '<title', 'role=', 'clipPath', '<image', 'url(']) assert.ok(!svg.includes(banned), `${what}: ${banned}`);
  assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b/i, what);
  for (const [, classes] of svg.matchAll(/class="([^"]*)"/g)) for (const name of classes.split(' ')) assert.ok(drawingClasses.has(name), `${what}: ${name}`);
}
function assertPicture(svg, what) {
  assert.match(svg, /^<svg class="sg-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g class="sg-i">[\s\S]*<\/g><\/svg>$/, what);
  assertDrawing(svg, what);
}
const steps = ['planned', 'prep', 'colonizing', 'ready', 'waiting', 'pinning', 'fruiting', 'resting'];

test('every batch, of every method, role, culture and stage, has one decorative picture', () => {
  for (const method of [...methods, 'Wine cap patch', undefined]) for (const stage of [...stages, 'Mystery', undefined])
    for (const role of ['', 'clone', 'cleanup', 'restart', 'jarA', 'jarB']) for (const species of [R.parent.name, R.second.name, undefined])
      for (const pins of ['', today]) assertPicture(batchArt({ method, stage, role, species, pins, harvests: [] }), `${method} at ${stage}, ${role} ${species} ${pins}`);
  const options = [{}, { role: 'clone' }, { role: 'cleanup' }, { role: 'restart' }, { lion: true }, { method: 'Small test bag' }, { method: 'Outdoor bed or log' }];
  for (const kind of ['grain', 'lc', 'plates', 'oyster', 'lion', 'kit', 'other', 'nonsense']) for (const step of [...steps, 'nonsense', undefined])
    for (const option of options) assertPicture(stepArt(kind, step, option), `${kind} ${step} ${JSON.stringify(option)}`);
  for (const plan of [{ kind: 'kit', species: R.parent.name }, { kind: 'kit', species: R.second.name }, { kind: 'oyster' }, { kind: 'lion' }, { kind: 'lc', role: 'jarA' },
    { kind: 'plates', role: 'clone' }, { kind: 'plates', role: 'restart' }, { kind: 'vault' }]) assertPicture(planArt(plan), JSON.stringify(plan));
  for (const type of ['water', 'slant', 'other', undefined]) assertPicture(bankArt({ type }), String(type));
  for (const key of laneKeys) assertPicture(laneArt(key), key);
  assert.equal(laneArt('nonsense'), '');
  assertPicture(sunArt(), 'sun');
});

test('each step a batch goes through has its own picture, and the two cultures’ pails and kits differ', () => {
  const distinct = (list, what) => assert.equal(new Set(list).size, list.length, what);
  distinct(['planned', 'prep', 'colonizing', 'ready'].map(step => stepArt('grain', step)), 'grain jars');
  distinct(['planned', 'prep', 'colonizing', 'ready'].map(step => stepArt('lc', step)), 'broth');
  for (const role of ['clone', 'cleanup', 'restart']) distinct(['planned', 'colonizing', 'ready'].map(step => stepArt('plates', step, { role })), role);
  for (const step of ['colonizing', 'ready']) distinct(['clone', 'cleanup', 'restart'].map(role => stepArt('plates', step, { role })), step);
  for (const kind of ['oyster', 'lion']) distinct(['planned', 'prep', 'colonizing', 'pinning', 'fruiting', 'resting'].map(step => stepArt(kind, step)), kind);
  for (const lion of [false, true]) distinct(['planned', 'waiting', 'pinning', 'fruiting', 'resting'].map(step => stepArt('kit', step, { lion })), `kit, lion ${lion}`);
  // A pin is the fruit, small: each kind's Pinning picture is neither its Fruiting one nor its Resting one.
  for (const [kind, lion] of [['oyster', false], ['lion', false], ['kit', false], ['kit', true]]) {
    for (const step of ['fruiting', 'resting']) assert.notEqual(stepArt(kind, 'pinning', { lion }), stepArt(kind, step, { lion }), `${kind}, lion ${lion}: pinning and ${step}`);
  }
  // Drilled, the two cultures' pails differ; in prep both are the same undrilled bucket.
  for (const step of ['planned', 'colonizing', 'pinning', 'fruiting', 'resting']) assert.notEqual(stepArt('oyster', step), stepArt('lion', step), step);
  assert.equal(stepArt('oyster', 'prep'), stepArt('lion', 'prep'));
  for (const step of ['pinning', 'fruiting']) assert.notEqual(stepArt('kit', step), stepArt('kit', step, { lion: true }), step);
  // Plates are blank until something grows on them, and a plate of any other role grows as a restart plate does.
  assert.equal(stepArt('plates', 'prep', { role: 'clone' }), stepArt('plates', 'planned'));
  assert.equal(stepArt('plates', 'ready', { role: 'other' }), stepArt('plates', 'ready', { role: 'restart' }));
  // Another method has one picture whatever its stage.
  distinct(['Small test bag', 'Outdoor bed or log', 'Wine cap patch'].map(method => stepArt('other', 'colonizing', { method })), 'other methods');
  assert.equal(stepArt('other', 'prep', { method: 'Small test bag' }), stepArt('other', 'fruiting', { method: 'Small test bag' }));
  distinct([...laneKeys.map(laneArt), sunArt()], 'the lanes and the sun');
  assert.notEqual(bankArt({ type: 'water' }), bankArt({ type: 'slant' }));
  // A pail's holes are dark dots: five of pearl oyster's show from the front, and one of lion's mane's two, the other
  // behind. In prep it isn't drilled yet.
  const holes = svg => (svg.match(/<circle\b[^>]*\bfill="currentColor"/g) ?? []).length;
  for (const step of ['planned', 'colonizing', 'pinning', 'fruiting', 'resting']) assert.deepEqual([holes(stepArt('oyster', step)), holes(stepArt('lion', step))], [5, 1], step);
  assert.deepEqual([holes(stepArt('oyster', 'prep')), holes(stepArt('lion', 'prep'))], [0, 0], 'prep');
  // The Fruiting lane and a method without a picture of its own show the same mushrooms, and nothing on the board uses
  // the plan's, which read as leaves this small.
  assert.equal(laneArt('fruiting'), stepArt('other', 'fruiting', { method: 'Wine cap patch' }));
  const plans = icons.mushrooms.match(/<g class="sg-i">([\s\S]*)<\/g><\/svg>$/)[1];
  const everyPicture = ['grain', 'lc', 'plates', 'oyster', 'lion', 'kit', 'other'].flatMap(kind => steps.flatMap(step => [{}, { lion: true }, { role: 'clone' }].map(option => stepArt(kind, step, option))));
  for (const svg of [...everyPicture, ...laneKeys.map(laneArt), stepArt('nonsense', 'colonizing')]) assert.ok(!svg.includes(plans));
});

test('a batch’s picture is the step it is at, its last once finished and its empty container once lost', () => {
  const grow = (method, stage, extra = {}) => ({ method, stage, species: R.parent.name, pins: '', harvests: [], ...extra });
  const same = [
    [grow('Grain bag', 'Prep'), stepArt('grain', 'prep')],
    [grow('Grain bag', 'Grain bag'), stepArt('grain', 'colonizing')],
    [grow('Oyster bucket', 'Grain bag'), stepArt('grain', 'colonizing')],
    [grow('Liquid culture jar', 'Colonizing', { role: 'jarB' }), stepArt('lc', 'colonizing')],
    [grow('Agar plates', 'Prep', { role: 'clone' }), stepArt('plates', 'planned')],
    [grow('Agar plates', 'Ready', { role: 'cleanup' }), stepArt('plates', 'ready', { role: 'cleanup' })],
    [grow('Oyster bucket', 'Pinning', { pins: today }), stepArt('oyster', 'pinning')],
    [grow('Lion’s mane bucket', 'Fruiting', { species: R.second.name }), stepArt('lion', 'fruiting')],
    [grow('Ready-to-fruit kit', 'Pinning'), stepArt('kit', 'waiting')],
    [grow('Ready-to-fruit kit', 'Pinning', { pins: today }), stepArt('kit', 'pinning')],
    [grow('Ready-to-fruit kit', 'Fruiting', { species: R.second.name }), stepArt('kit', 'fruiting', { lion: true })],
    [grow('Oyster bucket', 'Finished'), stepArt('oyster', 'resting')],
    [grow('Liquid culture jar', 'Finished'), stepArt('lc', 'ready')],
    [grow('Oyster bucket', 'Lost'), stepArt('oyster', 'planned')],
    [grow('Ready-to-fruit kit', 'Lost', { species: R.second.name }), stepArt('kit', 'planned', { lion: true })],
    [grow('Small test bag', 'Fruiting'), stepArt('other', '', { method: 'Small test bag' })],
    [grow('Wine cap patch', 'Colonizing'), stepArt('other', '')]
  ];
  for (const [batch, picture] of same) assert.equal(batchArt(batch), picture, `${batch.method} at ${batch.stage}`);
});

test('each kind’s journey names its steps as the reader sees them and says which one a batch is at', () => {
  const at = (method, stage, extra = {}) => journeyOf({ method, stage, pins: '', harvests: [], ...extra });
  const keys = journey => journey.steps.map(step => step.key), labels = journey => journey.steps.map(step => step.label);
  assert.deepEqual(keys(at('Oyster bucket', 'Prep')), ['prep', 'colonizing', 'pinning', 'fruiting', 'resting']);
  assert.deepEqual(labels(at('Lion’s mane bucket', 'Prep')), ['Prep', 'Colonizing', 'Pinning', 'Fruiting', 'Resting']);
  assert.deepEqual([keys(at('Grain bag', 'Prep')), labels(at('Grain bag', 'Prep'))], [['prep', 'colonizing', 'ready'], ['Prep', 'Colonizing', 'Ready']]);
  assert.deepEqual(labels(at('Liquid culture jar', 'Prep')), ['Prep', 'Growing', 'Ready']);
  assert.deepEqual([keys(at('Agar plates', 'Ready')), labels(at('Agar plates', 'Ready'))], [['colonizing', 'ready'], ['Growing', 'Ready']]);
  assert.deepEqual([keys(at('Ready-to-fruit kit', 'Pinning')), labels(at('Ready-to-fruit kit', 'Pinning', { pins: today }))],
    [['waiting', 'pinning', 'fruiting', 'resting'], ['Waiting for pins', 'Pinning', 'Fruiting', 'Resting']]);
  const steps = [
    ['Oyster bucket', 'Prep', 1], ['Oyster bucket', 'Colonizing', 2], ['Oyster bucket', 'Pinning', 3], ['Lion’s mane bucket', 'Fruiting', 4], ['Oyster bucket', 'Resting', 5],
    // Grain, broth or plates saved at the legacy stage are growing.
    ['Grain bag', 'Grain bag', 2], ['Liquid culture jar', 'Grain bag', 2], ['Agar plates', 'Grain bag', 1],
    ['Grain bag', 'Prep', 1], ['Grain bag', 'Ready', 3], ['Liquid culture jar', 'Colonizing', 2], ['Agar plates', 'Colonizing', 1], ['Agar plates', 'Ready', 2],
    ['Ready-to-fruit kit', 'Pinning', 1], ['Ready-to-fruit kit', 'Fruiting', 3], ['Ready-to-fruit kit', 'Resting', 4],
    // At none: a plate still in prep, a stage its kind never uses, finished or lost, and a bucket saved at the legacy
    // stage, whose card shows its grain growing.
    ['Agar plates', 'Prep', 0], ['Oyster bucket', 'Ready', 0], ['Oyster bucket', 'Finished', 0], ['Grain bag', 'Lost', 0], ['Ready-to-fruit kit', 'Finished', 0],
    ['Oyster bucket', 'Grain bag', 0], ['Lion’s mane bucket', 'Grain bag', 0]
  ];
  for (const [method, stage, step] of steps) assert.equal(at(method, stage).at, step, `${method} at ${stage}`);
  assert.equal(at('Ready-to-fruit kit', 'Pinning', { pins: today }).at, 2, 'a kit with pins is pinning');
  assert.equal(at('Ready-to-fruit kit', 'Pinning', { harvests: [{ id: 'h', date: today, weight: 120 }] }).at, 2, 'and so is one already picked');
  for (const method of ['Small test bag', 'Outdoor bed or log', 'Wine cap patch', undefined]) assert.equal(at(method, 'Colonizing'), null, String(method));
});

test('a vault entry’s rack has a tube for each container it was banked with, the used ones empty', () => {
  const tubes = svg => (svg.match(/ 8h5v14\.5a2\.5 2\.5 0 0 1-5 0z/g) ?? []).length;
  const filled = (svg, color) => (svg.match(new RegExp(`class="${color}"`, 'g')) ?? []).length;
  const water = rackArt({ type: 'water', count: 20, left: 17 });
  assertDrawing(water, 'rack');
  assert.match(water, /^<svg class="sg-icon" viewBox="0 0 200 28" preserveAspectRatio="xMinYMid meet" aria-hidden="true" focusable="false">/);
  assert.deepEqual([tubes(water), filled(water, 'sg-f-water'), (water.match(/stroke-dasharray/g) ?? []).length], [20, 17, 3]);
  const slants = rackArt({ type: 'slant', count: 4, left: 3 });
  assert.deepEqual([tubes(slants), filled(slants, 'sg-f-agar'), filled(slants, 'sg-f-water')], [4, 3, 0]);
  assert.equal(filled(rackArt({ type: 'water', count: 3, left: 5 }), 'sg-f-water'), 3, 'more left than banked fills every tube');
  assert.deepEqual([tubes(rackArt({ type: 'water', count: 3, left: 0 })), filled(rackArt({ type: 'water', count: 3, left: 0 }), 'sg-f-water')], [3, 0]);
  assert.equal(tubes(rackArt({ type: 'water', count: rackLimit, left: 1 })), rackLimit);
  for (const entry of [{ count: rackLimit + 1, left: 1 }, { count: 0, left: 0 }, { count: 2.5, left: 1 }, { count: 4, left: 1.5 }, { count: 4, left: -1 },
    { count: '4', left: 2 }, { count: 4 }, {}, undefined]) assert.equal(rackArt(entry), '', JSON.stringify(entry));
});

// One lane of the board, with its cards, and each card on a page by its id.
const lane = (page, key) => page.match(new RegExp(`<section class="planner-lane" id="batch-lane-${key}"[\\s\\S]*?</section>`))?.[0] ?? '';
const cardsOf = html => [...html.matchAll(/<article class="record[^"]*" id="batch-([^"]+)">[\s\S]*?<\/article>/g)].map(([card, id]) => [id, card]);
const tilesOf = html => [...html.matchAll(/<span class="planner-pic sg-tokens is-([a-z]+)" aria-hidden="true"><svg class="sg-icon"/g)].map(match => match[1]);
const stripOf = card => card.match(/<div class="planner-stages">[\s\S]*?<\/div>/)?.[0] ?? '';

test('every card on My grows has one picture tinted for its lane, a batch on its way its track, and its fold its stages', () => {
  const batch = (id, method, stage, extra = {}) => ({ id, name: `Batch ${id}`, species: R.parent.name, method, stage, started: addDays(today, -10), packed: '', pins: '',
    passage: 2, culture: '', harvests: [], ...extra });
  const grows = [
    batch('o-prep', 'Oyster bucket', 'Prep'),
    batch('o-col', 'Oyster bucket', 'Colonizing', { packed: addDays(today, -5) }),
    batch('o-pin', 'Oyster bucket', 'Pinning', { packed: addDays(today, -20), pins: today }),
    batch('l-fruit', 'Lion’s mane bucket', 'Fruiting', { species: R.second.name, packed: addDays(today, -25), pins: addDays(today, -4) }),
    batch('o-rest', 'Oyster bucket', 'Resting', { packed: addDays(today, -40), pins: addDays(today, -20), harvests: [{ id: 'h1', date: addDays(today, -14), weight: 400, flush: 1 }] }),
    batch('o-legacy', 'Oyster bucket', 'Grain bag'),
    batch('kit-wait', 'Ready-to-fruit kit', 'Pinning'),
    batch('kit-pins', 'Ready-to-fruit kit', 'Pinning', { species: R.second.name, pins: today }),
    batch('grain', 'Grain bag', 'Ready', { ready: today, count: 1 }),
    batch('jar', 'Liquid culture jar', 'Colonizing', { role: 'jarA' }),
    batch('plates', 'Agar plates', 'Prep', { role: 'clone', count: 3 }),
    batch('cleanup', 'Agar plates', 'Ready', { role: 'cleanup', ready: today, count: 3 }),
    batch('bed', 'Outdoor bed or log', 'Colonizing', { species: 'Wine cap' }),
    batch('done', 'Oyster bucket', 'Finished', { packed: addDays(today, -80), pins: addDays(today, -60) }),
    batch('lost', 'Grain bag', 'Lost', { loss: 'Green mold' })
  ];
  const entry = (id, type, count, left, banked = today) => ({ id, log: [], lastCheck: '', strain: R.parent.name, code: R.parent.code, type, count, left, generation: 2, banked,
    location: '', notes: '', source: '' });
  const bank = [entry('v1', 'water', 20, 17, addDays(today, -200)), entry('s1', 'slant', 4, 3), entry('v2', 'water', rackLimit + 1, rackLimit + 1)];
  const page = growsPage(withDefaults({ grows, bank }));
  const help = '<p class="help">The pictures show the stage you recorded, not how far your batch has really grown.</p>';

  // Each lane's heading has its icon, tinted for it, beside the heading.
  for (const key of laneKeys) assert.ok(lane(page, key).includes(`<div class="planner-lane-head"><span class="planner-pic sg-tokens is-${key}" aria-hidden="true"><svg class="sg-icon"`), key);
  assert.match(page, /<h2 id="planner-outlook-title"><span class="planner-pic sg-tokens is-sun" aria-hidden="true"><svg class="sg-icon"[\s\S]*?<\/svg><\/span>Today’s outlook<\/h2>/);

  const seen = new Set();
  for (const [id, card] of cardsOf(page)) {
    seen.add(id);
    const key = laneKeys.find(name => lane(page, name).includes(`id="batch-${id}"`)) ?? 'closed';
    // One picture on the face, before any fold, tinted for its lane.
    assert.deepEqual(tilesOf(card.split('<details')[0]), [key], id);
    const strip = stripOf(card), current = [...strip.matchAll(/<li( aria-current="step"| class="is-later")?>/g)].map(match => match[1] ?? '');
    assert.equal(tilesOf(card).length, 1 + current.length, `${id}: only the head and the fold's steps have pictures`);
    if (current.length) assert.ok(strip.includes(help) && strip.includes('<h4>Stage by stage<span class="visually-hidden"> for '), id);
    const grow = grows.find(item => item.id === id);
    if (!grow) {
      // A Not started row or a vault entry: no track, and a Not started row's steps mark none.
      assert.ok(!card.includes('planner-track') && !current.some(Boolean), id);
      continue;
    }
    assert.equal(key, isClosed(grow) ? 'closed' : laneOf(grow), id);
    const journey = journeyOf(grow);
    const track = card.match(/<span class="planner-track">((?:<span(?: class="is-filled")?><\/span>)*)<\/span>/)?.[1];
    if (!journey || isClosed(grow)) {
      assert.equal(track, undefined, `${id}: no track`);
      assert.ok(!current.some(Boolean), `${id}: no step marked`);
      assert.equal(current.length, journey ? journey.steps.length : 0, id);
      continue;
    }
    assert.deepEqual([track.match(/<span/g).length, (track.match(/is-filled/g) ?? []).length], [journey.steps.length, journey.at], `${id}: track`);
    assert.deepEqual(current, journey.steps.map((_, i) => i + 1 === journey.at ? ' aria-current="step"' : i + 1 > journey.at ? ' class="is-later"' : ''), `${id}: its steps`);
  }
  assert.ok(grows.every(grow => seen.has(grow.id)), 'every batch has a card');
  assert.ok(seen.has('plan-kit') || [...seen].some(id => id.startsWith('plan-')), 'with Not started rows');
  // The bucket at the legacy stage shows its grain growing, with an empty track and no step ringed, since its picture
  // is none of its steps; the plate in prep has an empty track too.
  const legacy = cardsOf(page).find(([id]) => id === 'o-legacy')[1];
  assert.ok(legacy.includes(`${stepArt('grain', 'colonizing')}<span class="planner-track">${'<span></span>'.repeat(5)}</span>`));
  assert.ok(!legacy.includes('aria-current'));
  assert.equal((stripOf(legacy).match(/<li class="is-later">/g) ?? []).length, 5);
  assert.ok(cardsOf(page).find(([id]) => id === 'plates')[1].includes(`${stepArt('plates', 'planned')}<span class="planner-track"><span></span><span></span></span>`));

  // A vault card's rack sits under its status line: a tube for each container, the first left of them filled; none past
  // the rack's limit.
  const vault = Object.fromEntries(cardsOf(lane(page, 'vault')));
  const rack = card => card.match(/<p class="planner-status">[^\n]*<\/p>\s*<div class="planner-rack sg-tokens" aria-hidden="true">(<svg[\s\S]*?<\/svg>)<\/div>/)?.[1];
  assert.equal(rack(vault['vault-v1']), rackArt(bank[0]));
  assert.deepEqual([rack(vault['vault-v1']).match(/ 8h5v14\.5/g).length, rack(vault['vault-v1']).match(/sg-f-water/g).length], [20, 17]);
  assert.equal(rack(vault['vault-s1']), rackArt(bank[1]));
  assert.ok(!vault['vault-v2'].includes('planner-rack'), 'no rack for more tubes than it holds');

  // Nothing on the page shares an id, though the same picture appears many times.
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
});
