import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestBuys } from '../best-buys.js';
import { amazonBestBuys } from '../amazon-best-buys.js';
import { catalog, money } from '../cart.js';
import { listVariants } from '../shopping-lists.js';
import { escape, withDefaults } from '../journal.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const rows = bestBuys.flatMap(([, items]) => items);
const url = entry => (entry.length === 2 ? catalog.get(entry[0])?.[5] : entry[4]);

test('best buys: every pick is priced in the catalog, once, with a reason, a best where it differs, and dated alternatives', () => {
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
      if (top?.[0] === 'amazon') {
        assert.equal(top.length, 2, `${pick}: an Amazon best gives only its reason`);
        assert.ok(top[1].length > 20, `${pick}: why the Amazon listing is best`);
        assert.notEqual(amazonBestBuys[pick][0], 'pick', `${pick}: the Amazon pick can't be a separate Amazon best`);
      }
      const amazon = amazonBestBuys[pick][0] === 'pick' ? catalog.get(pick)[5] : `https://www.amazon.com/dp/${amazonBestBuys[pick][0]}`;
      const best = top && (top[0] === 'amazon' ? amazon : url(top));
      assert.ok(!alts.some(alt => url(alt) === amazon || url(alt) === best), `${pick}: an alternative repeats the Amazon or best listing`);
      assert.notEqual(best, catalog.get(pick)[5], `${pick}: the best repeats the value pick`);
      for (const alt of [...alts, ...(top && top[0] !== 'amazon' ? [top] : [])]) {
        if (alt.length === 2) {
          assert.ok(catalog.has(alt[0]) && alt[0] !== pick, `${pick}: alternative ${alt[0]} is another catalog item`);
          continue;
        }
        const [name, pack, cents, retailer, url, checked] = alt;
        assert.equal(alt.length, 7, `${pick}: ${name} has seven fields`);
        assert.ok(name && pack && retailer, `${pick}: ${name} names its pack and shop`);
        assert.ok(cents === null || (Number.isInteger(cents) && cents >= 0), `${pick}: ${name} price`);
        assert.match(url, /^https:\/\//, `${pick}: ${name} listing`);
        assert.match(checked, /^\d{4}-\d{2}-\d{2}$/, `${pick}: ${name} date`);
      }
    }
  }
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

test('best buys: the shopping page renders a row for every pick and marks the chosen list', async () => {
  const { purchasePage } = await import('../purchase.js');
  const html = purchasePage(withDefaults());
  for (const { pick } of rows) assert.match(html, new RegExp(`<tr id="best-${pick}">`), pick);
  assert.match(html, /id="purchase-best"/);
  assert.match(html, /<th scope="col">Best value<\/th><th scope="col">Best<\/th>/);
  assert.match(html, /<span class="fit fit-best">On your list<\/span>/);
});

test('best buys: each row shows an Amazon rating and keeps its pick, best and alternative links', async () => {
  const { purchasePage } = await import('../purchase.js');
  const html = purchasePage(withDefaults());
  assert.deepEqual(Object.keys(amazonBestBuys).sort(), rows.map(({ pick }) => pick).sort());
  for (const { pick, top, alts } of rows) {
    const row = html.match(new RegExp(`<tr id="best-${pick}">([\\s\\S]*?)</tr>`))?.[1];
    assert.ok(row, pick);
    const links = [catalog.get(pick)[5], ...alts.map(url), ...(top && top[0] !== 'amazon' ? [url(top)] : [])];
    for (const link of links) assert.ok(row.includes(`href="${escape(link)}"`), `${pick} keeps ${link}`);
    const entry = amazonBestBuys[pick];
    const [rating, count] = entry[0] === 'pick' ? entry.slice(1, 3) : entry.slice(4, 6);
    assert.ok(Number.isInteger(count) && count >= 0 && rating >= 0 && rating <= 5 && (rating === 0) === (count === 0), `${pick} rating`);
    assert.ok(row.includes(rating ? `${rating.toFixed(1)}★ from ${count.toLocaleString('en-US')} ratings` : 'no ratings yet'), `${pick} shows its rating`);
    if (entry[0] === 'pick') {
      assert.equal(entry.length, 3, pick);
      assert.match(catalog.get(pick)[5], /^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}$/, `${pick} is itself the Amazon listing`);
      continue;
    }
    const [asin, label, pack, cents] = entry;
    assert.match(asin, /^[A-Z0-9]{10}$/, pick);
    assert.ok(label && pack, `${pick} identifies the listing and pack`);
    assert.ok(Number.isInteger(cents) && cents > 0, `${pick} has a price`);
    assert.ok(row.includes(`href="https://www.amazon.com/dp/${asin}"`), pick);
    assert.ok(row.includes(`<strong>${money(cents)}</strong>`), pick);
  }
});
