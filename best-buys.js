// Best value and best for every item the route uses, shown on #purchase/best. Each row names its best-value pick by
// catalog id, so that price lives in one place (purchase-catalog.js). Alternatives and best listings carry their own
// price and the date it was checked, and priceDates() counts those dates too, so `npm run check` flags stale ones.
// amazon-best-buys.js holds each row's Amazon listing and its star rating.
//
// A stage: [title, rows, intro]. A row: { need, pick, per: [units in the pack, 'a unit'], why, top, alts }.
// pick is the best value: it does the job at the lowest sensible cost. top is the best one where that differs, and is
// left out where the pick is both: ['amazon', why] for the row's Amazon listing, [catalog id, why], or
// [name, pack, USD cents, retailer, listing, ISO date checked, why].
// An alternative: [name, pack, USD cents (0 = free, null = no price shown), retailer, listing, ISO date checked, note],
// or [catalog id, note] for one the catalog already prices, so no price is typed twice.
// Checked 2026-12-04. The last pass read Amazon, Home Depot, Midwest Grow Kits, Microppose, North Spore and Boekel
// pages; Walmart and Target showed human checks, which were left alone, so their prices come from earlier checks.
// Notes say where a price came from a search result.
import { R } from './route.js';

const D = '2026-12-04';
// An earlier pick this audit replaced keeps the price and date of its last check.
const EARLIER = '2026-11-30';

