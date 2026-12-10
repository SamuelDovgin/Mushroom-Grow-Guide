import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestBuys } from '../best-buys.js';
import { amazonBestBuys } from '../amazon-best-buys.js';
import { catalog, money } from '../cart.js';
import { listVariants, variantById, variantRows, variantTotals, defaultVariant } from '../shopping-lists.js';
import { gear, gearStatus } from '../my-gear.js';
import { R } from '../route.js';
import { sources } from '../content.js';
import { escape, withDefaults } from '../journal.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const rows = bestBuys.flatMap(([, items]) => items);
const url = entry => (entry.length === 2 ? catalog.get(entry[0])?.[5] : entry[4]);
const amazonURL = (pick, entry) => (entry[0] === 'pick' ? catalog.get(pick)[5] : `https://www.amazon.com/dp/${entry[0]}`);
// Price with delivery, in cents, of either Amazon listing.
const delivered = (pick, entry) => (entry[0] === 'pick' ? catalog.get(pick)[3] + (entry[3]?.ship ?? 0) : entry[3] + (entry[6]?.ship ?? 0));

test('best buys: every pick is priced in the catalog, once, with a reason, and dated alternatives', () => {
  assert.ok(bestBuys.length >= 6, 'one table per stage');
  assert.ok(rows.length >= 30, 'the audit covers the whole route');
  assert.equal(new Set(rows.map(row => row.pick)).size, rows.length, 'each pick appears once');
  for (const [stage, items] of bestBuys) {
    assert.ok(stage && items.length, `${stage} has rows`);
    for (const { need, pick, per, why, top, alts } of items) {
      assert.ok(catalog.has(pick), `${pick} is in the catalog`);
      assert.ok(need && why.length > 20, `${pick} says what it is for and why`);
      if (per) assert.ok(per[0] > 0 && per[1].startsWith('a'), `${pick} per-unit`);
      assert.ok(Array.isArray(alts), `${pick} alternatives`);
      if (top) {
        assert.ok(top.length === 2 || top.length === 7, `${pick}: an upgrade is a catalog id or a full listing`);
        assert.ok((top.length === 2 ? top[1] : top[6]).length > 20, `${pick}: why the upgrade is better`);
        assert.notEqual(url(top), catalog.get(pick)[5], `${pick}: the upgrade repeats the pick`);
      }
      for (const alt of [...alts, ...(top ? [top] : [])]) {
        if (alt.length === 2) {
          assert.ok(catalog.has(alt[0]) && alt[0] !== pick, `${pick}: alternative ${alt[0]} is another catalog item`);
          continue;
        }
        const [name, pack, cents, retailer, link, checked] = alt;
        assert.equal(alt.length, 7, `${pick}: ${name} has seven fields`);
        assert.ok(name && pack && retailer, `${pick}: ${name} names its pack and shop`);
        assert.ok(cents === null || (Number.isInteger(cents) && cents >= 0), `${pick}: ${name} price`);
        assert.match(link, /^https:\/\//, `${pick}: ${name} listing`);
        assert.match(checked, /^\d{4}-\d{2}-\d{2}$/, `${pick}: ${name} date`);
      }
    }
  }
});

test('best buys: each row has an Amazon best value and cheapest, and no other listing repeats them', () => {
  assert.deepEqual(Object.keys(amazonBestBuys).sort(), rows.map(({ pick }) => pick).sort());
  for (const { pick, top, alts } of rows) {
    const { value, cheap } = amazonBestBuys[pick];
    assert.ok(Array.isArray(value), `${pick} names a best value`);
    assert.ok(cheap === 'same' || Array.isArray(cheap), `${pick} names a cheapest listing or says it is the same`);
    const entries = [value, ...(cheap === 'same' ? [] : [cheap])];
    const onAmazon = catalog.get(pick)[4] === 'Amazon';
    assert.equal(entries.filter(entry => entry[0] === 'pick').length, onAmazon ? 1 : 0, `${pick}: an Amazon pick is one of its Amazon listings`);
    for (const entry of entries) {
      const picked = entry[0] === 'pick';
      const [rating, count] = picked ? entry.slice(1, 3) : entry.slice(4, 6);
      const starsOK = rating === null ? count > 0 : rating >= 0 && rating <= 5 && (rating === 0) === (count === 0);
      assert.ok(Number.isInteger(count) && count >= 0 && starsOK, `${pick} rating`);
      const extra = (picked ? entry[3] : entry[6]) ?? {};
      assert.ok(Object.keys(extra).every(key => ['units', 'ship', 'note', 'priceChecked'].includes(key)), `${pick} extra fields`);
      if ('units' in extra) assert.ok(extra.units > 0, `${pick} units`);
      if ('ship' in extra) assert.ok(Number.isInteger(extra.ship) && extra.ship >= 0, `${pick} delivery`);
      if ('priceChecked' in extra) assert.match(extra.priceChecked, /^\d{4}-\d{2}-\d{2}$/, `${pick} price date`);
      if (picked) {
        assert.match(catalog.get(pick)[5], /^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}$/, `${pick} is itself the Amazon listing`);
      } else {
        const [asin, label, pack, cents] = entry;
        assert.match(asin, /^[A-Z0-9]{10}$/, pick);
        assert.ok(label && pack, `${pick} identifies the listing and pack`);
        assert.ok(Number.isInteger(cents) && cents > 0, `${pick} has a price`);
      }
    }
    if (cheap !== 'same') {
      assert.notEqual(amazonURL(pick, cheap), amazonURL(pick, value), `${pick}: the cheapest repeats the best value`);
      assert.ok(delivered(pick, cheap) <= delivered(pick, value), `${pick}: the cheapest costs no more delivered`);
    }
    const taken = new Set([catalog.get(pick)[5], ...entries.map(entry => amazonURL(pick, entry))]);
    for (const other of [...alts, ...(top ? [top] : [])]) assert.ok(!taken.has(url(other)), `${pick}: ${url(other)} is already shown`);
  }
});

