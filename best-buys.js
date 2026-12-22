// What to buy for every item the route uses, shown on #purchase/best. Each row names its pick by catalog id, so that
// price lives in one place (purchase-catalog.js). amazon-best-buys.js holds each row's best-value and cheapest Amazon
// listings. Upgrades and other listings carry their own price and the date it was checked, and priceDates() counts
// those dates too, so `npm run check` flags stale ones.
//
// The rule for picks: Amazon, unless something else costs less once shipping and fees are counted. A nearby store
// counts at its shelf price. An online shop whose shipping isn’t known stays only if it saves clearly more than about
// $10, or if its parcel with the other picks from that shop comes out ahead.
//
// A stage: [title, rows, intro, optional callout HTML]. A row: { need, pick, per: [units in the pack, 'a unit'], why, top, alts }.
// pick is what the lists buy, shown as the best value overall. top is an upgrade worth a look, left out where none is: [catalog id, why] or
// [name, pack, USD cents, retailer, listing, ISO date checked, why].
// An alternative: [name, pack, USD cents (0 = free, null = no price shown), retailer, listing, ISO date checked, note],
// or [catalog id, note] for one the catalog already prices, so no price is typed twice. Neither a top nor an
// alternative repeats a listing the row’s Amazon columns already show.
// Checked 2026-12-04. Walmart and Target showed human checks in the latest pass, which were left alone, so their
// prices come from earlier checks. Notes say where a price came from a search result. On 2026-12-05 Lowe’s buckets
// and lids and more vault vials were added. Claude in Chrome refused Amazon that day, so the Amazon vials added then
// come from pages the user opened and pasted in. On 2026-12-06 the Home Depot bucket lids were rechecked in the
// built-in browser, and the rye pick became Azure’s 50 lb bag, which two of the 5-gallon buckets hold. Later that day
// the user found that neither Amazon bucket listing is Prime, so the buckets and lids were priced again for pickup:
// Menards and Home Depot in the built-in browser, with their local stock, and Tractor Supply at the out-of-state store
// its site defaults to. Lowe’s answered Access Denied, so its prices are still December 5’s. The user then pasted
// Tractor Supply’s page at their own store and Amazon’s bucket pages, which gave the Amazon listings and the lid here.
// On 2026-12-07 every item still to buy or marked maybe was searched on eBay in Claude in Chrome (Buy It Now, new,
// US sellers, sorted by price with shipping). eBay listings are added only where they cost less than the pick or near it.
// Later that day Walmart's product and search pages loaded read-only in the built-in browser, with no human check, and
// the bucket rows got Walmart's 5-gallon bucket and lid and its 2-gallon bucket. Later still the bucket picks followed
// the user's own carts: Walmart's United Solutions 5-gallon four-pack and 2-gallon two-packs, read on Walmart's pages,
// with Lowe's lids at the prices in the user's pasted Lowe's cart. Walmart's listing makes no food-grade claim for the
// 2-gallon pail, but a buyer's review photo shows its own Food Grade label.
// A second pass on 2026-12-07 compared the 14 items still to buy against eBay and other sources. The eBay shoe-cover
// seller and the tempting low-price Walmart alternative were opened to check shipping, seller feedback and item sales.
// The step bit was added on 2026-12-22. Menards and Home Depot were read in the built-in browser the day before, and
// Amazon's results and Harbor Freight's page came from the user's paste. Walmart had only outside sellers' bits with
// four reviews or fewer, so none is listed. eBay wasn't checked. Later that day the user's pasted cart showed ZELCAN's
// bit also ships free, three days after NEIKO's, and it became the pick, since the pails aren't drilled for weeks. What
// its listing says about plastics and drill chucks comes from search results.
import { R } from './route.js';
import { usd } from './journal.js';
import { amazonBestBuys } from './amazon-best-buys.js';

const D = '2026-12-04';
const D5 = '2026-12-05';
const D6 = '2026-12-06';
const D7 = '2026-12-07';
const D21 = '2026-12-21';
const D22 = '2026-12-22';
// A listing kept from an earlier pass, at the price and date of its last check.
const EARLIER = '2026-11-30';
const money = cents => usd(cents / 100);
// Under a dollar in cents, as prose writes it: short(13) is '13¢'.
const short = cents => (Math.round(cents) < 100 ? `${Math.round(cents)}¢` : money(cents));
const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

// Lowe’s, checked 2026-12-05 in store-pickup listings: a 5-gallon bucket and the lid Lowe’s lists as its fit, and the
// same for 2 gallons. Other files read these to price the pairs, so each price is typed once. The 2-gallon pair was read
// again on 2026-12-07 in Claude in Chrome: the same prices, with 64 buckets and 4 lids in stock for pickup. Both lids,
// now picks, were in the user's Lowe's cart that day at the same prices; the 5-gallon lid was delivery only.
export const lowes = {
  bucket: ['United Solutions 5-gallon food-grade bucket', '1 white bucket, Item #954435', 748, 'Lowe’s', 'https://www.lowes.com/pd/United-Solutions-5-Gallon-General-Bucket/1000421377', D5],
  lid: ['United Solutions 5-gallon lid', '1 white lid with a food-grade gasket, Item #954436', 348, 'Lowe’s', 'https://www.lowes.com/pd/United-Solutions-12-41-in-White-Plastic-Bucket-Lid/1000458801', D7],
  bucket2: ['United Solutions 2-gallon food-grade bucket', '1 white bucket, Item #954439', 528, 'Lowe’s', 'https://www.lowes.com/pd/United-Solutions-2-Gallon-General-Bucket/1000462837', D7],
  lid2: ['United Solutions 2-gallon lid', '1 white easy-off lid, Item #970568', 198, 'Lowe’s', 'https://www.lowes.com/pd/United-Solutions-9-63-in-White-Plastic-Bucket-Lid/5001381499', D7]
};
export const lowesPair = money(lowes.bucket[2] + lowes.lid[2]);
export const lowesSmallEach = lowes.bucket2[2] + lowes.lid2[2];
// Amazon’s food-grade 2-gallon six-pack with its delivery, the pick until 2026-12-07, against the pails you buy.
const [, , , sixCents, , , { units: sixUnits, ship: sixShip = 0 }] = amazonBestBuys['bucket-2'].value;
export const amazonSixPack = { cents: sixCents + sixShip, units: sixUnits };
// Home Depot’s food-grade pail and orange lid, the earlier picks, checked 2026-12-06, priced as a pair the same way.
const depot = {
  bucket: ['Leaktite 5 gal. 70 mil food-grade bucket', '1 white bucket, #300197644', 598, 'Home Depot', 'https://www.homedepot.com/p/Leaktite-5-gal-70-mil-Food-Grade-Bucket-White-005GFSWH020/300197644', D6],
  lid: ['Home Depot 5 gal. orange lid', '1 snap-on lid with a gasket, #202264044', 198, 'Home Depot', 'https://www.homedepot.com/p/The-Home-Depot-5-gal-Orange-Paint-Bucket-Lid-5GLD-ORANGE-LID-for-5GL-HOMER-PAIL/202264044', D6]
};
export const depotPair = money(depot.bucket[2] + depot.lid[2]);
// Walmart, read 2026-12-07: its cheapest 5-gallon bucket listed as food grade and the lid Walmart sells for that bucket
// family, priced as a pair the same way, and the two picks from your cart, United Solutions' 5-gallon four-pack and
// 2-gallon two-pack. The catalog reads the picks from here.
export const walmart = {
  bucket: ['United Solutions 5-gallon USA flag bucket', '1 white 60 mil bucket, PN0281', 384, 'Walmart', 'https://www.walmart.com/ip/18851374299', D7],
  lid: ['United Solutions white 5-gallon lid', '1 snap-on lid, PN0159', 244, 'Walmart', 'https://www.walmart.com/ip/928870811', D7],
  four: ['United Solutions 5-gallon utility buckets', '4 white buckets, PN0149', 1588, 'Walmart', 'https://www.walmart.com/ip/13744267764', D7],
  pails: ['United Solutions 2-gallon comfort-handle buckets', '2 white buckets, PN0171', 780, 'Walmart', 'https://www.walmart.com/ip/15012358065', D7]
};
export const walmartPair = money(walmart.bucket[2] + walmart.lid[2]);
const bigEach = walmart.four[2] / 4;
// A 2-gallon pail from the two-pack with its Lowe’s lid, and how many the list buys: one per handbook bucket, and the spares.
export const pailEach = walmart.pails[2] / 2 + lowes.lid2[2];
export const pailCount = R.bucketPlan.buckets.length + R.bucketPlan.spares;
// Tractor Supply’s bucket is two for $8 at checkout, with a $2.99 lid sold for it: both read 2026-12-06 at the user’s store.
const tractorLid = 'https://www.tractorsupply.com/tsc/product/fortiflex-5-gallon-bucket-lid';
export const tractorPair = money(800 / 2 + 299);
// Menards’ bucket and lid aisle, where the bucket and lid picks come from.
export const menardsAisle = path => 'https://www.menards.com/main/grocery-home/cleaners-household-essentials/cleaning-supplies/cleaning-tools/' + path;
// Menards’ bucket and lid, the picks until your carts on 2026-12-07, priced as a pair the same way.
const menards = {
  bucket: ['Century Container 5-gallon food-safe bucket', '1 white 90 mil bucket, lid separate', 384, 'Menards', menardsAisle('century-container-5-gallon-food-safe-bucket/0-307-05/p-1444426310665-c-7113.htm'), D7],
  lid: ['Encore Plastics snap-on lid', '1 white lid for 3½ and 5-gallon pails', 248, 'Menards', menardsAisle('encore-plastics-snap-on-bucket-lid/1130903/p-1444429978382-c-7113.htm'), D7]
};
export const menardsPair = money(menards.bucket[2] + menards.lid[2]);
// Harbor Freight’s two-bit set, the step bit to buy in person. my-gear.js reads its price too.
export const harborStepBits = ['Warrior titanium step drill set', '2 bits, 3/16–⅞ in and ¼–1⅜ in, SKU 96275', 1999, 'Harbor Freight', 'https://www.harborfreight.com/2-piece-titanium-nitride-coated-high-speed-steel-step-drills-96275.html', D22];
// Amazon’s cheapest lid, each.
const [, , , amazonLidCents, , , { units: amazonLidUnits }] = amazonBestBuys['bucket-lid'].cheap;

