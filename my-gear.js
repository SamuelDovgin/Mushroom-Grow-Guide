// Where you stand on every best-buys row, from your walk through the list on 2026-12-05. Keyed by the row's pick:
// [status, note, source keys, a short "or" line for the summary of what you still need].
// A status is 'need' (still to get), 'maybe' (not decided), 'have' (you own it, or something that does its job) or
// 'skip' (not buying it for your route). The shopping page brightens what you need, greys out what you have or skip,
// and leaves skipped items out of every list total. A "Have it" tick on the page wins over this in that browser.
// Change a status here when your plans change.
import { price, money } from './cart.js';
import { amazonSixPack, bestBuys, depotPair, harborStepBits, lowesPair, lowesSmallEach, menardsPair, pailCount, tractorPair, walmartPair } from './best-buys.js';
import { amazonBestBuys } from './amazon-best-buys.js';
import { ryeBuckets, ryeLbPerBucket, wheatBuckets, wheatLb } from './local-pickup.js';
import { R } from './route.js';

export const gearChecked = '2026-12-10';
export const gearWords = { need: 'Still need', maybe: 'Maybe', have: 'Have', skip: 'Not buying' };

// How many vault vials are in the bag you ordered, from the row's Amazon cheapest column.
const vialsOrdered = amazonBestBuys.cryovials.cheap[6].units;
const amazonOrder = 'Ordered from Amazon on December 9.';
// One of a pick sold as several, priced by the row's unit.
const bestRow = id => bestBuys.flatMap(([, rows]) => rows).find(row => row.pick === id);
const onePrice = id => Math.round(price(id) / (bestRow(id)?.per?.[0] ?? 1));
// The 5-gallon buckets: one undrilled for mixing, and the ones that hold the bulk rye and wheat, each with a lid.
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const capital = text => text[0].toUpperCase() + text.slice(1);
const grainBuckets = ryeBuckets + wheatBuckets;
const bigBuckets = 1 + grainBuckets;
const screwTop = bestRow('bucket-lid').top[2];