test('best buys: Amazon alternatives can carry an individual price-check date', async () => {
  const { priceDates } = await import('../purchase-catalog.js');
  assert.ok(!priceDates('2027-03-06').stale.includes('amazon-best:stir-plate:cheap'));
});

test('best buys: every catalog item a shopping list buys has a best-buy row', () => {
  const picks = new Set(rows.map(row => row.pick));
  for (const variant of listVariants) {
    for (const [, tier, items] of variant.groups) {
      if (tier === 'have') continue;
      for (const [id] of items) if (id) assert.ok(picks.has(id), `${variant.id}: ${id} has a best-buy row`);
    }
  }
});

test('best buys: the shopping page renders a row for every pick, marks it once and keeps every link', async () => {
  const { purchasePage } = await import('../purchase.js');
  const html = purchasePage(withDefaults());
  assert.match(html, /id="purchase-best"/);
  assert.match(html, /<th scope="col">For<\/th><th scope="col">Best value overall<\/th><th scope="col">Amazon best value<\/th><th scope="col">Amazon cheapest<\/th>/);
  assert.match(html, /<span class="fit fit-best">On your list<\/span>/);
  for (const { pick, top, alts } of rows) {
    const row = html.match(new RegExp(`<tr id="purchase-best-${pick}"[^>]*>([\\s\\S]*?)</tr>`))?.[1];
    assert.ok(row, pick);
    assert.equal(row.split('class="best-chosen"').length - 1, 1, `${pick}: the pick is marked once`);
    const best = row.match(/<td data-label="Best value overall">([\s\S]*?)<\/td>/)?.[1] ?? '';
    assert.ok(best.includes('class="best-chosen"') && best.includes(`href="${escape(catalog.get(pick)[5])}"`), `${pick}: the best value overall is the pick`);
    const { value, cheap } = amazonBestBuys[pick];
    if ([value, cheap].some(entry => entry[0] === 'pick')) assert.ok(row.includes('Same as best value overall'), `${pick}: its Amazon column points to the best value overall`);
    const entries = [value, ...(cheap === 'same' ? [] : [cheap])];
    const links = [catalog.get(pick)[5], ...entries.map(entry => amazonURL(pick, entry)), ...alts.map(url), ...(top ? [url(top)] : [])];
    for (const link of links) assert.ok(row.includes(`href="${escape(link)}"`), `${pick} keeps ${link}`);
    if (cheap === 'same') assert.ok(row.includes(value[0] === 'pick' ? 'Same as best value overall' : 'Same as Amazon best value'), `${pick} says the cheapest is the best value`);
    for (const entry of entries) {
      const [rating, count] = entry[0] === 'pick' ? entry.slice(1, 3) : entry.slice(4, 6);
      const ratings = `${count.toLocaleString('en-US')} ${count === 1 ? 'rating' : 'ratings'}`;
      assert.ok(row.includes(rating ? `${rating.toFixed(1)}★ from ${ratings}` : count ? ratings : 'no ratings yet'), `${pick} shows its rating`);
      assert.ok(row.includes(`<strong>${money(entry[0] === 'pick' ? catalog.get(pick)[3] : entry[3])}</strong>`), `${pick} shows its price`);
      const ship = (entry[0] === 'pick' ? entry[3] : entry[6])?.ship;
      if (ship) assert.ok(row.includes(`+ ${money(ship)} delivery`), `${pick} shows the delivery charge`);
    }
  }
});

