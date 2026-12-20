import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shelfFit } from '../calc.js';
import { R } from '../route.js';
import { inches } from '../bucket-holes.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const C = R.chamber;
const square = inches(C.pailIn) + 2 * inches(C.roomIn);
const height = inches(C.pailTallIn) + inches(C.headIn);

test('shelf fit: each fruiting pail takes its rim plus room for clusters on every side, and its height plus headroom', () => {
  const fit = shelfFit({ widthIn: 48, depthIn: 18, clearIn: 18, shelves: 2 });
  assert.equal(fit.square, square);
  assert.equal(fit.needHeight, height);
  assert.equal(fit.perShelf, Math.floor(48 / square));
  assert.equal(fit.total, 2 * fit.perShelf);
  assert.equal(fit.tallEnough, 18 >= height);
  assert.equal(fit.deepEnough, 18 >= square);
  assert.equal(fit.volumeFt3, 48 * 18 * 18 * 2 / 1728);
  // Two pails spread along a 48 in shelf: (24 − rim) ÷ 2 at each side, and (18 − rim) ÷ 2 in front and behind.
  assert.equal(fit.sideRoomIn, (48 / 2 - inches(C.pailIn)) / 2);
  assert.equal(fit.frontRoomIn, (18 - inches(C.pailIn)) / 2);
});

test('shelf fit: the room around each pail rounds down to an eighth inch, so the page can always print it', async () => {
  const { inchText } = await import('../bucket-holes.js');
  for (const [widthIn, depthIn] of [[60.25, 17.75], [47.25, 18.5], [37.5, 13.25], [96, 36], [12, 6]]) {
    const fit = shelfFit({ widthIn, depthIn, clearIn: 20 });
    for (const value of [fit.sideRoomIn, fit.frontRoomIn]) {
      assert.ok(value >= 0 && Number.isInteger(value * 8), `${widthIn} × ${depthIn}: ${value}`);
      assert.doesNotThrow(() => inchText(value));
    }
    if (fit.perShelf) assert.ok(fit.sideRoomIn <= (widthIn / fit.perShelf - inches(C.pailIn)) / 2 + 1e-9);
  }
});

test('shelf fit notes: a shelf a hair short of the depth is close enough, a shallow one is flagged', async () => {
  const { fitResult } = await import('../fruiting-chamber.js');
  const rack = fitResult(shelfFit({ widthIn: 48, depthIn: 18, clearIn: 18, shelves: 2 }));
  assert.match(rack, /close enough/);
  assert.doesNotMatch(rack, /against the plastic/);
  assert.match(fitResult(shelfFit({ widthIn: 36, depthIn: 14, clearIn: 16 })), /against the plastic/);
});

test('shelf fit: a shelf exactly one square wide holds one pail, and float noise never loses it', () => {
  assert.equal(shelfFit({ widthIn: square, depthIn: square, clearIn: height }).perShelf, 1);
  assert.equal(shelfFit({ widthIn: square - 0.25, depthIn: square, clearIn: height }).perShelf, 0);
  assert.equal(shelfFit({ widthIn: 2 * square, depthIn: square, clearIn: height, shelves: 3 }).total, 6);
});

test('shelf fit: too little height or a shelf shallower than the pail holds nothing', () => {
  assert.equal(shelfFit({ widthIn: 48, depthIn: 18, clearIn: height - 0.25 }).perShelf, 0);
  assert.equal(shelfFit({ widthIn: 48, depthIn: inches(C.pailIn) - 0.25, clearIn: 18 }).perShelf, 0);
});

test('shelf fit: a shallow shelf still takes pails, flagged, and lion’s mane turned sideways needs less depth', () => {
  const fit = shelfFit({ widthIn: 36, depthIn: 14, clearIn: 16 });
  assert.ok(fit.perShelf >= 1);
  assert.equal(fit.deepEnough, false);
  assert.equal(fit.lionDepth, inches(C.pailIn) + inches(C.sideIn));
  assert.equal(fit.lionDeepEnough, 14 >= fit.lionDepth);
});

test('chamber settings fit the gear: the controller’s HS and HD, the timer’s dials, and the handbook’s humidity', () => {
  // INKBIRD IHC-200 manual: humidifying runs from HS − HD up to HS; HS 5–99, HD 1–20.
  const hs = C.rhOff, hd = C.rhOff - C.rhOn;
  assert.ok(hs >= 5 && hs <= 99 && hd >= 1 && hd <= 20, `HS ${hs}, HD ${hd}`);
  // BN-LINK U97A: on 5 seconds to 30 minutes, off 5 seconds to 60 minutes.
  assert.ok(C.fanOnMin * 60 >= 5 && C.fanOnMin <= 30 && C.fanOffMin * 60 >= 5 && C.fanOffMin <= 60);
  // The band sits inside the handbook's fruiting humidity.
  const [low, high] = R.bucketPlan.humidity.replace('%', '').split('–').map(Number);
  assert.ok(C.rhOn >= low && C.rhOff <= high, `${C.rhOn}–${C.rhOff}% within ${R.bucketPlan.humidity}`);
  assert.ok(C.lightHours > 0 && C.lightHours <= 24);
});

test('chamber page: every part is priced and dated in the catalog, the total adds up, and every section has its anchor', async () => {
  const { catalog } = await import('../cart.js');
  const { chamberPage, chamberPartIds, chamberKitCents } = await import('../fruiting-chamber.js');
  for (const id of chamberPartIds) {
    assert.ok(catalog.has(id), `${id} is in the catalog`);
    assert.match(catalog.get(id)[9], /^\d{4}-\d{2}-\d{2}$/, `${id} has a price date`);
  }
  const html = chamberPage();
  const ticked = [...html.matchAll(/<input type="checkbox" value="(\d+)" checked>/g)].reduce((sum, [, cents]) => sum + Number(cents), 0);
  assert.equal(ticked, chamberKitCents());
  for (const anchor of ['answer', 'why', 'targets', 'enclosure', 'fit', 'layout', 'buy', 'build', 'settings', 'routine', 'read', 'safety', 'evidence']) {
    assert.ok(html.includes(`id="chamber-${anchor}"`), `#fruiting-chamber/${anchor}`);
  }
  assert.ok(html.includes(`HS ${C.rhOff}, HD ${C.rhOff - C.rhOn}`), 'the controller settings print from the route');
});