const stillAirBox = ['Still-air box', [
  { need: 'Box shell, if you have no tote', pick: 'clear-tote', why: 'Clear base, clear lid, 65 L and 16½ in tall: the closest match to the study’s 67 L tote of any checked. The box alone is $14.99 if you already own its lid.', alts: [
    ['tote-big', 'Roomier and a little cheaper, but only 13 in tall, with a white lid.'],
    ['IKEA SAMLA 34 gal with lid', '130 L, 31 × 22½ × 17 in, on casters', 3799, 'IKEA', 'https://www.ikea.com/us/en/p/samla-box-with-lid-clear-s29440819/', D, 'Twice the study box’s size and price.'],
    ['Sterilite 66 qt Latch Box', '6 totes, clear base and lid, 24 × 16 × 13⅞ in', 8795, 'Walmart', 'https://www.walmart.com/ip/6245808699', D, 'About $14.66 a tote, but only found as a six-pack.'],
    ['Sterilite 108 qt Stacker Box', '8 totes, clear base, gray lid, 25¾ × 18⅜ × 19⅜ in', 17249, 'Target', 'https://www.target.com/p/-/A-87079815', D, 'The tallest, at about $21.56 a tote; no single-tote price was found.']
  ] },
  { need: 'Arm cuffs', pick: 'sab-covers', per: [100, 'a cover'], why: 'Plastic film wipes clean with alcohol and the elastic grips the forearm. At about 7¢ a cover, fit fresh cuffs whenever they stretch or stain.', alts: [
    ['SAFEKO waterproof shoe covers', '100, plastic film, elastic opening', 799, 'Amazon', 'https://www.amazon.com/SAFEKO-Waterproof-Shoe-Covers-Disposable/dp/B0GJTK4H56', D, 'The earlier pick: $1 more, with a lower rating (3.8★ from 205).'],
    ['HDX shoe covers', '3 pairs, polypropylene fabric, #04627HDX', 498, 'Home Depot', 'https://www.homedepot.com/p/HDX-Shoe-Covers-3-Pack-04627HDX/321015557', D, 'In stores, but about 83¢ a cover, and fabric doesn’t wipe clean.'],
    ['PE disposable shoe covers', '100, plastic film', 493, 'Walmart Business', 'https://business.walmart.com/ip/100-Pack-Clear-Plastic-Disposable-Shoe-Covers-Outdoor-Use-Waterproof-Dirt-Resistant-Overshoes-Home-Carpet-Cleaning-Rainy-Weather-Blue/19634123348', D, 'Cheaper, but the listing doesn’t say the opening is elastic.'],
    ['Choice polypropylene shoe covers', '1,000, fabric', 5949, 'WebstaurantStore', 'https://www.webstaurantstore.com/shoe-cover-polypropylene-blu-lg-10pk-cs/167BLPPSCLG.html', D, 'A case for a business, at about 6¢ a cover.']
  ] },
  { need: 'Arm holes', pick: 'hole-saw', why: 'A set with a 4 in saw for the arm holes, a 5 in for big hands, both mandrels and the pilot drill, rated for plastic. For a 4 in saw alone, the Amazon one with its arbor is $9.99. The still-air box guide shows any current coupon.',
    top: ['Milwaukee 4¼ in Hole Dozer', 'Saw, arbor and pilot bit, 49-56-9687', 4197, 'Home Depot', 'https://www.homedepot.com/p/Milwaukee-4-1-4-in-HOLE-DOZER-Bi-Metal-Hole-Saw-with-3-8-in-Arbor-and-Pilot-Bit-49-56-9687/313427614', D, 'Bi-metal, ready to use with its arbor and pilot bit, and a size near the study’s 11 cm holes; about three times the price.'], alts: [
    ['WARRIOR bi-metal hole saw set', '3 saws: 3, 4 and 4¼ in, #57526', 1999, 'Harbor Freight', 'https://go.harborfreight.com/sku/57526/', D, 'Adds a 4¼ in saw, nearest the study’s 11 cm, but needs a mandrel and pilot bit sold separately.'],
    ['Diablo 4¼ in bi-metal hole saw', '1 saw, DHS4250', 2499, 'Home Depot', 'https://www.homedepot.com/p/DIABLO-4-1-4-in-Bi-Metal-Hole-Saw-with-2-3-8-in-Cutting-Depth-DHS4250/301697723', D, 'A sturdy bi-metal saw, but an arbor to fit it is another $19.94 at the same store.']
  ] },
  { need: 'Flaps', pick: 'sab-bags', per: [60, 'a bag'], why: 'Freezer bags are thicker than storage bags, so they hang flatter over the holes, and the store brand costs less than half as much per bag as Ziploc.',
    top: ['Ziploc gallon freezer bags', '66 bags, stand-up bottom', 961, 'Amazon', 'https://www.amazon.com/dp/B0DGN9C8QF', D, 'Brand-name freezer bags rated 4.8★ from 30,651, at about 15¢ a bag.'], alts: [
    ['Great Value Freezer Guard gallon bags', '80 bags', 496, 'Walmart', 'https://www.walmart.com/ip/seort/624605773', D, 'A little cheaper per bag, if you’ll use 80.'],
    ['Ziploc freezer gallon bags', '80 bags, 2.7 mil', 1248, 'Walmart', 'https://www.walmart.com/ip/Ziploc-Freezer-Gallon-Bag-School-Supplies-Stay-Open-Design-Grip-n-Seal-Technology-Reusable-80-Count/766832294', D, 'About 2½ times the store brand’s price per bag.'],
    ['Great Value storage gallon bags', '80 bags', 467, 'Walmart', 'https://www.walmart.com/ip/Great-Value-Fresh-Seal-Double-Zipper-Storage-Bags-Gallon-80-Count/44676672', D, 'Thinner than freezer bags, for about the same price.']
  ] },
  { need: 'Tape', pick: 'sab-tape', why: 'A small roll is plenty: two flaps and two cuffs take a few feet. It is clear, so you can still see in, and it peels off when a cuff needs replacing.',
    top: ['amazon', 'Heavy-duty tape on its own dispenser, so cutting strips for the flaps and cuffs is quick.'], alts: [
    ['Scotch Heavy Duty packing tape', '1.88 in × 54.6 yd, #3850', 597, 'Walmart', 'https://www.walmart.com/ip/seort/21175897', D, 'Cheaper per yard, but far more tape than the box will use.'],
    ['Gorilla Crystal Clear Repair Tape', '1.88 in × 9 yd', 796, 'Walmart', 'https://www.walmart.com/ip/5001971237', D, 'Gorilla says it should work well on plastic. Buy it only if packing tape lets go.']
  ] },
  { need: 'A box to buy instead', pick: 'sab-tent', why: 'A large folding box with zippered clear walls and elastic arm holes, sold with a thermometer and two spray bottles. No bought box has been tested, and cuffs alone did nothing measurable in the study, so tape weighted flaps over its ports.',
    top: ['still-air', 'Fabric arm sleeves that close with drawstrings, from a mycology shop, at about twice the price. It hasn’t been tested either.'], alts: [
    ['Bella Bora V1 still-air box', '36 × 18 × 18 in, folding', 4179, 'Hydrobuilder', 'https://hydrobuilder.com/products/bella-bora-still-air-box-v1', D, 'The earlier pick: a smaller box for $7 more.'],
    ['Blue Myco large still-air box', '38 × 20 × 25 in, folding', 3399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/blue-myco-large-still-air-box-sab-sterile-workstation-38-x-20-x-25', D, '80¢ less before shipping, from a mycology shop, and back in stock when checked.'],
    ['Myco Labs still-air box bundle', '30 × 21 × 21 in, with gloves and a case', 3299, 'Amazon', 'https://www.amazon.com/dp/B0GJTWNXJ4', D, 'Smaller and a little cheaper, with only 17 ratings (4.4★).'],
    ['Jaxbo folding still-air box', '35½ × 23½ × 23½ in', 2899, 'Amazon', 'https://www.amazon.com/dp/B0D17LD34H', D, 'The cheapest, but rated 3.9★ from only 31.']
  ] }
], 'Parts for the covered box from a tote you own, then a tote and a box to buy if you have neither. The <a href="#still-air-box/options">still-air box guide</a> ranks every option.'];

const cleanBench = ['Clean hands and tools', [
  { need: 'Alcohol for the box, gloves and ports', pick: 'alcohol', per: [32, 'a fl oz'], why: 'The 32 oz bottle is the cheapest size per ounce: 16 oz bottles cost about a third more per ounce, and gallons cost more again. 70% is the strength the guide uses.', alts: [
    ['Equate 70% isopropyl alcohol', '32 fl oz', 298, 'Walmart', 'https://www.walmart.com/ip/Equate-70-Isopropyl-Alcohol-Antiseptic-32-fl-oz/192925013', D, 'The same price, from search results.'],
    ['Equate 70% isopropyl alcohol', '16 fl oz', 198, 'Walmart', 'https://www.walmart.com/ip/Equate-70-Isopropyl-Alcohol-16-fl-oz/808000689', D, 'About a third more per ounce.'],
    ['Uline 70% isopropyl alcohol', '4 × 1 gal, S-17474', 10100, 'Uline', 'https://www.uline.com/Product/Detail/S-17474/First-Aid/70-Isopropyl-Alcohol-1-Gallon-Bottle', D, 'Twice the price per ounce of the 32 oz bottle, sold only by the carton, plus shipping.']
  ] },
  { need: 'Gloves', pick: 'gloves', per: [100, 'a glove'], why: 'Powder-free 4 mil nitrile exam gloves at about 8¢ each. Choose your size on the listing and check that size’s price; for this work any exam glove does once it is sprayed with alcohol.',
    top: ['Medical Soft Max nitrile exam gloves', '100, powder-free, 3.5 mil', 898, 'Amazon', 'https://www.amazon.com/dp/B0C9SBFGZR', D, 'Rated 4.8★ from 32,583, far more than any other box checked, for $1 more; a little thinner.'], alts: [
    ['BodyMed nitrile exam gloves', '100, powder-free, sizes XS–XL', 999, 'Target', 'https://www.target.com/p/bodymed-nitrile-gloves-for-exam-and-home-use-100-count-latex-powder-free-disposable-gloves-for-medical/-/A-1010261605', D, 'The earlier pick, $2 more.'],
    ['HARDY 5 mil nitrile gloves', '100, powder-free, #68496', 1299, 'Harbor Freight', 'https://www.harborfreight.com/5-mil-nitrile-powder-free-gloves-100-pc-medium-light-blue-68496.html', D, 'Thicker, and on the shelf in stores, for $5 more.'],
    ['Kirkland Signature nitrile exam gloves', '400, two boxes of 200', 1899, 'Costco', 'https://www.costco.com/p/-/kirkland-signature-nitrile-exam-gloves-400-count-size-small/4201023891', D, 'About 40% less per glove, but members only, and the price came from a price tracker, not Costco’s page.'],
    ['North Spore black nitrile gloves', '100', 1399, 'North Spore', 'https://northspore.com/products/black-nitrile-disposable-laboratory-gloves-100-ct', D, 'The guide’s first pick, $6 more.']
  ] },
  { need: 'Scalpels', pick: 'scalpels', per: [10, 'a scalpel'], why: 'Ten sterile #10 scalpels with handles, individually wrapped, so every session starts with a fresh blade and nothing needs flaming.', alts: [
    ['Dynarex 4110 disposable scalpels', '10 × #10, sterile peel pouches', 1131, 'Target', 'https://www.target.com/p/dynarex-4110-medicut-scalpels-disposable-sterile-box-of-10/-/A-1000998877', D, 'The earlier pick, at a sale price (regularly $14.65), about 43¢ more a scalpel.'],
    ['Myco Labs sterile scalpels', '5 × #10, SCP5', 699, 'Myco Labs', 'https://www.mycolabs.com/disposable-sterile-scalpels-pack-of-5', D, 'Capped blades and a ruler on the handle, at twice the price per scalpel.'],
    ['scalpel-handle', 'A stainless handle takes cheap blades, but you clean and sterilize it between uses.'],
    ['P&P Medical sterile scalpel blades', '100 × #11, each foil-wrapped, blades only', 899, 'Amazon', 'https://www.amazon.com/Disposable-Surgical-Scalpel-Individually-SURGICAL/dp/B07RFVXTP9', D, 'Under 10¢ a blade for a No. 3 handle; the price came from search results.']
  ] },
  { need: 'Syringes', pick: 'syringes', per: [100, 'a syringe'], why: 'Sterile, individually wrapped 10 mL Luer-lock syringes, so every transfer gets a fresh one. Check the listing says Luer lock: the same seller sells a slip-tip version at the same price.', alts: [
    ['Cap Top Tinz sterile syringes', '100 × 10 mL Luer lock, individually wrapped', 1799, 'Amazon', 'https://www.amazon.com/dp/B0C2VB97B1', D, '$1.80 less, with a slightly lower rating (4.6★ from 1,600).'],
    ['EZ-Dose sterile syringes', '100 × 10 mL Luer lock, #103951', 2619, 'U.S. Plastic', 'https://www.usplastic.com/catalog/item.aspx?itemid=173120', D, 'Confirmed sterile and wrapped on the product page, for about $6 more plus shipping.'],
    ['North Spore sterile syringes', '5 × 10 mL', 499, 'North Spore', 'https://northspore.com/products/sterile-mycology-syringes-needles', D, 'Five times the price per syringe, but enough if you want only a few.']
  ] },
  { need: 'Needles', pick: 'needles', per: [20, 'a needle'], why: 'Sterile 16 gauge, 1½ in Luer-lock needles, each sealed. The wide bore passes broth with strands of mycelium in it.', alts: [
    ['Microppose sterile 16G needles', '100 × 1½ in, Luer lock', 1699, 'Microppose', 'https://microppose.com/products/sterile-16g-1-5-inch-luer-lock-syringe-needles', D, 'The same needles at about 17¢ each instead of 25¢, if you’ll use 100.'],
    ['GODCREAT sterile Luer-lock needles', '100 × 16G × 1½ in, individually wrapped', 799, 'Amazon', 'https://www.amazon.com/dp/B0CSKQ86K6', D, 'About 8¢ a needle, rated 4.8★ from 1,864, but the listing says industrial or laboratory use only.'],
    ['Monoject hypodermic needles', '100 × 18G × 1½ in, Luer lock', 1795, 'Mountainside Medical', 'https://mountainside-medical.com/collections/syringes/products/monoject-hypodermic-needle-without-safety-18-gauge-1-1-2-inch', D, 'Cheaper per needle, but a narrower bore and a box of 100; the price came from search results.'],
    ['Microppose Deep Draw needles', '5 × 16G × 5 in', 599, 'Myco Labs', 'https://www.mycolabs.com/the-deep-draw-extra-long-5-inch-16g-sterile-syringe-needle-5-pack.aspx', D, 'Long enough to reach the bottom of a jar, if a short needle can’t reach the broth.'],
    ['Myco Labs spore injection pack', '5 × 16G needles, gloves, 10 prep pads and a mask', 550, 'Myco Labs', 'https://www.mycolabs.com/sterile-spore-injection-pack.aspx', D, 'More than four times the price per needle: a starter pack, not a refill.']
  ] },
  { need: 'Used needles and blades', pick: 'sharps', why: 'A 1 qt container with a locking lid, for about half the price of a BD container. Close it when it is three-quarters full and follow your community’s disposal rules.',
    top: ['BD sharps container', '1.4 qt, vertical entry', 1323, 'Walmart Business', 'https://business.walmart.com/ip/565161900', EARLIER, 'A medical brand’s container, a little larger, at about twice the price.'], alts: [
    ['Ever Ready First Aid sharps container', '1 qt, locking lid', 695, 'Walmart', 'https://www.walmart.com/ip/2522653341', D, 'The earlier pick, at the same price.'],
    ['Empty laundry detergent jug', 'heavy-duty plastic, tight cap', 0, 'home', 'https://www.fda.gov/medical-devices/safely-using-sharps-needles-and-syringes-home-work-and-travel/sharps-disposal-containers', D, 'FDA notes that some community guidelines accept one when no FDA-cleared container is at hand: leak-resistant, steady upright, with a tight, puncture-resistant lid. Check your local rules first.']
  ] }
], 'What every session in the still-air box uses up, priced per use.'];

const agarPlates = ['Agar and plates', [
  { need: 'Agar, if you pour your own', pick: 'agar-powder', per: [454, 'a gram'], why: 'Plain, high-strength agar by the pound. At the guide’s recipe a plate takes about half a gram, so a pound pours about a thousand plates, and agar plus malt comes to about 3¢ a plate against $1.30–$1.60 for one bought pre-poured.', alts: [
    ['Myco Labs agar powder', '1 lb, high gel strength', 2499, 'Myco Labs', 'https://www.mycolabs.com/myco-labs-agar-agar-powder-100-pure-high-strength-powder-1-lb.aspx', D, 'The same Myco Labs powder for a dollar more.'],
    ['NOW Foods agar powder', '5 oz (142 g)', 1349, 'NOW Foods', 'https://www.nowfoods.com/products/natural-foods/agar-powder', D, 'Cooking agar, also sold at Target and Walmart for more; about 1.8 times the price per gram.'],
    ['Telephone brand agar powder', '5 × 25 g packets', 1272, 'Walmart', 'https://www.walmart.com/ip/Agar-Agar-Powder-Telephone-Brand-5-pack/932178856', D, 'Nearly twice the price per gram, and the listing showed unavailable.'],
    ['agar-mix', 'Agar and malt in one powder: simpler, at more than twice the cost per plate.']
  ] },
  { need: 'Malt for agar and broth', pick: 'malt', why: `Plain light dry malt, the kind both recipes use. A pound makes about ${Math.round(454 / (R.broth.maltPercent * 10))} L of broth at ${R.broth.maltPercent}%, so it lasts for years.`, alts: [
    ['Briess Golden Light DME', '1 lb', 799, 'Adventures in Homebrewing', 'https://homebrewing.org/products/briess-golden-light-dme-1-lb', D, 'The same malt for $2 more.'],
    ['Briess Golden Light DME', '1 lb', 925, 'Amazon', 'https://www.amazon.com/dp/B0038O8LUQ', D, 'The same malt, in stock and rated 4.7★ from 1,192, for about $3 more.'],
    ['Briess Golden Light DME', '1 lb', 1134, 'Walmart', 'https://www.walmart.com/ip/115095704', D, 'Nearly twice the homebrew shop’s price, from a marketplace seller.']
  ] },
  { need: 'Plates you wash and reuse', pick: 'reusable-dishes', per: [20, 'a dish'], why: 'Polypropylene survives the pot again and again, so 20 dishes replace years of disposables. They arrive sterile; after that, wash them and cook them foil-wrapped.',
    top: ['amazon', 'Borosilicate glass stays clear and won’t warp in the pot, though it can break.'], alts: [
    ['Vabiooth autoclavable Petri dishes', '10 × 90 mm, vented polycarbonate', 1499, 'Amazon', 'https://www.amazon.com/dp/B0C9551NSZ', D, 'Rated 4.3★ from 120. The same seller’s $7.99 ten-pack looks alike but takes only 120 °F, so check which one you buy.'],
    ['Supertek borosilicate glass Petri dishes', '10 × 90 mm, fused edges', 4975, 'Fisher Scientific', 'https://www.fishersci.com/shop/products/fused-edges-glass-petri-dishes-covers-5/p-7250609', D, 'Glass-clear and lasts indefinitely, at about six times the price per dish; the price came from a preview page.'],
    ['Glass Petri dishes', '10 × 90 mm', 3710, 'Ward’s Science', 'https://www.wardsci.com/us/en/product/26863430/glass-petri-dishes', D, 'The cheapest lab-supplier glass found, but the listing names neither the glass nor an autoclave rating.'],
    ['Microppose reusable Petri dishes', '500 × 90 mm, polypropylene, vented', 9499, 'Myco Labs', 'https://www.mycolabs.com/microppose-reusable-autoclavable-petri-dishes-90mm-x-15mm-plates-with-vented-lid-sterile-500-pack-case.aspx', D, 'About 19¢ a dish, but out of stock and far more than a home lab needs.']
  ] },
  { need: 'Disposable plates, if you pour your own', pick: 'dishes', per: [20, 'a dish'], why: 'Sterile 90 mm polystyrene dishes, cheaper than the mycology shops’ 20-packs. They are single-use: polystyrene can’t go in the pot, so pour cooled sterile agar into them.',
    top: ['Microppose vented Petri dishes', '20 × 90 mm, triple-vented lids', 1299, 'Myco Labs', 'https://www.mycolabs.com/petri-dishes-90mm-x-15mm-plates-with-vented-lid-sterile-20-pack.aspx', D, 'Gamma-sterilized in a nitrogen-flushed sleeve, with triple-vented lids, for about 60% more per dish.'], alts: [
    ['Eerrhhaq sterile plastic Petri dishes', '30 × 90 × 15 mm', 1199, 'Amazon', 'https://www.amazon.com/dp/B08LV7JD4F', D, 'The same price per dish, rated 4.4★ from 836.'],
    ['Microppose sterile Petri dishes', '20 × 90 mm, polystyrene', 999, 'Microppose', 'https://microppose.com/products/standard-90mm-15mm-polystyrene-petri-dish', D, 'The guide’s first pick, $2 more.'],
    ['Microppose sterile Petri dishes', '500 × 90 mm, a case', 8999, 'Microppose', 'https://microppose.com/products/standard-90mm-15mm-polystyrene-petri-dish', D, 'About 18¢ a dish, but out of stock when checked, and far more than a minimal-agar route pours.']
  ] },
  { need: 'Plates ready to use', pick: 'poured-mea', per: [5, 'a plate'], why: 'Malt agar, 20 mL a plate, pressure-sterilized and in stock. Myco Labs says to keep them in the fridge and use them within 3–4 weeks, so buy only what the next session needs.', alts: [
    ['North Spore pre-poured agar plates', '10, potato dextrose agar', 1299, 'North Spore', 'https://northspore.com/products/pre-poured-petri-dish-contains-agar-media', D, 'About a fifth less per plate, but potato dextrose agar rather than malt.'],
    ['Myco Labs MEA plates', '10', 1599, 'Myco Labs', 'https://www.mycolabs.com/pre-poured-sterilized-malt-extract-agar-plates-10-pack.aspx', D, 'The same price per plate as the five-pack, with more to use up before they age.'],
    ['Midnight Mushroom MEA plates', '10, each sealed', 1700, 'Midnight Mushroom Co.', 'https://midnightmushroomco.com/products/10-pack-agar-plates', D, 'The most per plate of those checked; from search results.']
  ] },
  { need: 'Sealing plates', pick: 'parafilm', why: 'Stretch film sold to seal plates the way Parafilm does, at less than half the price of a genuine roll. Thickness and gas exchange aren’t listed.',
    top: ['Parafilm M laboratory film', '2 in × 250 ft', 3026, 'Amazon', 'https://www.amazon.com/dp/B005KDF3X6', D, 'The genuine lab film, 2 in wide and gas-permeable, rated 4.6★ from 746, at about 2½ times the price.'], alts: [
    ['Parafilm M', '2 in × 250 ft, S-25928', 4400, 'Uline', 'https://www.uline.com/Product/Detail/S-25928/Labware/ParaFilm-M-Lab-Film-5-Mil-2-x-250', D, 'The same roll for about $14 more, plus shipping.'],
    ['3M Micropore paper tape', '12 rolls, 1 in × 10 yd', 1354, 'Walmart', 'https://www.walmart.com/ip/236920449/', D, 'Breathable: it keeps dust out, but plates dry faster than under film.']
  ] },
  { need: 'Distilled water', pick: 'distilled-water', why: 'Broth, agar and the vault vials all start with it, and a gallon covers several pot runs. Store prices vary a little.', alts: [
    ['Great Value distilled water', '6 × 1 gal', 822, 'Walmart', 'https://www.walmart.com/ip/14789607430', D, 'The same price per gallon, so buy one at a time.']
  ] }
], 'Pouring your own plates costs pennies each; plates bought pre-poured cost more but skip a pot run.'];

const liquidCulture = ['Liquid culture', [
  { need: 'Jars for broth, agar and grain', pick: 'pint-jars', per: [12, 'a jar'], why: 'Wide-mouth pints fit the Pro’s rack about four at a time and take the ready-made filter lids. Mainstays sells them as canning jars.',
    top: ['Ball wide-mouth pint jars', '12 × 16 oz, lids and bands', 1449, 'Target', 'https://www.target.com/p/ball-16oz-12pk-glass-wide-mouth-mason-jar-with-lid-and-band/-/A-50624128', D, 'A canning brand’s jars with lids and bands, for about 18% more.'], alts: [
    ['Ball wide-mouth pint jars', '12 × 16 oz', 1699, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/ball-wide-mouth-pint-jar-pack-of-12', D, 'Handy on a pellet run, at $2.50 more than Target; from search results.']
  ] },
  { need: 'Lids for Jar A and Jar B', pick: 'lc-lid', per: [6, 'a lid'], why: 'Wide-mouth lids with a 0.22 µm filter and a self-healing port already fitted, so there’s nothing to drill. The seller says to pressure-sterilize the jar with the lid on.',
    top: ['North Spore culture jar lids', '6 stainless lids, 10 filters, 10 ports', 3499, 'North Spore', 'https://northspore.com/products/wide-mouth-jar-culture-lid-with-injection-port-filter', D, 'Stainless steel, which resists rust, with spare filters and ports, at more than four times the price.'], alts: [
    ['Biomed Scientific culture jar lids', '6 wide-mouth polypropylene lids with 0.22 µm filters', 1999, 'Amazon', 'https://www.amazon.com/dp/B08XM12VW4', D, 'Plastic, so nothing rusts, rated 4.4★ from 455, at about 2½ times the price.'],
    ['Myco Lid Pro', '1 reusable lid with a Luer-lock port and a 5 in needle', 1499, 'Myco Labs', 'https://www.mycolabs.com/myco-lid-pro-the-ultimate-reusable-liquid-culture-jar-lid.aspx', D, 'Draws through a capped Luer port, but its filter is 0.45 µm, not 0.22, and one lid costs twice the six-pack.'],
    ['injection-ports', 'Make your own instead: a port and a filter patch on each drilled canning lid.']
  ] },
  { need: 'Ports for lids you drill', pick: 'injection-ports', per: [50, 'a port'], why: 'Silicone ports with 3M adhesive, rated for pressure-cooker heat. One goes on each drilled lid, so a pack lasts for years.', alts: [
    ['NRAMOOS injection ports and filters', '100 ports with filter stickers', 1399, 'Amazon', 'https://www.amazon.com/dp/B0C197L3LM', D, 'Cheaper per port, rated 4.7★ from 328, but the listing gives conflicting sizes and its filters are 0.3 µm.'],
    ['Microppose self-healing injection ports', '50 × 18 mm', 1050, 'Microppose', 'https://microppose.com/products/adherable-injection-ports-for-plant-mushroom-tissue-culture?variant=40121959284886', D, 'The guide’s first pick, 51¢ more.'],
    ['Myco Labs self-healing injection ports', '25', 699, 'Myco Labs', 'https://www.mycolabs.com/reusable-self-healing-injection-ports-50-pack', D, 'Half the ports for 70% of the price.']
  ] },
  { need: 'Filters for lids you drill', pick: 'lid-filters', per: [50, 'a patch'], why: 'The cheapest way to give a jar a 0.22 µm filter: stick one over a ¼-inch hole in a canning lid.',
    top: ['Myco Labs round filter vents', '50 × 19 mm, 0.22 µm', 699, 'Myco Labs', 'https://www.mycolabs.com/round-air-filter-vents-0-22-micron-with-3m-backing-50-pack.aspx', D, 'Rated on the page for 250 °F at 15 psi through repeated cycles, for $3 more.'], alts: [
    ['Zonon synthetic filter stickers', '256 × 20 mm, 0.3 µm', 1499, 'Amazon', 'https://www.amazon.com/dp/B08T1T8Z78', D, 'About 6¢ a patch, rated 4.7★ from 977, but 0.3 µm is a little coarser.']
  ] },
  { need: 'Broth, ready-made', pick: 'broth-kit', why: '28 oz of sterile broth in a jar with a 0.22 µm filter lid and a port, plus a stir bar, a 60 mL syringe and two needles: the cheapest of the kits checked.', alts: [
    ['North Spore liquid culture kit', '1 kit, sold as a 30× syringe multiplier', 2999, 'North Spore', 'https://northspore.com/products/liquid-culture-kit-syringe-multiplier', D, 'About $11.50 more.'],
    ['Myco Labs liquid culture kit', '10 oz of broth', 2000, 'Myco Labs', 'https://www.mycolabs.com/Premium-Liquid-Culture-Kit', D, 'Costs more than the 28 oz kit for about a third of the broth.']
  ] }
], 'Jar A, Jar B and their lids. The lists buy either ready-made filter lids or the ports and patches to make them.'];

const vault = ['The vault', [
  { need: 'Vault vials', pick: 'cryovials', per: [100, 'a vial'], why: 'Polypropylene with external threads, a silicone washer and a self-standing base, from a lab supplier. The listing gives no autoclave rating, so cook one test vial first: it should come out unwarped and seal when tightened.',
    top: ['Cryovials with lip seal', '100 × 2 mL, external thread', 5900, 'IVF Store', 'https://us.ivfstore.com/products/cryovial-external-thread-design-with-lip-seal', D, 'The only listing found that says polypropylene and autoclavable at 121 °C, at about twice the price.'], alts: [
    ['LUERFLEX cryogenic vials', '100 × 2 mL, internal thread, silicone washer, sterile', 1800, 'Amazon', 'https://www.amazon.com/dp/B0B9KYV5KR', D, 'Cheaper and sterile, but threaded inside, with no autoclave rating.'],
    ['Boekel 2.0 mL cryovials', '500', 11800, 'Boekel Scientific', 'https://www.boekelsci.com/2-0-ml-external-thread-cryovials-120043.html', D, 'About 24¢ a vial, but 500 is far beyond one vault and its re-banks.']
  ] },
  { need: 'Backup slants', pick: 'slants', per: [5, 'a slant'], why: 'Malt agar in 15 mL polypropylene tubes, the same medium as the plates. Myco Labs says unused slants keep about 90 days in the fridge and colonized ones up to a year.', alts: [
    ['North Spore PDA slants', '5 × 15 mL tubes', 1499, 'North Spore', 'https://northspore.com/products/pre-poured-agar-slants-for-culture-storage-5-pack', D, 'Potato dextrose agar instead of malt, at 25% more.'],
    ['General Laboratory Products PDA slants', '100', 16499, 'Zoro', 'https://www.zoro.com/general-laboratory-products-potato-dextrose-agar-slants-pk100-16t-2900-sl/i/G5908655', D, 'About $1.65 a slant, but most would expire before you used them.']
  ] }
], 'Sterile water vials hold the culture for years; slants are the second, separate backup.'];

const grainSpawn = ['Grain spawn', [
  { need: 'Grain to make your own jars', pick: 'millet', per: [40, 'a pound'], why: 'Dehulled, triple-cleaned and sold as low in endospores, the bacterial spores that survive cooking. That matters most in the Pro, which runs cooler than a 15 psi canner. Forty pounds covers years of jars.', alts: [
    ['rye-bulk', 'Organic rye berries, triple-cleaned, for a little less: bigger kernels that hold more water.'],
    ['Producer’s Pride whole oats', '50 lb horse feed, #5050123', 2299, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/producers-pride-oats-50-lb-5050123', D, 'Under half the price per pound. Check the tag says whole oats only, with no molasses; the hulls stay on, so rinse well. Store prices vary; from search results.'],
    ['White proso millet', '50 lb', 2299, 'Russell Feed & Supply', 'https://www.russellfeed.com/products/millet-white-50', D, 'Feed-store millet at under half the price per pound, from a regional store, but not sold as cleaned.'],
    ['Out-Grow white millet', '5 lb', 860, 'Out-Grow', 'https://www.out-grow.com/products/white-millet', D, 'A small bag to try millet before buying 40 lb, plus shipping.']
  ] },
  { need: 'Gypsum for grain', pick: 'gypsum', per: [6, 'a pound'], why: 'Pelletized garden gypsum, sold as organic; the pellets dissolve in the grain soak. Six pounds is the sensible size, since grain takes only a little.', alts: [
    ['Soil Doctor pelleted gypsum', '40 lb, #54055006', 1799, 'Ace Hardware', 'https://www.acehardware.com/p/7462435', D, 'A fifth of the price per pound, but 40 lb is decades of grain, and Ace prices vary by store.'],
    ['Earth Science Fast Acting Gypsum', '2.5 lb', 852, 'Ideal True Value', 'https://idealtruevalue.com/earth-science-fast-acting-gypsum-2-5lb-garden-gypsum.aspx', D, 'The cheapest bag, on sale at one store, at about 1½ times Espoma’s price per pound.'],
    ['Out-Grow agricultural gypsum', '1 lb', 835, 'Out-Grow', 'https://www.out-grow.com/products/agricultural-grade-gypsum', D, 'A mycology seller’s small bag, at about 3½ times Espoma’s price per pound.']
  ] },
  { need: 'Proof a grain load got hot enough', pick: 'integrator-strips', per: [10, 'a strip'], why: 'A Type 5 integrator changes only after enough time at sterilizing heat, so one buried in a jar shows whether its middle got there. They are rated from 121 °C and the Pro runs cooler, so the uninoculated control jar has the final word.',
    top: ['3M steam integrator strips', '100 × Type 5, 1243B', 3890, 'Amazon', 'https://www.amazon.com/dp/B0GSH44KBT', D, '3M’s strips at about 39¢ each, if you’ll test every load; only two ratings.'], alts: [
    ['3M steam integrator strips', '10, Type 5', 999, 'Myco Labs', 'https://www.mycolabs.com/3m-sterilization-indicator-test-strips-for-autoclaves-and-pressure-cookers-10-pack.aspx', D, 'The same pack at the same price, seen in stock.'],
    ['Comply Thermalog Class 5 integrators', '250, #2134MM', 3207, 'Pipeline Medical', 'https://supplies.pipelinemedical.com/product/detail/chemical-integrator-comply-thermalog-steam-sterilization-class-5-657409', D, 'About 13¢ a strip instead of $1, if you’ll test every load for years. Its price moves: search results showed $48.10.']
  ] },
  { need: 'A 15 psi canner for quart jars', pick: 'canner', why: 'Holds the same seven wide-mouth quarts as Presto’s 23-quart model for $26 less. It has a dial gauge, and Presto says its stock regulator rocks at 15 psi; Presto’s 50332 three-piece weight, about $20, turns it into a weighted-gauge canner.',
    top: ['Presto 23-quart pressure canner', '01781', 18599, 'Amazon', 'https://www.amazon.com/dp/B0000BYCFU', D, 'The highest-rated canner checked, 4.8★ from 20,178, with room to double-stack pints and to water-bath quarts.'], alts: [
    ['Presto 16-quart pressure canner', '01755', 16599, 'Target', 'https://www.target.com/p/-/A-1001945125', D, 'The earlier pick, $6 more.'],
    ['Presto 16-quart pressure canner', '01755, from Presto', 16699, 'Presto', 'https://www.gopresto.com/product/presto-16-quart-pressure-canner-01755', D, 'The same canner from the maker, $7 more.'],
    ['Mirro 22-quart pressure canner', '92122A, weighted 5/10/15 psi, no dial', 13999, 'Goodsstores', 'https://goodsstores.com/products/pressure-cooker-and-canner-92122a-22-quart', D, 'Cheaper, but the price is from an undated listing and its jar capacity wasn’t checked.']
  ] },
  { need: 'Quart jars for the canner', pick: 'mason-jars', per: [12, 'a jar'], why: 'The cheapest wide-mouth quarts found. Their listing couldn’t be opened to confirm they are made for pressure canning, so check the box says so before a 15 psi run.',
    top: ['Ball wide-mouth quart jars', '12 × 32 oz, lids and bands', 1649, 'Target', 'https://www.target.com/p/ball-32oz-12pk-glass-wide-mouth-mason-jar-with-lid-and-band/-/A-49139680', D, 'Made for canning and in stock, for $1.76 more a dozen.'], alts: [] },
  { need: 'A sterile grain bag for the 5-gallon bucket', pick: 'sterile-grain', per: [R.grain.bagLb, 'a pound'], why: `A full ${R.grain.bagLb} lb, the amount the 5-gallon bucket is measured for, with a self-healing port and a 0.2 µm patch: organic millet and wheat, hydrated to about 50% moisture.`, alts: [
    ['rye-bags', 'Half the price per pound, but each bag holds about 2½ lb, a little short for one 5-gallon bucket.'],
    ['Out-Grow sterilized rye berry bag', '3 lb, injection port', 1488, 'Out-Grow', 'https://www.out-grow.com/products/rye-berry-grow-bag', D, 'The cheapest bag that really weighs 3 lb, but its filter patch is 5 µm, much coarser than 0.2 µm.'],
    ['North Spore sterilized grain bags', '8 × 3 lb', 13999, 'North Spore', 'https://northspore.com/products/8-pack-organic-sterilized-grain-bag-with-injection-port', D, 'About $17.50 a bag, for a grower starting a bucket every few weeks.']
  ] },
  { need: 'Sterile grain for 2-gallon buckets', pick: 'rye-bags', per: [2, 'a bag'], why: `Two bags of organic rye, about 2¼–2½ lb each, with a 0.22 µm patch and a self-healing port, at about half North Spore’s price per pound. Each bag spawns two 2-gallon buckets at ${R.smallBucket.grainLb} lb apiece.`, alts: [
    ['Midwest Grow Kits Original Rye Spawn Bags', '2 × 2¼–2½ lb', 2000, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/the-original-rye-spawn-bags', D, 'The same bags, $1.01 more.'],
    ['Myco Labs 5-grain spawn bags', '2 × 2¼–2½ lb: rye, milo and millet', 2499, 'Myco Labs', 'https://www.mycolabs.com/sterilized-5-grain-spawn-bags-2-pack', D, 'A grain mix for $6 more.']
  ] },
  { need: 'Filter-patch bags', pick: 'filter-bags', per: [50, 'a bag'], why: 'Unicorn 10T: 5 × 4 × 18 in, 3 mil film, with a 0.2 µm patch, a common size for a few pounds of grain or a small block. Myco Labs charges the same.', alts: [
    ['Blue Myco medium spawn bags', '10T, 0.22 µm, 3.3 mil; 100 per the title, 50 per the link', 5599, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/blue-myco-medium-spawn-bags-10t-0-22-micron-filter-5x4x19-50-pack', D, 'Thicker film, and cheaper per bag if the pack holds 100; confirm the count before buying.'],
    ['injection-bags', 'Bags with ports, so you inject without opening the bag, at about four times the price per bag.']
  ] }
], 'Make grain in jars, in the Instant Pot or a canner, or buy it sterile in bags. Each list picks one way; these rows price both.'];

const bucketFruiting = ['Bucket and fruiting', [
  { need: '5-gallon buckets', pick: 'bucket', why: 'A 70 mil food-grade Leaktite pail made from FDA-approved material, at the same price as the maker’s other white pail. Online orders take two or more.', alts: [
    ['Leaktite 5 gal white pail', '1 bucket, now titled “Food Safe”', 598, 'Home Depot', 'https://www.homedepot.com/p/202264041', D, 'The same price, if the 70 mil pail is out of stock.'],
    ['Leaktite food-safe 5 gal bucket', '1 bucket', 680, 'DK Hardware', 'https://www.dkhardware.com/leaktite-1018662-food-safe-bucket-white-5-gal-white-product-5515848.html', D, '82¢ more, plus shipping.']
  ] },
  { need: 'Bucket lids', pick: 'bucket-lid', per: [3, 'a lid'], why: 'Home Depot has discontinued the white three-pack, so buy three of Leaktite’s black 5-gallon lids: one for the drilled bucket, one for the soaking bucket and a spare. The listing makes no food-safe claim.',
    top: ['amazon', 'Food-grade white lids with an easy-peel edge. Check they fit your pail.'], alts: [
    ['Home Depot 5 gal orange lid', '1 lid, sold for the orange Homer pail', 198, 'Home Depot', 'https://www.homedepot.com/p/202264044', D, 'Cheapest, but whether it fits the food-safe pail wasn’t checked.'],
    ['Argee Easy-Off white lids', '10 lids for 3½ and 5 gal pails', 1791, 'Home Depot', 'https://www.homedepot.com/p/3-5-Gal-and-5-Gal-White-Easy-Off-Lid-10-Pack-RG5502-10/207004930', D, 'About $1.79 a lid, if you’ll use ten.'],
    ['United Solutions white 5-gallon lid', '1 lid', 244, 'Walmart', 'https://www.walmart.com/ip/seort/928870811', D, 'Cheaper for one lid, but whether it fits a Leaktite bucket wasn’t checked; from search results.']
  ] },
  { need: '2-gallon buckets', pick: 'bucket-2', per: [5, 'a bucket with lid'], why: 'Five white, food-grade HDPE pails with gasketed lids and metal handles, at less than half the price of the guide’s earlier pick. The seller can add a delivery charge, so compare checkout totals.', alts: [
    ['House Naturals food-grade pails', '5 × 2 gal with screw-on lids', 6375, 'Walmart', 'https://www.walmart.com/ip/18415024441', '2026-12-02', 'The earlier pick, at about 2½ times the price.'],
    ['House Naturals food-grade pails', '5 × 2 gal with screw-on lids', 4477, 'Amazon', 'https://www.amazon.com/dp/B0D7KLMD8R', D, 'Screw-on lids, with only 16 ratings (4.2★).'],
    ['U.S. Plastic 2-gallon bucket and lid', 'white HDPE bucket #18103 and lid #18105', 802, 'U.S. Plastic', 'https://www.usplastic.com/catalog/item.aspx?itemid=149532', D, 'FDA-compliant resin, but $8.02 a set before shipping, more than the five-pack per bucket.'],
    ['Leaktite 2 gal white paint bucket', '1 bucket, no lid', 498, 'Home Depot', 'https://homedepot.com/p/Leaktite-2-Gallon-White-Paint-Bucket-2GL-WHITE-PAIL/202264039', D, 'In stores, but sold for paint, with no food-safe claim.'],
    ['ePackageSupply white 2 gallon bucket', '1 BPA-free HDPE bucket, no lid', 495, 'ePackageSupply', 'https://epackagesupply.com/products/white-2-gallon-bucket-1-count', D, 'Lids and shipping extra; from search results.']
  ] },
  { need: 'Hardwood pellets', pick: 'hardwood', per: [40, 'a pound'], why: `The cheapest 40 lb bag found, enough for ${40 / R.bucket.pelletsLb} five-gallon buckets. Check the bag says 100% hardwood with no additives: Tractor Supply says the blend can change by region.`, alts: [
    ['Pennington Nature’s Heat wood pellets', '40 lb', 873, 'Walmart', 'https://www.walmart.com/ip/16795274', D, 'Sold for pellet stoves, but the wood isn’t stated.'],
    ['Tractor Supply BBQ Blend grilling pellets', '40 lb', 1299, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/tractor-supply-bbq-blend-grilling-pellets-40-lb-bag-1700262', D, 'Nearly twice the price, and grilling pellets can carry flavor oil; check the bag.'],
    ['US Stove hardwood heating pellets', '40 lb, PFI-certified', 1499, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/us-stove-hardwood-heating-pellets-40lb-bag', D, 'Labeled hardwood, at more than twice the price; from search results.']
  ] },
  { need: 'A clear bag over the bucket', pick: 'clear-bag', per: [50, 'a bag'], why: 'Big enough to drape loosely over a 5-gallon bucket. You reuse one bag a round, so the pack price matters more than the price per bag, and any large clear bag works.',
    top: ['HDX clear drawstring bags', '50 × 33–39 gal', 1997, 'Home Depot', 'https://www.homedepot.com/p/326854374', D, 'A drawstring to hold the bag loosely round the bucket, for about $4.50 more.'], alts: [
    ['Aluf Plastics clear recycling bags', '100 × 33 gal', 2389, 'Home Depot', 'https://homedepot.com/b/Cleaning-Trash-Recycling-Recycling-Recycling-Bags/clear/N-5yc1vZ2fkowihZ1z113yc', D, 'Twice the bags, which you won’t use, for about $8 more.']
  ] },
  { need: 'A fine mister', pick: 'mister', why: 'A 12 oz pump mister that sprays a continuous fine mist. Skip it if you own a fine spray bottle.',
    top: ['amazon', 'A continuous-spray bottle with far more ratings than any other mister checked.'], alts: [
    ['Myco Labs continuous spray mister', '12 oz, the same mister', 699, 'Myco Labs', 'https://www.mycolabs.com/12oz-ultra-fine-atomizing-continuous-spray-pump-mister.aspx', D, '$2 more; add it only to a Myco Labs order.']
  ] },
  { need: 'Straw for a straw run', pick: 'chopped-straw', why: 'Chopped, certified weed-free wheat or barley straw, so there’s no cutting before you treat it.', alts: [
    ['Standlee certified straw, compressed bale', 'about 3.6 cu ft', 1499, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/standlee-premium-western-forage-certified-straw-grab-go-compressed-bale-1026190', D, 'Nearly twice the straw for less, but long, so you chop it yourself.']
  ] }
], 'The bucket, what fills it, and what covers it.'];

const measuring = ['Measuring', [
  { need: 'Humidity and temperature', pick: 'hygrometer', why: 'A simple temperature and humidity meter. Keep it beside the bucket, not under the bag: neither it nor the bigger TP50 is rated for condensation.',
    top: ['Govee H5075 Bluetooth thermometer hygrometer', '1', 1299, 'Amazon', 'https://www.amazon.com/dp/B07Y36FWTT', D, 'Sends readings to a phone app with graphs, so you can see overnight swings, for $4 more.'], alts: [
    ['TempPro TP50 thermometer hygrometer', '1', 1049, 'Amazon', 'https://www.amazon.com/dp/B01H1R0K68', D, 'The bigger model, rated 4.6★ from 156,539, for $1.50 more.'],
    ['TempPro TP50W thermometer hygrometer', '1', 1199, 'Target', 'https://www.target.com/bp/thermopro', D, 'A bigger display for $3 more.'],
    ['Midwest Grow Kits monotub hygrometer', '1, with a push-in probe, MTH1', 899, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/custom-monotub-hygrometer-thermometer-1', D, 'The same price, made to mount through a tub lid; a house brand with no track record to check.']
  ] },
  { need: 'A kitchen scale', pick: 'scale', why: '1 g steps up to 11 lb: enough for grain, gypsum and harvests.',
    top: ['OXO Good Grips food scale', '11 lb, lift-off stainless platform', 6495, 'Amazon', 'https://www.amazon.com/dp/B079D9B82W', D, 'A stainless platform that lifts off and a display that pulls out from under wide bowls, rated 4.7★ from 9,033.'], alts: [
    ['Etekcity EK6015 kitchen scale', '11 lb, 1 g steps', 1399, 'Walmart', 'https://www.walmart.com/c/brand/etekcity-kitchen-tools-gadgets', D, 'The same scale for $4 more.'],
    ['Escali Primo digital scale', '11 lb, 1 g steps', 2500, 'Target', 'https://www.target.com/p/-/A-1005313332', D, 'The guide’s first pick, $15 more.'],
    ['Digital milligram scale', '200 g in 0.01 g steps', 899, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/digital-electronic-miligram-scale-01-200g', D, 'Weighs agar and gypsum to a hundredth of a gram, but tops out at 200 g.']
  ] },
  { need: 'A probe thermometer', pick: 'probe', why: 'Waterproof, with a pot clip and an 8 in probe, so it reads hot water and cooling pellets alike. Target had it on sale; the TP509 it replaced costs more.',
    top: ['amazon', 'A longer 11 in probe, a pot clip and IPX6 waterproofing, so you can rinse it under the tap.'], alts: [
    ['TempPro TempDip digital thermometer', '10 in probe, pot clip, IPX5', 1979, 'Amazon', 'https://www.amazon.com/dp/B094NBSRT4', D, 'Rated 4.6★ from 5,164, with a 10 in probe, for $5 more.'],
    ['ThermoPro TP509W candy thermometer', '1, pot clip', 1899, 'Walmart', 'https://www.walmart.com/ip/14133304436', D, '$4 more for the same job; from a sponsored search result.'],
    ['Mini digital thermometer', '1, 36 in probe', 399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/mini-digital-thermometer-with-36-temperature-probe', D, 'Tops out at 158 °F, so it can show grain has cooled but can’t read hot water.']
  ] }
], 'The few instruments the route checks with.'];

export const bestBuys = [stillAirBox, cleanBench, agarPlates, liquidCulture, vault, grainSpawn, bucketFruiting, measuring];