const stillAirBox = ['Still-air box', [
  { need: 'Box shell, if you have no tote', pick: 'clear-tote', why: 'Clear base, clear lid, 65 L and 16½ in tall: the closest match to the study’s 67 L tote of any checked, and about 2½ in taller than either Amazon tote. The box alone is $14.99 if you already own its lid.', alts: [
    ['tote-big', 'Roomier and a little cheaper, but only 13 in tall, with a white lid.'],
    ['IKEA SAMLA 34 gal with lid', '130 L, 31 × 22½ × 17 in, on casters', 3799, 'IKEA', 'https://www.ikea.com/us/en/p/samla-box-with-lid-clear-s29440819/', D, 'Twice the study box’s size and price.'],
    ['Sterilite 66 qt Latch Box', '6 totes, clear base and lid, 24 × 16 × 13⅞ in', 8795, 'Walmart', 'https://www.walmart.com/ip/6245808699', D, 'About $14.66 a tote, but only found as a six-pack.'],
    ['Sterilite 108 qt Stacker Box', '8 totes, clear base, gray lid, 25¾ × 18⅜ × 19⅜ in', 17249, 'Target', 'https://www.target.com/p/-/A-87079815', D, 'The tallest, at about $21.56 a tote; no single-tote price was found.']
  ] },
  { need: 'Arm cuffs', pick: 'sab-covers', per: [100, 'a cover'], why: 'Plastic film wipes clean with alcohol and the elastic grips the forearm. At about 7¢ a cover, fit fresh cuffs whenever they stretch or stain.', alts: [
    ['SAFEKO waterproof shoe covers', '100, plastic film, elastic opening', 799, 'Amazon', 'https://www.amazon.com/SAFEKO-Waterproof-Shoe-Covers-Disposable/dp/B0GJTK4H56', D, 'An earlier pick: $1 more, with a lower rating (3.8★ from 205).'],
    ['HDX shoe covers', '3 pairs, polypropylene fabric, #04627HDX', 498, 'Home Depot', 'https://www.homedepot.com/p/HDX-Shoe-Covers-3-Pack-04627HDX/321015557', D, 'In stores, but about 83¢ a cover, and fabric doesn’t wipe clean.'],
    ['PE disposable shoe covers', '100, plastic film', 493, 'Walmart Business', 'https://business.walmart.com/ip/100-Pack-Clear-Plastic-Disposable-Shoe-Covers-Outdoor-Use-Waterproof-Dirt-Resistant-Overshoes-Home-Carpet-Cleaning-Rainy-Weather-Blue/19634123348', D, 'Cheaper, but the listing doesn’t say the opening is elastic.'],
    ['Choice polypropylene shoe covers', '1,000, fabric', 5949, 'WebstaurantStore', 'https://www.webstaurantstore.com/shoe-cover-polypropylene-blu-lg-10pk-cs/167BLPPSCLG.html', D, 'A case for a business, at about 6¢ a cover.'],
    ['TECHTONGDA high-elastic shoe covers', '100, PE plastic film', 537, 'eBay', 'https://www.ebay.com/itm/364581858184', D7, '$1.62 less delivered; seller bizboom25 has 99.4% positive feedback (about 3,000 ratings), but this item has sold only 12. New with 30-day returns; buyer pays return shipping. Walmart’s $3.43 listing adds $5.50 shipping and its seller is rated 3.1/5.']
  ] },
  { need: 'Arm holes', pick: 'hole-saw', why: 'The cheapest saw with its arbor, and less than any set checked, but it cuts only 4 in holes, the compact option. Your Homz layout drills and snips 6 in holes, so you can skip it.',
    top: ['Milwaukee 4¼ in Hole Dozer', 'Saw, arbor and pilot bit, 49-56-9687', 4197, 'Home Depot', 'https://www.homedepot.com/p/Milwaukee-4-1-4-in-HOLE-DOZER-Bi-Metal-Hole-Saw-with-3-8-in-Arbor-and-Pilot-Bit-49-56-9687/313427614', D, 'Bi-metal, ready to use with its arbor and pilot bit, and a size near the study’s 11 cm holes; about four times the price.'], alts: [
    ['WARRIOR hole saw set', '18 pieces: 13 saws from ¾ to 5 in, #57524', 1499, 'Harbor Freight', 'https://www.harborfreight.com/34-in-to-5-in-carbon-steel-hole-saw-set-18-piece-57524.html', D, 'An earlier pick, with a 5 in saw for big hands. A coupon had it at $11.99 through December 13.'],
    ['WARRIOR bi-metal hole saw set', '3 saws: 3, 4 and 4¼ in, #57526', 1999, 'Harbor Freight', 'https://go.harborfreight.com/sku/57526/', D, 'Adds a 4¼ in saw, nearest the study’s 11 cm, but needs a mandrel and pilot bit sold separately.'],
    ['Diablo 4¼ in bi-metal hole saw', '1 saw, DHS4250', 2499, 'Home Depot', 'https://www.homedepot.com/p/DIABLO-4-1-4-in-Bi-Metal-Hole-Saw-with-2-3-8-in-Cutting-Depth-DHS4250/301697723', D, 'A sturdy bi-metal saw, but an arbor to fit it is another $19.94 at the same store.']
  ] },
  { need: 'Flaps', pick: 'sab-bags', per: [20, 'a bag'], why: 'The box needs only two, and this 20-pack costs about what the 60-bag store brand does without a trip to the store. Freezer bags are thicker than storage bags, so they hang flatter over the holes.',
    top: ['Ziploc gallon freezer bags', '66 bags, stand-up bottom', 961, 'Amazon', 'https://www.amazon.com/dp/B0DGN9C8QF', D, 'Brand-name freezer bags rated 4.8★ from 30,651, at about 15¢ a bag.'], alts: [
    ['Great Value gallon freezer bags', '60 bags, double zipper', 394, 'Walmart', 'https://www.walmart.com/ip/44676670', D, 'An earlier pick: three times as many bags for the same money, if you’re already at Walmart.'],
    ['Great Value Freezer Guard gallon bags', '80 bags', 496, 'Walmart', 'https://www.walmart.com/ip/seort/624605773', D, 'About 6¢ a bag, if you’ll use 80.'],
    ['Ziploc freezer gallon bags', '80 bags, 2.7 mil', 1248, 'Walmart', 'https://www.walmart.com/ip/Ziploc-Freezer-Gallon-Bag-School-Supplies-Stay-Open-Design-Grip-n-Seal-Technology-Reusable-80-Count/766832294', D, 'About 16¢ a bag.'],
    ['Great Value storage gallon bags', '80 bags', 467, 'Walmart', 'https://www.walmart.com/ip/Great-Value-Fresh-Seal-Double-Zipper-Storage-Bags-Gallon-80-Count/44676672', D, 'Thinner than freezer bags, at about 6¢ a bag.']
  ] },
  { need: 'Tape', pick: 'sab-tape', why: 'A small roll is plenty: the rims, cuffs and flaps use well under half of a 25 yd roll. It is clear, so you can still see in, it peels off when a cuff needs replacing, and it costs less in store than the Amazon roll.', alts: [
    ['Scotch Heavy Duty packing tape', '1.88 in × 54.6 yd, #3850', 597, 'Walmart', 'https://www.walmart.com/ip/seort/21175897', D, 'Cheaper per yard, but far more tape than the box will use.'],
    ['Gorilla Crystal Clear Repair Tape', '1.88 in × 9 yd', 796, 'Walmart', 'https://www.walmart.com/ip/5001971237', D, 'Gorilla says it should work well on plastic. Buy it only if packing tape lets go.']
  ] },
  { need: 'A box to buy instead', pick: 'sab-tent', why: 'A large folding box with zippered clear walls and elastic arm holes, sold with a thermometer and two spray bottles. No bought box has been tested, and cuffs alone did nothing measurable in the study, so tape weighted flaps over its ports.',
    top: ['still-air', 'Fabric arm sleeves that close with drawstrings, from a mycology shop, at about twice the price. It hasn’t been tested either.'], alts: [
    ['Bella Bora V1 still-air box', '36 × 18 × 18 in, folding', 4179, 'Hydrobuilder', 'https://hydrobuilder.com/products/bella-bora-still-air-box-v1', D, 'A smaller box for $7 more.'],
    ['Blue Myco large still-air box', '38 × 20 × 25 in, folding', 3399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/blue-myco-large-still-air-box-sab-sterile-workstation-38-x-20-x-25', D, '80¢ less before shipping, from a mycology shop, and back in stock when checked.'],
    ['Myco Labs still-air box bundle', '30 × 21 × 21 in, with gloves and a case', 3299, 'Amazon', 'https://www.amazon.com/dp/B0GJTWNXJ4', D, 'Smaller and a little cheaper, with only 17 ratings (4.4★).']
  ] }
], 'Parts for the covered box from a tote you own, then a tote and a box to buy if you have neither. The <a href="#still-air-box/options">still-air box guide</a> ranks every option.'];

const cleanBench = ['Clean hands and tools', [
  { need: 'Alcohol for the box, gloves and ports', pick: 'alcohol', per: [32, 'a fl oz'], why: 'The 32 oz store bottle is the cheapest size per ounce: 16 oz bottles cost about a third more, gallons more again, and Amazon’s listings about twice as much. 70% is the strength the guide uses.', alts: [
    ['Equate 70% isopropyl alcohol', '32 fl oz', 298, 'Walmart', 'https://www.walmart.com/ip/Equate-70-Isopropyl-Alcohol-Antiseptic-32-fl-oz/192925013', D, 'The same price, from search results.'],
    ['Equate 70% isopropyl alcohol', '16 fl oz', 198, 'Walmart', 'https://www.walmart.com/ip/Equate-70-Isopropyl-Alcohol-16-fl-oz/808000689', D, 'About a third more per ounce.'],
    ['Uline 70% isopropyl alcohol', '4 × 1 gal, S-17474', 10100, 'Uline', 'https://www.uline.com/Product/Detail/S-17474/First-Aid/70-Isopropyl-Alcohol-1-Gallon-Bottle', D, 'Twice the price per ounce of the 32 oz bottle, sold only by the carton, plus shipping.'],
    ['Equate 70% isopropyl alcohol', '3 × 32 fl oz', 799, 'eBay', 'https://www.ebay.com/itm/377119133405', D7, '$2.66 a bottle with free delivery, 33¢ less a bottle than the pick if you’ll use three, from a reseller that had sold 602. Only one was left when checked.']
  ] },
  { need: 'Gloves', pick: 'gloves', per: [100, 'a glove'], why: 'Powder-free 4 mil nitrile exam gloves at about 8¢ each. Choose your size on the listing and check that size’s price; for this work any exam glove does once it is sprayed with alcohol.',
    top: ['Medical Soft Max nitrile exam gloves', '100, powder-free, 3.5 mil', 898, 'Amazon', 'https://www.amazon.com/dp/B0C9SBFGZR', D, 'Rated 4.8★ from 32,583, far more than any other box checked, for $1 more; a little thinner.'], alts: [
    ['BodyMed nitrile exam gloves', '100, powder-free, sizes XS–XL', 999, 'Target', 'https://www.target.com/p/bodymed-nitrile-gloves-for-exam-and-home-use-100-count-latex-powder-free-disposable-gloves-for-medical/-/A-1010261605', D, '$2 more.'],
    ['HARDY 5 mil nitrile gloves', '100, powder-free, #68496', 1299, 'Harbor Freight', 'https://www.harborfreight.com/5-mil-nitrile-powder-free-gloves-100-pc-medium-light-blue-68496.html', D, 'Thicker, and on the shelf in stores, for $5 more.'],
    ['Kirkland Signature nitrile exam gloves', '400, two boxes of 200', 1899, 'Costco', 'https://www.costco.com/p/-/kirkland-signature-nitrile-exam-gloves-400-count-size-small/4201023891', D, 'About 40% less per glove, but members only, and the price came from a price tracker, not Costco’s page.'],
    ['North Spore black nitrile gloves', '100', 1399, 'North Spore', 'https://northspore.com/products/black-nitrile-disposable-laboratory-gloves-100-ct', D, '$6 more.']
  ] },
  { need: 'Scalpels', pick: 'scalpels', per: [10, 'a scalpel'], why: 'Ten sterile #10 scalpels with handles, individually wrapped, so every session starts with a fresh blade and nothing needs flaming.', alts: [
    ['Dynarex 4110 disposable scalpels', '10 × #10, sterile peel pouches', 1131, 'Target', 'https://www.target.com/p/dynarex-4110-medicut-scalpels-disposable-sterile-box-of-10/-/A-1000998877', D, 'A sale price (regularly $14.65), about 43¢ more a scalpel.'],
    ['Myco Labs sterile scalpels', '5 × #10, SCP5', 699, 'Myco Labs', 'https://www.mycolabs.com/disposable-sterile-scalpels-pack-of-5', D, 'Capped blades and a ruler on the handle, at twice the price per scalpel.'],
    ['scalpel-handle', 'A stainless handle takes cheap blades, but you clean and sterilize it between uses.'],
    ['P&P Medical sterile scalpel blades', '100 × #11, each foil-wrapped, blades only', 899, 'Amazon', 'https://www.amazon.com/Disposable-Surgical-Scalpel-Individually-SURGICAL/dp/B07RFVXTP9', D, 'Under 10¢ a blade for a No. 3 handle; the price came from search results.']
  ] },
  { need: 'Syringes', pick: 'syringes', per: [100, 'a syringe'], why: 'The cheapest 100-pack with enough ratings to trust, at about 17¢ a syringe, so every transfer gets a fresh one. Its title says sterile but its description only says individually blister-wrapped, so check each wrapper is marked sterile when the box arrives. Yalomi’s slip-tip box looks almost the same: check the title says Luer Lock.', alts: [
    ['BH Supplies sterile syringes', '100 × 10 mL Luer lock, individually wrapped', 1979, 'Amazon', 'https://www.amazon.com/dp/B07KW4KLG2', D, 'An earlier pick with far more ratings (4.8★ from 3,063), for $2.30 more; 200 were $37.98. The same seller has a slip-tip version, so check which you choose.'],
    ['Cap Top Tinz sterile syringes', '100 × 10 mL Luer lock, individually wrapped', 1799, 'Amazon', 'https://www.amazon.com/dp/B0C2VB97B1', D, '50¢ more, rated 4.6★ from 1,600.'],
    ['Reusable glass syringes, metal Luer lock', '2 × 10 mL borosilicate glass, no needles', 1699, 'Amazon', 'https://www.amazon.com/dp/B09STNVK24', D, 'The reusable choice, rated 3.9★ from 252; the listing says it takes high-temperature sterilizing. Take it apart, wrap it in foil and cook it in the pot before each session. 100 disposables cost about the same.'],
    ['EZ-Dose sterile syringes', '100 × 10 mL Luer lock, #103951', 2619, 'U.S. Plastic', 'https://www.usplastic.com/catalog/item.aspx?itemid=173120', D, 'Confirmed sterile and wrapped on the product page, for about $9 more plus shipping.'],
    ['North Spore sterile syringes', '5 × 10 mL', 499, 'North Spore', 'https://northspore.com/products/sterile-mycology-syringes-needles', D, 'More than five times the price per syringe, but enough if you want only a few.']
  ] },
  { need: 'Needles (syringe tips)', pick: 'needles', per: [100, 'a needle'], why: 'Sterile, individually wrapped 16 gauge, 1½ in Luer-lock needles at about 8¢ each; the wide bore passes broth with strands of mycelium. The listing marks them for industrial or laboratory use only, so never use them on a person or animal.', alts: [
    ['Microppose sterile 16G needles', '20 × 1½ in, Luer lock', 499, 'Microppose', 'https://microppose.com/products/sterile-16g-1-5-inch-luer-lock-syringe-needles?variant=44938332635286', D, 'An earlier pick: about 25¢ each from a mycology shop, plus shipping.'],
    ['Microppose sterile 16G needles', '100 × 1½ in, Luer lock', 1699, 'Microppose', 'https://microppose.com/products/sterile-16g-1-5-inch-luer-lock-syringe-needles', D, 'About 17¢ each, twice the Amazon box, before shipping.'],
    ['Producer’s Pride disposable needles', '6 × 16G × 1½ in', 299, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/producers-pride-disposable-needle-16g-x-1-1-2-pack-of-6-1019813', D, 'On the shelf in farm stores if you need a few today; check the pack says sterile.'],
    ['Jeffers sterile veterinary needles', '100 × 16G × 1½ in, individually packed', 1709, 'Amazon', 'https://www.amazon.com/dp/B0F4RVDM7D', D, 'About 17¢ each, with only 13 ratings (4.8★).'],
    ['Reusable stainless needles', '10 × 16G, 304 stainless', 1360, 'Amazon', 'https://www.amazon.com/dp/B0F9X218K3', D, 'The reusable choice, rated 4.1★ from 89, but the listing doesn’t say they fit a Luer lock. Wash and sterilize them after every use.'],
    ['Monoject hypodermic needles', '100 × 18G × 1½ in, Luer lock', 1795, 'Mountainside Medical', 'https://mountainside-medical.com/collections/syringes/products/monoject-hypodermic-needle-without-safety-18-gauge-1-1-2-inch', D, 'A narrower bore at about twice the price per needle; the price came from search results.'],
    ['Microppose Deep Draw needles', '5 × 16G × 5 in', 599, 'Myco Labs', 'https://www.mycolabs.com/the-deep-draw-extra-long-5-inch-16g-sterile-syringe-needle-5-pack.aspx', D, 'Long enough to reach the bottom of a jar, if a short needle can’t reach the broth.'],
    ['Myco Labs spore injection pack', '5 × 16G needles, gloves, 10 prep pads and a mask', 550, 'Myco Labs', 'https://www.mycolabs.com/sterile-spore-injection-pack.aspx', D, 'About $1.10 a needle: a starter pack, not a refill.']
  ] },
  { need: 'Used needles and blades', pick: 'sharps', why: 'A 1 qt container with a locking lid, for about half the price of a BD container. Close it when it is three-quarters full and follow your community’s disposal rules.',
    top: ['BD sharps container', '1.4 qt, vertical entry', 1323, 'Walmart Business', 'https://business.walmart.com/ip/565161900', EARLIER, 'A medical brand’s container, a little larger, at about twice the price.'], alts: [
    ['Ever Ready First Aid sharps container', '1 qt, locking lid', 695, 'Walmart', 'https://www.walmart.com/ip/2522653341', D, 'The same price, in store.'],
    ['Empty laundry detergent jug', 'heavy-duty plastic, tight cap', 0, 'home', 'https://www.fda.gov/medical-devices/safely-using-sharps-needles-and-syringes-home-work-and-travel/sharps-disposal-containers', D, 'FDA notes that some community guidelines accept one when no FDA-cleared container is at hand: leak-resistant, steady upright, with a tight, puncture-resistant lid. Check your local rules first.']
  ] }
], 'What every session in the still-air box uses up, priced per use.'];

const agarPlates = ['Agar and plates', [
  { need: 'Agar, if you pour your own', pick: 'agar-powder', per: [8, 'an oz'], why: 'Plain agar at about $1.25 an ounce, a price only a 5 lb tub matched. At the guide’s recipe 8 oz makes about 11 L, years of plates, and agar plus malt comes to about 3¢ a plate against $1.30–$1.60 for one bought pre-poured.', alts: [
    ['Hoosier Hill Farm agar powder', '5 lb', 9999, 'Amazon', 'https://www.amazon.com/dp/B0BYQ7SXF3', D, 'The same $1.25 an ounce, rated 4.6★ from 911, but far more than a home lab will use.'],
    ['Agar agar powder', '18 oz', 2499, 'Amazon', 'https://www.amazon.com/dp/B0DP98H8KF', D, 'About $1.39 an ounce, rated 4.4★ from 833.'],
    ['Myco Labs agar powder', '1 lb, high gel strength', 2399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/myco-labs-agar-agar-powder-100-pure-high-strength-powder-1-lb', D, 'An earlier pick: about $1.50 an ounce, plus shipping.'],
    ['Myco Labs agar powder', '1 lb, high gel strength', 2499, 'Myco Labs', 'https://www.mycolabs.com/myco-labs-agar-agar-powder-100-pure-high-strength-powder-1-lb.aspx', D, 'The same powder for a dollar more.'],
    ['NOW Foods agar powder', '5 oz (142 g)', 1349, 'NOW Foods', 'https://www.nowfoods.com/products/natural-foods/agar-powder', D, 'Cooking agar, also sold at Target and Walmart for more; over twice the price per ounce.'],
    ['Telephone brand agar powder', '5 × 25 g packets', 1272, 'Walmart', 'https://www.walmart.com/ip/Agar-Agar-Powder-Telephone-Brand-5-pack/932178856', D, 'Over twice the price per ounce, and the listing showed unavailable.'],
    ['agar-mix', 'Agar and malt in one powder: simpler, at more than twice the cost per plate.']
  ] },
  { need: 'Malt for agar and broth', pick: 'malt', per: [16, 'an oz'], why: `Plain light dry malt, the kind both recipes use. A pound makes about ${Math.round(454 / (R.broth.maltPercent * 10))} L of broth at ${R.broth.maltPercent}%, so it lasts for years. A homebrew shop saves only a few dollars on a bag, before its shipping.`, alts: [
    ['Briess Golden Light DME', '3 lb', 1995, 'Amazon', 'https://www.amazon.com/dp/B0038O8LVU', D, 'About 42¢ an ounce instead of 58¢, if you also brew; rated 4.8★ from 474.'],
    ['Briess Golden Light DME', '1 lb', 599, 'Beer Meister', 'https://www.beermeister.com/products/briess-cbw-golden-light-dry-malt-extract-1-lb', D, 'An earlier pick: about $3 less before shipping.'],
    ['Briess Golden Light DME', '1 lb', 799, 'Adventures in Homebrewing', 'https://homebrewing.org/products/briess-golden-light-dme-1-lb', D, 'About $1.25 less before shipping.'],
    ['Briess Golden Light DME', '1 lb', 1134, 'Walmart', 'https://www.walmart.com/ip/115095704', D, 'About $2 more, from a marketplace seller.']
  ] },
  { need: 'Plates you wash and reuse', pick: 'reusable-dishes', per: [20, 'a dish'], why: 'Polypropylene survives the pot again and again, so 20 dishes replace years of disposables. Two Amazon ten-packs cost nearly twice as much, and these can share a Microppose parcel with the filter patches. They arrive sterile; after that, wash them and cook them foil-wrapped.',
    top: ['Karter Scientific glass Petri dishes', '10 × 90 mm, borosilicate', 1729, 'Amazon', 'https://www.amazon.com/dp/B08HSH4LLZ', D, 'Borosilicate glass stays clear and won’t warp in the pot, though it can break; rated 3.9★ from 244.'], alts: [
    ['Supertek borosilicate glass Petri dishes', '10 × 90 mm, fused edges', 4975, 'Fisher Scientific', 'https://www.fishersci.com/shop/products/fused-edges-glass-petri-dishes-covers-5/p-7250609', D, 'Lab-grade glass at about six times the price per dish; the price came from a preview page.'],
    ['Glass Petri dishes', '10 × 90 mm', 3710, 'Ward’s Science', 'https://www.wardsci.com/us/en/product/26863430/glass-petri-dishes', D, 'The cheapest lab-supplier glass found, but the listing names neither the glass nor an autoclave rating.'],
    ['Microppose reusable Petri dishes', '500 × 90 mm, polypropylene, vented', 9499, 'Myco Labs', 'https://www.mycolabs.com/microppose-reusable-autoclavable-petri-dishes-90mm-x-15mm-plates-with-vented-lid-sterile-500-pack-case.aspx', D, 'About 19¢ a dish, but out of stock and far more than a home lab needs.']
  ] },
  { need: 'Disposable plates, if you pour your own', pick: 'dishes', per: [25, 'a dish'], why: 'Sterile 90 mm polystyrene dishes at about 34¢ each. They are single-use: polystyrene can’t go in the pot, so pour cooled sterile agar into them.',
    top: ['Microppose vented Petri dishes', '20 × 90 mm, triple-vented lids', 1299, 'Myco Labs', 'https://www.mycolabs.com/petri-dishes-90mm-x-15mm-plates-with-vented-lid-sterile-20-pack.aspx', D, 'Gamma-sterilized in a nitrogen-flushed sleeve, with triple-vented lids, at about twice the price per dish.'], alts: [
    ['Eerrhhaq sterile plastic Petri dishes', '30 × 90 × 15 mm', 1199, 'Amazon', 'https://www.amazon.com/dp/B08LV7JD4F', D, 'About a fifth more per dish, rated 4.4★ from 836.'],
    ['Sterile Petri dishes', '20 × 90 mm polystyrene', 800, 'Rainbow Resource', 'https://rainbowresource.com/073866.html', D, 'An earlier pick: 40¢ a dish, plus shipping.'],
    ['Microppose sterile Petri dishes', '20 × 90 mm, polystyrene', 999, 'Microppose', 'https://microppose.com/products/standard-90mm-15mm-polystyrene-petri-dish', D, 'About half again as much per dish, before shipping.'],
    ['Microppose sterile Petri dishes', '500 × 90 mm, a case', 8999, 'Microppose', 'https://microppose.com/products/standard-90mm-15mm-polystyrene-petri-dish', D, 'About 18¢ a dish, but out of stock when checked, and far more than a minimal-agar route pours.']
  ] },
  { need: 'Plates ready to use', pick: 'poured-mea', per: [5, 'a plate'], why: 'Malt agar, 20 mL a plate, pressure-sterilized and in stock. In one Myco Labs parcel with the slants and lids, two packs cost about $22 less than rated Amazon listings before shipping. Keep them in the fridge and use them within 3–4 weeks.', alts: [
    ['North Spore pre-poured agar plates', '10, potato dextrose agar', 1299, 'North Spore', 'https://northspore.com/products/pre-poured-petri-dish-contains-agar-media', D, 'About a fifth less per plate, but potato dextrose agar rather than malt.'],
    ['Myco Labs MEA plates', '10', 1599, 'Myco Labs', 'https://www.mycolabs.com/pre-poured-sterilized-malt-extract-agar-plates-10-pack.aspx', D, 'The same price per plate as the five-pack, with more to use up before they age.'],
    ['Midnight Mushroom MEA plates', '10, each sealed', 1700, 'Midnight Mushroom Co.', 'https://midnightmushroomco.com/products/10-pack-agar-plates', D, 'The most per plate of those checked; from search results.']
  ] },
  { need: 'Sealing plates', pick: 'parafilm', per: [280, 'a foot'], why: 'Stretch film sold to seal plates the way Parafilm does: 280 ft at under 5¢ a foot. Thickness and gas exchange aren’t listed.',
    top: ['Parafilm M laboratory film', '2 in × 250 ft', 3026, 'Amazon', 'https://www.amazon.com/dp/B005KDF3X6', D, 'The genuine lab film, 2 in wide and gas-permeable, rated 4.6★ from 746, at more than twice the price.'], alts: [
    ['Microppose lab poly film', '1.25 in × 280 ft', 1250, 'Myco Labs', 'https://www.mycolabs.com/microppose-laboratory-poly-film-1-25-x-280-ft.aspx', D, 'An earlier pick: the same film 49¢ less, plus shipping.'],
    ['Parafilm M', '2 in × 250 ft, S-25928', 4400, 'Uline', 'https://www.uline.com/Product/Detail/S-25928/Labware/ParaFilm-M-Lab-Film-5-Mil-2-x-250', D, 'The genuine roll for about $14 more than on Amazon, plus shipping.'],
    ['3M Micropore paper tape', '12 rolls, 1 in × 10 yd', 1354, 'Walmart', 'https://www.walmart.com/ip/236920449/', D, 'Breathable: it keeps dust out, but plates dry faster than under film.']
  ] },
  { need: 'Distilled water', pick: 'distilled-water', why: 'Broth, agar and the vault vials all start with it, and a gallon covers several pot runs. Store prices vary a little.', alts: [
    ['Great Value distilled water', '6 × 1 gal', 822, 'Walmart', 'https://www.walmart.com/ip/14789607430', D, 'The same price per gallon, so buy one at a time.']
  ] }
], 'Pouring your own plates costs pennies each; plates bought pre-poured cost more but skip a pot run.'];

const liquidCulture = ['Liquid culture', [
  { need: 'Jars for broth, agar and grain', pick: 'pint-jars', per: [12, 'a jar'], why: 'Wide-mouth pints fit the Pro’s rack about four at a time and take the ready-made filter lids. Mainstays sells them as canning jars, and Amazon’s pints cost over twice as much.',
    top: ['Ball wide-mouth pint jars', '12 × 16 oz, lids and bands', 1449, 'Target', 'https://www.target.com/p/ball-16oz-12pk-glass-wide-mouth-mason-jar-with-lid-and-band/-/A-50624128', D, 'A canning brand’s jars with lids and bands, for about 18% more.'], alts: [
    ['Ball wide-mouth pint jars', '12 × 16 oz', 1699, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/ball-wide-mouth-pint-jar-pack-of-12', D, 'Handy on a pellet run, at $2.50 more than Target; from search results.']
  ] },
  { need: 'Lids for Jar A and Jar B', pick: 'lc-lid', per: [6, 'a lid'], why: 'Wide-mouth lids with a 0.22 µm filter and a self-healing port already fitted, so there’s nothing to drill, for less per lid than any Amazon pack checked. The seller says to pressure-sterilize the jar with the lid on.',
    top: ['North Spore culture jar lids', '6 stainless lids, 10 filters, 10 ports', 3499, 'North Spore', 'https://northspore.com/products/wide-mouth-jar-culture-lid-with-injection-port-filter', D, 'Stainless steel, which resists rust, with spare filters and ports, at more than four times the price.'], alts: [
    ['Biomed Scientific culture jar lids', '6 wide-mouth polypropylene lids with 0.22 µm filters', 1999, 'Amazon', 'https://www.amazon.com/dp/B08XM12VW4', D, 'Plastic, so nothing rusts, rated 4.4★ from 455, at about 2½ times the price.'],
    ['Myco Lid Pro', '1 reusable lid with a Luer-lock port and a 5 in needle', 1499, 'Myco Labs', 'https://www.mycolabs.com/myco-lid-pro-the-ultimate-reusable-liquid-culture-jar-lid.aspx', D, 'Draws through a capped Luer port, but its filter is 0.45 µm, not 0.22, and one lid costs twice the six-pack.'],
    ['injection-ports', 'Make your own instead: a port and a filter patch on each drilled canning lid.']
  ] },
  { need: 'Ports for lids you drill', pick: 'injection-ports', per: [50, 'a port'], why: 'Silicone ports backed with 3M high-temperature adhesive. One goes on each drilled lid, so a pack lasts for years.', alts: [
    ['NRAMOOS injection ports and filters', '100 ports with filter stickers', 1399, 'Amazon', 'https://www.amazon.com/dp/B0C197L3LM', D, 'Cheaper per port, rated 4.7★ from 328, but the listing gives conflicting sizes and its filters are 0.3 µm.'],
    ['Microppose self-healing injection ports', '50 × 18 mm', 1050, 'Microppose', 'https://microppose.com/products/adherable-injection-ports-for-plant-mushroom-tissue-culture?variant=40121959284886', D, '51¢ more, before shipping.'],
    ['Myco Labs self-healing injection ports', '50, 3M adhesive', 999, 'Myco Labs', 'https://www.mycolabs.com/reusable-self-healing-injection-ports-50-pack', D, 'An earlier pick, at the same price plus shipping; rated for pressure-cooker temperatures.']
  ] },
  { need: 'Filters for lids you drill', pick: 'lid-filters', per: [50, 'a patch'], why: 'A 0.22 µm patch over a ¼-inch hole in a canning lid is the cheapest filter. Amazon’s 0.22 µm patches cost over three times as much, and these can share a Microppose parcel with the reusable dishes.',
    top: ['Myco Labs round filter vents', '50 × 19 mm, 0.22 µm', 699, 'Myco Labs', 'https://www.mycolabs.com/round-air-filter-vents-0-22-micron-with-3m-backing-50-pack.aspx', D, 'Rated on the page for 250 °F at 15 psi through repeated cycles, for $3 more.'], alts: [
    ['Zonon synthetic filter stickers', '256 × 20 mm, 0.3 µm', 1499, 'Amazon', 'https://www.amazon.com/dp/B08T1T8Z78', D, 'About 6¢ a patch, rated 4.7★ from 977, but 0.3 µm is a little coarser.']
  ] },
  { need: 'Broth, ready-made', pick: 'broth-kit', per: [28, 'a fl oz'], why: '28 oz of sterile broth in a jar with a 0.22 µm filter lid and a port, plus a stir bar, a 60 mL syringe and two needles. Amazon sells the same kit for about $8.50 more, so it wins as part of a Myco Labs order.', alts: [
    ['North Spore liquid culture kit', '1 kit, sold as a 30× syringe multiplier', 2999, 'North Spore', 'https://northspore.com/products/liquid-culture-kit-syringe-multiplier', D, 'About $11.50 more.'],
    ['Myco Labs liquid culture kit', '10 oz of broth', 2000, 'Myco Labs', 'https://www.mycolabs.com/Premium-Liquid-Culture-Kit', D, 'Costs more than the 28 oz kit for about a third of the broth.']
  ] },
  { need: 'Stirring the broth jars (optional)', pick: 'stir-plate', why: 'Stirs without heat, with four bars and a retriever. The bar goes in the jar before it is sterilized; stirring then breaks up clumps, adds air and makes broth easier to draw. Swirling by hand once a day does the same for free.',
    top: ['INTLLAB MS-500 magnetic stirrer', '316 stainless steel top, 1 stir bar, rated up to 3,000 mL', 2299, 'Amazon', 'https://www.amazon.com/dp/B072K24X5P', D, 'The Reddit pick, rated 4.5★ from 4,763 on Amazon.'], alts: [
    ['ONiLAB magnetic stirrer', '4 PTFE stir bars (8 × 30 mm), no retriever', 1999, 'Amazon', 'https://www.amazon.com/dp/B091929B4P', D7, 'The cheapest plate seen with bars for more than one jar: 90¢ less than the pick, delivered a day later. ONiLAB’s spec sheet gives a brushless motor and a 300–2,000 rpm dial. Its Amazon rating wasn’t checked.'],
    ['INTLLAB MS-500 stirrer kit', '7 stir bars and a retriever', 3199, 'Amazon', 'https://www.amazon.com/dp/B088SF2CZP', D, 'The same plate with more bars for several jars, rated 4.6★ from about 1,300.'],
    ['PTFE magnetic stir bars', '4 × 25 mm', 799, 'Amazon', 'https://www.amazon.com/dp/B08433BR2B', D, 'Spare bars, rated 4.7★ from 1,205, so every jar can carry its own.'],
    ['Swirl each jar by hand', 'no purchase', 0, 'home', 'https://grocycle.com/how-to-make-liquid-culture/', D, 'Once clumps of mycelium appear, swirl the sealed jar gently about once a day; a marble put in before sterilizing helps break them up. GroCycle warns that hard shaking can crack the jar.']
  ] }
], 'Jar A, Jar B, their lids, and what keeps the broth moving. The lists buy either ready-made filter lids or the ports and patches to make them.', `
  <div class="callout" id="purchase-stir-plate">
    <h4>Stir plates: buying and using one</h4>
    <p><strong>INTLLAB MS-500 is the Reddit pick.</strong> Growers named INTLLAB in two threads, and one specified the unheated 3,000 mL model. It has a variable-speed dial and comes with one stir bar. These are firsthand reports from a few growers. <a href="https://www.reddit.com/r/MushroomGrowers/comments/wwyubp/">2022 gourmet grower thread</a> · <a href="https://www.reddit.com/r/BioMycologyLabs/comments/1d6ffmu/">2024 model recommendation</a> · <a href="https://intllab.net/collections/magnetic-stirrers">INTLLAB specs</a></p>
    <p><strong>Buying for several jars?</strong> Each jar keeps its own bar from the pressure cook until it is emptied, so count one bar per jar: two for Jar A and Jar B, four once lion’s mane has its own. One plate is enough, because each jar gets a short run in turn. The ANZESER kit in <a href="#purchase/best-stir-plate">the price comparison</a> includes four bars and a retriever. ONiLAB’s four-bar plate costs 90¢ less without a retriever, and INTLLAB sells an MS-500 kit with seven bars and a retriever.</p>
    <p>In a 2026 thread, growers recommended basic plates around $20–$25. Their setup tip was to center the jar while the plate is off and start the dial low. If the bar jumps, try a flatter-bottomed jar and check the fit with plain water. <a href="https://www.reddit.com/r/MushroomGrowers/comments/1q23uly/">2026 stir plate troubleshooting thread</a></p>
    <p><strong>Using it: one short run a day.</strong> After you inoculate a jar, swirl it gently once, then leave it still until the first wisps of mycelium show; GroCycle doesn’t disturb a jar until clumps form. From then on, give each growing jar one run a day. Set it up as above, turn the dial up slowly until a small dip forms in the surface, and switch off once the clumps break up and the broth looks even. A deep whirlpool throws broth at the filter.</p>
    <p><strong>Not all day.</strong> Neither guide stirs all day or gives a time in minutes, so go by the broth. GroCycle stirs once a day, or every other day for a slow strain; Low Impact’s author swirls by hand every few days. A jar in the fridge isn’t stirred, except for a short spin just before you draw from it, so clumps don’t clog the needle. With two jars growing, stir one, then the other. <a href="https://grocycle.com/how-to-make-liquid-culture/">GroCycle liquid culture guide</a> · <a href="https://www.lowimpact.org/posts/the-mushroom-guide-part-8-working-with-liquid-mushroom-cultures/">Low Impact liquid culture guide</a></p>
  </div>`];

const vault = ['The vault', [
  { need: 'Vault vials', pick: 'cryovials', per: [100, 'a vial'], why: 'Self-standing 2 mL polypropylene vials with a silicone gasket, listed as pre-sterilized and autoclavable at 121 °C, at 18¢ each. The listing says only “universal screw threads”; its photos show them on the outside of the tube. With 17 ratings, cook one test vial first: it should come out unwarped and seal when tightened.', alts: [
    ['Biologix 2.0 mL cryovials with O-ring caps', '50, external thread, silicone gasket, listed autoclavable to 121 °C', 1299, 'Amazon', 'https://www.amazon.com/dp/B0BCFTH1HT', D5, 'Meets every need and states external threads, but costs $3 more than the pick’s own vials in a bag of 50. Marked for laboratory research use only.'],
    ['HAPY SHOP 2 mL vials', '120, screw caps with black gaskets', 1299, 'Amazon', 'https://www.amazon.com/dp/B0DZWPPZZD', D5, 'About 11¢ a vial, but the listing gives no heat rating, and two reviewers say the gaskets fall off and the vials leak.'],
    ['BKMAMLAB 2 mL microcentrifuge tubes', '100, EO sterilized, snap caps', 999, 'Amazon', 'https://www.amazon.com/dp/B0BBV2LMW6', D5, 'Listed autoclavable at 121 °C, but the caps snap shut instead of screwing down on a gasket, and one reviewer says the odd tube leaks.'],
    ['Heathrow Scientific HS10060 screw-top tubes', '500 × 2 mL, O-ring caps, rated −45 to 121 °C', 9395, 'Amazon', 'https://www.amazon.com/dp/B00845TKOU', D5, 'A plain lab tube with no cryo label, rated by Heathrow for the same pot temperature, at about 19¢ a tube: no saving, 500 is far more than a home vault uses, and it’s rated 3.6★ from 10 on Amazon.'],
    ['Karter Scientific 15 mL conical tubes', '50, sterile polypropylene, screw caps', 2089, 'Walmart', 'https://www.walmart.com/ip/331973268', D5, 'Roomier, so a plug is easier to fish out, but each takes more water and fridge space and needs a jar to stand in. About 42¢ a tube; the autoclave rating wasn’t confirmed, and the price came from search results.'],
    ['Screw-cap 2 mL vials with droppers', '100 vials with silicone-sealed caps, plus droppers', 1499, 'Amazon', 'https://www.amazon.com/dp/B0D6GNT31L', D, 'Rated 4.5★ from 59, but it makes no sterile or autoclave claim, so there’s no telling how it takes the canner.'],
    ['Kashi Scientific cryovials', '100 × 1.8 mL, external thread, silicone O-ring', 2999, 'Amazon', 'https://www.amazon.com/dp/B0BFBTCQRN', D, 'An earlier pick: it states external threads but no autoclave rating, for $12 more.'],
    ['Cryovials with lip seal', '100 × 2 mL, external thread', 5900, 'IVF Store', 'https://us.ivfstore.com/products/cryovial-external-thread-design-with-lip-seal', D, 'States both external threads and autoclaving at 121 °C, with a lip seal, at over three times the price before shipping.'],
    ['LUERFLEX cryogenic vials', '100 × 2 mL, internal thread, silicone washer, sterile', 1800, 'Amazon', 'https://www.amazon.com/dp/B0B9KYV5KR', D, 'Sterile at about the same price, but threaded inside, with no autoclave rating.'],
    ['Boekel 2.0 mL cryovials', '100, external thread', 3000, 'Boekel Scientific', 'https://www.boekelsci.com/2-0-ml-external-thread-cryovials-120043.html', D, 'An earlier pick, plus shipping; 500 were $118, about 24¢ a vial.']
  ] },
  { need: 'Backup slants', pick: 'slants', per: [5, 'a slant'], why: 'Malt agar in 15 mL polypropylene tubes, the same medium as the plates, at half the price of Amazon’s. Myco Labs says unused slants keep about 90 days in the fridge and colonized ones up to a year.', alts: [
    ['North Spore PDA slants', '5 × 15 mL tubes', 1499, 'North Spore', 'https://northspore.com/products/pre-poured-agar-slants-for-culture-storage-5-pack', D, 'Potato dextrose agar instead of malt, at 25% more.'],
    ['General Laboratory Products PDA slants', '100', 16499, 'Zoro', 'https://www.zoro.com/general-laboratory-products-potato-dextrose-agar-slants-pk100-16t-2900-sl/i/G5908655', D, 'About $1.65 a slant, but most would expire before you used them.']
  ] }
], 'Sterile water vials hold the culture for years; slants are the second, separate backup.'];

const grainSpawn = ['Grain spawn', [
  { need: 'Grain to make your own jars', pick: 'rye-azure', per: [50, 'a pound'], why: 'Organic whole rye at about 55¢ a pound in the 50 lb bag. Picking it up at the Tinley Park drop adds 8.5% shipping, plus $5 on orders under $50: still about 71¢ a pound alone, under half Amazon’s price. Two of the 5-gallon buckets below hold it, 25 lb each. Nothing else on your list costs less at Azure, so <a href="#purchase/azure">your Azure order</a> is the rye alone. It isn’t dehulled or sold as low in endospores, so soak it overnight.',
    top: ['millet', 'Dehulled, triple-cleaned millet sold as low in endospores, the bacterial spores that survive cooking, which matters most in the cooler-running Pro. Switch to it if control jars keep failing.'], alts: [
    ['rye-bulk', 'Organic rye in 40 lb, dearer per pound than Azure’s, before shipping.'],
    ['Azure Standard organic rye grain', '25 lb', 1476, 'Azure Standard', 'https://www.azurestandard.com/shop/product/food/grains/rye/whole-berries/rye-grain-organic/10540?package=GR057', D6, 'About 86¢ a pound with the fee and shipping, ordered alone: half the rye for $14.04 less, and one bucket to keep it in.'],
    ['Producer’s Pride whole oats', '50 lb horse feed, #5050123', 2299, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/producers-pride-oats-50-lb-5050123', D, 'About 46¢ a pound in store. Check the tag says whole oats only, with no molasses; the hulls stay on, so rinse well. Store prices vary; from search results.'],
    ['White proso millet', '50 lb', 2299, 'Russell Feed & Supply', 'https://www.russellfeed.com/products/millet-white-50', D, 'Feed-store millet at about 46¢ a pound, from a regional store, but not sold as cleaned.'],
    ['Pure Original Ingredients hulled millet', '10 lb', 2663, 'Amazon', 'https://www.amazon.com/dp/B08T6F2WL1', D, 'Sold as food, rated 4.5★ from 280, at about $2.65 a pound.'],
    ['Woodland Gourmet organic hulled millet', '10 lb', 2995, 'Amazon', 'https://www.amazon.com/dp/B0GRCD46PT', D, 'About $3 a pound, with only 11 ratings (4.9★).'],
    ['Mycology Basics organic rye berries', '10 lb, triple-washed', 3995, 'Amazon', 'https://www.amazon.com/dp/B0CL17P4FW', D, 'Sold for spawn, rated 4.6★ from 297, at about $4 a pound.'],
    ['Out-Grow white millet', '5 lb', 860, 'Out-Grow', 'https://www.out-grow.com/products/white-millet', D, 'A small bag to try millet before buying 40 lb, plus shipping.']
  ] },
  { need: 'Gypsum for grain', pick: 'gypsum', per: [11, 'an oz'], why: 'Recipes use about 1% of the dry grain’s weight, so 11 oz treats nearly 70 lb of grain.', alts: [
    ['Espoma organic garden gypsum', '6 lb, pelletized', 1399, 'Family Hardware', 'https://www.familyhardware.com/product/espoma-6-lb-organic-garden-gypsum/757591', D, 'An earlier pick: about $5 more for nearly nine times as much.'],
    ['Soil Doctor pelleted gypsum', '40 lb, #54055006', 1799, 'Ace Hardware', 'https://www.acehardware.com/p/7462435', D, 'About 3¢ an ounce, but 40 lb is decades of grain, and Ace prices vary by store.'],
    ['Earth Science Fast Acting Gypsum', '2.5 lb', 852, 'Ideal True Value', 'https://idealtruevalue.com/earth-science-fast-acting-gypsum-2-5lb-garden-gypsum.aspx', D, 'About 21¢ an ounce, on sale at one store.'],
    ['Out-Grow agricultural gypsum', '1 lb', 835, 'Out-Grow', 'https://www.out-grow.com/products/agricultural-grade-gypsum', D, 'A mycology seller’s small bag, about 52¢ an ounce plus shipping.']
  ] },
  { need: 'Proof a grain load got hot enough', pick: 'integrator-strips', per: [10, 'a strip'], why: 'A Type 5 integrator changes only after enough time at sterilizing heat, so one buried in a jar shows whether its middle got there. Ten plus shipping cost about $4 less than Amazon’s box of 100. They are rated from 121 °C and the Pro runs cooler, so the uninoculated control jar has the final word.',
    top: ['3M steam integrator strips', '100 × Type 5, 1243B', 3890, 'Amazon', 'https://www.amazon.com/dp/B0GSH44KBT', D, '3M’s strips at about 39¢ each, if you’ll test every load; only two ratings.'], alts: [
    ['3M steam integrator strips', '10, Type 5', 999, 'Myco Labs', 'https://www.mycolabs.com/3m-sterilization-indicator-test-strips-for-autoclaves-and-pressure-cookers-10-pack.aspx', D, 'The same pack at the same price, seen in stock.'],
    ['Comply Thermalog Class 5 integrators', '250, #2134MM', 3207, 'Pipeline Medical', 'https://supplies.pipelinemedical.com/product/detail/chemical-integrator-comply-thermalog-steam-sterilization-class-5-657409', D, 'About 13¢ a strip instead of $1, if you’ll test every load for years. Its price moves: search results showed $48.10.']
  ] },
  { need: 'A 15 psi canner for quart jars', pick: 'canner', why: 'Holds the same seven wide-mouth quarts as Presto’s 23-quart model for $26 less. It has a dial gauge, and Presto says its stock regulator rocks at 15 psi; Presto’s 50332 three-piece weight, about $20, turns it into a weighted-gauge canner.',
    top: ['Presto 23-quart pressure canner', '01781', 18599, 'Amazon', 'https://www.amazon.com/dp/B0000BYCFU', D, 'The highest-rated canner checked, 4.8★ from 20,178, with room to double-stack pints and to water-bath quarts.'], alts: [
    ['Presto 16-quart pressure canner', '01755', 16599, 'Target', 'https://www.target.com/p/-/A-1001945125', D, '$6 more.'],
    ['Presto 16-quart pressure canner', '01755, from Presto', 16699, 'Presto', 'https://www.gopresto.com/product/presto-16-quart-pressure-canner-01755', D, 'The same canner from the maker, $7 more.'],
    ['Mirro 22-quart pressure canner', '92122A, weighted 5/10/15 psi, no dial', 13999, 'Goodsstores', 'https://goodsstores.com/products/pressure-cooker-and-canner-92122a-22-quart', D, 'Cheaper, but the price is from an undated listing and its jar capacity wasn’t checked.']
  ] },
  { need: 'Quart jars for the canner', pick: 'mason-jars', per: [12, 'a jar'], why: 'The cheapest wide-mouth quarts found, under half Amazon’s price. Their listing couldn’t be opened to confirm they are made for pressure canning, so check the box says so before a 15 psi run.',
    top: ['Ball wide-mouth quart jars', '12 × 32 oz, lids and bands', 1649, 'Target', 'https://www.target.com/p/ball-32oz-12pk-glass-wide-mouth-mason-jar-with-lid-and-band/-/A-49139680', D, 'Made for canning and in stock, for $1.76 more a dozen.'], alts: [] },
  { need: 'A sterile grain bag for the 5-gallon bucket', pick: 'sterile-grain', per: [R.grain.bagLb, 'a pound'], why: `A full ${R.grain.bagLb} lb of organic millet and wheat, the amount the 5-gallon bucket is measured for, with an injection port and a 0.2 µm patch, from North Spore on Amazon.`, alts: [
    ['North Spore sterile grain bag', '3 lb with an injection port', 2299, 'North Spore', 'https://northspore.com/products/sterilized-grain-bags-with-injection-ports-3lbs?variant=43067821162598', D, 'An earlier pick: $2 less, plus $13 ground shipping.'],
    ['rye-bags', 'About 30% less per pound, but each bag holds about 2½ lb, a little short for one 5-gallon bucket.'],
    ['Out-Grow sterilized rye berry bag', '3 lb, injection port', 1488, 'Out-Grow', 'https://www.out-grow.com/products/rye-berry-grow-bag', D, 'The cheapest bag that really weighs 3 lb, but its filter patch is 5 µm, much coarser than 0.2 µm.'],
    ['North Spore sterilized grain bags', '8 × 3 lb', 13999, 'North Spore', 'https://northspore.com/products/8-pack-organic-sterilized-grain-bag-with-injection-port', D, 'About $17.50 a bag, for a grower starting a bucket every few weeks.']
  ] },
  { need: 'Sterile grain for 2-gallon buckets', pick: 'rye-bags', per: [2, 'a bag'], why: 'Two sterile bags of mixed grain with rye, about 2¼–2½ lb each, with injection ports. Once colonized, weigh the amount for each species.', alts: [
    ['Midwest Grow Kits Original Rye Spawn Bags', '2 × 2¼–2½ lb', 2000, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/the-original-rye-spawn-bags', D, 'Rye only, about $8 less before shipping.'],
    ['Myco Labs rye grain spawn bags', '2 × 2¼–2½ lb, with injection ports', 1899, 'Myco Labs', 'https://www.mycolabs.com/mycolabs-orginal-rye-grain-spawn-bags-2-pack.aspx', D, 'An earlier pick: organic rye, $9 less before shipping.'],
    ['Myco Labs 5-grain spawn bags', '2 × 2¼–2½ lb: rye, milo and millet', 2499, 'Myco Labs', 'https://www.mycolabs.com/sterilized-5-grain-spawn-bags-2-pack', D, 'Myco Labs’ five-grain bags direct, $3 less before shipping.']
  ] },
  { need: 'Filter-patch bags', pick: 'filter-bags', per: [50, 'a bag'], why: 'Fifty 3 mil bags, 8 × 5 × 20 in, with a 0.2 µm patch, at about 52¢ each: room for a few pounds of grain or a small block.',
    top: ['Unicorn 10T filter-patch bags', '50 bags, 5 × 4 × 18 in, 0.2 µm', 3499, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/unicorn-medium-spawn-bags-50-pack-10t-0-2-micron-filter', D, 'A named bag in a common grain size, at about 70¢ each plus shipping; Myco Labs charges the same.'], alts: [
    ['Blue Myco medium spawn bags', '10T, 0.22 µm, 3.3 mil; 100 per the title, 50 per the link', 5599, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/blue-myco-medium-spawn-bags-10t-0-22-micron-filter-5x4x19-50-pack', D, 'Thicker film; if the pack holds 100, about 56¢ a bag. Confirm the count before buying.'],
    ['injection-bags', 'Bags with ports, so you inject without opening the bag, at about five times the price per bag.']
  ] }
], 'Make grain in jars, in the Instant Pot or a canner, or buy it sterile in bags. Each list picks one way; these rows price both.'];

const bucketFruiting = ['Bucket and fruiting', [
  { need: '5-gallon buckets', pick: 'bucket', per: [4, 'a bucket'], why: `United Solutions’ four-pack from Walmart, sold as food grade and rated 4.6★ from 9,213: ${money(bigEach)} a bucket, and with the 2-gallon pails in the same Walmart order it ships free. With the gasketed lid in the next row, from the same maker, your four come to ${money(walmart.four[2] + 4 * lowes.lid[2])}, ${money(bigEach + lowes.lid[2])} a bucket. Menards’ 90 mil bucket is ${short(bigEach - menards.bucket[2])} less, but the lid Menards sells for it has no gasket. With their own lids, a bucket comes to ${menardsPair} at Menards, ${walmartPair} at Walmart for a thinner 60 mil one, ${tractorPair} at Tractor Supply in pairs and ${depotPair} at Home Depot. On Amazon a three-pack with lids comes to $11.66 to $15.00 a bucket delivered.`, alts: [
    [...menards.bucket, `The earlier pick, ${short(bigEach - menards.bucket[2])} less a bucket and 90 mil, sold as FDA certified, food safe and BPA-free, and made in the USA; Tinley Park had 42 in stock on December 6. The lid Menards sells for it has no gasket, and whether this list’s gasketed lid fits it wasn’t checked.`],
    [...walmart.bucket, `Listed as food grade and rated 4.6★ from 487, ${short(bigEach - walmart.bucket[2])} less than the pick, but 60 mil and sold one at a time. With Walmart’s own lid in the lids row it comes to ${walmartPair} a bucket.`],
    [...depot.bucket, `An earlier pick, rated 4.7★ from 1,742 and made from FDA-approved material: with Home Depot’s orange lid in the lids row, ${depotPair} a bucket. Online orders take two or more.`],
    [...lowes.bucket, `The bucket Lowe’s lists this list’s gasketed lid for, so that fit is certain: ${lowesPair} with the lid, ${money(lowes.bucket[2] - bigEach)} more a bucket than the pick.`],
    ['Leaktite 5-gallon food-grade bucket', '1 white 70 mil bucket, Item #1038817', 748, 'Lowe’s', 'https://www.lowes.com/pd/Leaktite-5-gal-70mil-Food-Safe-White-Bucket/5013212247', D5, 'Home Depot’s 70 mil pail at Lowe’s, rated 4.8★ from 209, but the Leaktite lid Lowe’s sells for it is the screw-top in the lids row.'],
    ['Menards square food-grade bucket', '1 green 5-gallon bucket, SKU 6482918', 447, 'Menards', menardsAisle('menards-reg-5-gallon-square-green-food-grade-bucket/500759/p-1642874341753415-c-7113.htm'), D6, `Menards’ own square pail, sold as food grade and BPA- and PFAS-free, with a <a href="${menardsAisle('menards-reg-5-gallon-square-white-food-grade-lid/601197/p-1642874341753416-c-7113.htm')}">$2.48 square lid</a> also sold as food grade: $6.95 a bucket, and square buckets sit closer together on a shelf. It was $3.99 in a sale through December 6.`],
    ['Tractor Supply 5 gal. utility bucket', '1 white bucket, Item #2224579', 689, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/tractor-supply-co-pail-5-gal-2224579', D6, `Rated 4.7★ from 747, and food grade and 70 mil by Tractor Supply’s answers. At your local store it was two for $8 at checkout, with a <a href="${tractorLid}">$2.99 lid</a>: ${tractorPair} a bucket in pairs, and $23.86 for three with lids, $4.90 more than Menards.`],
    ['Leaktite 5 gal white pail', '1 bucket, now titled “Food Safe”', 598, 'Home Depot', 'https://www.homedepot.com/p/202264041', D, 'The same price as Home Depot’s 70 mil pail, if that one is out of stock.'],
    ['Leaktite food-safe 5 gal bucket', '1 bucket', 680, 'DK Hardware', 'https://www.dkhardware.com/leaktite-1018662-food-safe-bucket-white-5-gal-white-product-5515848.html', D, `${money(680 - bigEach)} more than the pick a bucket, plus shipping.`],
    ['United Solutions 5-gallon utility buckets', '4 white buckets, no lids', 1374, 'eBay', 'https://www.ebay.com/itm/398158455946', D7, `$3.44 a bucket with free delivery, ${short(bigEach - 344)} less than the pick, from a seller with 99.7% positive feedback and 30-day returns at your cost. But the listing makes no food-grade claim, it comes without lids, and two were left. An eight-pack was $24.00, or $3.00 a bucket.`],
    ['MKS Plastics 5-gallon buckets with lids', '3 white 90 mil pails', 3999, 'Amazon', 'https://www.amazon.com/dp/B0CHKX1NT9', D6, 'The earlier Amazon best value, rated 4.4★ from 904, but it isn’t Prime and its delivery is added at checkout.'],
    ['EconoHome food-grade bucket with lid', '1 × 5 gal, about 90 mil', 1499, 'Amazon', 'https://www.amazon.com/dp/B0H5M5F2N9', D6, '$19.98 delivery on top, about $35 for one bucket. EconoHome’s two-pack was $29.99 with the same $19.98 delivery from a third-party seller, rated 4.4★ from 845: about $25 a bucket.']
  ] },
  { need: 'Bucket lids', pick: 'bucket-lid', per: [1, 'a lid'], why: `United Solutions’ white lid with a food-grade gasket, from the maker of the Walmart buckets, one for each of the four: the gasket keeps bugs and damp out of the stored grain. Lowe’s lists it for its own United Solutions buckets, so press one onto a Walmart bucket before you open the rest. It was delivery only when checked. Gasketed lids grip hard: Lowe’s sells a <a href="https://www.lowes.com/pd/Project-Source-Bucket-Opener-5-Gallon/5014907421">$3.18 bucket opener</a> that pries them off, and the screw-top upgrade opens by hand. Amazon’s lids cost ${money(amazonLidCents / amazonLidUnits)} or more each.`,
    top: ['Gamma Seal lid', '1 screw-top lid with two gaskets, #4122P', 899, 'Menards', menardsAisle('the-gamma-seal-reg-lid/4122p/p-1527143413204-c-7113.htm'), D6, 'For the rye buckets you open for every batch of jars: snap its ring onto the rim once, then the lid spins on and off by hand and seals with two gaskets. Gamma Seal says it fits virtually any 3½–7 gallon bucket. Tinley Park had only four in stock when checked. Menards doesn’t call it food safe, though Tractor Supply sells Gamma Seal lids as food-safe.'], alts: [
    [...menards.lid, `The earlier pick, ${money(lowes.lid[2] - menards.lid[2])} less a lid, but with no gasket and no food-safe claim. Menards lists it with its Century bucket, and it fits 3½ and 5-gallon pails; Tinley Park had 119 in stock on December 6.`],
    [...depot.lid, `An earlier pick, rated 4.5★ from 3,319, with a gasket too and ${money(lowes.lid[2] - depot.lid[2])} less a lid, but orange, sold for Home Depot’s own Homer pail, and whether it fits the Walmart bucket wasn’t checked.`],
    ['Leaktite screw-top lid', '1 black food-safe lid with two gaskets, #303808738', 598, 'Home Depot', 'https://www.homedepot.com/p/Bucket-Companion-5-gal-Black-Paint-Bucket-Lid-LD5GRLBK006/303808738', D6, 'The earlier upgrade, rated 4.4★ from 1,657: Leaktite’s food-safe screw-top for its own buckets, $3.01 less than the Gamma Seal. Whether it fits the Walmart bucket wasn’t checked, and a buyer reports Gamma Seal lids don’t fit Leaktite’s bucket.'],
    ['Leaktite 5 gal black lid', '1 lid, #202264045', 298, 'Home Depot', 'https://www.homedepot.com/p/Leaktite-5-gal-Black-Paint-Bucket-Lid-6GLDBLK30/202264045', D6, 'Leaktite’s own, rated 4.6★ from 764; online orders now take five or more.'],
    ['Leaktite 5-gallon screw-top lid', '1 white food-safe lid, Item #960949', 948, 'Lowe’s', 'https://www.lowes.com/pd/Leaktite-12-in-White-Plastic-Bucket-lid/5001056283', D5, 'Leaktite’s white screw-top at Lowe’s, 49¢ more than the Gamma Seal.'],
    ['Argee Easy-Off white lids', '10 lids for 3½ and 5 gal pails', 1791, 'Home Depot', 'https://www.homedepot.com/p/3-5-Gal-and-5-Gal-White-Easy-Off-Lid-10-Pack-RG5502-10/207004930', D, 'About $1.79 a lid, if you’ll use ten.'],
    [...walmart.lid, `Walmart’s own press-on lid, sold to fit United Solutions’ 5-gallon utility buckets like the pick, and rated 4.6★ from 2,469: ${money(lowes.lid[2] - walmart.lid[2])} less and in the same Walmart order, but Walmart lists no gasket and makes no food-safe claim.`],
    ['Rocky Mountain Goods food-grade lid', '1 white snap-on lid for 3½–7 gal pails', 895, 'Amazon', 'https://www.amazon.com/dp/B0DW1Y6Y8P', D6, `Sold as food grade and FDA compliant, rated 4.4★ from 87, with free delivery: one lid at a time on Amazon, ${money(895 - lowes.lid[2])} more than the pick.`]
  ] },
  { need: '2-gallon buckets', pick: 'bucket-2', per: [1, 'a pail with lid'], why: `United Solutions’ 2-gallon pail from Walmart, ${money(walmart.pails[2] / 2)} each in a two-pack and rated 4.6★ from 971, with the ${money(lowes.lid2[2])} snap-on lid Lowe’s sells for the same pail: ${money(pailEach)} a pail, so your ${words[pailCount]} come to ${money(pailCount * pailEach)}, ${words[R.bucketPlan.buckets.length]} for the handbook and ${words[R.bucketPlan.spares]} spares. Walmart’s listing makes no food-grade claim, but a buyer’s photo shows the pail’s own label: Food Grade, BPA Free, made in the USA by United Solutions. Lowe’s sells a United Solutions pail of the same size, 10¼ × 10¼ × 9¼ in, as food grade and lists this lid as its fit, so press one lid on before you open the rest. Lowe’s own pail with the lid costs ${money(lowesSmallEach)}, and Amazon’s food-grade six-pack ${money(amazonSixPack.cents)} delivered. The pails are drilled with holes, so a plain snap-on lid does: a gasket would seal nothing.`, alts: [
    [...lowes.bucket2, `The earlier pick, sold as food grade, and the pail Lowe’s lists this row’s lid for: ${money(lowesSmallEach)} with the lid, ${money(pailCount * (lowesSmallEach - pailEach))} more for ${words[pailCount]}. Lowe’s had 64 in stock for pickup on December 7.`],
    ['Menards 2-gallon bucket', '1 green bucket, 70 mil HDPE, SKU 6482915', 249, 'Menards', 'https://www.menards.com/main/grocery-home/menards-collectibles/menards-at-work/menards-reg-2-gallon-bucket/20-2104-p1/p-1495089023150-c-13322.htm', D7, `The cheapest found: with the <a href="${menardsAisle('century-container-2-gallon-bucket-white-lid-with-gasket/20-255401/p-1495089023208-c-7113.htm')}">$1.49 Century Container gasket lid</a> Menards says fits it, sold in fives, six come to $29.84. But neither is sold as food safe, Tinley Park had one bucket in stock, and the lids ship to the store by about December 15.`],
    ['The Home Depot 2 gal. white holiday bucket', '1 bucket, no lid, PN0287', 188, 'Home Depot', 'https://www.homedepot.com/p/The-Home-Depot-2-Gal-White-Holiday-Bucket-PN0287/342600745', D7, 'On sale from $2.88 and rated 4.8★ from 489, but sold with no food-safe claim, and Home Depot’s 2-gallon lid is orange, $2.86, with little stock nearby.'],
    ['MKS Plastics 2-gallon buckets', '5 pails with gasketed lids', 2599, 'Amazon', 'https://www.amazon.com/dp/B0FQFYMLHV', D, 'An earlier pick: with $13.99 delivery, about $8 a bucket.'],
    ['FastRack 2-gallon fermenting bucket', '1 food-grade bucket with lid', 1721, 'Amazon', 'https://www.amazon.com/dp/B0064O8WWE', D, 'One bucket delivered free, rated 4.2★ from 1,258, at more than twice the price each.'],
    ['House Naturals food-grade pails', '5 × 2 gal with screw-on lids', 4477, 'Amazon', 'https://www.amazon.com/dp/B0D7KLMD8R', D, 'Screw-on lids; with delivery about twice as much a bucket, with only 16 ratings (4.2★).'],
    ['House Naturals food-grade pails', '5 × 2 gal with screw-on lids', 6375, 'Walmart', 'https://www.walmart.com/ip/18415024441', D7, 'About twice as much a bucket. A lime five-pack was $52.00, the cheapest food-grade 2-gallon pails with lids found at Walmart, and still $10.40 a bucket.'],
    ['U.S. Plastic 2-gallon bucket and lid', 'white HDPE bucket #18103 and lid #18105', 802, 'U.S. Plastic', 'https://www.usplastic.com/catalog/item.aspx?itemid=149532', D, 'FDA-compliant resin, at $8.02 a set before shipping.'],
    ['Leaktite 2 gal white paint bucket', '1 bucket, no lid', 398, 'Home Depot', 'https://homedepot.com/p/Leaktite-2-Gallon-White-Paint-Bucket-2GL-WHITE-PAIL/202264039', D7, 'Rated 4.6★ from 614 and in stock nearby, but sold for paint, with no food-safe claim.'],
    ['ePackageSupply white 2 gallon bucket', '1 BPA-free HDPE bucket, no lid', 495, 'ePackageSupply', 'https://epackagesupply.com/products/white-2-gallon-bucket-1-count', D, 'Lids and shipping extra; from search results.']
  ] },
  { need: 'A bit for the pail holes', pick: 'step-bit', why: `One bit drills both kinds of pail: ${R.bucketPlan.oyster.holeIn} in holes for pearl oyster and ${R.bucketPlan.lion.holeIn} in holes for lion’s mane. It goes from ¼ to 1⅜ in by eighths, so it also has the ¼ in step for jar lids and ${R.bucketPlan.oyster.altIn} in, the handbook’s other oyster size. It’s the cheapest well-rated one found, delivered free. From search results, its listing covers PVC and acrylic and fits ordinary ⅜ in and ½ in drill chucks. NEIKO’s, first under “more checked”, has the same ten sizes for $2.70 more. Its delivery was three days sooner when checked, which only matters if a pail is waiting.`, alts: [
    ['NEIKO 10194A step drill bit', '1 bit, ¼ to 1⅜ in, ten sizes, ⅜ in shank', 1169, 'Amazon', 'https://www.amazon.com/dp/B000FZ2UOY', D22, 'The one to get if you need it sooner: the same ten sizes for $2.70 more, with free two-day delivery when checked. Rated 4.5★ from about 18,400, the most of any step bit checked, and its listing names plastic. It usually sells for $13.99.'],
    [...harborStepBits, `The one to buy in person: rated 4.5★ from 5,481, and in stock for pickup when checked. The smaller bit has the ${R.bucketPlan.oyster.holeIn} in step and the bigger one the ${R.bucketPlan.lion.holeIn} in step. $11 more than the pick.`],
    ['NEIKO 10174A step drill bit', '1 bit, ¼ to 1⅜ in, ten sizes, ¼ in hex shank', 1240, 'Amazon', 'https://www.amazon.com/dp/B089T8HJHF', D22, 'The pick’s sizes on a quick-change shank, if all you have is an impact driver: $3.41 more, rated 4.3★ from about 5,700.'],
    ['Performax titanium step drill bits', '2 bits, ¼–1⅜ in and 3/16–⅞ in, ¼ in hex shanks, SKU 2361532', 2999, 'Menards', 'https://www.menards.com/main/tools/power-tool-accessories/drill-bits-accessories/performax-reg-titanium-step-drill-bit-set-2-piece/xsdb02/p-1493878894948-c-10079.htm', D21, `The same two ranges as Harbor Freight’s set for $10 more; Tinley Park had four in stock. Menards’ cheaper step bit sets stop at ¾ in, too small for the ${R.bucketPlan.lion.holeIn} in holes.`],
    ['Southwire step drill bit', '1 bit, ¼ to 1⅜ in, #58297240', 3851, 'Home Depot', 'https://www.homedepot.com/p/Southwire-1-4-in-1-3-8-in-Step-Drill-Bit-58297240/315606089', D21, 'More than four times the price, rated 3.8★ from only 4.']
  ] },
  { need: 'Hardwood pellets', pick: 'hardwood', per: [40, 'a pound'], why: `The cheapest 40 lb bag found, in stock at the Tinley Park store and tested to PFI premium standards: enough for ${40 / R.bucket.pelletsLb} five-gallon buckets. Amazon’s pellets cost about four times as much a pound or more. The brand varies, so check the bag says hardwood with no additives.`, alts: [
    ['Tractor Supply hardwood fuel pellets', '40 lb, unbranded', 679, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/wood-fuel-pellets-40-lb-3195163', D, 'The earlier pick, at a store’s price. Tractor Supply’s staff say some bags are a hardwood blend that can include pine, depending on the region.'],
    ['Pennington Nature’s Heat wood pellets', '40 lb', 873, 'Walmart', 'https://www.walmart.com/ip/16795274', D, 'Sold for pellet stoves, but the wood isn’t stated.'],
    ['Tractor Supply BBQ Blend grilling pellets', '40 lb', 1299, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/tractor-supply-bbq-blend-grilling-pellets-40-lb-bag-1700262', D, 'Nearly twice the price, and grilling pellets can carry flavor oil; check the bag.'],
    ['US Stove hardwood heating pellets', '40 lb, PFI-certified', 1499, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/us-stove-hardwood-heating-pellets-40lb-bag', D, 'Labeled hardwood, at more than twice the price; from search results.'],
    ['Bear Mountain oak grilling pellets', '40 lb', 3299, 'Amazon', 'https://www.amazon.com/dp/B096N3LM1C', D, 'Listed as all-natural oak, rated 4.6★ from 14,324, at about five times the price.'],
    ['Pit Boss competition blend pellets', '40 lb', 2550, 'Amazon', 'https://www.amazon.com/dp/B0CRR5PCRY', D, 'Listed as natural hardwood with no added scents, sprays or glues; $14.99 delivery on top.'],
    ['Camp Chef oak pellets', '20 lb', 1999, 'Amazon', 'https://www.amazon.com/dp/B07BS5HDTT', D, 'About $1 a pound, rated 4.6★ from 241.']
  ] },
  { need: 'A clear bag over the bucket', pick: 'clear-bag', per: [50, 'a bag'], why: 'Big enough to drape loosely over a 5-gallon bucket. You reuse one bag a round, so the pack price matters more than the price per bag, and any large clear bag works.',
    top: ['HDX clear drawstring bags', '50 × 33–39 gal', 1997, 'Home Depot', 'https://www.homedepot.com/p/326854374', D, 'A drawstring to hold the bag loosely round the bucket, for about $4.50 more.'], alts: [
    ['Aluf Plastics clear recycling bags', '100 × 33 gal', 2389, 'Home Depot', 'https://homedepot.com/b/Cleaning-Trash-Recycling-Recycling-Recycling-Bags/clear/N-5yc1vZ2fkowihZ1z113yc', D, 'Twice the bags, which you won’t use, for about $8 more.']
  ] },
  { need: 'A fine mister', pick: 'mister', why: 'A continuous fine-mist bottle with far more ratings than any other mister checked. Skip it if you own a fine spray bottle.', alts: [
    ['Hand pump fine mister', '12 oz', 499, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/12oz-ultra-fine-atomizing-continuous-spray-pump-mister', D, 'An earlier pick: $3.50 less, plus shipping, so add it only to a Midwest Grow Kits order.'],
    ['Myco Labs continuous spray mister', '12 oz', 699, 'Myco Labs', 'https://www.mycolabs.com/12oz-ultra-fine-atomizing-continuous-spray-pump-mister.aspx', D, 'The same kind of mister, $1.50 less; add it only to a Myco Labs order.'],
    ['Continuous fine-mist spray bottle', '1 × 300 mL', 399, 'eBay', 'https://www.ebay.com/itm/820386453445', D7, 'About the same size for $4.50 less than the pick, delivered free, but from a seller with 32 ratings who takes no returns.']
  ] },
  { need: 'Straw for a straw run', pick: 'chopped-straw', why: 'Chopped, certified weed-free wheat or barley straw, so there’s no cutting before you treat it. Amazon’s costs more than twice as much.', alts: [
    ['Standlee certified straw, compressed bale', 'about 3.6 cu ft', 1499, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/standlee-premium-western-forage-certified-straw-grab-go-compressed-bale-1026190', D, 'Nearly twice the straw for less, but long, so you chop it yourself.']
  ] },
  { need: 'A mask for harvest days', pick: 'n95', per: [20, 'a mask'], why: 'Oyster spores are a documented allergen for growers, so wear a NIOSH-approved N95 when you harvest or work around open caps. About 35¢ each.',
    top: ['3M Aura 9205+ N95 respirators', '20, flat fold, individually wrapped', 1982, 'Amazon', 'https://www.amazon.com/dp/B09FM2P1KF', D, 'A three-panel fold that moves with your face, each wrapped, rated 4.5★ from about 4,800.'], alts: [
    ['3M 8210 N95 respirators', '20, cup style', 2289, 'Amazon', 'https://www.amazon.com/dp/B008MCUZZS', D, 'The cup-shaped classic, rated 4.4★ from about 19,700.']
  ] }
], 'The bucket, what fills it, what covers it, and a mask for the spores.'];

const measuring = ['Measuring', [
  { need: 'Humidity and temperature', pick: 'hygrometer', per: [3, 'a meter'], why: 'Three small meters for about $3 each: one by the bucket, one by the jars and one spare. Keep them beside the bag, not under it, where condensation would soak them.',
    top: ['Govee H5075 Bluetooth thermometer hygrometer', '1', 1299, 'Amazon', 'https://www.amazon.com/dp/B07Y36FWTT', D, 'Sends readings to a phone app with graphs, so you can see overnight swings, for $4 more.'], alts: [
    ['TempPro TP50 thermometer hygrometer', '1', 1049, 'Amazon', 'https://www.amazon.com/dp/B01H1R0K68', D, 'One bigger meter, rated 4.6★ from 156,539, for $1.50 more than the three.'],
    ['TempPro TempAir hygrometer', '1', 999, 'Amazon', 'https://www.amazon.com/dp/B07WCR5Y4B', D, 'One meter rated 4.6★ from 63,815, for $1 more than the three.'],
    ['TempPro TP49 thermometer hygrometer', '1', 899, 'Target', 'https://www.target.com/bp/thermopro', D, 'An earlier pick: one meter for the price of three.'],
    ['TempPro TP50W thermometer hygrometer', '1', 1199, 'Target', 'https://www.target.com/bp/thermopro', D, 'A bigger display, $3 more than the three.'],
    ['Midwest Grow Kits monotub hygrometer', '1, with a push-in probe, MTH1', 899, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/custom-monotub-hygrometer-thermometer-1', D, 'One meter made to mount through a tub lid; a house brand with no track record to check.']
  ] },
  { need: 'A kitchen scale', pick: 'scale', why: '1 g steps up to 11 lb: enough for grain, gypsum and harvests.',
    top: ['OXO Good Grips food scale', '11 lb, lift-off stainless platform', 6495, 'Amazon', 'https://www.amazon.com/dp/B079D9B82W', D, 'A stainless platform that lifts off and a display that pulls out from under wide bowls, rated 4.7★ from 9,033.'], alts: [
    ['Etekcity EK6015 kitchen scale', '11 lb, 1 g steps', 1399, 'Walmart', 'https://www.walmart.com/c/brand/etekcity-kitchen-tools-gadgets', D, 'The same scale for $4 more.'],
    ['Escali Primo digital scale', '11 lb, 1 g steps', 2500, 'Target', 'https://www.target.com/p/-/A-1005313332', D, '$15 more.'],
    ['Digital milligram scale', '200 g in 0.01 g steps', 899, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/digital-electronic-miligram-scale-01-200g', D, 'Weighs agar and gypsum to a hundredth of a gram, but tops out at 200 g.']
  ] },
  { need: 'A probe thermometer', pick: 'probe', why: 'An instant-read candy thermometer rated IPX8 waterproof, for pasteurizing water, cooling pellets and grain.',
    top: ['LONICERA digital candy thermometer', 'pot clip, 11 in probe, IPX6', 1699, 'Amazon', 'https://www.amazon.com/dp/B0GF7VRM31', D, 'A pot clip and an 11 in probe hold it in a hot pot hands-free, rated 4.7★ from 5,349.'], alts: [
    ['TempPro TempDip digital thermometer', '10 in probe, pot clip, IPX5', 1979, 'Amazon', 'https://www.amazon.com/dp/B094NBSRT4', D, 'A 10 in probe with a pot clip, rated 4.6★ from 5,164, for about $11 more.'],
    ['TempPro TP510W candy thermometer', '8 in probe, pot clip, waterproof', 1479, 'Target', 'https://www.target.com/bp/thermopro', D, 'An earlier pick, with a pot clip, on sale when checked.'],
    ['ThermoPro TP509W candy thermometer', '1, pot clip', 1899, 'Walmart', 'https://www.walmart.com/ip/14133304436', D, '$10 more; from a sponsored search result.'],
    ['Mini digital thermometer', '1, 36 in probe', 399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/mini-digital-thermometer-with-36-temperature-probe', D, 'Tops out at 158 °F, so it can show grain has cooled but can’t read hot water.']
  ] }
], 'The few instruments the route checks with.'];

export const bestBuys = [stillAirBox, cleanBench, agarPlates, liquidCulture, vault, grainSpawn, bucketFruiting, measuring];
