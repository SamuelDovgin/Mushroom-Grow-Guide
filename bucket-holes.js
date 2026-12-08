// Drilling the fruiting pails: the hole data the bucket handbook (#bucket-plan/holes) and the species page
// (#mushroom-tiers) share. The two patterns themselves are route values (R.bucketPlan, decided December 8); this
// module scales them to other bucket sizes, gives every species profile a verdict, and keeps the trial numbers the
// handbook charts, so each is typed once.
import { R } from './route.js';

const { gallons, oyster, lion } = R.bucketPlan;
// Small counts in words: countWords(4) and countWords('4') are 'four'.
export const countWords = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][Number(n)] ?? String(n);

// Inches as the pages print them ('5½', '⅜', '27½') as a number, for drawing and for the open-area sum.
const glyphs = { '': 0, '¼': 0.25, '½': 0.5, '¾': 0.75, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
export function inches(text) {
  const [, whole = '', part = ''] = String(text).match(/^(\d*)([¼½¾⅛⅜⅝⅞]?)$/) ?? [];
  if (!whole && !part) throw new Error(`Not an inch value: ${text}`);
  return Number(whole || 0) + glyphs[part];
}
// And back, for a number worked out from route values: inchText(2) is '2', inchText(1.5) is '1½'.
export function inchText(value) {
  const whole = Math.floor(value + 1e-9);
  const part = Object.keys(glyphs).find(glyph => Math.abs(glyphs[glyph] - (value - whole)) < 1e-9);
  if (part === undefined) throw new Error(`No inch glyph for ${value}`);
  return `${whole || !part ? whole : ''}${part}`;
}

// Open area in square inches: holes × π × (diameter ÷ 2)².
export const openArea = (holes, diameterIn) => Number(holes) * Math.PI * (inches(diameterIn) / 2) ** 2;

// Other bucket sizes, scaled from your pattern by spacing and untested: neighboring oyster holes about 4–5 in apart,
// rows about 3–4 in apart on taller buckets. Only the 2-gallon lion's mane count has a guide behind it (Folk Fungi);
// the rest of that column is inference.
export const holeSizes = [
  { gallons: '1', oyster: '6', layout: 'two rows of three', lion: '1 or 2' },
  { gallons: String(gallons), yours: true, oyster: oyster.holes, layout: `${countWords(oyster.rows)} rows of ${countWords(oyster.perRow)}`, lion: lion.holes },
  { gallons: '3.5', oyster: '12', layout: 'two rows of six', lion: '3' },
  { gallons: '5', oyster: '18 (15–20)', layout: 'three rows of six', lion: '4' },
  { gallons: '6', oyster: '20', layout: 'four rows of five', lion: '4 or 5' }
];

// Every species profile on #mushroom-tiers, by group: [id, title, what the group means].
export const holeGroups = [
  ['oyster', 'Oyster pattern', `${oyster.holeIn}-inch holes, as many as the table above gives your bucket`],
  ['lion', 'Lion’s mane pattern', `a few ${lion.holeIn}-inch holes`],
  ['untested', 'Untested in a bucket', 'no bucket pattern or yield found'],
  ['top', 'Top fruiters, no side holes', 'they fruit from the top of an opened bag'],
  ['container', 'Another container', 'a block, bottle, jar or log instead'],
  ['bed', 'Beds and casing, no holes', 'grown in a bed, not a container'],
  ['trees', 'Needs living trees', 'not possible in a container']
];

const lionStart = 'No source of its own. Start from the lion’s mane pattern.';
const roots = 'Not possible in a container: it needs living tree roots.';
// Profile name (exactly as #mushroom-tiers spells it): [group, verdict].
export const holeVerdicts = {
  'Blue oyster': ['oyster', `The oyster pattern. UW’s ${R.bucket.holeIn}-inch pattern, ${R.bucket.holes} holes on ${R.bucket.gallons} gallons, is the published alternative.`],
  'Grey / pearl oyster': ['oyster', `Your handbook’s pattern: ${oyster.holes} holes of ${oyster.holeIn} inch on a ${gallons}-gallon pail, in ${countWords(oyster.rows)} staggered rows.`],
  'Phoenix / Italian oyster': ['oyster', 'The oyster pattern. No source gives it different holes; North Spore says it forms larger but fewer clusters, so don’t add holes.'],
  'PoHu oyster': ['oyster', 'The oyster pattern; no source gives it different holes.'],
  'Pink oyster': ['oyster', 'The oyster pattern, in a warm room. GroCycle lists it among the oysters that suit buckets.'],
  'Golden / yellow oyster': ['oyster', 'It would take the oyster pattern, but this guide says don’t grow it: it is invasive in North America.'],
  'Lion’s mane': ['lion', `Your handbook’s pattern: ${lion.holes} holes of ${lion.holeIn} inch on a ${gallons}-gallon pail, on opposite sides, about ${lion.atIn} inches up. Folk Fungi’s guide for the same size of bucket cuts two holes of 1–2 inches; no study has compared hole patterns for it.`],
  'Bear’s head tooth / comb tooth': ['lion', lionStart],
  'Coral tooth': ['lion', lionStart],
  'Elm oyster': ['untested', 'Untested. The oyster pattern is the starting guess; no bucket trial or yield was found.'],
  'Chestnut mushroom': ['untested', 'Not recommended: sellers fruit it from one slash in a sterilized block, and no bucket pattern was found.'],
  'Brown and white beech / buna-shimeji': ['untested', 'Untested. It is grown in bottles and blocks, and no bucket pattern was found.'],
  'Wood ear': ['untested', 'Untested. No bucket pattern was found.'],
  'King oyster / king trumpet': ['top', 'No side holes: it fruits from the top, with a collar of bag wall left standing. GroCycle says it isn’t the best oyster for buckets.'],
  'Black pearl king oyster': ['top', 'Sellers fruit it from the top with a collar, so side holes would be a trial, not a recommendation.'],
  'Bailinggu / white king oyster': ['top', 'No pattern found. It is a king oyster relative, so expect top fruiting.'],
  'Pioppino / black poplar': ['top', 'No side holes: it fruits from the top, with about 4 inches of bag wall left standing.'],
  'Nameko': ['top', 'No side holes: North Spore fruits it from the top, with about 4 inches of wall.'],
  'Maitake / hen of the woods': ['top', 'No side holes: it is fruited from the top of an opened bag, under tight control.'],
  'Shiitake': ['container', 'No holes: it fruits from the whole browned block with the bag off.'],
  'Enoki': ['container', 'No holes: a bottle or jar with a collar, in the cold.'],
  'Reishi / lingzhi': ['container', 'No drilled pattern: antlers form in the closed bag, conks from an opened top.'],
  'Snow fungus / silver ear': ['container', 'No bucket pattern found; it needs its partner fungus.'],
  'Scarlet caterpillar fungus / cultivated cordyceps': ['container', 'No holes: it fruits from the top of its substrate in jars or boxes.'],
  'Cauliflower mushroom': ['container', 'No pattern found: strain-specific controlled cultivation.'],
  'Turkey tail': ['container', 'Not a bucket crop here: outdoor logs.'],
  'Chicken of the woods': ['container', 'Not a bucket crop: wood, and inconsistent at home.'],
  'Wine cap / king stropharia': ['bed', 'Not a hole crop: an outdoor wood-chip bed.'],
  'Almond agaricus': ['bed', 'Not a hole crop: a compost bed.'],
  'Button / cremini / portobello': ['bed', 'Not a hole crop: compost under a casing layer.'],
  'Milky mushroom': ['bed', 'Not a hole crop: straw under a casing layer.'],
  'Paddy straw mushroom': ['bed', 'Not a hole crop: warm straw beds.'],
  'Wood blewit': ['bed', 'Not a hole crop: an outdoor bed.'],
  'Shaggy mane': ['bed', 'Not a hole crop: a compost bed.'],
  'Giant mushroom': ['bed', 'Not a hole crop: warm compost.'],
  'Black morels': ['bed', 'Not a hole crop: outdoor soil beds.'],
  'Blushing morel': ['bed', 'Not a hole crop: indoor research systems so far.'],
  'Périgord black truffle': ['trees', roots],
  'Chanterelles': ['trees', roots],
  'Porcini / king boletes': ['trees', roots],
  'Matsutake': ['trees', roots]
};

// The one controlled bucket trial of hole size and number (Okwulehie & Okwujiako 2008): 2-liter buckets, 5 to a
// treatment. [hole size in mm, or number of holes; fresh grams a bucket (mean); its standard deviation; fruit bodies a
// bucket]. The paper prints the sizes as 7–10 "cm"; they are read here as mm.
export const holeTrial = {
  size: [[7, 29.74, 9.47, 17.2], [8, 40.46, 15.77, 19.8], [9, 61.50, 14.40, 33.8], [10, 40.56, 18.13, 21.6]],
  count: [[54, 24.20, 6.67, 7.4], [63, 46.06, 16.66, 18.6], [72, 56.56, 15.62, 24.4], [81, 29.28, 5.73, 11.0]]
};

// Opening a bag of straw (Upamanya et al. 2021): 2 kg dry rice straw a bag, 10 bags, three flushes.
// [how it was opened, total fresh grams, biological efficiency %].
export const bagOpening = [
  ['Bag kept on, 6–8 holes', 1645, 82.2], ['Top opened', 1537, 76.8], ['Top and bottom opened', 1469, 73.4], ['Bag removed', 1111, 55.6]
];
