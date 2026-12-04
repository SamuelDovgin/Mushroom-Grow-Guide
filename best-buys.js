// Best buy for every item the route uses, shown on #purchase/best. Each row names its pick by catalog id, so the
// pick's price lives in one place (purchase-catalog.js). Alternatives carry their own price and the date it was
// checked, and priceDates() counts those dates too, so `npm run check` flags them once they go stale.
//
// A stage: [title, rows, intro]. A row: { need, pick, per: [units in the pack, 'a unit'], why, alts }.
// An alternative: [name, pack, USD cents (0 = free, null = no price shown), retailer, listing, ISO date checked, note],
// or [catalog id, note] for one the catalog already prices, so no price is typed twice.
// Checked 2026-12-04 from product pages and search results; Amazon, Walmart and Home Depot prices came from search
// results because those sites refuse automated page loads, and the notes say where a price came from a search result.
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
  { need: 'Arm cuffs', pick: 'sab-covers', per: [100, 'a cover'], why: 'Plastic film wipes clean with alcohol and the elastic grips the forearm. At about 8¢ a cover, fit fresh cuffs whenever they stretch or stain.', alts: [
    ['HDX shoe covers', '3 pairs, polypropylene fabric, #04627HDX', 498, 'Home Depot', 'https://www.homedepot.com/p/HDX-Shoe-Covers-3-Pack-04627HDX/321015557', D, 'In stores, but about 83¢ a cover, and fabric doesn’t wipe clean.'],
    ['PE disposable shoe covers', '100, plastic film', 493, 'Walmart Business', 'https://business.walmart.com/ip/100-Pack-Clear-Plastic-Disposable-Shoe-Covers-Outdoor-Use-Waterproof-Dirt-Resistant-Overshoes-Home-Carpet-Cleaning-Rainy-Weather-Blue/19634123348', D, 'Cheaper, but the listing doesn’t say the opening is elastic.'],
    ['Choice polypropylene shoe covers', '1,000, fabric', 5949, 'WebstaurantStore', 'https://www.webstaurantstore.com/shoe-cover-polypropylene-blu-lg-10pk-cs/167BLPPSCLG.html', D, 'A case for a business, at about 6¢ a cover.']
  ] },
  { need: 'Arm holes', pick: 'hole-saw', why: 'The cheapest way to get a 4 in saw with its mandrel and pilot drill, rated for plastic, plus a 5 in for big hands. The still-air box guide shows any current coupon.', alts: [
    ['WARRIOR bi-metal hole saw set', '3 saws: 3, 4 and 4¼ in, #57526', 1999, 'Harbor Freight', 'https://go.harborfreight.com/sku/57526/', D, 'Adds a 4¼ in saw, nearest the study’s 11 cm, but needs a mandrel and pilot bit sold separately.'],
    ['Diablo 4¼ in bi-metal hole saw', '1 saw, DHS4250', 2589, 'Home Depot', 'https://www.homedepot.com/p/DIABLO-4-1-4-in-Bi-Metal-Hole-Saw-with-2-3-8-in-Cutting-Depth-DHS4250/301697723', D, 'A sturdier bi-metal saw, but an arbor to fit it is another $19.94 at the same store.'],
    ['Milwaukee 4¼ in Hole Dozer', 'Saw, arbor and pilot bit, 49-56-9687', 4397, 'Home Depot', 'https://www.homedepot.com/p/Milwaukee-4-1-4-in-HOLE-DOZER-Bi-Metal-Hole-Saw-with-3-8-in-Arbor-and-Pilot-Bit-49-56-9687/313427614', D, 'Ready to use in one box, at about three times the price.']
  ] },
  { need: 'Flaps', pick: 'sab-bags', per: [60, 'a bag'], why: 'Freezer bags are thicker than storage bags, so they hang flatter over the holes, and the store brand costs less than half as much per bag as Ziploc.', alts: [
    ['Great Value Freezer Guard gallon bags', '80 bags', 496, 'Walmart', 'https://www.walmart.com/ip/seort/624605773', D, 'A little cheaper per bag, if you’ll use 80.'],
    ['Ziploc freezer gallon bags', '80 bags, 2.7 mil', 1248, 'Walmart', 'https://www.walmart.com/ip/Ziploc-Freezer-Gallon-Bag-School-Supplies-Stay-Open-Design-Grip-n-Seal-Technology-Reusable-80-Count/766832294', D, 'About 2½ times the store brand’s price per bag.'],
    ['Great Value storage gallon bags', '80 bags', 467, 'Walmart', 'https://www.walmart.com/ip/Great-Value-Fresh-Seal-Double-Zipper-Storage-Bags-Gallon-80-Count/44676672', D, 'Thinner than freezer bags, for about the same price.']
  ] },
  { need: 'Tape', pick: 'sab-tape', why: 'A small roll is plenty: two flaps and two cuffs take a few feet. It is clear, so you can still see in, and it peels off when a cuff needs replacing.', alts: [
    ['Scotch Heavy Duty packing tape', '1.88 in × 54.6 yd, #3850', 597, 'Walmart', 'https://www.walmart.com/ip/seort/21175897', D, 'Cheaper per yard, but far more tape than the box will use.'],
    ['Gorilla Crystal Clear Repair Tape', '1.88 in × 9 yd', 796, 'Walmart', 'https://www.walmart.com/ip/5001971237', D, 'Gorilla says it should work well on plastic. Buy it only if packing tape lets go.']
  ] },
  { need: 'A box to buy instead', pick: 'sab-tent', why: 'The cheapest folding still-air box in stock on the day. No bought box has been tested, and cuffs alone did nothing measurable in the study, so tape weighted flaps over its ports.', alts: [
    ['Blue Myco large still-air box', '38 × 20 × 25 in, folding', 3399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/blue-myco-large-still-air-box-sab-sterile-workstation-38-x-20-x-25', D, 'Cheaper and larger, but out of stock when checked.'],
    ['still-air', 'Roomier, with fabric sleeves, at about twice the price.'],
    ['Salcod still-air box', '38 × 20 × 25 in, folding, with a thermometer and two spray bottles', null, 'Amazon', 'https://www.amazon.com/Salcod-Large-Still-Mushroom-Grow/dp/B0D8SWYYKH', D, 'Amazon’s price couldn’t be checked; compare it on the listing.']
  ] }
], 'Parts for the covered box from a tote you own, then a tote and a box to buy if you have neither. The <a href="#still-air-box/options">still-air box guide</a> ranks every option.'];

