import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { R, schedule } from '../route.js';
import { addDays, bucketMix } from '../calc.js';
import { grams, withDefaults } from '../journal.js';
import { eventsOf, growsAction, growsPage, plannerViews } from '../planner.js';
import { addKinds, addSheet, isAddKind, mixLine } from '../planner-add.js';
import { bankName, laneKeys, rangeOf, statusOf } from '../planner-model.js';
import { brothSteps, mixBar, recipeIds, recipeOut } from '../planner-recipes.js';
import { awayText, nextUp, shortDate, shortWindow } from '../planner-words.js';
import { act, add, drawer, lane, plain, put, S, tile, today, view } from './board.mjs';

const code = R.second.code, lion = R.second.name, oyster = R.parent.name;
const day = n => addDays(today, n);
const say = date => plain(shortDate(date, today)), span = (from, to) => plain(shortWindow(from, to, today));
const gap = id => schedule.find(task => task.id === id).days;
const batch = (id, method, stage, extra = {}) => ({ id, name: id, species: oyster, method, stage, started: day(-3), packed: '', pins: '', passage: null, harvests: [], ...extra });
const page = state => growsPage(state);
// The words of what comes next for a batch, as its tile has them.
const upNext = (state, grow) => { const up = nextUp(state, grow, statusOf(grow, today), today); return { ...up, line: plain(up.line) }; };
// The rows of the Today panel: [where each goes, its words].
const todayRows = html => [...(html.match(/<ul class="gp-rows">([\s\S]*?)<\/ul>/)?.[1] ?? '').matchAll(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, words]) => [href, plain(words)]);
const soon = html => [...(html.match(/<ul class="gp-soon">([\s\S]*?)<\/ul>/)?.[1] ?? '').matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)].map(([, href, words]) => [href, plain(words)]);

/* ---------- The words for dates ---------- */
test('dates read as you’d say them, a window names its month once, and none of them breaks across lines', () => {
  assert.equal(shortWindow('2027-01-05', '2027-01-12', '2027-01-01').replaceAll('\u00a0', ' '), `${say5('2027-01-05')}–\u206012`);
  assert.equal(shortWindow('2026-12-29', '2027-01-05', '2027-01-01').replaceAll('\u00a0', ' '), `${say5('2026-12-29')} –\u2060 ${say5('2027-01-05')}`);
  assert.equal(shortWindow('2027-01-05', '2027-01-05', '2027-01-01').replaceAll('\u00a0', ' '), say5('2027-01-05'));
  for (const text of [shortDate('2027-01-05', '2027-01-01'), shortWindow('2026-12-29', '2027-01-05', '2027-01-01')]) assert.ok(!text.includes(' '), 'only no-break spaces');
  assert.match(shortDate('2028-01-05', '2027-01-01'), /2028/, 'the year once it is most of a year away');
  assert.deepEqual([0, 1, -1, 5, -3, 21, 28, 120].map(n => awayText(addDays('2027-01-01', n), '2027-01-01')), ['today', 'tomorrow', 'yesterday', 'in 5 days', '3 days ago', 'in 3 weeks', 'in 4 weeks', 'in 4 months']);
});
function say5(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }

