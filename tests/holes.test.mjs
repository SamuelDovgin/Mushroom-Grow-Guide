import { test } from 'node:test';
import assert from 'node:assert/strict';
import { R } from '../route.js';
import { bagOpening, holeGroups, holeSizes, holeTrial, holeVerdicts, inchText, inches, openArea } from '../bucket-holes.js';
import { sources } from '../content.js';
import { allProfiles, mushroomTierPage } from '../mushroom-tiers.js';
import { bucketPlanPage } from '../bucket-plan.js';
import { withDefaults } from '../journal.js';
import { sourcesPage } from '../sources-page.js';
import { paperArchivePage } from '../paper-archive.js';
import catalog from '../research/catalog.json' with { type: 'json' };

const { gallons, wall, oyster, lion, holeTest } = R.bucketPlan;

test('holes: every species profile has a verdict in a known group, and no verdict is orphaned', () => {
  const profiles = allProfiles();
  assert.equal(profiles.length, 41);
  const groups = new Set(holeGroups.map(([id]) => id));
  for (const name of profiles) {
    const entry = holeVerdicts[name];
    assert.ok(entry, `${name} has no hole verdict`);
    assert.ok(groups.has(entry[0]), `${name}: unknown group “${entry[0]}”`);
    assert.ok(entry[1].trim().endsWith('.'), `${name}: the verdict is a sentence`);
  }
  assert.deepEqual(Object.keys(holeVerdicts).filter(name => !profiles.includes(name)), [], 'verdicts for profiles that don’t exist');
  for (const [id] of holeGroups) assert.ok(Object.values(holeVerdicts).some(([group]) => group === id), `group ${id} is empty`);
});

test('holes: each profile prints its verdict, and the handbook prints them all', () => {
  const tiers = mushroomTierPage();
  assert.equal((tiers.match(/<dt>In a drilled bucket<\/dt>/g) ?? []).length, allProfiles().length);
  const handbook = bucketPlanPage(withDefaults());
  for (const [name, [, verdict]] of Object.entries(holeVerdicts)) {
    assert.ok(tiers.includes(verdict), `${name}: verdict missing on #mushroom-tiers`);
    assert.ok(handbook.includes(verdict), `${name}: verdict missing on #bucket-plan`);
  }
  for (const id of ['holes', 'hole-sizes', 'hole-species', 'hole-evidence', 'hole-test']) assert.match(handbook, new RegExp(`id="bucket-plan-${id}"`));
  assert.equal((handbook.match(/class="hb-row"/g) ?? []).length, holeTrial.size.length + holeTrial.count.length + bagOpening.length);
});

test('holes: the size table’s row for your pails is the route’s pattern', () => {
  const yours = holeSizes.filter(row => row.yours);
  assert.equal(yours.length, 1);
  assert.equal(yours[0].gallons, String(gallons));
  assert.equal(yours[0].oyster, oyster.holes);
  assert.equal(yours[0].lion, lion.holes);
  assert.equal(yours[0].layout, 'two rows of four');
  assert.equal(Number(oyster.holes), oyster.rows * oyster.perRow);
  assert.equal(oyster.rowsIn.length, oyster.rows);
  assert.equal(Number(holeTest.oyster.holes), holeTest.oyster.rows * holeTest.oyster.perRow);
  assert.ok(Number(holeTest.lion.holes) > Number(lion.holes));
  const [low, high] = oyster.holeRange.split('–').map(Number);
  assert.ok(low <= Number(oyster.holes) && Number(oyster.holes) <= high, 'the pattern sits inside its workable range');
});

test('holes: the two patterns open the same area, about 1.6 square inches', () => {
  const oysterArea = openArea(oyster.holes, oyster.holeIn), lionArea = openArea(lion.holes, lion.holeIn);
  assert.ok(Math.abs(oysterArea - lionArea) < 0.05, `${oysterArea} against ${lionArea}`);
  assert.equal(oysterArea.toFixed(1), '1.6');
});