const cleanBench = ['Clean hands and tools', [
  { need: 'Alcohol for the box, gloves and ports', pick: 'alcohol', per: [32, 'a fl oz'], why: 'The 32 oz bottle is the cheapest size per ounce: 16 oz bottles cost about a third more per ounce, and gallons cost more again. 70% is the strength the guide uses.', alts: [
    ['Equate 70% isopropyl alcohol', '32 fl oz', 298, 'Walmart', 'https://www.walmart.com/ip/Equate-70-Isopropyl-Alcohol-Antiseptic-32-fl-oz/192925013', D, 'The same price, from search results.'],
    ['Equate 70% isopropyl alcohol', '16 fl oz', 198, 'Walmart', 'https://www.walmart.com/ip/Equate-70-Isopropyl-Alcohol-16-fl-oz/808000689', D, 'About a third more per ounce.'],
    ['Uline 70% isopropyl alcohol', '4 × 1 gal, S-17474', 10100, 'Uline', 'https://www.uline.com/Product/Detail/S-17474/First-Aid/70-Isopropyl-Alcohol-1-Gallon-Bottle', D, 'Twice the price per ounce of the 32 oz bottle, sold only by the carton, plus shipping.']
  ] },
  { need: 'Gloves', pick: 'gloves', per: [100, 'a glove'], why: 'Powder-free nitrile in sizes XS to XL: the cheapest 100-glove box whose price could be read on its own product page. Thickness isn’t listed; for this work any exam glove does once it is sprayed with alcohol.', alts: [
    ['HARDY 5 mil nitrile gloves', '100, powder-free, #68496', 1299, 'Harbor Freight', 'https://www.harborfreight.com/5-mil-nitrile-powder-free-gloves-100-pc-medium-light-blue-68496.html', D, 'Thicker, and on the shelf in stores, for $3 more.'],
    ['Kirkland Signature nitrile exam gloves', '400, two boxes of 200', 1899, 'Costco', 'https://www.costco.com/p/-/kirkland-signature-nitrile-exam-gloves-400-count-size-small/4201023891', D, 'Half the price per glove, but members only, and the price came from a price tracker, not Costco’s page.'],
    ['North Spore black nitrile gloves', '100', 1399, 'North Spore', 'https://northspore.com/products/black-nitrile-disposable-laboratory-gloves-100-ct', EARLIER, 'The guide’s earlier pick, $4 more.']
  ] },
  { need: 'Scalpels', pick: 'scalpels', per: [10, 'a scalpel'], why: 'One sterile #10 scalpel per pouch, so every session starts with a fresh blade and nothing needs flaming. Target had the box on sale; at its regular $14.65, the Myco Labs five-pack is a few cents cheaper per scalpel.', alts: [
    ['Myco Labs sterile scalpels', '5 × #10, SCP5', 699, 'Myco Labs', 'https://www.mycolabs.com/disposable-sterile-scalpels-pack-of-5', D, 'Capped blades and a ruler on the handle, at about 27¢ more per scalpel than the sale price. Add a pack to a Myco Labs order.'],
    ['scalpel-handle', 'A stainless handle takes cheap blades, but you clean and sterilize it between uses.'],
    ['P&P Medical sterile scalpel blades', '100 × #11, each foil-wrapped, blades only', 899, 'Amazon', 'https://www.amazon.com/Disposable-Surgical-Scalpel-Individually-SURGICAL/dp/B07RFVXTP9', D, 'Under 10¢ a blade for a No. 3 handle; the price came from search results.']
  ] },
  { need: 'Syringes', pick: 'syringes', per: [100, 'a syringe'], why: 'Sterile, individually wrapped 10 mL Luer-lock syringes, so every transfer gets a fresh one. Check the listing says Luer lock: the same seller sells a slip-tip version at the same price.', alts: [
    ['EZ-Dose sterile syringes', '100 × 10 mL Luer lock, #103951', 2619, 'U.S. Plastic', 'https://www.usplastic.com/catalog/item.aspx?itemid=173120', D, 'Confirmed sterile and wrapped on the product page, for about $6 more plus shipping; the Amazon price came from search results.'],
    ['North Spore sterile syringes', '5 × 10 mL', 499, 'North Spore', 'https://northspore.com/products/sterile-mycology-syringes-needles', EARLIER, 'Five times the price per syringe, but enough if you want only a few.']
  ] },
  { need: 'Needles', pick: 'needles', per: [20, 'a needle'], why: 'Sterile 16 gauge, 1½ in Luer-lock needles, each sealed. The wide bore passes broth with strands of mycelium in it.', alts: [
    ['Monoject hypodermic needles', '100 × 18G × 1½ in, Luer lock', 1795, 'Mountainside Medical', 'https://mountainside-medical.com/collections/syringes/products/monoject-hypodermic-needle-without-safety-18-gauge-1-1-2-inch', D, 'Cheaper per needle, but a narrower bore and a box of 100; the price came from search results.'],
    ['Microppose Deep Draw needles', '5 × 16G × 5 in', 599, 'Myco Labs', 'https://www.mycolabs.com/the-deep-draw-extra-long-5-inch-16g-sterile-syringe-needle-5-pack.aspx', D, 'Long enough to reach the bottom of a jar, if a short needle can’t reach the broth.'],
    ['Myco Labs spore injection pack', '5 × 16G needles, gloves, 10 prep pads and a mask', 550, 'Myco Labs', 'https://www.mycolabs.com/sterile-spore-injection-pack.aspx', D, 'More than four times the price per needle: a starter pack, not a refill.']
  ] },
  { need: 'Used needles and blades', pick: 'sharps', why: 'A 1 qt container with a locking lid, for about half the price of a BD container. Close it when it is three-quarters full and follow your community’s disposal rules.', alts: [
    ['BD sharps container', '1.4 qt, vertical entry', 1323, 'Walmart Business', 'https://business.walmart.com/ip/565161900', EARLIER, 'The guide’s earlier pick: a medical brand, at about twice the price.'],
    ['Empty laundry detergent jug', 'heavy-duty plastic, tight cap', 0, 'home', 'https://www.fda.gov/medical-devices/safely-using-sharps-needles-and-syringes-home-work-and-travel/sharps-disposal-containers', D, 'FDA notes that some community guidelines accept one when no FDA-cleared container is at hand: leak-resistant, steady upright, with a tight, puncture-resistant lid. Check your local rules first.']
  ] }
], 'What every session in the still-air box uses up, priced per use.'];

