import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, potWater, schedule, sessions, fixStages, rules, firstOrder, agarUse, decisions } from '../route.js';
import { catalog, orderTotal, routeIds } from '../cart.js';
import { cultureSellers } from '../purchase-catalog.js';
import { routeData, legacy, resolveHash, siteMap, groupHome } from '../site.js';
import { cardIds } from '../pages.js';

test('the second culture is priced, and the culture sellers are complete and ranked', () => {
  assert.ok(catalog.has(R.second.catalogId), R.second.catalogId);
  assert.ok(!firstOrder.some(([, , items]) => items.some(([id]) => id === R.second.catalogId)), 'the second culture is its own order');
  let lastTier = 0;
  for (const seller of cultureSellers) {
    assert.match(seller.checked, /^\d{4}-\d{2}-\d{2}$/, seller.id);
    for (const [cents, strain, stock, url] of [seller.blue, seller.lion]) {
      assert.ok(Number.isInteger(cents) && cents > 0, `${seller.id} price`);
      assert.ok(strain, `${seller.id} strain`);
      assert.ok(['in stock', 'out of stock', 'backordered'].includes(stock), `${seller.id} stock`);
      assert.match(url, /^https:\/\//, `${seller.id} listing`);
    }
    assert.ok(seller.shipCents === null || Number.isInteger(seller.shipCents), `${seller.id} shipping`);
    const tier = 'SABC'.indexOf(seller.tier);
    assert.ok(tier >= lastTier, `${seller.id} is listed after a lower tier`);
    lastTier = tier;
  }
  const row = id => cultureSellers.find(seller => seller.id === id);
  assert.equal(row('north-spore').blue[0], catalog.get(R.strain.catalogId)[3], 'Harbor Blue costs the same in the table and the catalog');
  assert.equal(row('myco-labs').lion[0], catalog.get(R.second.catalogId)[3], 'the second culture costs the same in the table and the catalog');
});

test('the vault outlasts the re-bank window', () => {
  const usable = R.bank.vials - R.bank.reserve;
  assert.ok(usable >= R.bank.vialsPerYear * R.bank.renewYears, `${usable} vials cover ${R.bank.renewYears} years at ${R.bank.vialsPerYear} a year`);
  assert.ok(R.bank.vialsPerYear >= R.working.restartsPerYear, 'every restart opens a vial');
});

test('the Instant Pot’s water clears the maker’s minimum in both sizes, and every page that gives it gives both', async () => {
  const { big, waterMl, minWaterMl } = R.pot;
  assert.ok(waterMl > minWaterMl, 'the 6-quart');
  assert.ok(big.waterMl > big.minWaterMl, 'the 8-quart');
  assert.ok(potWater.includes(`${big.waterMl} mL in the 8-quart`) && potWater.includes(`${waterMl} mL in the 6-quart`), potWater);
  const { renderPage } = await import('../pages.js');
  const { withDefaults } = await import('../journal.js');
  const { taskText } = await import('../today.js');
  const { brothSteps, prepSteps, recipesView } = await import('../planner-recipes.js');
  for (const page of ['plan', 'cards', 'recipes', 'starter-lab', 'calculators']) assert.ok(renderPage(page, withDefaults()).includes(potWater), page);
  assert.ok(taskText.pot[1].includes(potWater), 'the run sheet');
  assert.ok(brothSteps.some(step => step.includes(potWater)), 'the planner’s broth steps');
  for (const id of ['agar', 'broth']) assert.ok(recipesView().split('id="batch-recipe-').find(card => card.startsWith(`${id}"`)).includes(potWater), `the planner’s ${id} recipe`);
  assert.ok(prepSteps({ method: 'Liquid culture jar', role: 'jarA' }).some(([, step]) => step.includes(potWater)), 'a broth jar’s prep steps');
  // A cracked jar has a row that reads the crack, and the pot steps point to it.
  assert.ok(renderPage('fix', withDefaults()).includes('id="fix-jars-cracked"'));
  assert.ok(renderPage('starter-lab', withDefaults()).includes('href="#fix/jars-cracked"'));
});

test('one broth recipe serves every jar, stays under half of it, and is the only one any page gives', async () => {
  const [{ renderPage }, { homePage }, { withDefaults }] = await Promise.all([import('../pages.js'), import('../home.js'), import('../journal.js')]);
  const { waterMl, maltG, maxMl, maltPercent } = R.broth;
  assert.ok(waterMl <= maxMl);
  assert.equal(Math.round(100 * maltG / waterMl), maltPercent);
  for (const page of ['home', 'plan', 'starter-lab', 'cards', 'recipes', 'learn', 'grows']) {
    const html = page === 'home' ? homePage(withDefaults()) : renderPage(page, withDefaults());
    assert.ok(html.includes(`${waterMl} mL`), page);
    assert.doesNotMatch(html, /225\s?mL/, `${page} gives Jar B’s old amount`);
  }
});

test('the spawn share matches one grain bag in one bucket', () => {
  assert.equal(Math.round(100 * R.grain.bagLb / (R.bucket.pelletsLb + R.bucket.waterLb)), R.bucket.spawnPercent);
});

test('every first-order item is in the catalog and the total adds up', () => {
  for (const [, tier, items] of firstOrder) for (const [id] of items) if (tier !== 'have') assert.ok(catalog.has(id), id);
  const now = firstOrder.filter(([, tier]) => tier === 'now').flatMap(([, , items]) => items);
  assert.equal(orderTotal(['now']).cents, now.reduce((sum, [id, qty]) => sum + catalog.get(id)[3] * qty, 0));
  assert.ok(catalog.has(R.parent.kitId) && catalog.has(R.second.kitId), 'both kits are priced');
  assert.ok(firstOrder.some(([, tier, items]) => tier === 'have' && items.some(([id]) => id === R.parent.kitId)), 'the bought kit is listed as owned');
});

test('cards, fix stages, rules and agar rows are consistent', () => {
  const sessionIds = new Set(sessions.map(([id]) => id));
  for (const task of schedule) if (task.card) assert.ok(sessionIds.has(task.card), task.card);
  assert.equal(new Set(fixStages.map(([id]) => id)).size, fixStages.length);
  assert.equal(rules.length, 8);
  for (const row of agarUse) assert.ok(row.plates || row.slants, row.what);
  for (const [date, , , pages] of decisions) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    for (const page of pages) assert.ok(routeData[page], `decision page ${page}`);
  }
});