export const gear = {
  // Still-air box
  'clear-tote': ['have', 'Your 112 qt Homz latching clear tote is the still-air box shell.', ['homz112']],
  'sab-covers': ['have', amazonOrder],
  'hole-saw': ['skip', 'You’re making the arm holes another way.'],
  'sab-bags': ['have', 'Your own gallon bags.'],
  'sab-tape': ['have', 'Your clear packing tape.'],
  'sab-tent': ['skip', 'You’re building your own box.'],
  // Clean hands and tools
  alcohol: ['have', 'Ordered two 32 oz bottles of 70% IPA from Walmart on December 7.'],
  gloves: ['have', ''],
  scalpels: ['have', 'Your metal scalpel can go in the canner: wrap it in foil, give it at least 30 minutes at 121 °C (15 psi), the CDC’s minimum for wrapped instruments, and let it dry before opening. Stainless blades take this; carbon-steel ones can rust.', ['cdcSteam']],
  syringes: ['have', `${amazonOrder} When they arrive, check that each wrapper is marked sterile.`],
  needles: ['have', amazonOrder],
  sharps: ['have', amazonOrder],
  // Agar and plates
  'agar-powder': ['have', `${amazonOrder} It keeps until you pour your own plates.`],
  malt: ['have', `${amazonOrder} Your broth jars need it, and so will agar if you pour your own.`],
  'reusable-dishes': ['skip', 'Not for now: you have ready-poured plates.'],
  dishes: ['skip', 'Not for now: you have ready-poured plates.'],
  'poured-mea': ['have', 'Your sterile ready-poured plates.'],
  parafilm: ['have', 'Your cling wrap does this: stretch an inch-wide strip twice round the seam. The pick is the same kind of film, sold for plates.'],
  'distilled-water': ['have', ''],
  // Liquid culture
  'pint-jars': ['have', 'Your quart jars do this job.'],
  'lc-lid': ['skip', 'You’re making your own from autoclavable plastic lids.'],
  'injection-ports': ['have', 'Ordered.'],
  'lid-filters': ['have', 'Your filter stickers.'],
  'broth-kit': ['skip', 'You’re making your own broth.'],
  'stir-plate': ['have', `${amazonOrder} Each broth jar gets one of its four bars before it is sterilized.`],
  // The vault
  cryovials: ['have', `${amazonOrder} The bag of ${vialsOrdered} holds both cultures’ first banks; buy more before you re-bank. Run one vial through a pressure cycle first.`],
  slants: ['skip', 'Passing on the second backup for now.'],
  // Grain spawn
  'rye-azure': ['have', 'Ordered from Azure on December 7 with the 25 lb of wheat berries, for pickup the week of December 13.'],
  gypsum: ['maybe', 'Not needed to start.'],
  'integrator-strips': ['skip', 'Optional with a 15 psi canner.'],
  canner: ['have', 'Your pressure canner, so grain gets the standard 15 psi run.'],
  'mason-jars': ['have', 'Your quart jars.'],
  'sterile-grain': ['skip', 'You’re making grain in jars.'],
  'rye-bags': ['skip', 'You’re making grain in jars.'],
  'filter-bags': ['skip', 'No bags: grain goes in jars.'],
  // Bucket and fruiting
  bucket: ['have', `Ordered Walmart’s four-pack on December 7: ${words[ryeBuckets]} to hold the ${ryeBuckets * ryeLbPerBucket} lb bag of rye, ${ryeLbPerBucket} lb each, ${words[wheatBuckets]} for the ${wheatLb} lb bag of wheat berries, and one kept undrilled for the pellets, mixing and soaking a bucket between flushes. ${money(onePrice('bucket'))} a bucket, sold as food grade; with the gasketed lids, ${money(onePrice('bucket') + onePrice('bucket-lid'))} a bucket, ${money(bigBuckets * (onePrice('bucket') + onePrice('bucket-lid')))} for all ${words[bigBuckets]}. Ordered together with the 2-gallon pails and IPA. Use the mixing bucket for soaking; defer extra soaking buckets until needed.`, [], `Or ${menardsPair} a bucket with a lid with no gasket at Menards (90 mil), ${walmartPair} at Walmart (60 mil), ${tractorPair} at Tractor Supply in pairs, ${depotPair} at Home Depot or ${lowesPair} at Lowe’s`],
  'bucket-lid': ['have', `Marked off December 7. One per bucket, with a food-grade gasket that keeps bugs and damp out of the grain. Lowe’s lists it for its own United Solutions buckets, so press one onto a Walmart bucket before you open the rest. Gasketed lids grip hard: the bucket opener in this row pries them off, and the screw-top upgrade opens by hand, for ${money(screwTop - onePrice('bucket-lid')).replace(/\.00$/, '')} more a lid. While the pellets are hot in the mixing bucket, rest its lid on without snapping it down.`, [], `Or screw-tops on the grain buckets: ${money(grainBuckets * screwTop + onePrice('bucket-lid'))} for all ${words[bigBuckets]} lids`],
  'bucket-2': ['have', `Ordered ${words[pailCount]} from Walmart; Lowe’s lids also marked off December 7. ${words[R.bucketPlan.buckets.length]} for the handbook and ${words[R.bucketPlan.spares]} spares: ${money(pailCount * onePrice('bucket-2'))}, against ${money(pailCount * lowesSmallEach)} for Lowe’s own food-grade pails with the same lids and ${money(amazonSixPack.cents)} for Amazon’s food-grade six-pack delivered. A buyer’s photo shows the Walmart pail’s own Food Grade, BPA Free label.`, [], `Or Lowe’s food-grade pails with the same lids, ${money(pailCount * lowesSmallEach)} for ${words[pailCount]}`],
  'step-bit': ['need', `Added December 22. It goes in your own drill; the ${R.bucketPlan.drainIn} in bit for drains is separate.`, [], `Or Harbor Freight’s two-bit set, ${money(harborStepBits[2])}, to pick one up the same day.`],
  hardwood: ['need', ''],
  'clear-bag': ['have', 'A trash or grocery bag you own, if you can see through it: pins need light, and mushrooms kept dark grow long stems and pale caps.', ['blueLight2026']],
  mister: ['maybe', 'Your spray bottles do for alcohol; a continuous mister lays an even fog instead of a jet. Keep one bottle for alcohol and another for water.'],
  'chopped-straw': ['maybe', 'Left on the list; you’re starting with pellets.'],
  n95: ['skip', ''],
  // Measuring
  hygrometer: ['skip', ''],
  scale: ['have', ''],
  probe: ['skip', '']
};

// A row's status: your own "Have it" tick wins, and unticking something you had makes it needed again.
export function gearStatus(state, id) {
  const [status = ''] = gear[id] ?? [];
  const saved = state.have?.[id];
  if (saved === true) return 'have';
  if (saved === false && status === 'have') return 'need';
  return status;
}

// Rows you aren't buying are left out of the list totals, unless you have since ticked them.
export const isSkipped = (state, id) => Boolean(id) && gearStatus(state, id) === 'skip';