const agarPlates = ['Agar and plates', [
  { need: 'Agar, if you pour your own', pick: 'agar-powder', per: [454, 'a gram'], why: 'Plain, high-strength agar by the pound. At the guide’s recipe a plate takes about half a gram, so a pound pours about a thousand plates, and agar plus malt comes to about 3¢ a plate against $1.30–$1.60 for one bought pre-poured.', alts: [
    ['Myco Labs agar powder', '1 lb, high gel strength', 2499, 'Myco Labs', 'https://www.mycolabs.com/myco-labs-agar-agar-powder-100-pure-high-strength-powder-1-lb.aspx', D, 'The same Myco Labs powder for a dollar more, seen in stock; Midwest Grow Kits’ page couldn’t be loaded to recheck.'],
    ['NOW Foods agar powder', '5 oz (142 g)', 1349, 'NOW Foods', 'https://www.nowfoods.com/products/natural-foods/agar-powder', D, 'Cooking agar, also sold at Target and Walmart for more; about 1.8 times the price per gram.'],
    ['Telephone brand agar powder', '5 × 25 g packets', 1272, 'Walmart', 'https://www.walmart.com/ip/Agar-Agar-Powder-Telephone-Brand-5-pack/932178856', D, 'Nearly twice the price per gram, and the listing showed unavailable.'],
    ['agar-mix', 'Agar and malt in one powder: simpler, at more than twice the cost per plate.']
  ] },
  { need: 'Malt for agar and broth', pick: 'malt', why: `Plain light dry malt, the kind both recipes use. A pound makes about ${Math.round(454 / (R.broth.maltPercent * 10))} L of broth at ${R.broth.maltPercent}%, so it lasts for years.`, alts: [
    ['Briess Golden Light DME', '1 lb', 799, 'Adventures in Homebrewing', 'https://homebrewing.org/products/briess-golden-light-dme-1-lb', D, 'The same malt for $2 more.'],
    ['Briess Golden Light DME', '1 lb', 1134, 'Walmart', 'https://www.walmart.com/ip/115095704', D, 'Nearly twice the homebrew shop’s price, from a marketplace seller.']
  ] },
  { need: 'Plates you wash and reuse', pick: 'reusable-dishes', per: [20, 'a dish'], why: 'Polypropylene survives the pot again and again, so 20 dishes replace years of disposables. They arrive sterile; after that, wash them and cook them foil-wrapped.', alts: [
    ['Supertek borosilicate glass Petri dishes', '10 × 90 mm, fused edges', 4975, 'Fisher Scientific', 'https://www.fishersci.com/shop/products/fused-edges-glass-petri-dishes-covers-5/p-7250609', D, 'Glass-clear and lasts indefinitely, at about six times the price per dish; the price came from a preview page.'],
    ['Glass Petri dishes', '10 × 90 mm', 3710, 'Ward’s Science', 'https://www.wardsci.com/us/en/product/26863430/glass-petri-dishes', D, 'The cheapest glass found, but the listing names neither the glass nor an autoclave rating.'],
    ['Microppose reusable Petri dishes', '500 × 90 mm, polypropylene, vented', 9499, 'Myco Labs', 'https://www.mycolabs.com/microppose-reusable-autoclavable-petri-dishes-90mm-x-15mm-plates-with-vented-lid-sterile-500-pack-case.aspx', D, 'About 19¢ a dish, but out of stock and far more than a home lab needs.']
  ] },
  { need: 'Disposable plates, if you pour your own', pick: 'dishes', per: [20, 'a dish'], why: 'Sterile 90 mm polystyrene dishes, cheaper than the mycology shops’ 20-packs. They are single-use: polystyrene can’t go in the pot, so pour cooled sterile agar into them.', alts: [
    ['Microppose sterile Petri dishes', '20 × 90 mm, polystyrene', 999, 'Microppose', 'https://microppose.com/products/standard-90mm-15mm-polystyrene-petri-dish', EARLIER, 'The guide’s earlier pick, $2 more.'],
    ['Microppose vented Petri dishes', '20 × 90 mm, triple-vented lids', 1299, 'Myco Labs', 'https://www.mycolabs.com/petri-dishes-90mm-x-15mm-plates-with-vented-lid-sterile-20-pack.aspx', D, 'Gamma-sterilized in a nitrogen-flushed sleeve, for about 60% more per dish.'],
    ['Microppose sterile Petri dishes', '500 × 90 mm, a case', 8999, 'Microppose', 'https://microppose.com/products/standard-90mm-15mm-polystyrene-petri-dish', D, 'About 18¢ a dish, but 500 is far more than a minimal-agar route pours; from search results.']
  ] },
  { need: 'Plates ready to use', pick: 'poured-mea', per: [5, 'a plate'], why: 'Malt agar, 20 mL a plate, pressure-sterilized and in stock. Myco Labs says to keep them in the fridge and use them within 3–4 weeks, so buy only what the next session needs.', alts: [
    ['North Spore pre-poured agar plates', '10, PDA or MEA', 1299, 'North Spore', 'https://northspore.com/products/pre-poured-petri-dish-contains-agar-media', D, 'About a fifth less per plate on sale, but the malt option and stock couldn’t be confirmed.'],
    ['Myco Labs MEA plates', '10', 1599, 'Myco Labs', 'https://www.mycolabs.com/pre-poured-sterilized-malt-extract-agar-plates-10-pack.aspx', D, 'The same price per plate as the five-pack, with more to use up before they age.'],
    ['Midnight Mushroom MEA plates', '10, each sealed', 1700, 'Midnight Mushroom Co.', 'https://midnightmushroomco.com/products/10-pack-agar-plates', D, 'The most per plate of those checked; from search results.']
  ] },
  { need: 'Sealing plates', pick: 'parafilm', why: 'Stretch film sold to seal plates the way Parafilm does, at less than half the price of a genuine roll. Thickness and gas exchange aren’t listed.', alts: [
    ['Parafilm M', '2 in × 250 ft, PM992', 3134, 'Amazon', 'https://www.amazon.com/Parafilm-PM992-Wrap-Wide-Roll/dp/B00141UAJA', D, 'The genuine lab film, at about 2½ times the price; from search results.'],
    ['Parafilm M', '2 in × 250 ft, S-25928', 4400, 'Uline', 'https://www.uline.com/Product/Detail/S-25928/Labware/ParaFilm-M-Lab-Film-5-Mil-2-x-250', D, 'The same roll for about $13 more, plus shipping.'],
    ['3M Micropore paper tape', '12 rolls, 1 in × 10 yd', 1354, 'Walmart', 'https://www.walmart.com/ip/236920449/', D, 'Breathable: it keeps dust out, but plates dry faster than under film.']
  ] },
  { need: 'Distilled water', pick: 'distilled-water', why: 'Broth, agar and the vault vials all start with it, and a gallon covers several pot runs. Store prices vary a little.', alts: [
    ['Great Value distilled water', '6 × 1 gal', 822, 'Walmart', 'https://www.walmart.com/ip/14789607430', D, 'The same price per gallon, so buy one at a time.']
  ] }
], 'Pouring your own plates costs pennies each; plates bought pre-poured cost more but skip a pot run.'];

