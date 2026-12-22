import { R } from './route.js';
import { bestBuys, lowes, walmart as walmartListings } from './best-buys.js';
import { amazonBestBuys, amazonBestChecked } from './amazon-best-buys.js';
import { localPickup, localPickupChecked, azureOrder, azureElsewhere, azureOrderChecked, azureGroceries, azureGroceriesChecked } from './local-pickup.js';

export const purchaseMethods = [
  ['kit', 'Ready-to-fruit kit'],
  ['bucket', 'Oyster bucket or straw bag'],
  ['bed', 'Outdoor garden bed'],
  ['logs', 'Outdoor logs'],
  ['block', 'DIY fruiting blocks'],
  ['culture', 'Tissue culture, agar, and grain'],
  ['tent', 'Indoor fruiting tent']
];

const north = slug => 'https://northspore.com/products/' + slug;
const midwest = slug => 'https://www.midwestgrowkits.com/products/' + slug;
const micro = slug => 'https://microppose.com/products/' + slug;
const field = slug => 'https://fieldforest.net/' + slug + '/';
const walmart = id => 'https://www.walmart.com/ip/' + id;

// ID, product, priced pack size, USD cents, retailer, listing, compatible methods, buying note, Amazon search ('' = use the name),
// then the ISO date the price was checked. Change a price and change its date beside it; every page reads dates from here.
export const purchaseCatalog = [
  ['Kits, cultures, and spawn', [
    ['bttr-kit', 'Back to the Roots organic oyster kit', '1 ready-to-fruit kit', 1162, 'Amazon', 'https://www.amazon.com/s?k=Back+to+the+Roots+Organic+Oyster+Mushroom+Grow+Kit', 'kit',
      'Your pearl oyster kit: fruit it to learn fruiting, then clone a young mushroom onto agar. Bought December 1, 2026; the price is the Amazon listing on December 2.', 'Back to the Roots Organic Oyster Mushroom Grow Kit', '2026-12-02'],
    ['tabletop-kit', 'Oyster tabletop kit', '1 ready-to-fruit kit', 2000, 'Field & Forest', field('oyster-table-top-farm'), 'kit',
      'A lower-priced first grow. The supplier ships the oyster strain available at the time.', '', '2026-11-30'],
    ['blue-kit', 'Blue oyster countertop kit', '1 ready-to-fruit kit', 3499, 'North Spore', north('grow-your-own-oyster-mushrooms'), 'kit',
      'A first grow with a colonized block. Skip separate culture, grain, and substrate for this kit.', 'North Spore Blue Oyster Spray Grow kit', '2026-11-30'],
    ['lion-kit', 'Lion’s mane countertop kit', '1 ready-to-fruit kit', 3499, 'North Spore', north('turnip-vegan-lions-mane-mushroom-growing-kit'), 'kit',
      'Your second culture: fruit it, then clone a young head onto agar. Wait for a sale; the same kit has listed for $29.99 on Amazon.', 'North Spore Organic Lion\u2019s Mane Mushroom Grow Kit', '2026-12-02'],
    ['pohu-kit', 'PoHu oyster pellet block kit', 'Kit for 8 blocks', 6000, 'Field & Forest', field('pohu-oyster-hardwood-pellet-block-kit'), 'block',
      'A supplier-matched DIY kit. Check the included supplies before ordering loose pellets, spawn, or bags.', '', '2026-11-30'],
    ['pohu-grain', 'PoHu oyster grain spawn', '4 lb', 2500, 'Field & Forest', field('pohu-oyster-pleurotus-ostreatus-grain-spawn-4-lb-unit'), 'bucket block',
      'Already colonized. The seller lists fruiting at 55–85 °F, which makes it the best second strain for a warm summer room.', '', '2026-12-01'],
    ['ff-blue-grain', 'Blue oyster grain spawn', '4 lb', 2500, 'Field & Forest', field('blue-oyster-pleurotus-ostreatus-grain-spawn-4-lb-unit'), 'bucket block',
      'Already colonized. The seller lists fruiting at 55–65 °F and spawn run at 72–78 °F.', '', '2026-12-01'],
    ['blue-grain', 'Blue oyster grain spawn', '6 lb bag', 3499, 'North Spore', north('blue-oyster-grain-spawn'), 'bucket block',
      'A bulk alternative to a countertop kit. Match the strain to your fruiting temperature and substrate.', '', '2026-11-30'],
    ['wine-spawn', 'Wine cap sawdust spawn', '5.5 lb bag', 3499, 'North Spore', north('wine-cap-sawdust-spawn'), 'bed',
      'Start a wood-chip garden bed. Compare package coverage before buying multiple bags.', '', '2026-11-30'],
    ['shiitake-plugs', 'Shiitake plug spawn', '100 plugs', 2200, 'North Spore', north('shiitake-plug-spawn?variant=49153495949'), 'logs',
      'Use with appropriate freshly cut hardwood logs, a matching bit, and sealing wax.', '', '2026-11-30'],
    ['harbor-lc', '‘Harbor Blue’ blue oyster liquid culture', '10 mL syringe with needle', 2200, 'North Spore', north('blue-oyster-liquid-culture-syringe'), 'culture block',
      'The guide’s pick for a parent culture: a named strain (NSPO1) the seller says fruits best cool and still performs in warm months.', '', '2026-12-01'],
    ['harbor-plate', '‘Harbor Blue’ blue oyster plate culture', '1 agar plate, made to order', 7499, 'North Spore', north('blue-oyster-pleurotus-cultures'), 'culture',
      'The same strain already on agar, so you can cut the culture bank without the syringe-to-plate step. Choose NSPO1 on the listing.', '', '2026-12-01'],
    ['blue-lc', 'Blue oyster liquid culture', '10 mL syringe', 1250, 'Midwest Grow Kits', midwest('blue-oyster-liquid-culture-syringe-10cc'), 'culture block',
      'A lower-cost first-generation isolate. The strain isn’t named, and the seller’s syringe and plate pages give different fruiting ranges.', '', '2026-12-01'],
    ['lion-lc', 'Lion’s mane liquid culture', '10 mL syringe, G1 isolate', 1250, 'Myco Labs', 'https://www.mycolabs.com/lion-s-mane-liquid-culture-syringe-10cc', 'culture block',
      'In stock at Myco Labs, which ships the same or next day. The strain isn’t named, and the live-culture guarantee runs 5 days from delivery, so put a drop on a plate the day it arrives. Midwest Grow Kits sells the same syringe but had it backordered.', '', '2026-12-01'],
    ['blue-plate', 'Blue oyster living agar culture', '1 colonized plate', 2000, 'Midwest Grow Kits', midwest('blue-oyster-colonized-agar-plate'), 'culture',
      'A starting culture for transfers or backups. A piece of tissue from a known cultivated culinary mushroom is a separate starting option.', '', '2026-11-30'],
    ['chestnut-plate', 'Chestnut living agar culture', '1 colonized plate', 2000, 'Midwest Grow Kits', midwest('chestnut-mushroom-colonized-agar-plate'), 'culture',
      'A purchased species-specific culture if you are planning a chestnut block. Blank plates are still useful for transfers.', '', '2026-11-30']
  ]],
  ['Clean workspace and tissue transfers', [
    ['clear-tote', 'Clear lidded tote', '17 gal SAMLA with lid', 1799, 'IKEA', 'https://www.ikea.com/us/en/p/samla-box-with-lid-clear-s99440774/', 'culture',
      'The still-air box shell: 22½ × 15¼ × 16½ in and 65 L, with a clear polypropylene box and lid, close to the 67 L tote the 2021 study tested. Reuse a rigid clear tote if you have one.', 'IKEA SAMLA 17 gallon box with lid clear', '2026-12-04'],
    ['sab-covers', 'Waterproof disposable shoe covers', '100 covers, plastic film, elastic opening (MAQIHAN)', 699, 'Amazon', 'https://www.amazon.com/dp/B0C3HJ4SW3', 'culture',
      'Two become the still-air box’s cuffs, the rest are spares at about 7¢ each. Film wipes clean with alcohol; fabric covers don’t.', 'waterproof disposable shoe covers elastic 100', '2026-12-07'],
    ['hole-saw', 'Hole saw, 4 in, with arbor', '1 VIKITON saw with arbor', 999, 'Amazon', 'https://www.amazon.com/dp/B0BVMQC899', 'culture',
      'Cuts 4 in arm holes, the compact option. The Homz layout drills and snips 6 in holes instead, so skip it unless you want the compact ones.', '4 inch hole saw with arbor', '2026-12-04'],
    ['sab-bags', 'Gallon freezer bags', '20 bags, Hefty press-to-close', 393, 'Amazon', 'https://www.amazon.com/dp/B0FH183WKY', 'culture',
      'Two become the still-air box’s hanging flaps. Freezer bags are thicker than storage bags and hang flatter.', 'gallon freezer bags', '2026-12-04'],
    ['sab-tape', 'Clear packing tape', '1.88 in × 25 yd, Duck EZ Start', 286, 'Walmart', 'https://www.walmart.com/c/kp/duck-ez-start-packing-tape', 'culture',
      'Covers the arm-hole rims and holds the cuff skirts and the top edge of each flap. Wipe the plastic with alcohol and let it dry first; tape grips polypropylene poorly when it is dusty.', 'Duck EZ Start clear packing tape', '2026-12-04'],
    ['sab-tent', 'Pop-up still-air box tent', 'Salcod, 38 × 20 × 25 in, folding', 3479, 'Amazon', 'https://www.amazon.com/dp/B0D8SWYYKH', 'culture',
      'A folding clear-plastic box with zippers and elastic arm holes, sold with a thermometer and two spray bottles. Untested; add weighted flaps over the ports.', 'still air box tent mycology', '2026-12-04'],
    ['tote-big', 'Clear latching tote', '106 qt Sterilite #1499, 33⅞ × 18¾ × 13 in', 1599, 'Kroger', 'https://www.kroger.com/p/sterilite-latching-storage-box-clear-white/0007314914998', 'culture',
      'A longer, roomier still-air box shell with a clear base and a white lid, which becomes the floor. Only 13 in tall, so check the front wall is flat where the holes go.', 'Sterilite 106 quart latching box clear', '2026-12-04'],
    ['still-air', 'Still-air box', '1 portable NocBox', 7499, 'North Spore', north('nocbox-portable-still-air-box'), 'culture block',
      'A folding still-air box about 2 × 3 × 2 ft with fabric arm sleeves that close with drawstrings. Untested in any study.', '', '2026-12-04'],
    ['hood', 'HEPA fan filter unit', '23 × 23 in, 120 V', 34999, 'Midwest Grow Kits', midwest('myco-labs-23-x-23-99-99-hepa-flowhood-fan-filter-unit-ffu-120v'), 'culture block',
      'An upgrade for frequent sterile work. A home grower can start with a still-air box for much less.', '', '2026-11-30'],
    ['gloves', 'Powder-free nitrile gloves', '100, MED+ 4 mil exam gloves', 798, 'Amazon', 'https://www.amazon.com/dp/B0GGX7HFRC', 'culture block',
      'For handling culture supplies and clean equipment. Choose your size on the listing, and check that size’s price.', 'nitrile gloves powder free 100 count', '2026-12-04'],
    ['alcohol', '70% isopropyl alcohol', '32 fl oz, up&up', 299, 'Target', 'https://www.target.com/p/isopropyl-70-alcohol-antiseptic-32oz-up-38-up-8482/-/A-11454824', 'culture block tent',
      'For the still-air box, gloves, tools and jar tops. The 32 oz bottle is the cheapest size per ounce. Keep alcohol away from heat and open flames.', '70% isopropyl alcohol 32 oz', '2026-12-04'],
    ['scalpels', 'Sterile disposable scalpels', '10 × #10 with handles, sterile, MedPride', 699, 'Amazon', 'https://www.amazon.com/dp/B07M9WJ38R', 'culture',
      'One per session, straight from its pouch, with nothing to sterilize.', 'sterile disposable scalpels #10 individually wrapped', '2026-12-04'],
    ['scalpel-handle', 'Reusable scalpel handle', 'No. 3 handle and sample blades', 700, 'Microppose', micro('stainless-steel-scalpel-handle-3-with-blades'), 'culture',
      'An alternative to disposable scalpels. Match replacement blades to the handle.', '', '2026-11-30'],
    ['syringes', 'Sterile Luer-lock syringes', '100 × 10 mL, individually wrapped, no needles (Yalomi)', 1649, 'Amazon', 'https://www.amazon.com/dp/B0DXMYP29M', 'culture',
      'For moving liquid culture: a fresh one for every transfer, at about 16¢ each. Check the listing says Luer lock, not Luer slip, and when the box arrives, check each wrapper is marked sterile.', '10 mL Luer lock syringe sterile individually wrapped', '2026-12-07'],
    ['needles', 'Sterile 16G Luer-lock needles', '100 × 16G × 1½ in, individually wrapped (GODCREAT)', 799, 'Amazon', 'https://www.amazon.com/dp/B0CSKQ86K6', 'culture',
      'Sharp needles for Luer-lock syringes: the wide bore passes broth with strands of mycelium. The listing says laboratory and industrial use only. Used ones go in the sharps container.', '16 gauge 1.5 inch Luer lock needles sterile 100', '2026-12-07'],
    ['sharps', 'Sharps disposal container', '1 qt, Alcedo, locking lid', 675, 'Amazon', 'https://www.amazon.com/dp/B0BFJW6X41', 'culture',
      'For used needles and scalpel blades. Close it when it is about three-quarters full and follow your community’s disposal rules.', 'sharps container 1 quart', '2026-12-07'],
    ['parafilm', 'Plate sealing film', '1.25 in × 280 ft, Microppose lab poly film', 1299, 'Amazon', 'https://www.amazon.com/dp/B0D8Q9F857', 'culture',
      'Stretch film for wrapping the seam of plates and slants, sold to do Parafilm’s job for less than half its price.', 'laboratory sealing film petri dish', '2026-12-04']
  ]],
  ['Agar, broth, and culture storage', [
    ['poured-mea', 'Pre-poured malt extract agar', '5 sterile plates, Microppose', 799, 'Myco Labs', 'https://www.mycolabs.com/pre-poured-sterilized-malt-extract-agar-plates-5-pack.aspx', 'culture',
      'The simplest entry into tissue cloning. Replaces separate agar, nutrients, and empty dishes for a few transfers.', 'sterile pre poured malt extract agar plates mycology', '2026-12-04'],
    ['dishes', 'Empty sterile Petri dishes', '25 × 90 mm polystyrene (MedPride)', 839, 'Amazon', 'https://www.amazon.com/dp/B0CRWHCWHB', 'culture',
      'For pouring your own agar. Polystyrene disposables are for pouring cooled sterile medium, rather than pressure-processing the dishes.', 'sterile Petri dishes 90mm polystyrene', '2026-12-04'],
    ['reusable-dishes', 'Reusable autoclavable Petri dishes', '20 × 90 mm, polypropylene', 1599, 'Microppose', micro('autoclavable-reusable-90mm-15mm-polypropylene-petri-dish'), 'culture',
      'Arrive sterile, then wash and re-sterilize them in the pot, foil-wrapped, so they last for years instead of one use.', '', '2026-12-04'],
    ['agar-mix', 'Malt extract agar premix', '200 g', 1499, 'Midwest Grow Kits', midwest('myco-labs-light-malt-extract-lme-agar-powder-blend-makes-200-agar-plates-200g-7oz'), 'culture',
      'A prepared dry blend. Choose it instead of separately buying agar powder and nutrients for that batch.', '', '2026-11-30'],
    ['agar-powder', 'Plain agar powder', '8 oz (Fangkic)', 999, 'Amazon', 'https://www.amazon.com/dp/B0G13BC14G', 'culture',
      'The gelling ingredient for homemade plates, and the cheapest per ounce found at a home size. Eight ounces pours about 11 liters.', 'agar agar powder 8 oz', '2026-12-07'],
    ['malt', 'Light dry malt extract', '1 lb, Briess Golden Light', 925, 'Amazon', 'https://www.amazon.com/dp/B0038O8LUQ', 'culture',
      'A nutrient ingredient for a recipe that calls for malt extract. A ready-mixed malt extract agar blend already includes nutrients.', 'Briess Golden Light dry malt extract 1 lb', '2026-12-07'],
    ['dextrose', 'Dextrose / corn sugar', '1 lb', 299, 'Spokane Brewing Supply', 'https://www.spokanebrewingsupply.com/product-page/corn-sugar-dextrose', 'culture',
      'An ingredient for a documented dextrose medium. Match the ingredients to the selected recipe.', '', '2026-11-30'],
    ['distilled-water', 'Distilled water', '1 gal', 137, 'Walmart', walmart('10315382'), 'culture tent',
      'For media when specified or for a humidifier that calls for low-mineral water. Electrodes need their specified storage solution.', '', '2026-12-04'],
    ['pint-jars', 'Wide-mouth pint Mason jars', '12 × 16 oz, lids and bands', 1227, 'Walmart', walmart('14308460784'), 'culture block',
      'Broth, agar, the jar the vials stand in, and grain jars for the Instant Pot, which holds about four on its rack.', '', '2026-12-04'],
    ['slants', 'Pre-poured malt extract agar slants', '5 tubes, 15 mL polypropylene', 1200, 'Myco Labs', 'https://www.mycolabs.com/sterilized-malt-extract-agar-slants-5-pack.aspx', 'culture',
      'For storing backup cultures, on the same malt agar as the plates. Label with species, strain, and date; unused slants keep about 90 days in the fridge.', 'pre poured agar slants culture storage', '2026-12-04'],
    ['cryovials', 'Screw-cap cryovials, 2 mL', '100 self-standing vials, silicone gasket, listed autoclavable (CryoKing)', 1799, 'Amazon', 'https://www.amazon.com/dp/B0CT89FQ5Z', 'culture',
      'Polypropylene vials with a silicone gasket for sterile water storage, listed as pre-sterilized and autoclavable at 121 °C. The listing says only “universal screw threads”; its photos show them outside the tube. Run one test vial through a pressure cycle first.', '2 mL external thread cryovials autoclavable', '2026-12-07'],
    ['broth-kit', 'Sterile liquid culture broth kit', '28 oz broth in a filtered jar, with a syringe and needles', 1850, 'Myco Labs', 'https://www.mycolabs.com/premium-xl-liquid-culture-kit-28oz-easy-spore-germinating-mushroom-cloning.aspx', 'culture',
      'Prepared broth under a 0.22 µm filter lid, with a stir bar, a 60 mL syringe and two needles. Check the included accessories before adding separate syringes.', '', '2026-12-04'],
    ['mason-jars', 'Wide-mouth quart Mason jars', '12 × 32 oz', 1473, 'Walmart', walmart('14288512158'), 'culture block',
      'Reusable glass containers. Pair with lids that match the jars and your technique.', 'Mainstays wide mouth quart Mason jars 12 pack', '2026-12-04'],
    ['lc-lid', 'Wide-mouth jar lids with filter and port', '6 lids, 0.22 µm filter, self-healing injection port', 750, 'Myco Labs', 'https://www.mycolabs.com/wide-mouth-jar-cultivation-lids-with-injection-port-6-pack.aspx', 'culture',
      'Ready-made lids for Jar A and Jar B, with spares: inject and draw through the port without opening the jar. Replace any lid that rusts.', 'wide mouth mason jar lid filter injection port', '2026-12-04'],
    ['lid-filters', 'Stick-on jar lid filter patches', '50 per pack', 400, 'Microppose', micro('adherable-lid-filters-for-plant-mushroom-tissue-culture-22-micron-fits-1-4-hole?variant=41296091283606'), 'culture block',
      'Gas-exchange filters for compatible DIY jar lids. Use the manufacturer’s mounting directions.', '', '2026-12-04'],
    ['injection-ports', 'Self-healing injection ports', '50, silicone with 3M adhesive (Microppose)', 999, 'Amazon', 'https://www.amazon.com/dp/B0D673W2K3', 'culture block',
      'For compatible DIY lids when you want a syringe access port. The listing says the high-temperature adhesive stays on through sterilization. Prepared jars and injection bags already have ports.', 'self healing injection ports adhesive 50', '2026-12-04'],
    ['stir-plate', 'Magnetic stir plate with stir bars', 'ANZESER set: plate, 4 PTFE bars and a bar retriever', 2089, 'Amazon', 'https://www.amazon.com/dp/B0F144GHYH', 'culture',
      'Optional for liquid culture: a bar goes into each broth jar before sterilizing, then a short run on low turns the broth over without splashing the filter. Swirling by hand works too.', 'magnetic stirrer stir plate with stir bars', '2026-12-07']
  ]],
  ['Grain, substrates, casing, and outdoor beds', [
    ['rye', 'Whole untreated rye grain', '1 lb', 784, 'True Leaf Market', 'https://trueleafmarket.com/products/rye-grain-seed-organic?variant=38639488968', 'culture block',
      'An example grain for preparing spawn. Buy plain, untreated whole grain and compare local feed or bulk prices.', '', '2026-11-30'],
    ['rye-azure', 'Organic whole rye berries', '50 lb', 2770, 'Azure Standard', 'https://www.azurestandard.com/shop/product/food/grains/rye/whole-berries/rye-grain-organic/10540?package=GR059', 'culture block',
      'The cheapest plain whole grain checked, picked up at a scheduled community drop. Azure adds shipping at the drop (8.5% at Tinley Park) and a $5 fee on orders under $50. Sort and rinse it. It is not sold dehulled or low in endospores, so give it the full overnight soak. Two lidded 5-gallon buckets hold the bag, 25 lb each.', 'organic whole rye berries 50 lb', '2026-12-06'],
    ['millet', 'Bulk white millet', '40 lb, dehulled and triple-cleaned', 4799, 'Midwest Grow Kits', 'https://www.midwestgrowkits.com/products/bulk-white-millet-grain-40-lbs', 'culture block',
      'The grain to switch to if Instant Pot control jars keep failing: dehulled, triple-cleaned and sold as low in endospores. UF/IFAS calls millet an excellent oyster spawn grain. Forty pounds covers years of jars.', 'white millet for mushroom spawn', '2026-12-04'],
    ['rye-bulk', 'Bulk organic rye berries', '40 lb', 4499, 'Midwest Grow Kits', midwest('bulk-organic-rye-berries-40-lbs'), 'culture block',
      'The other common spawn grain: larger kernels that hold more water. Either grain works; buy one.', 'rye berries for mushroom spawn', '2026-12-02'],
    ['sterile-grain', 'Pre-sterilized grain bag', '3 lb organic millet and wheat, injection port and 0.2 µm patch (North Spore)', 2499, 'Amazon', 'https://www.amazon.com/dp/B0B4X6NRVR', 'culture block',
      'Blank grain ready for a live culinary culture. Buy colonized grain spawn instead if you want to skip this growth stage.', 'North Spore sterilized grain spawn bag 3 lb', '2026-12-04'],
    ['rye-bags', 'Pre-sterilized grain bags, 2-pack', '2 bags, 2¼–2½ lb each, five grains with rye, injection ports (Myco Labs)', 2799, 'Amazon', 'https://www.amazon.com/dp/B0CTXLMGT7', 'culture block',
      'Sterile grain with injection ports. Weigh the colonized spawn for each batch. Myco Labs sells plain rye bags for less on its own site, before shipping.', 'sterilized grain spawn bags injection port 2 pack', '2026-12-04'],
    ['hardwood', 'Premium hardwood fuel pellets', '40 lb, brand varies', 599, 'Menards', 'https://www.menards.com/main/heating-cooling/fireplaces-stoves/firewood-fire-starters-lighters/premium-hard-wood-fuel-pellets-40-lb/6408282/p-7720120059160453-c-6855.htm', 'block',
      'Sold as hardwood and independently tested to PFI premium standards, priced at the Tinley Park store. The brand varies, so check the bag says hardwood with no additives.', '', '2026-12-06'],
    ['oak', 'Oak grilling pellets', '20 lb', 1899, 'Traeger', 'https://www.traeger.com/wood-pellets/oak-bbq-pellets', 'block',
      'Another source for hardwood pellets. Confirm the ingredients and suitability for your species and recipe.', '', '2026-11-30'],
    ['chopped-straw', 'Chopped straw', '2 cu ft bag, list price', 1549, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/standlee-premium-western-forage-certified-chopped-straw-25-lb-1129332?store=332', 'bucket bed',
      'For a documented straw oyster or outdoor bed method. Chopped straw saves prep time. Use the treatment specified by your method.', '', '2026-12-04'],
    ['aspen', 'Plain aspen wood shavings', '4 cu ft bag', 4150, 'Pets on Broadway', 'https://petsonbroadway.com/products/aspen-wood-shavings-small-animal-bedding-substrate', 'bucket block',
      'One commercial source of untreated aspen shavings for a protocol matched to shavings. For a wine cap bed, source coarse untreated hardwood chips instead.', '', '2026-11-30'],
    ['soy', 'Soy hull pellets', '10 lb', 1499, 'North Spore', north('soy-hull-pellets-for-substrate-production?variant=32217091014758'), 'block',
      'A supplement for documented hardwood mixes. A prepared sterile bag replaces buying the wood and soy separately.', '', '2026-11-30'],
    ['masters-mix', 'Sterile hardwood and soy substrate', '5 lb prepared bag', 2499, 'North Spore', north('mastr-mix-sterile-mushroom-bulk-substrate'), 'block',
      'A prepared Master’s Mix option for compatible gourmet species. Needs a suitable living culture or spawn as directed.', '', '2026-11-30'],
    ['wood-lovr', 'Sterile hardwood-based substrate', '5 lb prepared bag', 2999, 'North Spore', north('wood-lovr-wood-chip-based-sterile-substrate-5lb'), 'block',
      'Another prepared option for wood-loving mushrooms. Compare the species recommendation and recipe before substituting.', '', '2026-11-30'],
    ['coir', 'Compressed coco coir', '1 compressed brick', 499, 'North Spore', north('myco-coco-dehydrated-coco-coir-substrate-casing-layer'), 'block',
      'Use only for a recipe that specifies coir or a casing layer. Most common hardwood oyster and lion’s mane blocks use a different substrate.', '', '2026-11-30'],
    ['compost', 'Composted cow manure soil amendment', '1 cu ft bag', 3348, 'Walmart', walmart('783426039'), 'bed',
      'An outdoor ingredient only if your plan specifies this kind of compost. Look locally for bulk pricing. Garden compost differs from prepared button mushroom substrate.', '', '2026-11-30'],
    ['vermiculite', 'Medium vermiculite', '1 qt', 299, 'Midwest Grow Kits', midwest('vermiculite-1-quart'), 'block',
      'A moisture-retaining ingredient for some mixes and casings. Buy when your selected method calls for it.', '', '2026-11-30'],
    ['gypsum', 'Gypsum (calcium sulfate)', '11 oz, Pure Original Ingredients', 872, 'Amazon', 'https://www.amazon.com/dp/B07325NSS9', 'culture block',
      'A calcium sulfate powder that keeps grain from clumping, for recipes that call for gypsum. A little goes a long way.', 'calcium sulfate gypsum powder food grade', '2026-12-04']
  ]],
  ['Preparation, containers, and monitoring', [
    ['canner', 'Presto 16-quart pressure canner', 'Model 01755, dial gauge', 15999, 'Amazon',
      'https://www.amazon.com/dp/B000QJJ9NY', 'culture block',
      'For recipes requiring pressure processing. Holds seven quart jars, the same as the 23-quart model. Verify stove compatibility, the correct rack, and the protocol’s operating requirements. Vent a steady stream of steam for 10 minutes before adding the weight, as USDA directs.', '', '2026-12-04'],
    ['integrator-strips', '3M steam integrator strips', '10 Type 5 chemical integrators', 999, 'Midwest Grow Kits', midwest('3m-sterilization-indicator-test-strips-for-autoclaves-and-pressure-cookers-10-pack'), 'culture block',
      'Bury one in the middle of a grain jar. It changes color only after enough time at sterilizing heat, so it shows whether the center of the jar got there. It is a chemical check, not a spore test.', '', '2026-12-04'],
    ['bucket', 'Food-grade 5-gallon buckets', '4 United Solutions buckets, PN0149, lids separate', walmartListings.four[2], 'Walmart', walmartListings.four[4], 'bucket',
      'Buy the four-pack: two hold the 50 lb bag of rye, 25 lb each, one holds the 25 lb bag of wheat berries, and one stays undrilled for the pellets, mixing and soaks. Walmart sells them as food grade, and with the 2-gallon pails in the same order they ship free.', '5 gallon food grade bucket', '2026-12-07'],
    ['bucket-lid', 'Gasketed lid for a 5-gallon bucket', '1 United Solutions white lid with a food-grade gasket, Item #954436', lowes.lid[2], 'Lowe’s', lowes.lid[4], 'bucket',
      'One for each bucket: two on the rye, one on the wheat and one on the mixing bucket. The gasket keeps bugs and damp out of the stored grain. Lowe’s lists it for its own United Solutions buckets, so press one onto a Walmart bucket before you open the rest. It grips hard, so a bucket opener helps; on the mixing bucket, rest it on without snapping it down while the pellets are hot.', '5 gallon bucket lid with gasket', '2026-12-07'],
    ['bucket-2', 'Food-grade 2-gallon pail with lid', '1 United Solutions pail, PN0171, from a Walmart two-pack, and its Lowe’s lid, Item #970568', walmartListings.pails[2] / 2 + lowes.lid2[2], 'Walmart + Lowe’s', walmartListings.pails[4], 'bucket',
      'Buy six: three Walmart two-packs and six lids from Lowe’s, four for the handbook, two per species, and two spares. A buyer’s photo shows the pail’s own Food Grade, BPA Free label, and Lowe’s sells the same-size United Solutions pail with this lid as its fit, so press one lid on before you open the rest.', '2 gallon food grade bucket with lid', '2026-12-07'],
    ['step-bit', 'Step drill bit, ¼ to 1⅜ in', '1 ZELCAN bit, ten sizes', 899, 'Amazon', 'https://www.amazon.com/dp/B0DV46VL1C', 'bucket culture',
      `Drills both kinds of pail: stop at its ${R.bucketPlan.oyster.holeIn} in step for pearl oyster and its ${R.bucketPlan.lion.holeIn} in step for lion’s mane. Its first step is the ¼ in a jar lid needs. The listing covers PVC and acrylic and fits ⅜ in and ½ in drill chucks. Drain holes are smaller, so they take an ordinary ${R.bucketPlan.drainIn} in bit.`, 'step drill bit 1/4 to 1-3/8', '2026-12-22'],
    ['log-bit', 'Brad-point bit for plug spawn', '5/16 in, one bit', 750, 'Field & Forest', field('5-16-brad-point-drill-bit'), 'logs',
      'Common size for plug projects. Match drill diameter and depth to your spawn supplier’s instructions.', '', '2026-11-30'],
    ['log-wax', 'Log inoculation sealing wax', 'Small plug wax tub', 300, 'Field & Forest', field('plug-wax'), 'logs',
      'Seals plugged holes after inoculating logs. A small tub is for a small project.', '', '2026-11-30'],
    ['filter-bags', 'Filter-patch grow bags', '50 bags, 8 × 5 × 20 in, 3 mil, 0.2 µm (Gymgit)', 2599, 'Amazon', 'https://www.amazon.com/dp/B0B4DJSHD8', 'culture block',
      'Choose the bag dimensions and filter suited to your grain or block method. A prepared substrate bag comes in its own container.', 'mushroom grow bags 0.2 micron filter patch 50', '2026-12-04'],
    ['injection-bags', 'Unicorn 10T bags with injection ports', '10 bags, 0.2 µm', 2699, 'North Spore', north('unicorn-10t-inj-mushroom-grow-bags'), 'culture block',
      'An alternative when your process calls for an injection port on the bag.', '', '2026-12-04'],
    ['sealer', 'Impulse heat sealer', '12 in, PFS-300', 7499, 'Midwest Grow Kits', midwest('bonsai-12-pfs-300-professional-impulse-heat-sealer-with-6mm-8mm-seal-wires'), 'block culture',
      'Useful for repeat runs of compatible filter bags. Match the seal width and film to the bag.', '', '2026-11-30'],
    ['probe', 'Probe thermometer', '1 Telead instant-read candy thermometer, IPX8 waterproof', 899, 'Amazon', 'https://www.amazon.com/dp/B0GVS9H391', 'bucket block culture',
      'Reads grain, water or pellets before you handle or inoculate them. This is separate from a room thermometer.', 'waterproof instant read candy thermometer', '2026-12-04'],
    ['ph-meter', 'Pocket pH meter', 'Apera PH20 kit', 7200, 'Apera Instruments', 'https://aperainst.com/ph20-value-ph-meter-pocket-digital-tester-pen-kit-apera-instruments/', 'bucket bed block culture',
      'Optional. Useful for liquid samples or a recipe-defined slurry. Follow the recipe’s measurement method rather than inserting this liquid probe into dry substrate.', '', '2026-11-30'],
    ['ph-strips', 'Wide-range pH test strips', '100 Hydrion strips, pH 0–14', 1486, 'Weber Scientific', 'https://www.weberscientific.com/hydrion-ph-plastic-test-strips-micro-essentials', 'bucket bed block culture',
      'A cheaper option for coarse liquid pH checks. Select item 3077-02. Use a calibrated meter if the recipe calls for finer resolution.', '', '2026-11-30'],
    ['ph-buffers', 'pH 4 and 7 calibration buffers', '2 × 8 oz bottles', 2000, 'Apera Instruments', 'https://aperainst.com/8-oz-ph-calibration-buffer-solution-kit-ph-400-700', 'bucket bed block culture',
      'Replacements for compatible equipment. Pick calibration points appropriate to the expected measurement range.', '', '2026-11-30'],
    ['ph-care', 'pH buffer and probe storage kit', '4, 7, 10 buffers + storage solution', 3300, 'Apera Instruments', 'https://aperainst.com/8oz-ph-calibration-buffer-solution-kit-ph-400-700-and-1001-plus-4oz-storage-solution-for-ph-orp-electrodes', 'bucket bed block culture',
      'An alternative refill set for compatible probes with a higher testing range. Check which buffers the meter already includes.', '', '2026-11-30']
  ]],
  ['Fruiting room and harvest', [
    ['fruit-tote', 'Clear tote for a fruiting chamber', '17 gal SAMLA with lid', 1799, 'IKEA', 'https://www.ikea.com/us/en/p/samla-box-with-lid-clear-s99440774/', 'block bucket',
      'A second tote, separate from your still-air box: drill ¼-inch holes on a 2-inch grid on every side and add a few inches of wet coarse perlite from a garden center.', '', '2026-12-01'],
    ['clear-bag', 'Large clear plastic bags', '50 Reli. 33 gal clear bags', 1549, 'Amazon', 'https://www.amazon.com/dp/B0B7QSHG3H', 'bucket',
      'Drape one loosely over the bucket, with a few slits, to hold humidity; reuse it every round. Any large clear bag works.', '', '2026-12-04'],
    ['mister', 'Continuous fine-mist spray bottle', '1 × 10.1 oz (BeautifyBeauties)', 849, 'Amazon', 'https://www.amazon.com/dp/B07GRD5WLD', 'kit bucket block',
      'Useful for kits that call for hand misting. Check whether the kit already includes one.', 'continuous spray bottle fine mist', '2026-12-04'],
    ['hygrometer', 'Mini thermometer hygrometers', '3-pack', 897, 'Amazon', 'https://www.amazon.com/dp/B0C6135GWX', 'kit bucket block tent',
      'Room temperature and relative humidity: one by the bucket, one by the jars, one spare. Keep them beside the bag, not inside it.', 'mini digital hygrometer thermometer 3 pack', '2026-12-04'],
    ['n95', 'N95 respirators', '20 Honeywell DC300N95 masks, NIOSH-approved', 704, 'Amazon', 'https://www.amazon.com/dp/B08B4P6RLY', 'culture bucket block tent',
      'For harvest days and cleanup. Oyster spores are a documented allergen for growers, so pick before the caps flatten and wear one.', 'N95 respirator NIOSH approved 20 pack', '2026-12-04'],
    ['tent', 'Martha-style fruiting tent and rack', 'BoomRoom II rack and cover, 27 × 19 × 63 in', 9999, 'North Spore', north('boomroom-mushroom-grow-tent'), 'tent',
      'A rack in a clear vinyl cover with a built-in floor and holes for a fan and humidifier. Five shelves 25½ × 17½ in, 12½ in apart, 20 lb each: one fruiting pail a shelf. Add the humidity, airflow and drainage gear.', '', '2026-12-20'],
    ['humidifier', 'Compact mushroom humidifier', 'Myco-Mister Mini with hose, 4 L tank', 6499, 'North Spore', north('myco-mister-mini-humidifier-with-hose'), 'tent',
      'For a small controlled fruiting area, with three mist settings. North Spore sells it with its own humidity controller; check that it starts again by itself when a controller restores its power.', '', '2026-12-20'],
    ['humidistat', 'Plug-in humidity controller', 'IHC-200, one unit', 4599, 'INKBIRD', 'https://www.inkbird.com/products/humidity-controller-ihc-200', 'tent',
      'Switches a humidifier on below the set humidity and off at it, accurate to ±3%, on a 6½ ft probe. Some electronic humidifiers do not restart automatically after power is restored.', '', '2026-12-20'],
    ['fan', '4-inch inline exhaust fan', 'CLOUDLINE S4 with controller', 8999, 'AC Infinity', 'https://acinfinity.com/cloudline-s4-quiet-inline-fan-4-with-speed-controller/', 'tent',
      'For planned fresh-air exchange and exhaust, and for venting out a window through duct. Check duct diameter and sizing for your enclosure.', '', '2026-12-20'],
    ['duct', 'Flexible 4-inch exhaust duct', '8 ft with clamps', 1299, 'Trimleaf', 'https://trimleaf.com/products/ac-infinity-flexible-four-layer-ducting-4-x-8', 'tent',
      'Used to route a matching 4-inch inline exhaust. Check the length and bends before buying.', '', '2026-11-30'],
    ['carbon-dioxide', 'Digital CO₂ monitor', 'INKBIRD PTH-9C', 6999, 'INKBIRD', 'https://www.inkbird.com/products/digital-3-in-1-co2-detector-pth-9c', 'tent',
      'Optional diagnostic tool for dialing in fresh-air exchange. A basic countertop kit normally needs no CO₂ monitor.', '', '2026-11-30'],
    ['drip-tray', 'Fruiting tent drip tray', '1 Spore Floor II liner', 3999, 'North Spore', north('spore-floor'), 'tent',
      'Catches drips beneath a compatible rack, up to 27 in wide and 19 in deep. Check the dimensions before ordering.', '', '2026-12-20'],
    ['timer', 'Plug-in mechanical timer', '1 timer, 48 switching positions', 899, 'Midwest Grow Kits', midwest('110v-plug-in-heavy-duty-24-hour-timer-48-on-off-cycles-per-day'), 'tent',
      'Useful for a compatible light or fan when simple timed operation fits the setup.', '', '2026-11-30'],
    ['tent-kit', 'Automated fruiting tent bundle', 'BoomRoom II system', 47900, 'North Spore', north('boomroom-ii-automated-martha-tent-mushroom-grow-system'), 'tent',
      'An alternative to assembling the equipment one item at a time. Compare the included cabinet, humidity, and airflow parts.', '', '2026-11-30'],
    // The shelf fruiting chamber's own parts (#fruiting-chamber), checked at the makers and Home Depot on December 20.
    ['chamber-sheeting', 'Clear plastic sheeting', '20 × 25 ft roll, 4 mil, Husky', 3978, 'Home Depot', 'https://www.homedepot.com/p/Husky-20-ft-x-25-ft-Clear-4-mil-Plastic-Sheeting-RSHK420-25C/202059081', 'tent',
      'Covers a wire rack top to bottom as a fruiting chamber, with its floor sheet. Polyethylene, per the listing; one roll covers a 48 × 18 × 72 in rack with plenty to spare.', 'clear plastic sheeting 4 mil', '2026-12-20'],
    ['chamber-rack', 'Wire shelving rack', 'TRINITY 5-tier, 48 × 18 × 72 in, black, 600 lb a shelf', 13599, 'Home Depot', 'https://www.homedepot.com/p/TRINITY-Black-Anthracite-5-Tier-Steel-Wire-Shelving-Unit-48-in-W-x-72-in-H-x-18-in-D-HTBFPBA-0950/308561422', 'tent',
      'The frame of the fruiting chamber: a rack of its own, two fruiting pails to a shelf. Steel wire, shelves set without tools; the listing doesn’t say how its black finish stands up to damp.', 'wire shelving 48 x 18 x 72', '2026-12-20'],
    ['rack-cover', 'Zip cover for a wire rack', 'Formosa Covers, fits 48 × 18 × 72 in racks, gray with a clear PVC front', 5500, 'Formosa Covers', 'https://formosacovers.com/products/wire-rack-shelving-covers-sizes-48-18-72-see-through-charcoal-grey', 'tent',
      'Slips over the whole rack, with 3-way zippers on its clear front and its solid back. Woven polyester with a PU undercoat, sold as resisting moisture; open at the bottom. Its all-clear PVC version was out of stock. Shipping is extra.', 'wire shelving cover 48 x 18 x 72 clear', '2026-12-20'],
    ['chamber-fan', 'Small exhaust fan', 'AIRPLATE S3, 6 in, 52 CFM, with speed controller', 2999, 'AC Infinity', 'https://acinfinity.com/airplate-s3-quiet-cabinet-cooling-fan-6-with-speed-controller/', 'tent',
      'A fruiting chamber’s exhaust, run in bursts on a repeat-cycle timer. It runs from its wall adapter, with an in-line speed controller and power switch; check that it starts again each time the timer switches it on.', 'AC Infinity AIRPLATE S3', '2026-12-20'],
    ['cycle-timer', 'Repeat-cycle outlet timer', 'BN-LINK U97A, short-period', 2799, 'BN-LINK', 'https://www.bn-link.com/products/bn-link-short-period-repeat-cycle-timer-day-night-or-24-hours-operation', 'tent',
      'Cycles a fan all day: on for 5 seconds to 30 minutes, off for 5 seconds to 60 minutes, set with dials. Rated 15 A. A sale price; it lists at $29.99.', 'short period repeat cycle timer', '2026-12-20'],
    ['boot-tray', 'Rubber boot tray', 'TrafficMaster Soho, 15 × 29 in, 1¼ in rim', 898, 'Home Depot', 'https://www.homedepot.com/p/TrafficMaster-Soho-Black-15-in-x-29-in-Indoor-Boot-Tray-MT1003786/207070561', 'tent bucket',
      'Rigid molded rubber. A pair of fruiting pails stands on one, so their drain water and drips stay off the shelf below.', 'boot tray 15 x 29', '2026-12-20'],
    ['gfci-adapter', 'Plug-in GFCI adapter', 'Husky 15 A, UL listed', 1998, 'Home Depot', 'https://www.homedepot.com/p/Husky-15-Amp-GFCI-Plug-Adapter-G20AA-BL/340444705', 'tent',
      'Cuts the power when current leaks, as when water reaches a plug. Only needed where the outlet itself isn’t GFCI-protected.', 'plug in GFCI adapter', '2026-12-20'],
    ['mini-greenhouse', '4-tier mini greenhouse', 'INMITOM, 38.4 × 17.3 × 62.6 in, clear PE cover', 5197, 'Home Depot', 'https://www.homedepot.com/p/INMITOM-38-4-in-W-x-17-3-in-D-x-62-6-in-H-Iron-Frame-and-Clear-PE-Cover-Portable-4-Tier-Mini-Greenhouse-with-Roll-Up-Door-HD1-C-K03A/339941779', 'tent',
      'An iron frame and clear cover with a roll-up door, for a fruiting chamber with no shelf to wrap. The listing gives no shelf load, so check each shelf holds a pair of pails.', '4 tier mini greenhouse clear cover', '2026-12-20'],
    ['scale', 'Digital kitchen scale', 'Etekcity EK6015, 11 lb capacity, 1 g steps', 999, 'Amazon', 'https://www.amazon.com/dp/B0113UZJE2', 'kit bucket bed logs block culture tent',
      'Weigh fresh harvests and larger substrate ingredients in grams. Use a finer scale if your recipe calls for very small amounts.', 'Etekcity EK6015 kitchen scale', '2026-12-04'],
    ['dehydrator', 'Electric food dehydrator', 'Presto Dehydro, model 06300', 5899, 'Presto', 'https://www.gopresto.com/product/presto-dehydro-electric-food-dehydrator-06300', 'kit bucket bed logs block tent',
      'Optional if you want to dry surplus mushrooms. Check tray capacity and follow the appliance instructions.', '', '2026-11-30'],
    ['storage-bags', 'Vacuum-seal storage bags', '44 quart-size bags', 3195, 'Walmart', walmart('45999771'), 'kit bucket bed logs block tent',
      'An optional packaging supply for fully dried mushrooms if you already own a compatible vacuum sealer.', '', '2026-11-30']
  ]]
];

