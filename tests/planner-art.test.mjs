import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { localDate } from '../journal.js';
import { addKinds } from '../planner-add.js';
import { journeyOf, laneKeys, methods, stages } from '../planner-model.js';
import { bankArt, batchArt, laneArt, otherArt, planArt, stepArt, sunArt, tubeArt } from '../planner-art.js';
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
  const options = [{}, { role: 'clone' }, { role: 'cleanup' }, { role: 'restart' }, { lion: true }, { method: 'Small test bag' }, { method: 'Outdoor bed or log' }, { vessel: 'bag' }];
  for (const kind of ['grain', 'lc', 'plates', 'oyster', 'lion', 'kit', 'other', 'nonsense']) for (const step of [...steps, 'nonsense', undefined])
    for (const option of options) assertPicture(stepArt(kind, step, option), `${kind} ${step} ${JSON.stringify(option)}`);
  for (const plan of [{ kind: 'kit', species: R.parent.name }, { kind: 'kit', species: R.second.name }, { kind: 'oyster' }, { kind: 'lion' }, { kind: 'lc', role: 'jarA' },
    { kind: 'plates', role: 'clone' }, { kind: 'plates', role: 'restart' }, { kind: 'vault' }]) assertPicture(planArt(plan), JSON.stringify(plan));
  for (const type of ['water', 'slant', 'other', undefined]) assertPicture(bankArt({ type }), String(type));
  for (const key of laneKeys) assertPicture(laneArt(key), key);
  assert.equal(laneArt('nonsense'), '');
  assertPicture(sunArt(), 'sun');
  assertPicture(otherArt(), 'something else');
  for (const [key, , , art] of addKinds) assertPicture(art(), `add ${key}`);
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
  // Grain or wood in a grow bag has pictures of its own at every step, and a batch in one shows them.
  distinct(['planned', 'prep', 'colonizing', 'ready'].map(step => stepArt('grain', step, { vessel: 'bag' })), 'grain bags');
  for (const kind of ['oyster', 'lion']) distinct(['planned', 'prep', 'colonizing', 'pinning', 'fruiting', 'resting'].map(step => stepArt(kind, step, { vessel: 'bag' })), `${kind} bags`);
  for (const [kind, step] of [['grain', 'colonizing'], ['grain', 'ready'], ['oyster', 'colonizing'], ['oyster', 'fruiting'], ['lion', 'fruiting']]) assert.notEqual(stepArt(kind, step, { vessel: 'bag' }), stepArt(kind, step), `${kind} ${step}`);
  for (const step of ['pinning', 'fruiting']) assert.notEqual(stepArt('oyster', step, { vessel: 'bag' }), stepArt('lion', step, { vessel: 'bag' }), step);
  assert.equal(stepArt('plates', 'ready', { vessel: 'bag' }), stepArt('plates', 'ready'), 'a dish is never in a bag');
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
    [grow('Oyster bucket', 'Fruiting', { vessel: 'bag' }), stepArt('oyster', 'fruiting', { vessel: 'bag' })],
    [grow('Grain bag', 'Colonizing', { vessel: 'bag' }), stepArt('grain', 'colonizing', { vessel: 'bag' })],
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

test('a vault’s tubes are drawn one by one: water or a slant, and an outline alone once it is out', () => {
  const pictures = { vial: tubeArt('water'), slant: tubeArt('slant'), used: tubeArt('water', true) };
  for (const [name, svg] of Object.entries(pictures)) {
    assert.match(svg, /^<svg class="sg-icon" viewBox="0 0 28 40" aria-hidden="true" focusable="false"><g class="sg-i"[\s\S]*<\/g><\/svg>$/, name);
    assertDrawing(svg, name);
  }
  assert.equal(new Set(Object.values(pictures)).size, 3);
  assert.ok(pictures.vial.includes('sg-f-water') && pictures.slant.includes('sg-f-agar'));
  assert.ok(pictures.used.includes('stroke-dasharray') && !pictures.used.includes('sg-f-'), 'nothing left in it');
  assert.equal(tubeArt('slant', true), pictures.used, 'an empty place looks the same');
  assert.equal(tubeArt('other'), pictures.vial, 'any other type is a vial');
});
