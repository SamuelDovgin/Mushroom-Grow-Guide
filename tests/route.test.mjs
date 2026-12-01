import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R, schedule, sessions, fixStages, rules, firstOrder, agarUse, decisions } from '../route.js';
import { catalog, orderTotal, routeIds } from '../cart.js';
import { routeData, legacy, resolveHash } from '../site.js';

test('the vault outlasts the re-bank window', () => {
  const usable = R.bank.vials - R.bank.reserve;
  assert.ok(usable >= R.bank.vialsPerYear * R.bank.renewYears, `${usable} vials cover ${R.bank.renewYears} years at ${R.bank.vialsPerYear} a year`);
  assert.ok(R.bank.vialsPerYear >= R.working.restartsPerYear, 'every restart opens a vial');
});

test('broth stays under half the jar', () => {
  assert.ok(R.broth.jarA.waterMl <= R.broth.maxMl);
  assert.ok(R.broth.jarB.waterMl <= R.broth.maxMl);
  assert.equal(Math.round(100 * R.broth.jarA.maltG / R.broth.jarA.waterMl), R.broth.maltPercent);
  assert.equal(Math.round(100 * R.broth.jarB.maltG / R.broth.jarB.waterMl), R.broth.maltPercent);
});

test('the spawn share matches one grain bag in one bucket', () => {
  assert.equal(Math.round(100 * R.grain.bagLb / (R.bucket.pelletsLb + R.bucket.waterLb)), R.bucket.spawnPercent);
});

test('every first-order item is in the catalog and the total adds up', () => {
  for (const [, tier, items] of firstOrder) for (const [id] of items) if (tier !== 'have') assert.ok(catalog.has(id), id);
  const now = firstOrder.filter(([, tier]) => tier === 'now').flatMap(([, , items]) => items);
  assert.equal(orderTotal(['now']).cents, now.reduce((sum, [id, qty]) => sum + catalog.get(id)[3] * qty, 0));
  assert.ok(routeIds().has(R.strain.catalogId));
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