const liquidCulture = ['Liquid culture', [
  { need: 'Jars for broth, agar and grain', pick: 'pint-jars', per: [12, 'a jar'], why: 'Wide-mouth pints fit the Pro’s rack about four at a time and take the ready-made filter lids. Mainstays sells them as canning jars; Ball’s cost about 18% more.', alts: [
    ['Ball wide-mouth pint jars', '12 × 16 oz, lids and bands', 1449, 'Target', 'https://www.target.com/p/ball-16oz-12pk-glass-wide-mouth-mason-jar-with-lid-and-band/-/A-50624128', D, 'A canning brand, in stock at Target.'],
    ['Ball wide-mouth pint jars', '12 × 16 oz', 1699, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/ball-wide-mouth-pint-jar-pack-of-12', D, 'Handy on a pellet run, at $2.50 more than Target; from search results.']
  ] },
  { need: 'Lids for Jar A and Jar B', pick: 'lc-lid', per: [6, 'a lid'], why: 'Wide-mouth lids with a 0.22 µm filter and a self-healing port already fitted, so there’s nothing to drill. The seller says to pressure-sterilize the jar with the lid on.', alts: [
    ['Myco Lid Pro', '1 reusable lid with a Luer-lock port and a 5 in needle', 1499, 'Myco Labs', 'https://www.mycolabs.com/myco-lid-pro-the-ultimate-reusable-liquid-culture-jar-lid.aspx', D, 'Draws through a capped Luer port, but its filter is 0.45 µm, not 0.22, and one lid costs twice the six-pack.'],
    ['North Spore culture jar lids', '6 stainless lids, 10 filters, 10 ports', 3499, 'North Spore', 'https://northspore.com/products/wide-mouth-jar-culture-lid-with-injection-port-filter', D, 'Stainless steel, with spare filters and ports, at more than four times the price; from search results.'],
    ['injection-ports', 'Make your own instead: a port and a filter patch on each drilled canning lid.']
  ] },
  { need: 'Ports for lids you drill', pick: 'injection-ports', per: [50, 'a port'], why: 'Silicone ports with 3M adhesive, rated for pressure-cooker heat. One goes on each drilled lid, so a pack lasts for years.', alts: [
    ['Microppose self-healing injection ports', '50 × 18 mm', 1050, 'Microppose', 'https://microppose.com/products/adherable-injection-ports-for-plant-mushroom-tissue-culture?variant=40121959284886', EARLIER, 'The guide’s earlier pick, 51¢ more.'],
    ['Myco Labs self-healing injection ports', '25', 699, 'Myco Labs', 'https://www.mycolabs.com/reusable-self-healing-injection-ports-50-pack', D, 'Half the ports for 70% of the price.']
  ] },
  { need: 'Filters for lids you drill', pick: 'lid-filters', per: [50, 'a patch'], why: 'The cheapest way to give a jar a filter: stick one over a ¼-inch hole in a canning lid.', alts: [
    ['Myco Labs round filter vents', '50 × 19 mm, 0.22 µm', 699, 'Myco Labs', 'https://www.mycolabs.com/round-air-filter-vents-0-22-micron-with-3m-backing-50-pack.aspx', D, 'Rated on the page for 250 °F at 15 psi through repeated cycles, for $3 more. Microppose’s page couldn’t be loaded to recheck its price.']
  ] },
  { need: 'Broth, ready-made', pick: 'broth-kit', why: '28 oz of sterile broth in a jar with a 0.22 µm filter lid and a port, plus a stir bar, a 60 mL syringe and two needles: the cheapest of the kits checked.', alts: [
    ['North Spore liquid culture kit', '1 kit, sold as a syringe multiplier', 2999, 'North Spore', 'https://northspore.com/products/liquid-culture-kit-syringe-multiplier', D, 'About $11.50 more; from search results.'],
    ['Myco Labs liquid culture kit', '10 oz of broth', 2000, 'Myco Labs', 'https://www.mycolabs.com/Premium-Liquid-Culture-Kit', D, 'Costs more than the 28 oz kit for about a third of the broth.']
  ] }
], 'Jar A, Jar B and their lids. The lists buy either ready-made filter lids or the ports and patches to make them.'];

const vault = ['The vault', [
  { need: 'Vault vials', pick: 'cryovials', per: [100, 'a vial'], why: 'Polypropylene with external threads, a silicone washer and a self-standing base, from a lab supplier. The listing gives no autoclave rating, so cook one test vial first: it should come out unwarped and seal when tightened.', alts: [
    ['LUERFLEX cryogenic vials', '100 × 2 mL, external thread, silicone washer, sterile', 1800, 'Amazon', 'https://www.amazon.com/LUERFLEX-Cryogenic-Vials-Thread-Self-Standing/dp/B0B9KYNDLG', D, 'Cheaper and sterile, but with no autoclave rating either; from search results.'],
    ['Cryovials with lip seal', '100 × 2 mL, external thread', 5900, 'IVF Store', 'https://us.ivfstore.com/products/cryovial-external-thread-design-with-lip-seal', D, 'The only listing found that says polypropylene and autoclavable at 121 °C, at about twice the price.'],
    ['Boekel 2.0 mL cryovials', '500', 11800, 'Boekel Scientific', 'https://www.boekelsci.com/2-0-ml-external-thread-cryovials-120043.html', D, 'About 24¢ a vial, but 500 is far beyond one vault and its re-banks.']
  ] },
  { need: 'Backup slants', pick: 'slants', per: [5, 'a slant'], why: 'Malt agar in 15 mL polypropylene tubes, the same medium as the plates. Myco Labs says unused slants keep about 90 days in the fridge and colonized ones up to a year.', alts: [
    ['North Spore PDA slants', '5 × 15 mL tubes', 1499, 'North Spore', 'https://northspore.com/products/pre-poured-agar-slants-for-culture-storage-5-pack', D, 'Potato dextrose agar instead of malt, at 25% more; from search results.'],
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
  { need: 'Proof a grain load got hot enough', pick: 'integrator-strips', per: [10, 'a strip'], why: 'A Type 5 integrator changes only after enough time at sterilizing heat, so one buried in a jar shows whether its middle got there. They are rated from 121 °C and the Pro runs cooler, so the uninoculated control jar has the final word.', alts: [
    ['3M steam integrator strips', '10, Type 5', 999, 'Myco Labs', 'https://www.mycolabs.com/3m-sterilization-indicator-test-strips-for-autoclaves-and-pressure-cookers-10-pack.aspx', D, 'The same pack at the same price, seen in stock.'],
    ['Comply Thermalog Class 5 integrators', '250, #2134MM', 3207, 'Pipeline Medical', 'https://supplies.pipelinemedical.com/product/detail/chemical-integrator-comply-thermalog-steam-sterilization-class-5-657409', D, 'About 13¢ a strip instead of $1, if you’ll test every load for years. Its price moves: search results showed $48.10.']
  ] },
  { need: 'A 15 psi canner for quart jars', pick: 'canner', why: 'Holds the same seven wide-mouth quarts as Presto’s 23-quart model for about $20 less. It has a dial gauge, and Presto says its stock regulator rocks at 15 psi; Presto’s 50332 three-piece weight, about $20, turns it into a weighted-gauge canner.', alts: [
    ['Presto 16-quart pressure canner', '01755, from Presto', 16699, 'Presto', 'https://www.gopresto.com/product/presto-16-quart-pressure-canner-01755', D, 'The same canner from the maker, $1 more.'],
    ['Presto 23-quart pressure canner', '01781', 18599, 'Presto', 'https://www.gopresto.com/product/presto-23-quart-pressure-canner-01781', D, '$20 more for the same seven quarts. Worth it only for double-stacked pints or water-bath quarts.'],
    ['Mirro 22-quart pressure canner', '92122A, weighted 5/10/15 psi, no dial', 13999, 'Goodsstores', 'https://goodsstores.com/products/pressure-cooker-and-canner-92122a-22-quart', D, 'Cheaper, but the price is from an undated listing and its jar capacity wasn’t checked.']
  ] },
  { need: 'Quart jars for the canner', pick: 'mason-jars', per: [12, 'a jar'], why: 'The cheapest wide-mouth quarts found. Their listing couldn’t be opened to confirm they are made for pressure canning, so check the box says so before a 15 psi run; Ball’s are, for $1.76 more a dozen.', alts: [
    ['Ball wide-mouth quart jars', '12 × 32 oz, lids and bands', 1649, 'Target', 'https://www.target.com/p/ball-32oz-12pk-glass-wide-mouth-mason-jar-with-lid-and-band/-/A-49139680', D, 'Made for canning and in stock, for about 12% more.']
  ] },
  { need: 'A sterile grain bag for the 5-gallon bucket', pick: 'sterile-grain', per: [R.grain.bagLb, 'a pound'], why: `A full ${R.grain.bagLb} lb, the amount the 5-gallon bucket is measured for, with a self-healing port and a 0.2 µm patch: organic millet and wheat, hydrated to about 50% moisture.`, alts: [
    ['rye-bags', 'Half the price per pound, but each bag holds about 2½ lb, a little short for one 5-gallon bucket.'],
    ['Out-Grow sterilized rye berry bag', '3 lb, injection port', 1488, 'Out-Grow', 'https://www.out-grow.com/products/rye-berry-grow-bag', D, 'The cheapest bag that really weighs 3 lb, but its filter patch is 5 µm, much coarser than 0.2 µm.'],
    ['North Spore sterilized grain bags', '8 × 3 lb', 12799, 'North Spore', 'https://northspore.com/products/8-pack-organic-sterilized-grain-bag-with-injection-port', D, 'About $16 a bag, for a grower starting a bucket every few weeks; from search results.']
  ] },
  { need: 'Sterile grain for 2-gallon buckets', pick: 'rye-bags', per: [2, 'a bag'], why: `Two bags of organic rye, about 2¼–2½ lb each, with a 0.22 µm patch and a self-healing port, at about half North Spore’s price per pound. Each bag spawns two 2-gallon buckets at ${R.smallBucket.grainLb} lb apiece.`, alts: [
    ['Midwest Grow Kits Original Rye Spawn Bags', '2 × 2¼–2½ lb', 2000, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/the-original-rye-spawn-bags', D, 'The same bags, $1.01 more.'],
    ['Myco Labs 5-grain spawn bags', '2 × 2¼–2½ lb: rye, milo and millet', 2499, 'Myco Labs', 'https://www.mycolabs.com/sterilized-5-grain-spawn-bags-2-pack', D, 'A grain mix for $6 more.']
  ] },
  { need: 'Filter-patch bags', pick: 'filter-bags', per: [50, 'a bag'], why: 'Unicorn 10T: 5 × 4 × 18 in, 3 mil film, with a 0.2 µm patch, a common size for a few pounds of grain or a small block. Myco Labs charges the same.', alts: [
    ['Blue Myco medium spawn bags', '10T, 0.22 µm, 3.3 mil; 100 per the title, 50 per the link', 5599, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/blue-myco-medium-spawn-bags-10t-0-22-micron-filter-5x4x19-50-pack', D, 'Thicker film, and cheaper per bag if the pack holds 100; confirm the count before buying.'],
    ['injection-bags', 'Bags with ports, so you inject without opening the bag, at about three times the price per bag.']
  ] }
], 'Make grain in jars, in the Instant Pot or a canner, or buy it sterile in bags. Each list picks one way; these rows price both.'];

const bucketFruiting = ['Bucket and fruiting', [
  { need: '5-gallon buckets', pick: 'bucket', why: 'Listed as food-safe and made from FDA-approved material, for a dollar more than the same maker’s plain pail. Online orders take two or more.', alts: [
    ['Leaktite 5 gal white pail', '1 bucket', 598, 'Home Depot', 'https://www.homedepot.com/p/202264041', D, 'A dollar less, but the listing doesn’t say food-safe.'],
    ['Leaktite food-safe 5 gal bucket', 'the same bucket', 680, 'DK Hardware', 'https://www.dkhardware.com/leaktite-1018662-food-safe-bucket-white-5-gal-white-product-5515848.html', D, '18¢ less, plus shipping.']
  ] },
  { need: 'Bucket lids', pick: 'bucket-lid', per: [3, 'a lid'], why: 'White Leaktite lids made for the same maker’s pails: one each for the drilled bucket and the soaking bucket, and a spare.', alts: [
    ['United Solutions white 5-gallon lid', '1 lid', 244, 'Walmart', 'https://www.walmart.com/ip/seort/928870811', D, 'Cheaper for one lid, but whether it fits a Leaktite bucket wasn’t checked; from search results.']
  ] },
  { need: '2-gallon buckets', pick: 'bucket-2', per: [5, 'a bucket with lid'], why: 'Opaque, food-grade pails with screw-on lids, sold as a set of five. The cheaper single buckets below add shipping or make no food-grade claim.', alts: [
    ['U.S. Plastic 2-gallon bucket and lid', 'white HDPE bucket #18103 and lid #18105', 802, 'U.S. Plastic', 'https://www.usplastic.com/catalog/item.aspx?itemid=149532', D, 'FDA-compliant resin at $8.02 a set, but shipping isn’t shown and may eat the saving on a small order.'],
    ['Leaktite 2 gal white paint bucket', '1 bucket, no lid', 498, 'Home Depot', 'https://homedepot.com/p/Leaktite-2-Gallon-White-Paint-Bucket-2GL-WHITE-PAIL/202264039', D, 'Cheap and in stores, but sold for paint, with no food-safe claim.'],
    ['ePackageSupply white 2 gallon bucket', '1 BPA-free HDPE bucket, no lid', 495, 'ePackageSupply', 'https://epackagesupply.com/products/white-2-gallon-bucket-1-count', D, 'Lids and shipping extra; from search results.']
  ] },
  { need: 'Hardwood pellets', pick: 'hardwood', per: [40, 'a pound'], why: `The cheapest 40 lb bag found, enough for ${40 / R.bucket.pelletsLb} five-gallon buckets. Check the bag says 100% hardwood with no additives: Tractor Supply says the blend can change by region.`, alts: [
    ['Pennington Nature’s Heat wood pellets', '40 lb', 873, 'Walmart', 'https://www.walmart.com/ip/16795274', D, 'Sold for pellet stoves, but the wood isn’t stated.'],
    ['Tractor Supply BBQ Blend grilling pellets', '40 lb', 1299, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/tractor-supply-bbq-blend-grilling-pellets-40-lb-bag-1700262', D, 'Nearly twice the price, and grilling pellets can carry flavor oil; check the bag.'],
    ['US Stove hardwood heating pellets', '40 lb, PFI-certified', 1499, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/us-stove-hardwood-heating-pellets-40lb-bag', D, 'Labeled hardwood, at more than twice the price; from search results.']
  ] },
  { need: 'A clear bag over the bucket', pick: 'clear-bag', per: [50, 'a bag'], why: 'Big enough to drape loosely over a 5-gallon bucket. You reuse one bag a round, so the pack price matters more than the price per bag, and any large clear bag works.', alts: [
    ['Aluf Plastics clear recycling bags', '100 × 33 gal', 2389, 'Home Depot', 'https://homedepot.com/b/Cleaning-Trash-Recycling-Recycling-Recycling-Bags/clear/N-5yc1vZ2fkowihZ1z113yc', D, 'Twice the bags, which you won’t use, for $7 more.']
  ] },
  { need: 'A fine mister', pick: 'mister', why: 'A 12 oz pump mister that sprays a continuous fine mist. Skip it if you own a fine spray bottle.', alts: [
    ['Myco Labs continuous spray mister', '12 oz, the same mister', 699, 'Myco Labs', 'https://www.mycolabs.com/12oz-ultra-fine-atomizing-continuous-spray-pump-mister.aspx', D, '$2 more; add it only to a Myco Labs order.']
  ] },
  { need: 'Straw for a straw run', pick: 'chopped-straw', why: 'Chopped, certified weed-free wheat or barley straw, so there’s no cutting before you treat it.', alts: [
    ['Standlee certified straw, compressed bale', 'about 3.6 cu ft', 1499, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/standlee-premium-western-forage-certified-straw-grab-go-compressed-bale-1026190', D, 'Nearly twice the straw for less, but long, so you chop it yourself.']
  ] }
], 'The bucket, what fills it, and what covers it.'];

const measuring = ['Measuring', [
  { need: 'Humidity and temperature', pick: 'hygrometer', why: 'Does the bigger TP50’s job for $3 less. Keep it beside the bucket, not under the bag: neither model is rated for condensation.', alts: [
    ['TempPro TP50W thermometer hygrometer', '1', 1199, 'Target', 'https://www.target.com/bp/thermopro', D, 'A bigger display for $3 more.'],
    ['Govee H5075 Bluetooth thermometer hygrometer', '1', 1299, 'Govee', 'https://store.govee.com/collections/clearance-sale', D, 'Logs to a phone app, which a bucket doesn’t need.'],
    ['Midwest Grow Kits monotub hygrometer', '1, with a push-in probe, MTH1', 899, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/custom-monotub-hygrometer-thermometer-1', D, 'The same price, made to mount through a tub lid; a house brand with no track record to check.']
  ] },
  { need: 'A kitchen scale', pick: 'scale', why: '1 g steps up to 11 lb: enough for grain, gypsum and harvests, for about $11 less than the Escali.', alts: [
    ['Escali Primo digital scale', '11 lb, 1 g steps', 2500, 'Target', 'https://www.target.com/p/-/A-1005313332', D, 'The guide’s earlier pick, $11 more.'],
    ['Digital milligram scale', '200 g in 0.01 g steps', 899, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/digital-electronic-miligram-scale-01-200g', D, 'Weighs agar and gypsum to a hundredth of a gram, but tops out at 200 g.']
  ] },
  { need: 'A probe thermometer', pick: 'probe', why: 'Waterproof, with a pot clip and an 8 in probe, so it reads hot water and cooling pellets alike. Target had it on sale; the TP509 it replaced costs more.', alts: [
    ['ThermoPro TP509W candy thermometer', '1, pot clip', 1899, 'Walmart', 'https://www.walmart.com/ip/14133304436', D, '$4 more for the same job; from a sponsored search result.'],
    ['Mini digital thermometer', '1, 36 in probe', 399, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/mini-digital-thermometer-with-36-temperature-probe', D, 'Tops out at 158 °F, so it can show grain has cooled but can’t read hot water.']
  ] }
], 'The few instruments the route checks with.'];

export const bestBuys = [stillAirBox, cleanBench, agarPlates, liquidCulture, vault, grainSpawn, bucketFruiting, measuring];
