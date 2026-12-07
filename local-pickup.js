import { menardsAisle } from './best-buys.js';

export const localPickupChecked = '2026-12-04';

export const azureDrop = {
  name: 'Azure Standard · Tinley Park',
  url: 'https://www.azurestandard.com/drop-point-locator',
  rate: 0.085
};

const tractorSupply = {
  name: 'Tractor Supply · Monee',
  url: 'https://www.tractorsupply.com/tsc/store_Monee-IL-60449_2947'
};
const walmart = {
  name: 'Walmart · Orland Hills',
  url: 'https://www.walmart.com/store/1556-orland-hills-il'
};
const menards = {
  name: 'Menards · Tinley Park',
  url: 'https://www2.menards.com/store-details/store.html?store=3086'
};

// [id, product, amount, USD cents, product URL, pickup location, note, optional weight in pounds]
export const localPickup = [
  ['rye', 'Organic whole rye berries', '50 lb', 2770,
    'https://www.azurestandard.com/shop/product/food/grains/rye/whole-berries/rye-grain-organic/10540?package=GR059',
    azureDrop, 'Scheduled community pickup, priced December 6. Azure also lists 5 lb and 25 lb bags.', 50],
  ['wheat', 'Organic hard red wheat berries', '25 lb', 2457,
    'https://www.azurestandard.com/shop/product/food/grains/wheat/hard-red-wheat-berries/hard-red-wheat-organic/11656?package=GR061',
    azureDrop, 'Scheduled community pickup. Azure also lists 5 lb and 50 lb bags.', 25],
  ['chopped-straw', 'Standlee chopped straw', '2 cu ft', 1549,
    'https://www.tractorsupply.com/tsc/product/standlee-premium-western-forage-certified-chopped-straw-25-lb-1129332',
    tractorSupply, 'Pre-chopped wheat or barley straw. Catalog price. Confirm Monee stock and price.'],
  ['straw-bale', 'DuMOR compressed wheat straw bale', '1 bale, 18 cu ft expanded', 1799,
    'https://www.tractorsupply.com/tsc/product/dumor-2-string-compressed-straw-bale-ws01-1347542',
    tractorSupply, 'More straw for a larger run. Catalog price. Confirm Monee stock and price.'],
  ['garden-straw', 'HealthiStraw GardenStraw', '3 cu ft', 2599,
    'https://alsipnursery.com/products/gardenstraw-premium-garden-mulch-3-cubic-foot',
    { name: 'Alsip Nursery · Frankfort', url: 'https://alsipnursery.com/pages/contact-alsip-nursery' },
    'Wheat straw. The listing showed pickup at the Frankfort store.'],
  ['pellets', 'Premium hardwood fuel pellets', '40 lb', 599,
    'https://www.menards.com/main/heating-cooling/fireplaces-stoves/firewood-fire-starters-lighters/premium-hard-wood-fuel-pellets-40-lb/6408282/p-7720120059160453-c-6855.htm',
    menards,
    'Your pellet pick, at its December 6 price. Sold as hardwood and tested to PFI premium standards, but the brand varies, so check the bag for plain hardwood with no additives.', 40],
  ['walmart-alcohol', 'Equate 70% isopropyl alcohol', '32 fl oz', 298,
    'https://www.walmart.com/ip/192925013', walmart, 'Check the store’s pickup availability.'],
  ['target-alcohol', 'up&up 70% isopropyl alcohol', '32 fl oz', 299,
    'https://www.target.com/p/-/A-11454824',
    { name: 'Target · Tinley Park', url: 'https://www.target.com/sl/tinley-park/2035' },
    'Check the store’s pickup availability.'],
  ['distilled-water', 'Great Value distilled water', '1 gal', 147,
    'https://www.walmart.com/ip/10315382', walmart, 'The listing showed pickup in Orland Hills.'],
  ['bucket', 'Century Container food-safe bucket', '5 gal, 90 mil', 384, menardsAisle('century-container-5-gallon-food-safe-bucket/0-307-05/p-1444426310665-c-7113.htm'),
    menards, 'The bucket pick until December 7, 13¢ less than the Walmart four-pack a bucket, on the same trip as the pellets: 42 in stock on December 6. Lid sold separately.'],
  ['bucket-lid', 'Encore Plastics snap-on lid', 'for 3½ and 5 gal pails', 248, menardsAisle('encore-plastics-snap-on-bucket-lid/1130903/p-1444429978382-c-7113.htm'),
    menards, 'The lid Menards lists for that bucket, with no gasket: 119 in stock on December 6.'],
  ['bucket-depot', 'Leaktite food-grade bucket', '5 gal, 70 mil', 598,
    'https://www.homedepot.com/p/300197644',
    { name: 'Home Depot · Orland Park', url: 'https://www.homedepot.com/l/Orland-Park/IL/Orland-Park/60462/1906' },
    'The earlier bucket pick, still $5.98 on December 6. Lid sold separately. Check the branch inventory and any online minimum quantity.']
];

