import assert from 'node:assert/strict';
import test from 'node:test';
import { R } from '../route.js';
import { withDefaults } from '../journal.js';
import { renderPage } from '../pages.js';
import { anchorPrefix, routeData } from '../site.js';
import { addDays } from '../calc.js';
import { addSheet } from '../planner-add.js';
import { batchGuide, guideMap, stagePage, vaultGuide } from '../planner-guides.js';
import { journeyOf, laneKeys, statusOf } from '../planner-model.js';
import { nextUp, vaultUp } from '../planner-words.js';
import { act, drawer, lane, plain, put, today } from './board.mjs';

const day = n => addDays(today, n), pages = new Map();
const page = route => pages.get(route) ?? pages.set(route, renderPage(route, withDefaults())).get(route);
// What a link lands on, as you'd read it: from the element with its id to the end of it, or the start of it when it is long.
const landing = address => {
  const [route, anchor] = address.split('/'), html = page(route);
  const at = html.indexOf(`id="${anchorPrefix[route]}${anchor}"`);
  assert.ok(at > 0, `#${address} is not on its page`);
  const open = html.lastIndexOf('<', at), name = html.slice(open + 1).match(/^\w+/)[0];
  const end = html.indexOf(`</${name}>`, at);
  return plain(html.slice(open, name === 'li' ? end : Math.max(end, at + 1500)));
};
const guideFor = (state, grow) => batchGuide(grow, nextUp(state, grow, statusOf(grow, today), today));
const row = (guide, kind) => guide.rows.find(([own]) => own === kind);

test('every page a stage can point to is there', () => {
  assert.ok(guideMap.pages.length > 50, String(guideMap.pages.length));
  for (const address of guideMap.pages) {
    assert.ok(Object.hasOwn(routeData, address.split('/')[0]), address);
    landing(address);
  }
});

test('each link lands on the line that says what the link does', () => {
  const says = {
    'plan/kit-open': /cut an X in the bag/, 'plan/kit-mist': /Mist under the flaps twice a day/, 'plan/kit-pins': /Pins appear/,
    'plan/kit-pick': /twisting clusters off/, 'plan/kit-again': /other side of the bag/, 'plan/working-renew': /new Jar B from Jar A/,
    'plan/grain-soak': /Soak whole rye .* simmer .* drain/, 'plan/grain-cook': /hold 15 psi for/, 'plan/grain-cool': /cool to room temperature/,
    'plan/grain-inoculate': /inject .* mL of Jar B/, 'plan/grain-shake': /shake each jar/, 'starter-lab/broth-inoculate': /In the still-air box/,
    'starter-lab/broth-grow': /Grow it out/, 'starter-lab/broth-store': /Store it, and check Jar B/, 'starter-lab/pot-why': new RegExp(`Why ${R.pot.minutes} minutes`),
    'bucket-plan/mix': /Mix, pack and close/, 'bucket-plan/conditions': /Fruiting conditions/, 'calculators/grain-range': /ready to cook at an estimated/,
    'grows/recipe-broth': /Jar A[\s\S]*Jar B/, 'grows/recipe-grain': /rye/i, 'fix/jars-cracked': /A jar cracked/, 'plan/grain-why': /./, 'plan/food-why': /./, 'plan/bucket-why': /./
  };
  for (const [address, words] of Object.entries(says)) {
    assert.ok(guideMap.pages.includes(address), `${address} is no longer linked`);
    assert.match(landing(address), words, address);
  }
});

test('every stage in the table has its step by step, and the thing to look for when it goes wrong', () => {
  for (const [what, stages] of Object.entries(guideMap.stages)) for (const [stage, [picture, next, beside]] of Object.entries(stages)) {
    assert.ok(picture && next, `${what} ${stage}`);
    if (stage !== 'finished') assert.ok(beside.fix, `${what} ${stage} has nowhere to look when it goes wrong`);
  }
});

test('a batch has the links for its stage all the way through, and each picture of its journey links to its own', () => {
  const state = withDefaults(), seen = [];
  const check = grow => {
    const guide = guideFor(state, grow);
    assert.equal(guide?.rows[0]?.[0], 'do', `${grow.name} ${grow.stage}`);
    for (const step of journeyOf(grow)?.steps ?? []) assert.ok(stagePage(grow, step), `${grow.name}: ${step.label} has no page`);
    for (const [, , address] of guide.rows) assert.ok(guideMap.pages.includes(address), address);
    assert.match(drawer(state, grow).body, new RegExp(`<ul class="gp-guide"[^>]*><li class="is-do"><a href="#${guide.rows[0][2]}">`));
    seen.push([grow.method, grow.grainPrep?.phase ?? grow.stage, guide.rows[0][2]]);
  };
  for (const role of ['clone', 'cleanup', 'restart']) check(put(state, 'dishes', { role }));
  for (const role of ['jarA', 'jarB']) { const jar = put(state, 'broth', { role }); check(jar); act(state, jar, 'inoculated'); check(jar); act(state, jar, 'ready'); check(jar); }
  const grain = put(state, 'grain', { step: 'inoculated' }); check(grain); act(state, grain, 'ready'); check(grain);
  const bucket = put(state, 'block'); check(bucket); act(state, bucket, 'packed', { from: 'none' }); check(bucket);
  const kit = put(state, 'kit'); check(kit); act(state, kit, 'pins'); check(kit);
  // Every step a timed soak goes through has its own.
  const timed = put(state, 'grain', { step: 'inoculated' });
  timed.stage = 'Prep';
  const cooks = { soaking: 'plan/grain-soak', drained: 'plan/grain-cook', cooking: 'plan/grain-cook', cooling: 'plan/grain-cool', cooled: 'plan/grain-inoculate' };
  for (const [phase, address] of Object.entries(cooks)) {
    timed.grainPrep = { phase };
    assert.equal(batchGuide(timed).rows[0][2], address, phase);
    for (const step of journeyOf(timed).steps) assert.ok(stagePage(timed, step), `${phase}: ${step.label}`);
  }
  assert.ok(seen.length >= 15, String(seen.length));
});