/* ---------- The board ---------- */
test('an empty board says how to start and shows the route’s first step in each lane, ready to add', () => {
  const html = page(withDefaults());
  assert.ok(html.includes('Nothing on the board yet. Tap <a href="#grows/add">＋ Add</a>'));
  assert.doesNotMatch(html, /class="gp-tile/);
  const ghosts = laneKeys.map(key => [key, lane(html, key).match(/<a class="gp-ghost" href="#grows\/add-(\w+)"/)?.[1], plain(lane(html, key).match(/<a class="gp-ghost"[\s\S]*?<\/a>/)?.[0] ?? '')]);
  assert.deepEqual(ghosts.map(([key, what]) => [key, what]), [['vault', 'vault'], ['dishes', 'dishes'], ['broth', 'broth'], ['grain', 'grain'], ['blocks', 'block'], ['fruiting', 'kit']]);
  assert.deepEqual(ghosts.map(([, , words]) => words), ['The vault', 'Clone plates', 'Broth for Jar A', 'Grain for O1', 'Bucket O1', `${oyster} kit`].map(name => `${name} Next on the route ＋ Add`));
  // Each lane counts what is in it, has its own ＋, and is a tap away on a phone.
  for (const key of laneKeys) {
    assert.match(lane(html, key), /<b class="gp-count" aria-label="0 here">0<\/b>/, key);
    assert.ok(html.includes(`<a href="#grows/lane-${key}">`), key);
  }
  assert.ok(growsAction.includes('href="#grows/add"'));
});

test('every container is on the board under its label, in the lane for what it is, with its stage, its day and what comes next', () => {
  const state = withDefaults();
  const kit = put(state, 'kit', {}, { date: day(-13) });
  const clone = put(state, 'dishes', {}, { date: day(-2), count: '2' });
  const grain = put(state, 'grain', { step: 'inoculated' }, { date: day(-4), count: '2' });
  const o1 = put(state, 'block', { step: 'packed' }, { date: day(-12), source: 'none' });
  const html = page(state);
  const where = grow => laneKeys.filter(key => lane(html, key).includes(`id="batch-${grow.id}"`));
  assert.deepEqual([kit, clone, grain, o1].map(where), [['fruiting'], ['dishes'], ['grain'], ['blocks']]);
  const words = grow => plain(tile(html, grow.id));
  // Dishes: both labels, the culture, how long and since when, and when to transfer.
  assert.match(tile(html, clone.id), /<b class="gp-tag">PL1<\/b>[\s\S]*<b class="gp-tag">PL2<\/b>/);
  for (const part of ['Growing', 'Clone plates', `${R.parent.code} · P1 · ${oyster}`, `Day 2 cloned ${say(day(-2))}`, `Transfer about ${say(day(gap('cleanup') - 2))} in ${gap('cleanup') - 2} days`, '2 dishes, labeled PL1, PL2']) assert.ok(words(clone).includes(part), `${part} | ${words(clone)}`);
  // Grain: when it was inoculated, when to shake it, and when it can be mixed in.
  const [shakeFrom, shakeTo] = R.grain.shakeDays.map(n => day(n - 4)), [whiteFrom, whiteTo] = rangeOf(R.grain.weeks).map(n => day(7 * n - 4));
  for (const part of [`Day 4 inoculated ${say(day(-4))}`, `Shake ${span(shakeFrom, shakeTo)}`, `Mix in ${span(whiteFrom, whiteTo)}`, 'labeled GR1, GR2, Control']) assert.ok(words(grain).includes(part), `${part} | ${words(grain)}`);
  // A bucket: how long since its spawn went in, and its first pick.
  assert.ok(words(o1).includes(`Day 12 spawn mixed in ${say(day(-12))}`), words(o1));
  assert.ok(words(o1).includes(`First pick ${span(...S.flushWeeks[0].map(n => day(7 * n - 12)))}`), words(o1));
  for (const grow of [clone, grain, o1]) assert.match(tile(html, grow.id), /<span class="gp-bar/, `${grow.name} has its bar`);
  // The kit is late or due by its booklet, and says so in a word as well as a color.
  assert.match(tile(html, kit.id), /<span class="gp-flag is-(?:late|due)"><span>Waiting for pins<\/span><b>(?:Late|Now)<\/b><\/span>/);
  // Finished or lost, it leaves the board for History.
  act(state, o1, 'lost', { cause: 'Green mold' });
  const after = page(state);
  assert.ok(!view(after, 'board').includes(`id="batch-${o1.id}"`) && view(after, 'history').includes(`id="batch-${o1.id}"`));
  assert.match(plain(tile(after, o1.id)), /^Lost O1 O1 .*Lost to green mold/);
});

test('a dashed row is the next step of the route: ready to start once what it waits on is, else about when that will be', () => {
  const state = withDefaults();
  const ghost = key => plain(lane(page(state), key).match(/<a class="gp-ghost"[\s\S]*?<\/a>/)?.[0] ?? '');
  const preset = key => JSON.parse((lane(page(state), key).match(/data-add="([^"]*)"/)?.[1] ?? 'null').replaceAll('&quot;', '"'));
  put(state, 'kit');
  const clone = put(state, 'dishes', {}, { date: day(-1) });
  assert.equal(ghost('dishes'), `Clean-up plates About ${say(day(gap('cleanup') - 1))} ＋ Add`);
  act(state, clone, 'ready');
  assert.equal(ghost('dishes'), 'Clean-up plates Ready to start ＋ Add');
  assert.deepEqual(preset('dishes'), { role: 'cleanup' });
  // With grain under way for a bucket, the bucket's own row says when; with it white, the row opens at the mixing.
  const grain = put(state, 'grain', { step: 'inoculated' });
  assert.equal(ghost('blocks'), `Bucket O1 About ${say(day(7 * rangeOf(R.grain.weeks)[0]))} ＋ Add`);
  assert.equal(ghost('grain'), 'Grain for O2 Next on the route ＋ Add');
  act(state, grain, 'ready');
  assert.equal(ghost('blocks'), 'Bucket O1 Ready to start ＋ Add');
  assert.deepEqual(preset('blocks'), { bucket: 'O1', step: 'packed', source: grain.id });
  // The second culture waits behind the first, one row a lane.
  assert.equal((page(state).match(/class="gp-ghost"/g) ?? []).length, laneKeys.length);
});

test('a vault shows every tube under its number, the ones used faded, how many are left and when to check it', () => {
  const state = withDefaults();
  const { id } = add(state, 'vault', {}, { source: 'none', date: day(-20) }), [vials, slants] = state.bank;
  put(state, 'dishes', { role: 'restart', source: vials.id, tube: 7 });
  const html = tile(page(state), id);
  assert.deepEqual([...html.matchAll(/<b>(W\d\d)<\/b>/g)].map(match => match[1]), Array.from({ length: R.bank.vials }, (_, i) => `W${String(i + 1).padStart(2, '0')}`));
  assert.match(html, /<span class="is-used"><svg[\s\S]*?<\/svg><b>W07<\/b>/);
  assert.equal((html.match(/<span class="is-used">/g) ?? []).length, 1);
  assert.ok(plain(html).includes(`${R.bank.vials - 1} of ${R.bank.vials} left banked ${say(day(-20))}`));
  assert.ok(plain(tile(page(state), `vault-${slants.id}`)).includes(`${R.bank.slants} of ${R.bank.slants} left`));
  // Never checked, it asks to be proven on the run sheet's day, and both entries at one sitting.
  const proof = addDays(day(-20), gap('prove'));
  assert.ok(plain(html).includes(proof <= today ? 'Plate one to prove it' : `Prove it about ${say(proof)}`));
  vials.banked = slants.banked = day(-gap('prove'));
  const rows = todayRows(page(state)).filter(([href]) => href.startsWith('#grows/vault-'));
  assert.deepEqual(rows, [[`#grows/vault-${vials.id}`, `Prove the ${R.parent.code} vault ${bankName(vials)} Plate one from each and see that they grow clean. Now`]]);
  // A bank of hundreds shows its first tubes and counts the rest.
  vials.count = vials.left = 120;
  assert.ok(tile(page(state), id).includes('+80'));
});

/* ---------- What needs you today ---------- */
test('Today lists what is late, then what is due, then the daily misting, and what comes next below', () => {
  const state = withDefaults({ version: 1, grows: [
    batch('O2', 'Oyster bucket', 'Pinning', { packed: day(-7 * S.flushWeeks[0][0]), pins: day(-1), started: day(-40) }),
    batch('quiet', 'Grain bag', 'Colonizing', { started: today }),
    batch('late-kit', 'Ready-to-fruit kit', 'Pinning', { started: day(-(R.kit.pinDays[1] + 1)) }),
    batch('resting', 'Oyster bucket', 'Resting', { name: 'O1', packed: day(-60), pins: day(-40), started: day(-80), harvests: [{ id: 'h', date: day(-1), weight: 300, flush: 1 }] })
  ] });
  const html = page(state), rows = todayRows(html);
  assert.equal(rows[0][0], '#grows/late-kit');
  assert.match(rows[0][1], /^Look for pins on the kit .* Late$/);
  const order = rows.map(([href]) => href.slice('#grows/'.length));
  assert.ok(order.indexOf('O2') > 0 && !order.includes('quiet'), order.join(', '));
  assert.match(html, new RegExp(`<h2 id="gp-today-title">${rows.length} things to do today</h2>`));
  assert.match(plain(html), /Coming up .* Shake the grain once in 7 days/);
  assert.ok(soon(html).every(([href]) => !order.includes(href.slice('#grows/'.length))), 'nothing listed twice');
  // A batch asks for one thing at a time: each has one row.
  assert.equal(new Set(order).size, order.length);
  // Nothing to do says so, and one thing is a thing.
  const calm = withDefaults({ version: 1, grows: [batch('quiet', 'Grain bag', 'Colonizing', { started: today })] });
  assert.ok(page(calm).includes('Nothing needs you today.'));
  const one = withDefaults({ version: 1, grows: [batch('g', 'Grain bag', 'Ready', { ready: today })] });
  assert.match(page(one), /1 thing to do today/);
});

test('what waits on you has no date to be late for: broth to check, a cooled bucket or jar, grown dishes and white grain', () => {
  const state = withDefaults(), line = grow => { const up = upNext(state, grow); return [up.line, up.tone]; };
  const jarA = put(state, 'broth', { role: 'jarA' }, { date: day(-R.broth.clearCheckDays) });
  assert.deepEqual(line(jarA), [`Inoculate about ${say(today)}`, 'due']);
  const o1 = put(state, 'block');
  assert.deepEqual(line(o1), ['Mix in spawn once cool', ''], 'not on the day it was heated');
  o1.prepared = o1.started = day(-1);
  assert.deepEqual(line(o1), ['Mix in spawn once cool', 'due']);
  const grain = put(state, 'grain', { bucket: 'O2', step: 'prep' }, { date: day(-1) });
  assert.deepEqual(line(grain), ['Inoculate once cool', 'due']);
  assert.match(plain(upNext(state, grain).check), new RegExp(`${R.syringeDay.grainMl} mL of Jar B a jar`));
  const clone = put(state, 'dishes', { role: 'clone' }, { date: day(-7), source: 'none' });
  act(state, clone, 'ready');
  assert.deepEqual(line(clone), ['Transfer it now', 'due']);
  const cleanup = put(state, 'dishes', { role: 'cleanup' }, { date: day(-7) });
  assert.deepEqual(line(clone), ['Kept as a spare', '']);
  act(state, cleanup, 'ready');
  assert.deepEqual(line(cleanup), ['Bank it now', 'due']);
  add(state, 'vault');
  assert.deepEqual(line(cleanup), ['Ready to use', ''], 'banked, with a Jar A already on the board');
  // White grain goes to the bucket it was made for, and once that one is running on other spawn, to any.
  act(state, grain, 'inoculated', { from: 'none' });
  act(state, grain, 'ready');
  assert.deepEqual(line(grain), ['Mix into O2', 'due']);
  put(state, 'block', { bucket: 'O2', step: 'packed' }, { source: 'none' });
  assert.deepEqual(line(grain), ['Mix it in', 'due']);
});

test('everything of the second culture’s names its own jars, dishes and vault', () => {
  const state = withDefaults(), own = { strain: lion };
  const clone = put(state, 'dishes', own, { role: 'clone', date: day(-8) });
  act(state, clone, 'ready');
  const cleanup = put(state, 'dishes', own, { date: day(-7) });
  act(state, cleanup, 'ready');
  assert.equal(upNext(state, cleanup).todo, `Bank the ${code} vault and start ${code} Jar A`);
  add(state, 'vault', own);
  assert.equal(upNext(state, cleanup).line, `Start ${code} Jar A`);
  const jarA = put(state, 'broth', { ...own, role: 'jarA' });
  assert.ok(plain(drawer(state, jarA).body).includes(`A square from the ${code} clean-up plate, or from the ${code} restart plate.`));
  act(state, jarA, 'inoculated');
  act(state, jarA, 'ready');
  assert.equal(upNext(state, jarA).line, `Make ${code} Jar B`);
  assert.ok(plain(drawer(state, jarA).body).includes(`Start ${code} Jar B`));
  const jarB = put(state, 'broth', own);
  assert.equal(jarB.name, `${code} Jar B`);
  assert.ok(plain(drawer(state, jarB).body).includes(`A few mL of ${code} Jar A.`));
  const grain = put(state, 'grain', { ...own, step: 'prep' });
  assert.ok(plain(drawer(state, grain).body).includes(`${R.syringeDay.grainMl} mL of ${code} Jar B into each jar.`));
  // Its kit comes with its own instructions, so the planner has no dates for it.
  const kit = put(state, 'kit', own);
  assert.deepEqual([upNext(state, kit).line, upNext(state, kit).date], ['Go by its instructions', '']);
});

/* ---------- Calendar, recipes, history ---------- */
test('the calendar has six weeks from this one, a picture on each day something opens, and the same things listed by week', () => {
  const state = withDefaults();
  const clone = put(state, 'dishes', {}, { date: today });
  const grain = put(state, 'grain', { step: 'inoculated' });
  const html = view(page(state), 'calendar'), opens = day(gap('cleanup'));
  assert.equal((html.match(/<td\b/g) ?? []).length, 42);
  assert.equal((html.match(/aria-current="date"/g) ?? []).length, 1);
  assert.match(html, new RegExp(`<a href="#grows/day-${opens}" aria-label="[^"]*Move a clean piece to a new dish`));
  assert.ok(html.includes(`id="batch-day-${opens}"`), 'the day it links to is in the list');
  for (const [, anchor] of html.matchAll(/href="#grows\/(day-[^"]+)"/g)) assert.ok(html.includes(`id="batch-${anchor}"`), anchor);
  const list = plain(html.slice(html.indexOf('</table>')));
  assert.match(list, /This week|Next week/);
  assert.ok(list.includes('Shake the grain once') && list.includes('Mix the grain in once it’s fully white'));
  assert.ok(eventsOf(state, today).every(event => [clone.id, grain.id].some(id => event.href === `#grows/${id}`)));
  assert.ok(view(page(withDefaults()), 'calendar').includes('Nothing dated yet.'));
  // A date you planned yourself is on it too.
  const o1 = put(state, 'block', { step: 'packed' }, { source: 'none' });
  o1.expected = day(9);
  assert.ok(eventsOf(state, today).some(event => event.title === 'Pick O1' && event.from === day(9)));
});

test('each recipe has its ratio, a size to change and its steps, worked out by the handbook’s numbers', () => {
  const html = view(page(withDefaults()), 'recipes');
  assert.deepEqual(recipeIds, ['oyster', 'lion', 'grain', 'agar', 'broth', 'vault']);
  for (const id of recipeIds) {
    const card = html.match(new RegExp(`<section class="gp-recipe" id="batch-recipe-${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
    assert.match(card, /<form data-tool="recipe" data-recipe="\w+"><label>/, id);
    assert.ok((card.match(/<ol class="gp-steps">([\s\S]*?)<\/ol>/)?.[1].match(/<li>/g) ?? []).length >= 3, id);
    assert.match(card, /<p class="gp-more-link"><a href="#/, id);
  }
  for (const [id, species] of [['oyster', S.oyster], ['lion', S.lion]]) {
    const mix = bucketMix({ pelletsG: 2000, spawnPercent: species.spawnPercent }), words = plain(recipeOut(id, '2000'));
    for (const amount of [mix.pelletsG, mix.waterG, mix.spawnG, mix.totalG]) assert.ok(words.includes(grams(Math.round(amount))), `${id} ${amount}`);
  }
  assert.ok(plain(recipeOut('broth', '200')).includes(`${200 * R.broth.maltPercent / 100} g`));
  for (const bad of ['', '0', 'many', '-5', '1e9']) assert.match(recipeOut('oyster', bad), /enter a number from/, bad);
  assert.equal(mixBar([['dry', 'Pellets', 0]], 'Nothing'), '');
});

test('History has what is finished, used up and lost, newest first, with what each gave and the totals', () => {
  const state = withDefaults({ version: 1, grows: [
    batch('done', 'Oyster bucket', 'Finished', { name: 'O1', closed: day(-3), started: day(-80), packed: day(-70), cost: 10, harvests: [{ id: 'a', date: day(-40), weight: 400, flush: 1 }, { id: 'b', date: day(-20), weight: 200, flush: 2 }] }),
    batch('gone', 'Grain bag', 'Lost', { closed: day(-1), loss: 'Green mold' }),
    batch('used', 'Agar plates', 'Finished', { closed: day(-2), role: 'clone' })
  ] });
  const html = view(page(state), 'history');
  assert.deepEqual([...html.matchAll(/<a class="gp-tile is-closed" id="batch-([^"]+)"/g)].map(match => match[1]), ['gone', 'used', 'done']);
  assert.ok(plain(tile(html, 'done')).includes(`${grams(600)} in 2 flushes`));
  assert.ok(plain(html).includes(`Picked so far ${grams(600)} Finished 2 Lost 1`));
  assert.ok(view(page(withDefaults()), 'history').includes('Whatever you finish, use up or lose moves here'));
});

/* ---------- The drawer ---------- */
test('a batch’s drawer leads with where it stands, how to do its stage and one thing to do, then its stages, labels, dates, recipe and history', () => {
  const state = withDefaults(), grain = put(state, 'grain', { step: 'inoculated' }, { date: day(-7), count: '2' });
  const sheet = drawer(state, grain), body = sheet.body;
  assert.deepEqual([sheet.kicker, sheet.title], ['Grain spawn · Colonizing', grain.name]);
  assert.match(plain(body), /Day 7 since inoculating/);
  // One button leads: shaking it, on its day.
  assert.equal((body.match(/class="gp-move is-primary"/g) ?? []).length, 1);
  assert.match(body, /<form class="gp-move is-primary" data-form="move" data-id="[^"]+" data-action="shaken">/);
  // Each step has the day it happened, today unless you change it, and never before it was inoculated.
  assert.ok(body.includes(`<input type="date" name="date" value="${today}" min="${day(-7)}" max="${today}" required`));
  const parts = ['class="gp-sum', 'class="gp-guide"', 'class="gp-do"', 'class="gp-stages"', '<h3>Look for</h3>', '<h3>Labels ', '<h3>Timeline</h3>', 'Recipe and weights', 'Where it came from', 'Edit, notes or delete'];
  const places = parts.map(part => body.indexOf(part));
  assert.ok(places.every(place => place >= 0), JSON.stringify(places));
  assert.deepEqual(places, [...places].sort((a, b) => a - b));
  assert.match(body, /<li aria-current="step"><a href="#plan\/grain-shake"><span[\s\S]*?<\/span><span>Colonizing<\/span><\/a><\/li>/);
  // How each one is doing, and a box for what you wrote on it, with a label you could write showing faintly.
  assert.deepEqual([...body.matchAll(/<b class="gp-tag">([^<]+)<\/b><select data-unit="(\d)"[\s\S]*?<\/select><input data-own="(\d)"/g)].map(match => match.slice(1)), [['GR1', '1', '1'], ['GR2', '2', '2'], ['Control', '0', '0']]);
  assert.ok(body.includes(`placeholder="${R.parent.code} · GR1 · ${day(-7)}" value=""`), 'the guide’s own label');
  // Shaken, the next thing leads; white, mixing it in does.
  act(state, grain, 'shaken');
  assert.match(drawer(state, grain).body, /<form class="gp-move is-primary"[^>]* data-action="ready">/);
  act(state, grain, 'ready');
  assert.match(drawer(state, grain).body, /<a class="gp-go button" href="#grows\/add-block" data-add="[^"]*">Mix it into O1<\/a>/);
  // Closed, there is nothing left to do but undo it or fix its record.
  act(state, grain, 'finish');
  const closed = drawer(state, grain);
  assert.equal(closed.kicker, 'History');
  assert.doesNotMatch(closed.body, /data-form="move"|gp-stages|<h3>Timeline/);
  assert.match(closed.body, /data-grow-undo="[^"]+">Undo: used up</);
  assert.match(closed.body, /data-remove-grow=/);
});

test('ready grain points to the bucket it was made for, whatever else is waiting for spawn', () => {
  const state = withDefaults();
  const o2 = put(state, 'block', { bucket: 'O2' });
  const grain = put(state, 'grain', { bucket: 'O1', step: 'inoculated' });
  act(state, grain, 'ready');
  const lead = () => plain(drawer(state, grain).body.match(/<a class="gp-go button"[\s\S]*?<\/a>/)?.[0] ?? '');
  assert.equal(lead(), 'Mix it into O1', 'its pellets aren’t heated yet, so it opens the form for O1');
  assert.ok(drawer(state, grain).body.includes('Heat the pellets first'));
  const o1 = put(state, 'block', { bucket: 'O1' });
  assert.ok(drawer(state, grain).body.includes(`<a class="gp-go button" href="#grows/${o1.id}">Mix it into O1</a>`));
  // O1 took other spawn: this load can go into the one still waiting.
  act(state, o1, 'packed', { from: 'none' });
  assert.ok(drawer(state, grain).body.includes(`<a class="gp-go button" href="#grows/${o2.id}">Mix it into O2</a>`));
  act(state, o2, 'packed', { from: 'none' });
  assert.equal(lead(), 'Mix it into a bucket or bag');
  assert.equal(addSheet(state, 'block', { step: 'packed', source: grain.id }).body.includes('is already on the board'), false);
});

test('mixing in offers the grain made for it first, says when that uses it up, and lets you say it came from elsewhere', () => {
  const state = withDefaults(), o1 = put(state, 'block');
  const grain = put(state, 'grain', { bucket: 'O1', step: 'inoculated' });
  put(state, 'broth', { role: 'jarB', step: 'inoculated' });
  const form = drawer(state, o1).body.match(/<form class="gp-move is-primary" data-form="move"[\s\S]*?<\/form>/)?.[0] ?? '';
  assert.match(form, /data-action="packed"/);
  const options = [...form.matchAll(/<option value="([^"]+)"( data-grain)?( selected)?>([^<]+)/g)].map(match => match.slice(1));
  assert.deepEqual(options[0].slice(0, 3), [grain.id, ' data-grain', ' selected']);
  assert.equal(options[1][1], undefined, 'a jar of liquid culture isn’t used up by it');
  assert.deepEqual([options.at(-1)[0], options.at(-1)[3]], ['none', 'Not on the board']);
  assert.match(form, /<label class="gp-check gp-if-grain"><input type="checkbox" name="used" checked> <span>That used up the grain<\/span>/);
  assert.ok(plain(drawer(state, o1).body).includes(`${grams(bucketMix({ spawnPercent: S.oyster.spawnPercent }).spawnG)} of fully white grain`));
});

test('while it fruits, the form for a pick is on top, with its targets, and every pick can be taken off', () => {
  const state = withDefaults({ version: 1, grows: [batch('o', 'Oyster bucket', 'Fruiting', { name: 'O1', packed: day(-40), pins: day(-14), started: day(-60), dry: 1000, harvests: [{ id: 'h1', date: day(-9), weight: 410, flush: 1, note: 'Big ones' }] })] });
  const [o1] = state.grows, body = drawer(state, o1).body;
  assert.ok(body.indexOf('<h3>Harvest</h3>') < body.indexOf('class="gp-stages"'));
  assert.doesNotMatch(body, /class="gp-move is-primary"/, 'logging the pick leads');
  assert.match(body, /<form class="gp-pickform" data-form="harvest" data-id="o">/);
  assert.match(body, /name="flush"[^>]* value="2"/, 'nine days on, it is the next flush');
  const words = plain(body);
  assert.ok(words.includes(`Flush 1 ${grams(410)} of ${S.oyster.firstG[0]}–${grams(S.oyster.firstG[1])}`), words.slice(0, 600));
  assert.ok(words.includes('41% biological efficiency') && words.includes('Big ones'));
  assert.match(body, /data-remove-flush="h1" data-id="o"/);
  // Lion's mane has its own cue for when to pick.
  const l1 = batch('l', 'Lion’s mane bucket', 'Pinning', { name: 'L1', species: lion, packed: day(-7 * S.flushWeeks[0][0]), pins: today });
  assert.match(upNext(state, l1).check, /before its spines yellow/);
});

test('something late says so, and where to look for why', () => {
  const kit = batch('k', 'Ready-to-fruit kit', 'Pinning', { name: 'Kit', started: day(-(R.kit.pinDays[1] + 1)) });
  const state = withDefaults({ version: 1, grows: [kit] }), body = drawer(state, kit).body;
  assert.match(plain(body), new RegExp(`Late Pins due by ${say(day(-1))}`));
  assert.match(body, /<li class="is-fix is-late"><a href="#fix\/fruiting"><small>Not going to plan\?<\/small>/);
  const plate = batch('p', 'Agar plates', 'Colonizing', { role: 'restart', started: day(-7 * R.bank.reviveWeeks) });
  assert.match(drawer(state, plate).body, /<a href="#fix\/vault-norevive">/);
});

test('a vault’s drawer lets you pick a tube to plate, use or put back, and log its checks', () => {
  const state = withDefaults();
  add(state, 'vault', {}, { source: 'none' });
  const [vials] = state.bank, sheet = drawer(state, vials);
  assert.equal(sheet.title, `${R.parent.code} vault vials`);
  assert.equal((sheet.body.match(/type="radio" name="n"/g) ?? []).length, R.bank.vials);
  assert.match(sheet.body, /name="n" value="1" checked>/, 'the lowest number left');
  for (const action of ['plate', 'used', 'lost', 'back']) assert.ok(sheet.body.includes(`name="action" value="${action}"`), action);
  for (const action of ['check-pass', 'check-fail']) assert.ok(sheet.body.includes(`data-bank-action="${action}"`), action);
  assert.ok(sheet.body.includes(`placeholder="${R.parent.code} P2 W01 ${today.slice(5, 7)}/${today.slice(8)}/${today.slice(2, 4)}" value="" aria-label="What you wrote on W01"`), 'what you could write on it');
  assert.ok(sheet.body.includes('data-vault-undo='));
  put(state, 'dishes', { role: 'restart', source: vials.id, tube: 1 });
  const after = drawer(state, vials).body;
  assert.match(after, /name="n" value="1" data-out>/);
  assert.match(after, /name="n" value="2" checked>/);
});

/* ---------- The Add sheet ---------- */
test('the Add sheet shows a picture for each kind, and each form starts filled in', () => {
  const state = withDefaults(), picker = addSheet(state);
  assert.deepEqual([...picker.body.matchAll(/href="#grows\/add-(\w+)"/g)].map(match => match[1]), addKinds.map(([key]) => key));
  assert.equal((picker.body.match(/<svg class="sg-icon"/g) ?? []).length, addKinds.length);
  assert.equal(addSheet(state, 'nonsense').title, picker.title);
  assert.ok(!isAddKind('nonsense') && isAddKind('dishes'));
  for (const [key, , , , title] of addKinds) {
    const sheet = addSheet(state, key);
    assert.equal(sheet.title, title);
    assert.match(sheet.kicker, /href="#grows\/add"/, 'a way back to the pictures');
    if (key === 'other') { assert.match(sheet.body, /data-form="grow"/); continue; }
    assert.match(sheet.body, new RegExp(`<form class="gp-form" data-form="add" data-what="${key}"><input type="hidden" name="what" value="${key}">`));
    if (key === 'grain') assert.match(sheet.body, /type="datetime-local" name="soakAt"/);
    else assert.ok(sheet.body.includes(`type="date" name="date" required max="${today}" value="${today}"`), key);
    // Every set of choices has exactly one picked.
    for (const [set] of sheet.body.matchAll(/<fieldset class="gp-choices[\s\S]*?<\/fieldset>/g)) assert.equal((set.match(/ checked>/g) ?? []).length, 1, `${key}: ${plain(set)}`);
  }
  // From a vial it offers which tube; for a strain of your own, the name you typed stays.
  add(state, 'vault', {}, { source: 'none' });
  const plate = addSheet(state, 'dishes', { role: 'restart', source: state.bank[0].id, tube: 3 }).body;
  assert.match(plate, /<select name="tube">[\s\S]*<option value="3" selected>W03<\/option>/);
  const blue = addSheet(state, 'dishes', {}, { what: 'dishes', role: '', count: 1, date: today, strain: 'other', strainOther: 'Blue <b>oyster', source: 'none' }).body;
  assert.ok(blue.includes('value="Blue &lt;b&gt;oyster"') && !blue.includes('Blue <b>oyster'));
  // A bucket's mix follows the pellets you type and the species.
  assert.ok(plain(mixLine({ dry: '2000', strain: lion })).includes(`${grams(2000)} pellets, ${grams(3000)} water`));
  assert.ok(mixLine({ dry: '', strain: oyster }).includes(`(${S.oyster.spawnPercent}%)`));
});

test('the broth row says when to make it by: its clear days before the vault is banked and the culture goes in', () => {
  const state = withDefaults(), row = key => plain(lane(page(state), key).match(/<a class="gp-ghost"[\s\S]*?<\/a>/)?.[0] ?? '');
  const plates = put(state, 'dishes', { role: 'cleanup' }, { date: day(-1) });
  const bank = gap('bank') - 1;
  assert.equal(row('vault'), `The vault About ${say(day(bank))} ＋ Add`);
  assert.equal(row('broth'), `Broth for Jar A Make it by ${say(day(bank - R.broth.clearCheckDays))} ＋ Add`);
  assert.match(lane(page(state), 'broth'), /data-add="{&quot;role&quot;:&quot;jarA&quot;}"/, 'its form opens on Jar A');
  plates.started = day(R.broth.clearCheckDays - gap('bank'));
  assert.equal(row('broth'), 'Broth for Jar A Ready to start ＋ Add');
});

test('the Liquid culture lane has what goes in each broth jar and in the pot under it, with or without one on it, and a link to the steps', () => {
  const state = withDefaults();
  for (const start of [() => {}, () => put(state, 'broth', { role: 'jarA' })]) {
    start();
    const html = page(state), words = plain(lane(html, 'broth'));
    for (const [name, job, jar] of [['Jar A', 'The parent jar: only starts Jar B', R.broth.jarA], ['Jar B', 'The working jar: feeds your grain', R.broth.jarB]]) assert.ok(words.includes(`${name} ${job} ${jar.waterMl} mL ${jar.maltG} g`), words);
    assert.match(words, /Distilled water Light dry malt extract/);
    assert.ok(words.includes(`Water in the Instant Pot, under the rack 8-quart ${R.pot.big.waterMl} mL 6-quart ${R.pot.waterMl} mL`), words);
    assert.match(lane(html, 'broth'), /<a href="#grows\/recipe-broth">How to make it<\/a> <a href="#fix\/jars-cracked">If a jar cracks<\/a>/);
    assert.equal(html.match(/class="gp-jars"/g).length, 1);
  }
});

// A US quart is 946 mL, and the plan's jar is given in ounces of 29.57 mL.
test('the board and the recipe say why there are two broth jars, and that so little broth is enough', () => {
  const { jarA, jarB, jarOz, maltPercent } = R.broth, html = page(withDefaults());
  for (const part of [lane(html, 'broth'), html.split('id="batch-recipe-broth"')[1].split('</section>')[0]]) {
    const words = plain(part);
    assert.match(words, /Jar A is your backup: it starts a new Jar B if that one goes bad\./);
    assert.ok(words.includes(`Both are ${maltPercent}% malt, so the extra ${jarB.waterMl - jarA.waterMl} mL in Jar B doesn’t matter.`), words);
    assert.ok(words.includes(`just under half of a ${jarOz} oz jar, or under a quarter of a quart jar`), words);
  }
  for (const { waterMl, maltG } of [jarA, jarB]) {
    const ofPlanJar = waterMl / (jarOz * 29.57), ofQuart = waterMl / 946;
    assert.ok(ofPlanJar > 0.4 && ofPlanJar < 0.5, `${waterMl} mL is ${ofPlanJar} of the plan’s jar`);
    assert.ok(ofQuart > 0.2 && ofQuart < 0.25, `${waterMl} mL is ${ofQuart} of a quart jar`);
    assert.equal(Math.round(100 * maltG / waterMl), maltPercent, 'the same strength');
  }
});

test('a broth jar leads with its recipe until its clear days are up, and then with the step to record', () => {
  const order = jar => { const { body } = drawer(state, jar); return [body.indexOf('<h3>Recipe</h3>'), body.indexOf('class="gp-do"')]; };
  const state = withDefaults(), fresh = put(state, 'broth', { role: 'jarA' }), waited = put(state, 'broth', {}, { date: day(-R.broth.clearCheckDays) });
  const [recipe, step] = order(fresh), [later, first] = order(waited);
  assert.ok(recipe > 0 && recipe < step, 'made today');
  assert.ok(first > 0 && first < later, 'clear long enough to use');
  for (const jar of [fresh, waited]) assert.equal(drawer(state, jar).body.split('data-prep="mix"').length, 2, 'the recipe is there once');
  assert.ok(plain(drawer(state, fresh).body).includes(`Stir ${R.broth.jarA.maltG} g of light malt into ${R.broth.jarA.waterMl} mL of distilled water`));
});

test('the broth form shows the selected role’s recipe and the same picker is available in a prepped jar', () => {
  const state = withDefaults({ bank: [{
    id: 'bank', type: 'water', code: R.parent.code, strain: oyster, generation: 2, banked: day(-20),
    count: 2, left: 1, log: [], labels: { 2: 'Fridge vial 2' }
  }], grows: [
    batch('working', 'Liquid culture jar', 'Ready', { role: 'jarB' }),
    batch('dishes', 'Agar plates', 'Ready', { count: 2 }),
    batch('spawn', 'Grain bag', 'Ready')
  ] });
  const opening = addSheet(state, 'broth').body;
  assert.match(opening, /name="role" value="jarB" checked/);
  assert.ok(plain(opening).includes(`${R.broth.jarB.waterMl} mL distilled water + ${R.broth.jarB.maltG} g light dry malt extract`));
  assert.ok(plain(addSheet(state, 'broth', { role: 'jarA' }).body).includes(`${R.broth.jarA.waterMl} mL distilled water + ${R.broth.jarA.maltG} g light dry malt extract`));
  for (const step of brothSteps) assert.ok(plain(opening).includes(plain(step)) && plain(view(page(state), 'recipes')).includes(plain(step)), step);
  const inoculated = addSheet(state, 'broth', { step: 'inoculated', source: 'bank:2' }).body;
  assert.doesNotMatch(inoculated, /class="gp-steps"/, 'a jar with culture in it is past making');
  assert.match(inoculated, /value="bank:2" selected>[^<]*Fridge vial 2/);
  const prep = put(state, 'broth');
  const move = drawer(state, prep).body.match(/<select name="from">[\s\S]*?<\/select>/)?.[0];
  for (const form of [inoculated, move]) {
    for (const source of ['working', 'dishes:2', 'spawn', 'bank:1', 'bank:2']) assert.match(form, new RegExp(`value="${source}"`));
  }
  assert.doesNotMatch(move, new RegExp(`value="${prep.id}"`));
});

/* ---------- The page as a whole ---------- */
test('names and notes you type are shown as text, on the board, in a drawer and in the Add sheet', () => {
  const nasty = '<img src=x onerror=alert(1)>"\'&';
  const state = withDefaults({ version: 1, grows: [
    batch('a', 'Oyster bucket', 'Fruiting', { name: nasty, species: nasty, notes: nasty, culture: nasty, packed: day(-30), pins: day(-5), labels: { 1: nasty }, harvests: [{ id: 'h', date: today, weight: 5, note: nasty }] }),
    batch('b', 'Grain bag', 'Ready', { name: nasty, species: nasty, source: 'p', sourceUnit: 2, bucket: nasty, count: 2, labels: { 1: nasty, 2: '<img>' } }), batch('c', 'Agar plates', 'Lost', { name: nasty, loss: nasty, labels: { 1: nasty } }),
    batch('p', 'Agar plates', 'Ready', { name: nasty, species: nasty, count: 3, labels: { 1: nasty, 2: nasty, 3: '<img>' } }), batch('w', 'Oyster bucket', 'Prep', { name: 'O2', species: nasty })
  ], bank: [{ id: 'v', log: [{ date: today, text: nasty }], strain: nasty, code: nasty, type: 'water', count: 2, left: 1, generation: 2, banked: today, location: nasty, notes: nasty, lastCheck: '', source: 'p', sourceUnit: 1, labels: { 1: nasty, 2: '<img>' } }] });
  const html = [page(state), ...state.grows.map(grow => { const { kicker, title, body } = drawer(state, grow); return kicker + title + body; }), Object.values(drawer(state, state.bank[0])).join(''), ...addKinds.map(([key]) => addSheet(state, key).body)];
  for (const text of html) assert.ok(!text.includes('<img'), text.slice(Math.max(0, text.indexOf('<img') - 120), text.indexOf('<img') + 40));
});

test('no two things on the page share an id, and every link inside the planner has somewhere to land', () => {
  const state = withDefaults();
  put(state, 'kit', {}, { date: day(-12) });
  const clone = put(state, 'dishes', {}, { date: day(-8) });
  act(state, clone, 'ready');
  put(state, 'dishes');
  add(state, 'vault');
  put(state, 'broth');
  const grain = put(state, 'grain', { step: 'inoculated' });
  put(state, 'block', { step: 'packed' }, { source: 'none' });
  act(state, grain, 'lost');
  const html = page(state), ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, ids.filter((id, i) => ids.indexOf(id) !== i).join(', '));
  for (const [, anchor] of html.matchAll(/href="#grows\/([^"]+)"/g)) assert.ok(anchor.startsWith('add') ? anchor === 'add' || isAddKind(anchor.slice(4)) : ids.includes(`batch-${anchor}`), anchor);
  assert.deepEqual(plannerViews.map(([key]) => key), ['board', 'calendar', 'recipes', 'history']);
  assert.deepEqual([...html.matchAll(/<section class="gp-view" id="batch-(\w+)" data-view="\w+" aria-labelledby="[^"]+"( hidden)?>/g)].map(match => [match[1], Boolean(match[2])]), [['board', false], ['calendar', true], ['recipes', true], ['history', true]]);
});

test('fields and buttons are big enough for a thumb on a phone, and a field never makes iOS zoom in', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.match(css, /\.gp-sheet input:not\(\[type=radio\],\[type=checkbox\]\),\.gp-sheet select,\.gp-sheet textarea,\.gp-recipe input\{min-height:44px;font-size:1rem\}/);
  // An iPhone gives every date and time box a width and height of its own, which ran them off the side of the sheet.
  const [, plainBoxes] = css.match(/@supports \(-webkit-touch-callout:none\)\{\s*input:is\(([^)]+)\)\{-webkit-appearance:none;appearance:none\}/);
  const root = new URL('../', import.meta.url), code = readdirSync(root).filter(name => name.endsWith('.js')).map(name => readFileSync(new URL(name, root), 'utf8')).join('\n');
  const used = new Set([...code.matchAll(/type="(date|datetime-local|time|month|week)"/g)].map(match => match[1]));
  assert.ok(used.has('datetime-local'));
  for (const type of used) assert.ok(plainBoxes.includes(`[type=${type}]`), `${type} boxes need the iPhone rule too`);
  // Without that look an empty one has nothing to hold it open, and a long choice in a list ran out of its box there.
  assert.match(css, /\.run-edit input\{min-width:8\.6rem;/);
  assert.match(css, /^select\{appearance:none;overflow:hidden;text-overflow:ellipsis;/m);
  // The planner's arrow has its color only in a row: a link made to look like a button keeps the button's.
  assert.doesNotMatch(css, /(?:^|[},])\.gp-go[^{]*\{/m);
  const coarse = css.slice(css.lastIndexOf('@media (pointer:coarse){\n  .gp-lane-add'));
  assert.match(coarse.slice(0, coarse.indexOf('\n}')), /\.gp-lane-add\{width:44px;height:44px\}[\s\S]*\.gp-tabs>a[\s\S]*min-height:44px/);
});