// Azure adds $5 to orders under $50, and its 8.5% applies to the whole invoice, fee included (its FAQ, 2026-12-05).
export const azureFee = { cents: 500, under: 5000 };
export const withDropShipping = cents => Math.round(cents * (1 + azureDrop.rate));
// What a set of order lines costs, before shipping: every line, or only the ids given.
export const azureCents = (rows, ids) => rows.filter(([id]) => !ids || ids.includes(id)).reduce((sum, [, , , cents, qty]) => sum + cents * qty, 0);

// Your Azure order for the Tinley Park drop: only what Azure sells for less than anywhere else on your list, with its
// fee and shipping counted. [id, product, pack, USD cents each, how many, product URL, note]. Checked on Azure's product
// pages, all in stock. The rye is the rye row above, so its price is typed once.
export const azureOrderChecked = '2026-12-05';
const azure = path => `https://www.azurestandard.com/shop/product/${path}`;
const pail2 = 'household-family/storage/buckets-pails-lids/buckets-pails/empty-2-gallon-plastic-pailbucket-without-lid/12390';
const [, ryeName, ryePack, ryeCents, ryeUrl, , , ryeLb] = localPickup.find(([id]) => id === 'rye');
// Azure's label for this rye weighs a quarter cup at 42 g, so a US gallon (64 quarter cups) holds about 5.9 lb.
export const ryeLbPerGallon = 42 * 64 / 453.59237;
// How many lidded 5-gallon buckets the bag needs, none filled past 5 gallons, and what goes in each.
export const ryeBuckets = Math.ceil(ryeLb / (5 * ryeLbPerGallon));
export const ryeLbPerBucket = ryeLb / ryeBuckets;
const ryeKeep = ryeBuckets === 1 ? 'a lidded 5-gallon bucket' : `${['', '', 'two', 'three', 'four'][ryeBuckets] || ryeBuckets} lidded 5-gallon buckets, ${ryeLbPerBucket} lb each`;
export const azureOrder = [
  ['rye', ryeName, `${ryePack}, Azure Market Organics`, ryeCents, 1, ryeUrl,
    `Your grain pick, and the one thing on your list that costs less here. Azure says to sort and rinse it before cooking. Keep it in ${ryeKeep}: Azure’s label weighs a quarter cup at 42 g, about ${ryeLbPerGallon.toFixed(1)} lb a gallon, so ${ryeLbPerBucket} lb fills about ${(ryeLbPerBucket / ryeLbPerGallon).toFixed(1)} of a bucket’s 5 gallons.`]
];
// Checked on Azure the same day and left out of the order, because each costs less elsewhere. Same shape as the order;
// the shopping page sets each against the best buy that beats it. Searched and not sold there at all: isopropyl
// alcohol, hardwood pellets and plain spray bottles.
export const azureElsewhere = [
  ['malt', 'Organic dry barley malt', '2 lb, the smallest bag', 1076, 1,
    azure('food/sweeteners/barley-malt/extract-dry/barley-malt-dry-organic/9038?package=SW014'),
    'Called dry malt extract and non-diastatic, but not labeled light.'],
  ['pails', 'Food-grade 2-gallon pails', '3 pails, 70 mil, metal handles, no lids', 1731, 1, azure(`${pail2}?package=PS823`),
    'HDPE from FDA-approved resin.'],
  ['pail', 'Food-grade 2-gallon pail', '1 pail, 70 mil, no lid', 644, 1, azure(`${pail2}?package=PS087`), 'The fourth bucket.'],
  ['pail-lids', 'Clamp-on lid with a gasket', 'for the 2-gallon pail', 257, 4,
    azure('household-family/storage/buckets-pails-lids/lids/clamp-on-lid-for-2-gallon-plastic-pail/12558?package=PS009'),
    'Azure’s clamp-on lid is rated 3.6★ from 10, and its tear slots need cutting open before it comes off by hand.'],
  ['pail-5', 'Food-grade 5-gallon pail', '1 pail, 90 mil, no lid', 722, 1,
    azure('household-family/storage/buckets-pails-lids/buckets-pails/5-gal-white-pail-metal-handle-90mil-azure-logo/33946?package=PS205'),
    'FDA-approved resin, with Azure’s logo.'],
  ['pail-5-lid', 'Clamp-on lid with a gasket', 'for the 5-gallon pail', 364, 1,
    azure('household-family/storage/buckets-pails-lids/lids/clamp-on-lid-for-5-gallon-plastic-pail/7247?package=PS093'), 'The lid Azure lists for that pail.'],
  ['agar', 'Foods Alive organic agar powder', '2 oz', 1168, 1,
    azure('food/spices-seasonings/seasonings/sea-vegetables/agar-agar/agar-powder-plant-based-gelatin-organic/29748?package=BP716'),
    'Azure’s is sold for cooking, and its bigger packs still cost $4.78 an ounce or more.'],
  ['gypsum', 'Gypsum, lawn and garden', '20 lb, Garden Pearls', 1339, 1,
    azure('outdoor-garden/gardening-supplies/fertilizers-soil-care/gypsum/gypsum-lawn-and-garden/8396?package=GP256'),
    'The only gypsum Azure sells.']
];