test('the links follow the strain, the stage and what has gone wrong', () => {
  const state = withDefaults();
  // Lion's mane has a mix of its own.
  const grain = name => { const load = put(state, 'grain', { bucket: name, step: 'inoculated' }); act(state, load, 'ready'); return row(guideFor(state, load), 'recipe')[2]; };
  assert.deepEqual([grain('O1'), grain('L1')], ['grows/recipe-oyster', 'grows/recipe-lion']);
  // While a jar cooks, a crack is what you would be looking up.
  assert.deepEqual(row(batchGuide({ method: 'Grain bag', stage: 'Prep', grainPrep: { phase: 'cooking' } }), 'fix').slice(1), ['A cracked jar', 'fix/jars-cracked']);
  // Broth is made, then given its clear days, then inoculated.
  const fresh = put(state, 'broth', { role: 'jarA' }), rested = put(state, 'broth', { role: 'jarA' }, { date: day(-R.broth.clearCheckDays - 1) });
  assert.deepEqual([guideFor(state, fresh), guideFor(state, rested)].map(guide => guide.rows[0][2]), ['starter-lab/broth', 'starter-lab/broth-inoculate']);
  // A jar past its date asks for a fresh one, each its own way.
  const old = { role: 'jarB', method: 'Liquid culture jar', stage: 'Ready' };
  assert.equal(batchGuide(old, { key: 'replace', tone: 'due' }).rows[0][2], 'plan/working-renew');
  assert.equal(batchGuide({ ...old, role: 'jarA' }, { key: 'replace', tone: 'due' }).rows[0][2], 'plan/restart');
  // A vial that won't grow goes to its own row, and says it is late.
  const plate = { role: 'restart', method: 'Agar plates', stage: 'Colonizing' };
  assert.deepEqual([batchGuide(plate, { key: 'revive', tone: 'late' }).late, row(batchGuide(plate, { key: 'revive', tone: 'late' }), 'fix')[2]], [true, 'fix/vault-norevive']);
  // Something closed has nothing left to look up, except a finished bucket, which needs emptying.
  assert.equal(batchGuide({ method: 'Liquid culture jar', role: 'jarA', stage: 'Finished' }), null);
  assert.equal(batchGuide({ method: 'Oyster bucket', stage: 'Finished' }).rows[0][2], 'bucket-plan/routine');
});

test('a vial or slant links to proving it, and to restarting from it', () => {
  const state = withDefaults();
  for (const type of ['water', 'slant']) {
    put(state, 'dishes', { role: 'cleanup' });
    const entry = { id: type, log: [], lastCheck: '', strain: 'Pearl oyster', code: 'PO1', type, count: 4, left: 4, generation: 2, banked: day(-30), location: '', notes: '' };
    const guide = vaultGuide(entry, vaultUp(entry, today)), places = guide.rows.map(([, , address]) => address);
    assert.ok(places.includes('plan/prove') && places.includes('plan/restart'), places.join());
    assert.equal(row(guide, 'why')[2], type === 'slant' ? 'culture-bank/method-slant' : 'culture-bank/method-water');
  }
});

test('each lane on the board lists its steps, and fills in the one that is next for what is on it', () => {
  const state = withDefaults(), html = () => renderPage('grows', state);
  const next = key => [...lane(html(), key).matchAll(/<a href="#([^"]+)" class="is-next">/g)].map(match => match[1]);
  for (const key of laneKeys) {
    const links = [...lane(html(), key).matchAll(/<li><a (?:class="is-more" )?href="#([^"]+)"/g)].map(match => match[1]);
    assert.ok(links.length >= 6, `${key}: ${links.join()}`);
    for (const address of links) assert.ok(guideMap.pages.includes(address), address);
    assert.deepEqual(next(key), [], `${key} is empty, so nothing on it is next`);
  }
  const grain = put(state, 'grain', { step: 'inoculated' });
  assert.deepEqual(next('grain'), ['plan/grain-shake']);
  act(state, grain, 'ready');
  assert.deepEqual(next('grain'), ['bucket-plan/mix']);
  assert.match(plain(lane(html(), 'grain')), /6 Mix in , your next step here/);
});

test('an Add form leads with how to do what it is adding, and follows what you choose', () => {
  const state = withDefaults(), lead = (what, v) => addSheet(state, what, v).body.match(/<li class="is-do"><a href="#([^"]+)"/)?.[1];
  assert.deepEqual(['clone', 'cleanup', 'restart'].map(role => lead('dishes', { role })), ['plan/clone', 'plan/cleanup', 'plan/restart']);
  assert.deepEqual([lead('broth', { role: 'jarA' }), lead('broth', { role: 'jarA', step: 'inoculated' })], ['starter-lab/broth', 'starter-lab/broth-inoculate']);
  assert.deepEqual([lead('grain', { step: 'soaking' }), lead('grain', { step: 'inoculated' })], ['plan/grain-soak', 'plan/grain-inoculate']);
  assert.deepEqual([lead('block', {}), lead('block', { step: 'packed' })], ['bucket-plan/prep', 'bucket-plan/mix']);
  assert.deepEqual([lead('vault', {}), lead('kit', {})], ['plan/bank', 'plan/kit-open']);
});