test('old links land on pages that exist', () => {
  for (const [from] of Object.entries(legacy)) {
    const route = resolveHash(from).split('/')[0];
    assert.ok(routeData[route], `${from} → ${resolveHash(from)}`);
  }
});

test('every page sits in exactly one menu group, and restored cards keep their old ids', () => {
  const grouped = siteMap.flatMap(([, routes]) => routes);
  assert.equal(new Set(grouped).size, grouped.length, 'a page is listed in two groups');
  for (const route of Object.keys(routeData)) assert.ok(grouped.includes(route), `${route} is in no menu group`);
  for (const [group, home] of Object.entries(groupHome)) assert.ok(routeData[home], `${group} lands on ${home}`);
  assert.equal(new Set(cardIds).size, cardIds.length, 'two learning cards share an id');
  for (const id of ['start-1', 'start-7', 'environment-3', 'troubleshoot-5', 'recipes-6', 'recipes-10', 'equipment-2', 'grows-3']) assert.ok(cardIds.includes(id), id);
});

test('shopping list versions: every item is priced, and the make-it-yourself ones buy nothing pre-made', async () => {
  const { listVariants, variantTotals, variantRows } = await import('../shopping-lists.js');
  const { withDefaults } = await import('../journal.js');
  for (const variant of listVariants) for (const [, tier, items] of variant.groups) for (const [id, qty] of items) {
    if (id) assert.ok(catalog.has(id), `${variant.id}: ${id}`);
    assert.ok(Number.isInteger(qty) && qty > 0, `${variant.id}: ${id} quantity`);
    assert.ok(['now', 'later', 'have'].includes(tier), `${variant.id}: tier ${tier}`);
  }
  const buys = variant => new Set(variant.groups.filter(([, tier]) => tier === 'now').flatMap(([, , items]) => items.map(([id]) => id)));
  for (const variant of listVariants.filter(v => v.id !== 'plan')) {
    for (const premade of ['poured-mea', 'slants', 'lc-lid', 'broth-kit', 'agar-mix']) assert.ok(!buys(variant).has(premade), `${variant.id} buys ${premade}`);
    if (variant.id.startsWith('diy')) assert.ok(!buys(variant).has('sterile-grain'), `${variant.id} buys sterile grain`);
    assert.ok(buys(variant).has('bucket-2'), `${variant.id} uses 2-gallon buckets`);
  }
  // A tick moves the total both ways, whatever is owned today: with “have it” unticked, the first row the list buys
  // counts toward the total, and ticking it takes it off again.
  const state = withDefaults();
  const diy = listVariants.find(v => v.id === 'diy-pot');
  const firstBuy = variantRows(diy, state).flatMap(([, , rows]) => rows).find(row => row.tier === 'now' && row.cents > 0 && !row.skippable);
  state.have[firstBuy.key] = false;
  const before = variantTotals(diy, state);
  state.have[firstBuy.key] = true;
  const after = variantTotals(diy, state);
  assert.equal(before.toBuyCents - after.toBuyCents, firstBuy.cents, 'ticking “have it” takes the item off the total');
  const owned = variantRows(diy, withDefaults()).flatMap(([, , rows]) => rows).filter(row => row.owned).map(row => row.name);
  for (const name of ['6-quart Instant Pot Pro', 'A pillowcase']) assert.ok(owned.includes(name), `${name} starts as owned`);
});