test('my gear: every best-buys row has a status, and the lists agree on what is still to buy', async () => {
  const picks = rows.map(row => row.pick);
  assert.deepEqual(Object.keys(gear).sort(), [...picks].sort(), 'one status per best-buys row');
  for (const [id, [status, note, refs = [], also = '']] of Object.entries(gear)) {
    assert.ok(['need', 'maybe', 'have', 'skip'].includes(status), `${id} status`);
    assert.equal(typeof note, 'string', `${id} note`);
    for (const key of refs) assert.ok(sources[key], `${id} cites ${key}`);
    assert.equal(typeof also, 'string', `${id} summary line`);
  }
  // With nothing ticked, the default version's total is exactly the picks still needed.
  const state = withDefaults();
  const need = picks.filter(id => gearStatus(state, id) === 'need');
  const variant = variantById.get(defaultVariant);
  const list = variantRows(variant, state).flatMap(([, , items]) => items);
  const toBuy = list.filter(row => row.tier === 'now' && !row.owned && !row.skip);
  assert.deepEqual(toBuy.map(row => row.id).sort(), [...need].sort());
  // With your own grain the list counts a 5-gallon bucket for mixing, one for each share of the rye and one for the wheat,
  // each with a lid, and a 2-gallon pail with its lid for each bucket in the handbook and each spare. The count holds
  // once they are bought, so it is read from the whole list, owned rows included.
  const { ryeBuckets, wheatBuckets } = await import('../local-pickup.js');
  const listed = id => list.find(row => row.id === id);
  const units = id => listed(id).qty * rows.find(row => row.pick === id).per[0];
  assert.equal(units('bucket'), 1 + ryeBuckets + wheatBuckets, 'buckets for mixing, the rye and the wheat');
  assert.equal(units('bucket-2'), R.bucketPlan.buckets.length + R.bucketPlan.spares, 'a 2-gallon pail for each in the handbook, and the spares');
  assert.equal(units('bucket-lid'), units('bucket'), 'a lid for every bucket');
  // A tick wins: something bought turns grey, unticking something you had makes it needed, and unticking something
  // the plan skips leaves it skipped. Each case takes the first pick that has that status today, so it still tests a
  // real change after more gear is marked as bought.
  const cases = [['need', true, 'have'], ['have', false, 'need'], ['skip', false, 'skip']]
    .map(([status, tick, after]) => [picks.find(id => gear[id][0] === status), tick, after]).filter(([id]) => id);
  const ticked = withDefaults({ have: Object.fromEntries(cases.map(([id, tick]) => [id, tick])) });
  for (const [id, , after] of cases) assert.equal(gearStatus(ticked, id), after, `${id} after its tick`);
  // The page brightens what you need, greys the rest, and sums the picks still needed, as many of each as the list buys,
  // so it agrees with the list's total.
  const { purchasePage } = await import('../purchase.js');
  const html = purchasePage(state);
  for (const id of picks) assert.match(html, new RegExp(`<tr id="purchase-best-${id}" class="gear-row gear-${gearStatus(state, id)}"`), id);
  const summary = html.match(/<div class="gear-summary"[\s\S]*?<\/ol>/)?.[0] ?? '';
  assert.equal([...summary.matchAll(/<li>/g)].length, need.length, 'the summary lists every item still needed');
  assert.match(html, new RegExp(`${need.length} ${need.length === 1 ? 'item' : 'items'}: ${money(variantTotals(variant, state).toBuyCents).replace('$', '\\$')} for the picks`));
});