/* ---------- Culture sellers: every shop checked for blue oyster and lion’s mane syringes ---------- */
// Ranked for a culture you mean to bank and keep for years, shown on #purchase/cultures.
// blue and lion: [USD cents, strain and size, stock, listing]. shipCents: the cheapest service the seller quoted for
// two 10 mL syringes to a sample Kansas City ZIP (null when no quote was possible). guarantee: [short, detail].
// Tiers: S buy here, A good alternative, B fine with a catch, C skip for this plan. `checked` dates the whole row.
const mycoLabs = slug => 'https://www.mycolabs.com/' + slug;
export const cultureSellers = [
  { id: 'north-spore', tier: 'S', seller: 'North Spore', url: 'https://northspore.com/collections/liquid-cultures',
    blue: [2200, '‘Harbor Blue’ PO1, 10 mL', 'in stock', north('blue-oyster-liquid-culture-syringe')],
    lion: [2200, '‘Lion’s Brain’ HE1, 10 mL', 'out of stock', north('lions-mane-liquid-culture-syringe')],
    shipCents: 1300, ship: 'ground', freeOver: 199,
    guarantee: ['30 days', 'Free replacement if it arrives damaged or contaminated, or doesn’t grow; store credit to 90 days'],
    verdict: 'Buy the blue oyster here: the named strain the plan is built on, with time to read your first plates before the guarantee ends. Costly to ship alone, but it rides with the rest of your North Spore order.',
    checked: '2026-12-01' },
  { id: 'myco-labs', tier: 'S', seller: 'Myco Labs', url: mycoLabs('mushroom-genetics'),
    blue: [1250, 'G1 isolate, no strain name, 10 mL', 'in stock', mycoLabs('blue-oyster-liquid-culture-syringe-10cc')],
    lion: [1250, 'G1 isolate, no strain name, 10 mL', 'in stock', mycoLabs('lion-s-mane-liquid-culture-syringe-10cc')],
    shipCents: 625, ship: 'USPS Ground Advantage', freeOver: 75,
    guarantee: ['5 days', 'Free replacement with a photo, counted from delivery'],
    verdict: 'Buy the lion’s mane here: in stock, ships the same or next day, and liquid cultures were advertised as buy 2, get 1 free. Plate a drop the day it arrives, because the guarantee is short.',
    checked: '2026-12-01' },
  { id: 'field-forest', tier: 'A', seller: 'Field & Forest', url: 'https://fieldforest.net/culture-bank/liquid-cultures/',
    blue: [1500, 'No strain name; 20 mL is $20', 'in stock', field('blue-oyster-pleurotus-ostreatus-liquid-culture')],
    lion: [1500, 'No strain name; 20 mL is $20', 'in stock', 'https://fieldforest.net/lions-mane-hericium-erinaceus-liquid-culture/liquid-spawn-culture-bank'],
    shipCents: 1655, ship: 'FedEx', freeOver: 200,
    guarantee: ['Limited', 'Warrants vigorous spawn, not a harvest, and asks you to use a syringe within 20 days'],
    verdict: 'The long-established spawn maker, and its terms let you propagate its cultures for your own use. FedEx-only shipping makes two syringes cost about half again as much as at Myco Labs.',
    checked: '2026-12-01' },
  { id: 'midwest', tier: 'B', seller: 'Midwest Grow Kits', url: 'https://www.midwestgrowkits.com/',
    blue: [1250, 'Myco Labs G1 isolate, 10 mL', 'in stock', midwest('blue-oyster-liquid-culture-syringe-10cc')],
    lion: [1250, 'Myco Labs G1 isolate, 10 mL', 'backordered', midwest('lions-mane-liquid-culture-syringe-10cc')],
    shipCents: 695, ship: 'USPS Ground Advantage', freeOver: 99,
    guarantee: ['7 days', 'Liquid cultures can be returned only unopened'],
    verdict: 'The same Myco Labs syringes, but the lion’s mane was backordered.',
    checked: '2026-12-01' },
  { id: 'out-grow', tier: 'B', seller: 'Out-Grow', url: 'https://www.out-grow.com/',
    blue: [1082, 'P. columbinus, no strain name, 10 mL', 'in stock', 'https://www.out-grow.com/products/blue-oyster-mushroom-pleurotus-columbinus'],
    lion: [1082, 'No strain name, 10 mL; also a warm-weather lion’s mane', 'in stock', 'https://www.out-grow.com/products/lions-mane-hericium-erinaceus'],
    shipCents: 986, ship: 'USPS Ground Advantage', freeOver: 150,
    guarantee: ['None stated', 'Replaces only defective or damaged items; opened cultures can’t be returned'],
    verdict: 'The cheapest syringes, with the weakest promise if one arrives contaminated.',
    checked: '2026-12-01' },
  { id: 'liquid-fungi', tier: 'C', seller: 'Liquid Fungi', url: 'https://liquidfungi.com/',
    blue: [1500, 'var. columbinus, no strain name', 'in stock', 'https://liquidfungi.com/products/blue-oyster-mushroom-liquid-culture-syringe-spore-free-live-mycelium'],
    lion: [1500, 'No strain name', 'in stock', 'https://liquidfungi.com/products/lions-mane-mushroom-liquid-culture-syringe'],
    shipCents: 800, ship: 'economy flat rate', freeOver: 150,
    guarantee: ['Claimed', 'The blue oyster listing promises contamination-free; perishables can’t be returned'],
    verdict: 'Fair prices and shipping, but no strain names, and the blue oyster’s “selected by NASA” claim is not one you can check.',
    checked: '2026-12-01' },
  { id: 'booming-acres', tier: 'C', seller: 'Booming Acres', url: 'https://boomingacres.com/',
    blue: [1200, 'No strain name, 10 mL', 'in stock', 'https://boomingacres.com/products/lions-mane-10ml-liquid-culture-syringe/'],
    lion: [1200, 'No strain name, 10 mL', 'in stock', 'https://boomingacres.com/products/lions-mane-10ml-liquid-culture-syringe/'],
    shipCents: null, ship: '', freeOver: 150,
    guarantee: ['All sales final', 'Problems are handled case by case'],
    verdict: 'The lowest price on the day, with 20% off sitewide ($9.60 a syringe), but all sales are final and it names no strains.',
    checked: '2026-12-01' }
];