// The order plus some more lines: its subtotal, the fee if it is still under the line, and the total at the drop.
// azureWith() is the rye alone.
export const azureWith = (lines = []) => {
  const subtotal = azureCents(azureOrder) + azureCents(lines);
  const fee = subtotal < azureFee.under ? azureFee.cents : 0;
  return { subtotal, fee, total: withDropShipping(subtotal + fee) };
};

// Groceries to cook with, not for the mushrooms. The rye alone is $22.30 short of Azure's $50 line, and food you would eat
// anyway costs less than the fee it drops. Two ways to clear it. On 2026-12-07 you said you’ll store a 25 lb bag of wheat berries, so Your list buys its bucket. Each option's lines are
// shaped like the order's, [id, product, pack, USD cents each, how many, product URL, note], checked on Azure's product pages,
// all in stock; the 25 lb bag is the wheat row above, so its price is typed once. "elsewhere" has one entry per line: the
// same thing at its maker's own shop, read the same day before shipping, [store, product, pack, USD cents, URL]. The flours
// are set against King Arthur's organic flours and the berries against Great River's hard red spring wheat. "amazon" is
// Amazon's listing for the bigger bag, whose price didn't show in search results.
export const azureGroceriesChecked = '2026-12-06';
// Azure's label weighs a quarter cup of this wheat at 45 g, so a US gallon (64 quarter cups) holds about 6.3 lb.
export const wheatLbPerGallon = 45 * 64 / 453.59237;
const [, wheatName, wheatPack, wheatCents, wheatUrl, , , wheatPounds] = localPickup.find(([id]) => id === 'wheat');
// The 25 lb bag of wheat berries you’ll store (2026-12-07) gets lidded 5-gallon buckets of its own, as the rye does.
export const wheatLb = wheatPounds;
export const wheatBuckets = Math.ceil(wheatLb / (5 * wheatLbPerGallon));
const wheatBerries = 'food/grains/wheat/hard-red-wheat-berries/hard-red-wheat-organic/11656';
const cookWheat = 'Whole berries to cook: Azure says to simmer 1 cup in 3 cups of boiling water for about 2 hours, or 50–60 minutes if presoaked.';
const greatRiver = 'https://greatrivermilling.com/products/organic-hard-red-spring-wheat-berries';
const kingArthur = slug => `https://shop.kingarthurbaking.com/items/${slug}`;
export const azureGroceries = [
  {
    id: 'small-bags',
    name: 'three 5 lb bags',
    pitch: 'A flour for everyday baking, a whole-grain flour for bread, and berries to cook whole, in bags small enough that none needs a new bucket.',
    lines: [
      ['flour', 'Organic unbleached all-purpose flour', '5 lb, Azure Market Organics', 762, 1,
        azure('food/flour/unbleached-flour/all-purpose-flour-unbleached-organic/11444?package=FL125'), 'Unbleached, for everyday baking.'],
      ['wheat-flour', 'Organic 100% whole red wheat bread flour', '5 lb, Unifine, Azure Market Organics', 810, 1,
        azure('food/flour/whole-wheat/hard-red/bread-flour-100-whole-red-wheat-unifine-organic/8428?package=FL123'), 'Whole-grain flour from red wheat, sold as bread flour.'],
      ['wheat-5', wheatName, '5 lb, Azure Market Organics', 673, 1, azure(`${wheatBerries}?package=GR062`), cookWheat]
    ],
    elsewhere: [
      ['King Arthur', 'Organic all-purpose flour', '5 lb', 1095, kingArthur('organic-all-purpose-flour')],
      ['King Arthur', '100% organic whole wheat flour', '5 lb', 1095, kingArthur('100-organic-whole-wheat-flour')],
      ['Great River', 'Organic hard red spring wheat berries', '5 lb', 2999, greatRiver]
    ]
  },
  {
    id: 'one-bag',
    name: 'one 25 lb bag of wheat berries',
    pitch: 'One staple in bulk: at Azure the 25 lb bag costs the least a pound of anything here.',
    lines: [['wheat', wheatName, `${wheatPack}, Azure Market Organics`, wheatCents, 1, wheatUrl, cookWheat]],
    elsewhere: [['Great River', 'Organic hard red spring wheat berries', '25 lb', 6499, greatRiver]],
    bucket: true,
    amazon: 'https://www.amazon.com/Great-River-Organic-Milling-25-pounds/dp/B0049YK20Q'
  }
];