test('the vault vials: the bag of 50 holds both cultures’ first banks, and the case of 100 the re-bank too', () => {
  const { value, cheap } = amazonBestBuys.cryovials, firstBanks = 2 * R.bank.vials;
  assert.ok(cheap[6].units >= firstBanks, `${cheap[6].units} vials hold ${firstBanks}`);
  assert.ok(value[3].units >= 2 * firstBanks, `${value[3].units} vials hold two rounds of ${firstBanks}`);
});

test('a vault vial holds its water and plugs with room below the cap', () => {
  // Each plug is a square of plugMm cut from agar about 4 mm deep; take the top of every range.
  const most = range => Number(String(range).split('–').pop());
  const filledMl = most(R.bank.vialFillMl) + most(R.bank.plugs) * most(R.bank.plugMm) ** 2 * 4 / 1000;
  assert.ok(filledMl <= 0.85 * R.bank.vialMl, `water and plugs come to ${filledMl.toFixed(2)} of ${R.bank.vialMl} mL`);
});

test('the Azure order holds only what costs least there, and everything else checked there loses to a best buy', async () => {
  const { azureOrder, azureElsewhere, azureCents, azureFee, withDropShipping } = await import('../local-pickup.js');
  const { azureVersus, purchasePage } = await import('../purchase.js');
  const subtotal = azureCents(azureOrder), fee = subtotal < azureFee.under ? azureFee.cents : 0;
  const rye = azureOrder.find(([id]) => id === 'rye'), amazonRye = amazonBestBuys['rye-azure'].value;
  assert.ok(withDropShipping(rye[3] + fee) / parseFloat(rye[2]) < amazonRye[3] / amazonRye[6].units, 'the rye, with the fee and shipping, beats Amazon a pound');
  const versus = azureVersus();
  assert.deepEqual(versus.flatMap(row => row.ids).sort(), azureElsewhere.map(([id]) => id).sort(), 'every other Azure listing is compared once');
  for (const row of versus) {
    assert.ok(catalog.has(row.best), `${row.label} compares with a list row`);
    assert.ok(row.cents < row.azure, `${row.label}: ${row.instead} costs less than Azure with shipping`);
  }
  // Padding the order past the fee line with the malt and pails costs more than paying the fee.
  const [malt, pails] = ['malt', 'pails'].map(id => versus.find(row => row.ids.includes(id)));
  const padded = subtotal + azureCents(azureElsewhere, [...malt.ids, ...pails.ids]);
  assert.ok(padded >= azureFee.under, 'the malt and pails clear the line');
  assert.ok(withDropShipping(padded) > withDropShipping(subtotal + fee) + malt.cents + pails.cents, 'paying the fee costs less than padding');
  const html = purchasePage(withDefaults());
  assert.match(html, /<section class="panel" id="purchase-azure">/);
  for (const row of versus) assert.ok(html.includes(`href="#purchase/best-${row.best}"`), `${row.label} links its best buy`);
  // Bags sold by weight show both prices a pound or an ounce, and the line above the table names the ones that cost less by
  // weight at Azure, so a lower price a pound isn't read as the better buy.
  const section = html.slice(html.indexOf('id="purchase-azure"'), html.indexOf('</section>', html.indexOf('id="purchase-azure"')));
  const weighed = versus.filter(row => row.weight);
  assert.deepEqual(weighed.flatMap(row => row.ids).sort(), ['agar', 'gypsum', 'malt'], 'the malt, agar and gypsum are priced by weight');
  for (const { label, weight } of weighed) {
    assert.ok(section.includes(`${money(weight.azure)} ${weight.per}`), `${label} shows Azure’s price ${weight.per}`);
    assert.ok(section.includes(`${money(weight.instead)} ${weight.per}`), `${label} shows the best buy’s price ${weight.per}`);
    const named = new RegExp(`the ${weight.noun}[^<.]* less by weight at Azure`, 'i').test(section);
    assert.equal(named, weight.azure < weight.instead, `${label} is named above the table only if it costs less by weight at Azure`);
  }
  // Each row whose better buy is on Amazon says what it saves there.
  for (const row of versus.filter(({ instead }) => instead.endsWith('on Amazon'))) {
    assert.ok(row.why.includes(`${money(row.azure - row.cents)} less`), `${row.label} says what the Amazon pick saves`);
  }
});