/* ---------- Price dates: the one source every page reads ---------- */
export const PRICE_MAX_DAYS = 90;
const isoToday = () => {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, '0')).join('-');
};
const atNoon = iso => new Date(iso + 'T12:00:00Z');
const formatDate = (iso, month) => new Intl.DateTimeFormat('en-US', { month, day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(atNoon(iso));
export const longDate = iso => formatDate(iso, 'long');
export const shortDate = iso => formatDate(iso, 'short');
export const priceCheckedOn = item => item[9];
export const daysOld = (iso, today = isoToday()) => Math.round((atNoon(today) - atNoon(iso)) / 864e5);
export const isStale = (iso, today = isoToday()) => daysOld(iso, today) > PRICE_MAX_DAYS;

function datesText(dates) {
  if (dates.length === 1) return longDate(dates[0]);
  const [first, last] = [dates[0], dates.at(-1)];
  const start = first.slice(0, 4) === last.slice(0, 4) ? longDate(first).replace(/, \d{4}$/, '') : longDate(first);
  return dates.length === 2 ? `${start} and ${longDate(last)}` : `between ${start} and ${longDate(last)}`;
}

// { earliest, latest, dates, text: 'November 30 and December 1, 2026', stale: [ids older than PRICE_MAX_DAYS] }
// The check also covers culture sellers, separately priced best-buy alternatives and best picks, Amazon, local pickup
// and the Azure order with its grocery options.
export function priceDates(today = isoToday()) {
  const checked = purchaseCatalog.flatMap(([, list]) => list).map(item => [item[0], priceCheckedOn(item)])
    .concat(cultureSellers.map(seller => ['seller:' + seller.id, seller.checked]))
    .concat(bestBuys.flatMap(([, rows]) => rows.flatMap(row => row.alts.flatMap((alt, i) => (alt.length === 7 ? [[`best:${row.pick}:${i + 1}`, alt[5]]] : [])))))
    .concat(bestBuys.flatMap(([, rows]) => rows.flatMap(row => (row.top?.length === 7 ? [['best-top:' + row.pick, row.top[5]]] : []))))
    .concat(Object.entries(amazonBestBuys).flatMap(([id, { value, cheap }]) => [['value', value], ['cheap', cheap]]
      .filter(([, entry]) => entry !== 'same' && entry[0] !== 'pick')
      .map(([kind, entry]) => [`amazon-best:${id}:${kind}`, entry[6]?.priceChecked ?? amazonBestChecked])))
    .concat(localPickup.map(([id]) => ['local:' + id, localPickupChecked]))
    .concat([...azureOrder, ...azureElsewhere].map(([id]) => ['azure:' + id, azureOrderChecked]))
    .concat(azureGroceries.flatMap(({ lines, elsewhere }) => [...lines.map(([id]) => ['azure-groceries:' + id, azureGroceriesChecked]), ...elsewhere.map(([store, thing]) => [`azure-groceries:${store}:${thing}`, azureGroceriesChecked])]));
  const dates = [...new Set(checked.map(([, date]) => date))].sort();
  return { earliest: dates[0], latest: dates.at(-1), dates, text: datesText(dates), stale: checked.filter(([, date]) => isStale(date, today)).map(([id]) => id) };
}

// Kept for older imports: the same text priceDates() gives.
export const purchasePriceDate = priceDates().text;

/* ---------- Advice for items that are not on the route ---------- */
// Route items come from route.js firstOrder (cart.js routeIds); everything else is optional or skipped. [label, reason]
export const purchaseAdvice = {
  'tabletop-kit': ['optional', 'A kit for a gift or a quick side grow; not part of the plan.'],
  'blue-kit': ['optional', 'A second oyster kit to fruit, or to clone if the pearl oyster clone fails.'],
  'lion-kit': ['optional', 'Your second culture: wait for a sale, fruit it, then clone a young head onto agar.'],
  'pohu-kit': ['skip', 'A block kit; PoHu grain spawn is the cheaper way to add the strain to a bucket.'],
  'pohu-grain': ['optional', 'The second strain for a summer room: spawn a bucket straight from the bag.'],
  'ff-blue-grain': ['optional', 'Ready-made spawn if a load of grain jars fails and you want the next bucket on schedule.'],
  'blue-grain': ['optional', 'Bulk ready-made spawn; your plan grows its own grain from the syringe.'],
  'wine-spawn': ['skip', 'An outdoor wood-chip bed, not part of the indoor plan.'],
  'shiitake-plugs': ['skip', 'An outdoor log project, not part of the indoor plan.'],
  'harbor-plate': ['optional', 'The same strain already on agar: a fallback if the syringe or the vault fails.'],
  'blue-lc': ['optional', `A cheaper strain with no name; the fallback is ${R.strain.short} because it can be bought again.`],
  'blue-plate': ['optional', 'An unnamed blue oyster already on agar, as a cheap backup start.'],
  'chestnut-plate': ['skip', 'Chestnut fruits from sterile blocks, not from the bucket.'],
  'still-air': ['optional', 'Untested. Buy instead of building only if the box must fold flat, and add weighted flaps to it.'],
  'sab-bags': ['optional', 'The still-air box’s flaps; most kitchens already have gallon zipper bags.'],
  'sab-tape': ['optional', 'Covers the still-air box’s rims and holds its cuffs and flaps, if you have no clear packing tape.'],
  'sab-tent': ['optional', 'Untested. The folding box with the most ratings of those checked; buy it only if it must fold flat, and add weighted flaps.'],
  'tote-big': ['optional', 'A roomier shell for the still-air box, if you have no suitable tote.'],
  hood: ['skip', 'A still-air box handles plates, vials and jars at this scale.'],
  'scalpel-handle': ['optional', 'Cheaper over time, but each blade needs a foil-wrapped pot cycle.'],
  'agar-mix': ['optional', 'One powder instead of agar powder plus malt, if you pour your own plates.'],
  dextrose: ['skip', 'The plan’s broth and agar use malt.'],
  'broth-kit': ['optional', 'Skips cooking broth once; the plan cooks its own in the pot run.'],
  'mason-jars': ['optional', 'Quart jars for grain in a 15 psi canner. They may not clear the Pro’s lid, so its grain jars are pints.'],
  'lid-filters': ['optional', 'For making your own filtered lids: stick one over a ¼-inch hole in a canning lid.'],
  'injection-ports': ['optional', 'For making your own lids: stick one over a small hole so a needle can go through and it reseals.'],
  'rye-azure': ['optional', 'The grain for making your own spawn jars, in both make-it-all lists.'],
  millet: ['optional', 'The upgrade grain if homemade jars keep failing: dehulled and low in endospores.'],
  'rye-bulk': ['skip', 'Dearer per pound than Azure’s 50 lb rye.'],
  rye: ['skip', 'A one-pound bag at many times the price per pound of Azure’s rye.'],
  oak: ['optional', 'Another source of plain hardwood pellets; check the bag for additives.'],
  'chopped-straw': ['skip', 'Pellets are the substrate for both species; straw is only an optional pearl oyster trial, held hot in a pot.'],
  aspen: ['skip', 'Not part of the pellet bucket.'],
  soy: ['skip', 'Soy-hull blocks need a 15 psi canner, which the plan skips.'],
  'masters-mix': ['optional', 'A sterile supplemented bag for lion’s mane if the first pellet-bucket trial needs a fallback.'],
  'wood-lovr': ['skip', 'A sterile bag for other species; not needed for the bucket.'],
  coir: ['optional', 'For the 25% coir trial after two plain buckets. You may already have coir.'],
  compost: ['skip', 'For outdoor beds and casing layers, not the bucket.'],
  vermiculite: ['skip', 'For tub and casing mixes, not the bucket.'],
  gypsum: ['optional', 'Only for homemade grain jars, to keep the kernels from clumping; plain pellets don’t need it.'],
  canner: ['skip', 'Only needed to sterilize your own grain or supplemented blocks.'],
  'rye-bags': ['optional', 'Two smaller sterile grain bags. Weigh the portion for each 2-gallon bucket after colonization.'],
  'log-bit': ['skip', 'For outdoor logs.'],
  'log-wax': ['skip', 'For outdoor logs.'],
  'filter-bags': ['skip', 'Grain comes in its own bag, and the bucket replaces fruiting bags.'],
  'injection-bags': ['skip', 'Grain comes in its own bag, and the bucket replaces fruiting bags.'],
  sealer: ['skip', 'For sealing your own filter bags; the plan uses none.'],
  probe: ['optional', 'Measures the pellets’ heat hold in your bucket handbook and checks the mix has cooled; without one, the hold is logged as unmeasured.'],
  'ph-meter': ['skip', 'Only for lime-treated straw; the plan doesn’t use lime.'],
  'ph-strips': ['skip', 'Only for lime-treated straw; the plan doesn’t use lime.'],
  'ph-buffers': ['skip', 'Only for a pH meter, which the plan doesn’t need.'],
  'ph-care': ['skip', 'Only for a pH meter, which the plan doesn’t need.'],
  'fruit-tote': ['optional', 'For small test bags in a holed tote, when you run a trial.'],
  tent: ['optional', 'A ready-made rack and cover for the fruiting chamber, one pail a shelf.'],
  humidifier: ['optional', 'The shelf fruiting chamber’s fog, switched by the humidity controller. Under loose bags you mist instead.'],
  humidistat: ['optional', 'Switches the shelf fruiting chamber’s humidifier on and off.'],
  fan: ['skip', 'Far more air than the shelf fruiting chamber needs; its small fan does the job, unless you vent out a window through duct.'],
  duct: ['skip', 'Only with the inline fan, to vent a chamber out a window.'],
  'carbon-dioxide': ['optional', 'Shows whether the shelf fruiting chamber’s fan keeps CO₂ down. Long stems and small caps tell you too.'],
  'drip-tray': ['skip', 'Boot trays under the chamber’s pails, and the spare sheeting under the shelf, catch the drips.'],
  timer: ['optional', 'The shelf fruiting chamber’s light timer, and the light trial’s: an LED on a timer.'],
  'tent-kit': ['skip', 'An automated tent; the shelf fruiting chamber does the same for your four pails for far less.'],
  'chamber-sheeting': ['optional', 'Covers the fruiting chamber’s rack top to bottom, with its floor sheet.'],
  'chamber-rack': ['optional', 'The fruiting chamber’s frame, if you have no spare 48 × 18 in rack.'],
  'rack-cover': ['optional', 'A zip-up cover for the fruiting chamber’s rack, neater than taped sheeting.'],
  'chamber-fan': ['optional', 'The shelf fruiting chamber’s exhaust, on the repeat-cycle timer.'],
  'cycle-timer': ['optional', 'Runs the shelf fruiting chamber’s fan in short bursts, day and night.'],
  'boot-tray': ['optional', 'Two fruiting pails stand on each, in the chamber or under bags.'],
  'gfci-adapter': ['optional', 'Only if the chamber’s outlet isn’t GFCI-protected.'],
  'mini-greenhouse': ['optional', 'A frame and clear cover for the fruiting chamber, if its shelves hold your pails.'],
  scale: ['optional', 'Weigh every pick in grams; buy one only if you don’t own a 1 g scale.'],
  dehydrator: ['optional', 'For drying a surplus harvest.'],
  'storage-bags': ['optional', 'For dried mushrooms, with a vacuum sealer you already own.']
};

