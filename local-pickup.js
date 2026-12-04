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

// [id, product, amount, USD cents, product URL, pickup location, note, optional weight in pounds]
export const localPickup = [
  ['rye', 'Organic whole rye berries', '25 lb', 1476,
    'https://www.azurestandard.com/shop/product/food/grains/rye/whole-berries/rye-grain-organic/10540?package=GR057',
    azureDrop, 'Scheduled community pickup. Azure also lists 5 lb and 50 lb bags.', 25],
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
  ['pellets', 'Premium hardwood fuel pellets', '40 lb', 629,
    'https://www.menards.com/main/heating-cooling/fireplaces-stoves/firewood-fire-starters-lighters/premium-hard-wood-fuel-pellets-40-lb/6408282/p-7720120059160453-c-6855.htm',
    { name: 'Menards · Tinley Park', url: 'https://www2.menards.com/store-details/store.html?store=3086' },
    'Listed price before any rebate. Brands vary. Select the branch and check the bag for plain hardwood with no additives.', 40],
  ['walmart-alcohol', 'Equate 70% isopropyl alcohol', '32 fl oz', 298,
    'https://www.walmart.com/ip/192925013', walmart, 'Check the store’s pickup availability.'],
  ['target-alcohol', 'up&up 70% isopropyl alcohol', '32 fl oz', 299,
    'https://www.target.com/p/-/A-11454824',
    { name: 'Target · Tinley Park', url: 'https://www.target.com/sl/tinley-park/2035' },
    'Check the store’s pickup availability.'],
  ['distilled-water', 'Great Value distilled water', '1 gal', 147,
    'https://www.walmart.com/ip/10315382', walmart, 'The listing showed pickup in Orland Hills.'],
  ['bucket', 'Leaktite food-grade bucket', '5 gal', 598,
    'https://www.homedepot.com/p/300197644',
    { name: 'Home Depot · Orland Park', url: 'https://www.homedepot.com/l/Orland-Park/IL/Orland-Park/60462/1906' },
    'Lid sold separately. Check the branch inventory and any online minimum quantity.']
];