test('each Azure grocery option clears the fee line with the rye, costs less than its makers’ shops, and the 25 lb bag counts its bucket', async () => {
  const { azureGroceries, azureGroceriesChecked, azureWith, azureFee, withDropShipping, wheatLbPerGallon } = await import('../local-pickup.js');
  const { purchasePage } = await import('../purchase.js');
  const { priceDates } = await import('../purchase-catalog.js');
  const rye = azureWith();
  assert.ok(rye.fee > 0, 'the rye alone is under the line, so it pays the fee');
  assert.ok(azureGroceries.length >= 2, 'both ways are offered');
  const perLb = (cents, pack) => cents / parseFloat(pack);
  const cheapestLb = Math.min(...azureGroceries.flatMap(({ lines }) => lines.map(([, , pack, cents]) => perLb(cents, pack))));
  for (const { id, lines, elsewhere } of azureGroceries) {
    assert.equal(elsewhere.length, lines.length, `${id} sets each line against one maker’s price`);
    const order = azureWith(lines);
    assert.ok(order.subtotal >= azureFee.under, `${id} clears the line with the rye`);
    assert.equal(order.fee, 0, `${id} pays no fee`);
    assert.ok(order.total - rye.total < elsewhere.reduce((sum, [, , , cents]) => sum + cents, 0), `${id} adds less than the same food costs at its makers’ shops`);
    lines.forEach(([lineId, , pack, cents], i) => {
      const [, , size, theirCents] = elsewhere[i];
      assert.ok(perLb(withDropShipping(cents), pack) < perLb(theirCents, size), `${lineId} costs less a pound at Azure with shipping than at its maker’s shop without`);
    });
  }
  // The 25 lb bag is the bulk option: the cheapest a pound, it fits one 5-gallon bucket, and the page counts a fourth one.
  const big = azureGroceries.find(({ bucket }) => bucket);
  const [bigLine] = big.lines;
  assert.equal(perLb(bigLine[3], bigLine[2]), cheapestLb, 'the bulk bag costs the least a pound of anything offered');
  assert.ok(parseFloat(bigLine[2]) / wheatLbPerGallon <= 5, 'the bag fits one 5-gallon bucket');
  const perUnit = id => Math.round(catalog.get(id)[3] / bestBuys.flatMap(([, rows]) => rows).find(row => row.pick === id).per[0]);
  const bucketWithLid = perUnit('bucket') + perUnit('bucket-lid');
  const html = purchasePage(withDefaults());
  const start = html.indexOf('id="purchase-azure"');
  const section = html.slice(start, html.indexOf('</section>', start));
  for (const { lines, elsewhere } of azureGroceries) {
    for (const url of [...lines.map(line => line[5]), ...elsewhere.map(entry => entry[4])]) assert.ok(section.includes(`href="${url}"`), `${url} is linked`);
    assert.ok(section.includes(money(azureWith(lines).total)), 'each option shows its total with shipping');
  }
  assert.match(section, /needs a fourth bucket/);
  assert.ok(section.includes(`come to ${money(bucketWithLid)}`), 'the fourth bucket and its lid are priced from the bucket and lid picks');
  assert.ok(section.includes(`href="${big.amazon}"`), 'the bigger bag links its Amazon listing');
  // A margin under a dollar over the line gets a warning, so a price that moves doesn't bring the fee back unseen.
  assert.equal(section.includes('over the line.</strong>'), azureGroceries.some(({ lines }) => azureWith(lines).subtotal - azureFee.under < 100));
  // Prices go stale like the rest.
  const stale = priceDates('2099-01-01').stale;
  for (const { lines, elsewhere } of azureGroceries) {
    assert.ok(lines.every(([id]) => stale.includes(`azure-groceries:${id}`)), 'the Azure lines are dated');
    assert.ok(elsewhere.every(([store, thing]) => stale.includes(`azure-groceries:${store}:${thing}`)), 'the makers’ prices are dated');
  }
  assert.match(azureGroceriesChecked, /^\d{4}-\d{2}-\d{2}$/);
});