test('storage paths: every start reaches the vault, and each ranking puts a sensible method first', async () => {
  const { starts, criteria, storagePathsSection } = await import('../storage-paths.js');
  const { icons } = await import('../plan-art.js');
  const { methods } = await import('../culture-methods.js');
  assert.ok(starts.length >= 5);
  for (const [id, , , ease, , [hold], steps] of starts) {
    assert.ok(ease >= 1 && ease <= 5, `${id} ease`);
    assert.ok(hold.length > 20, `${id} hold tip`);
    for (const [icon] of steps) assert.ok(icons[icon], `${id}: icon ${icon}`);
    assert.equal(steps.at(-1)[1], 'Castellani water storage', `${id} ends at the vault`);
  }
  const html = storagePathsSection({});
  const order = sort => [...storagePathsSection({ storeSort: sort }).matchAll(/href="#culture-bank\/method-([a-z]+)"/g)].map(m => m[1]);
  for (const id of order('best')) assert.ok(methods.some(method => method.id === id), id);
  assert.equal(order('best')[0], 'water', 'water vials rank first overall');
  assert.equal(order('evidence')[0], 'water', 'water vials have the strongest evidence a home grower can use');
  assert.equal(order('lasts')[0], 'water');
  assert.ok(['grain', 'spores'].includes(order('easy')[0]), 'the easiest is a fridge or a print');
  assert.equal(new Set(order('best')).size, order('best').length, 'each method appears once');
  assert.equal(criteria.length, 5);
  assert.match(html, /data-path="kit"(?![^>]*hidden)/, 'the kit path shows by default');
});

test('degeneration chart: numbers match what the papers state', async () => {
  const { degenerationData, degenerationSection } = await import('../degeneration.js');
  const { oyster, clones, agarYield, agarGrowth } = degenerationData;
  assert.deepEqual(oyster.dna, [1.56, 3.59, 7.14, 9.44], 'TUNEL percentages from Zhu et al. 2020');
  assert.equal(clones.be.length, 20, 'T0 to T19');
  assert.equal(clones.be[18], 7.87, 'T18 biological efficiency stated in the text');
  assert.equal(clones.be[19], 0, 'T19 formed no mushrooms');
  assert.ok(Math.abs(100 * (1 - clones.be[18] / clones.be[0]) - 64.5) < 0.6, 'T18 is 64.5% below T0, as stated');
  assert.deepEqual(agarYield.map(([, v]) => v), [100, 100, 45.3, 19.3, 0, 0], 'Feng et al. 2024: −54.71% and −80.72%');
  assert.deepEqual(agarGrowth.map(([, v]) => v), [0.0503, 0.0534, 0.041], 'Chen et al. 2019 growth rates');
  for (const series of [oyster.yield, clones.growth]) for (const v of series) assert.ok(v > 0);
  const html = degenerationSection();
  for (const file of ['S09.pdf', 'PMC10397519.pdf', 'PMC11766388.pdf', 'PMC6733957.pdf', 'PMC5657973.pdf', 'S33.pdf', 'PMC13321679.pdf']) assert.ok(html.includes(`research/source_docs/${file}`), file);
});