test('holes: the heights keep the margins the handbook prints', () => {
  const [lower, upper] = oyster.rowsIn.map(inches);
  const cover = inches(wall.coverIn), low = inches(wall.fillLowIn), fill = inches(wall.fillIn), high = inches(wall.fillHighIn);
  assert.ok(lower >= inches(wall.keepClearIn), 'the lower row sits on or above the keep-clear band');
  assert.ok(upper + cover <= low, 'the shallowest expected pack still covers the upper oyster row');
  assert.ok(inches(lion.atIn) + cover <= low, 'and the lion’s mane holes');
  assert.ok(low <= fill && fill <= high && high < inches(wall.tallIn), 'the drawn fill line sits inside the expected depth, and that under the rim');
  assert.equal(lion.atIn, oyster.rowsIn.at(-1), 'the handbook says the lion’s mane holes sit level with the oyster top row');
  assert.ok(inches(lion.atIn) > high / 2, 'and above the middle of the mix, even at the deepest expected pack');
  assert.ok(Math.abs(inches(wall.roundIn) / oyster.perRow - inches(oyster.apartIn)) < 0.5, 'holes in a row are a quarter of the way around');
});

test('holes: the nearest-neighbor spacing the handbook prints matches the layout’s geometry', () => {
  const [lower, upper] = oyster.rowsIn.map(inches);
  const diagonal = Math.hypot(upper - lower, inches(wall.roundIn) / oyster.perRow / 2);
  assert.ok(Math.abs(diagonal - inches(oyster.nearIn)) <= 0.25, `${diagonal.toFixed(2)} in against ${oyster.nearIn}`);
});

test('holes: Folk Fungi is linked only through its archived copy', () => {
  const archived = /^https:\/\/web\.archive\.org\/web\/\d{14}\/https:\/\/folkfungi\.com\//;
  assert.match(sources.folkFungiBucket[1], archived);
  const handbook = bucketPlanPage(withDefaults());
  const hrefs = [...handbook.matchAll(/href="([^"]*folkfungi\.com[^"]*)"/g)].map(([, href]) => href);
  assert.ok(hrefs.includes(sources.folkFungiBucket[1]), 'the handbook links the archived copy');
  for (const href of hrefs) assert.match(href, archived, `${href} links the live domain`);
});

test('holes: each source links its appraised archive record, and guides and threads stay out of the Paper Archive', () => {
  const records = new Map(catalog.map(record => [record.id, record]));
  const page = sourcesPage();
  const keys = 'holeTrial bagOpening grocycleBuckets almanacBuckets epicBuckets johnnysOyster motherLoves zumwaltProtocol zumwaltLog permiesBuckets permiesHoles milkwoodBucket nsLionSheet nsBlockBooklet toyamaLion folkFungiBucket reusableBucketTrial';
  for (const key of keys.split(' ')) {
    const [, anchor, id] = page.match(new RegExp(`<li id="src-key-${key}">.*?class="src-archive" href="[^"]*#([^"]*)"[^>]*>Archive ([^<]*)</a></li>`)) ?? [];
    const record = records.get(id);
    assert.ok(record, `${key} links no archive record`);
    assert.equal(anchor, id.toLowerCase(), `${key} links its record’s anchor`);
    assert.equal(record.review, 'Appraised source', `${key}: ${id} is appraised`);
    assert.equal(record.url, sources[key][1], `${key}: ${id} has the page’s url`);
  }
  // Guidance, specifications, protocols and books are not papers.
  const papers = paperArchivePage();
  assert.match(papers, /id="paper-s115"/);
  assert.ok(catalog.some(record => record.kind === 'Grower or community guidance'));
  for (const { id, kind } of catalog.filter(record => /(guidance|specification|protocol|book)$/i.test(record.kind))) {
    assert.ok(!papers.includes(`id="paper-${id.toLowerCase()}"`), `${id} (${kind}) is listed as a paper`);
  }
});

test('holes: inch values parse and print back, and anything else throws', () => {
  assert.equal(inches('27½'), 27.5);
  assert.equal(inches('⅜'), 0.375);
  assert.equal(inches('5½'), 5.5);
  assert.equal(inches('2'), 2);
  assert.throws(() => inches('1–1½'));
  assert.throws(() => inches(''));
  assert.equal(inchText(2), '2');
  assert.equal(inchText(1.5), '1½');
  assert.equal(inchText(0.375), '⅜');
  assert.throws(() => inchText(0.3));
});

test('holes: the bucket trial’s best size and count are the middle ones, as the paper reports', () => {
  const best = rows => rows.reduce((top, row) => row[1] > top[1] ? row : top);
  assert.equal(best(holeTrial.size)[0], 9);
  assert.equal(best(holeTrial.count)[0], 72);
  assert.deepEqual(bagOpening.map(([, grams]) => grams), [...bagOpening.map(([, grams]) => grams)].sort((a, b) => b - a), 'the kept bag leads, the bare block trails');
});
