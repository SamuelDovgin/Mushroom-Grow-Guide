import { R } from './route.js';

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
const depot = id => 'https://www.homedepot.com/p/' + id;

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
      'A lower-cost container for a DIY still-air box. The retail tote comes without arm openings.', '', '2026-11-30'],
    ['still-air', 'Still-air box', '1 portable NocBox', 7499, 'North Spore', north('nocbox-portable-still-air-box'), 'culture block',
      'A reusable workspace for agar and sterile transfers. A clear lidded tote can be a DIY starting point.', '', '2026-11-30'],
    ['hood', 'HEPA fan filter unit', '23 × 23 in, 120 V', 34999, 'Midwest Grow Kits', midwest('myco-labs-23-x-23-99-99-hepa-flowhood-fan-filter-unit-ffu-120v'), 'culture block',
      'An upgrade for frequent sterile work. A home grower can start with a still-air box for much less.', '', '2026-11-30'],
    ['gloves', 'Powder-free nitrile gloves', '100, medium', 1399, 'North Spore', north('black-nitrile-disposable-laboratory-gloves-100-ct?variant=39927095099494'), 'culture block',
      'For handling culture supplies and clean equipment. Choose your size on the listing.', '', '2026-11-30'],
    ['alcohol', '70% isopropyl alcohol', '16 fl oz', 198, 'Walmart', walmart('808000689'), 'culture block tent',
      'For compatible work surfaces and tools. Keep alcohol away from heat and open flames.', '', '2026-11-30'],
    ['scalpels', 'Sterile disposable scalpels', '5 per pack', 699, 'Midwest Grow Kits', midwest('disposable-sterile-scalpels-pack-of-5'), 'culture',
      'For taking tissue samples or cutting agar wedges. Disposable blades are a simple starting option.', '', '2026-11-30'],
    ['scalpel-handle', 'Reusable scalpel handle', 'No. 3 handle and sample blades', 700, 'Microppose', micro('stainless-steel-scalpel-handle-3-with-blades'), 'culture',
      'An alternative to disposable scalpels. Match replacement blades to the handle.', '', '2026-11-30'],
    ['syringes', 'Sterile Luer-lock syringes', '5 × 10 mL, syringes only', 499, 'North Spore', north('sterile-mycology-syringes-needles?variant=44394520739942'), 'culture',
      'For transferring liquid culture. Check whether a kit already supplies syringes and needles.', '', '2026-11-30'],
    ['needles', 'Sterile 16G Luer-lock needles', '20 per pack', 499, 'Microppose', micro('sterile-16g-1-5-inch-luer-lock-syringe-needles?variant=44938332635286'), 'culture',
      'Match to a Luer-lock syringe. Plan for safe disposal of used needles and blades.', '', '2026-11-30'],
    ['sharps', 'Sharps disposal container', '1 BD container, 1.4 qt', 1323, 'Walmart Business', 'https://business.walmart.com/ip/565161900', 'culture',
      'For used needles and scalpel blades. Check your local disposal options.', '', '2026-11-30'],
    ['parafilm', 'Parafilm M plate sealing film', '1 roll, 4 in wide', 4499, 'North Spore', north('parafilm-laboratory-film'), 'culture',
      'For wrapping the seam of agar plates. A full roll is a bulk purchase.', '', '2026-11-30']
  ]],
  ['Agar, broth, and culture storage', [
    ['poured-mea', 'Pre-poured malt extract agar', '5 sterile plates', 799, 'Microppose', micro('premium-sterilized-malt-extract-agar-plates-5-pack'), 'culture',
      'The simplest entry into tissue cloning. Replaces separate agar, nutrients, and empty dishes for a few transfers.', 'sterile pre poured malt extract agar plates mycology', '2026-11-30'],
    ['dishes', 'Empty sterile Petri dishes', '20 × 90 mm dishes', 999, 'Microppose', micro('standard-90mm-15mm-polystyrene-petri-dish?variant=45043528368278'), 'culture',
      'For pouring your own agar. Polystyrene disposables are for pouring cooled sterile medium, rather than pressure-processing the dishes.', '', '2026-11-30'],
    ['reusable-dishes', 'Reusable autoclavable Petri dishes', '20 × 90 mm, polypropylene', 1599, 'Microppose', micro('autoclavable-reusable-90mm-15mm-polypropylene-petri-dish'), 'culture',
      'Arrive sterile, then wash and re-sterilize them in the pot, foil-wrapped, so they last for years instead of one use.', '', '2026-12-02'],
    ['agar-mix', 'Malt extract agar premix', '200 g', 1499, 'Midwest Grow Kits', midwest('myco-labs-light-malt-extract-lme-agar-powder-blend-makes-200-agar-plates-200g-7oz'), 'culture',
      'A prepared dry blend. Choose it instead of separately buying agar powder and nutrients for that batch.', '', '2026-11-30'],
    ['agar-powder', 'Plain agar powder', '1 lb', 2399, 'Midwest Grow Kits', midwest('myco-labs-agar-agar-powder-100-pure-high-strength-powder-1-lb'), 'culture',
      'A gelling ingredient for mixing your own media. A pound is a large supply for a home lab.', '', '2026-11-30'],
    ['malt', 'Light dry malt extract', '1 lb, Briess Golden Light', 599, 'Beer Meister', 'https://www.beermeister.com/products/briess-cbw-golden-light-dry-malt-extract-1-lb', 'culture',
      'A nutrient ingredient for a recipe that calls for malt extract. A ready-mixed malt extract agar blend already includes nutrients.', '', '2026-11-30'],
    ['dextrose', 'Dextrose / corn sugar', '1 lb', 299, 'Spokane Brewing Supply', 'https://www.spokanebrewingsupply.com/product-page/corn-sugar-dextrose', 'culture',
      'An ingredient for a documented dextrose medium. Match the ingredients to the selected recipe.', '', '2026-11-30'],
    ['distilled-water', 'Distilled water', '1 gal', 147, 'Walmart', walmart('10315382'), 'culture tent',
      'For media when specified or for a humidifier that calls for low-mineral water. Electrodes need their specified storage solution.', '', '2026-11-30'],
    ['pint-jars', 'Wide-mouth pint Mason jars', '12 × 16 oz, lids and bands', 1244, 'Walmart', walmart('14308460784'), 'culture block',
      'Broth, agar, the jar the vials stand in, and grain jars for the Instant Pot, which holds about four on its rack.', '', '2026-12-02'],
    ['slants', 'Pre-poured PDA agar slants', '5 tubes', 1499, 'North Spore', north('pre-poured-agar-slants-for-culture-storage-5-pack'), 'culture',
      'For storing backup cultures. Label with species, strain, and date.', '', '2026-11-30'],
    ['cryovials', '2 mL screw-cap cryovials', '100 vials, polypropylene', 3000, 'Boekel Scientific', 'https://www.boekelsci.com/2-0-ml-external-thread-cryovials-120043.html', 'culture',
      'External-thread vials with a silicone seal for sterile water storage. The listing gives no autoclave rating, so run one test vial through a pressure cycle first.', '2 mL external thread cryovials autoclavable', '2026-12-01'],
    ['broth-kit', 'Sterile liquid culture broth kit', '1 kit', 2999, 'North Spore', north('liquid-culture-kit-syringe-multiplier'), 'culture',
      'Prepared broth and accessories for expanding a known gourmet culture. Check the included accessories before adding separate syringes.', '', '2026-11-30'],
    ['mason-jars', 'Wide-mouth quart Mason jars', '12 × 32 oz', 1473, 'Walmart', walmart('14288512158'), 'culture block',
      'Reusable glass containers. Pair with lids that match the jars and your technique.', 'Mainstays wide mouth quart Mason jars 12 pack', '2026-11-30'],
    ['lc-lid', 'Wide-mouth liquid culture jar lid', '1 filtered sampling lid', 1499, 'Microppose', micro('myco-lid-pro-wide-mouth-mason-jar-lid-liquid-culture'), 'culture',
      'A ready-made alternative to modifying a lid yourself. Match the diameter to your jars.', '', '2026-11-30'],
    ['lid-filters', 'Stick-on jar lid filter patches', '50 per pack', 400, 'Microppose', micro('adherable-lid-filters-for-plant-mushroom-tissue-culture-22-micron-fits-1-4-hole?variant=41296091283606'), 'culture block',
      'Gas-exchange filters for compatible DIY jar lids. Use the manufacturer’s mounting directions.', '', '2026-11-30'],
    ['injection-ports', 'Self-healing injection ports', '50 × 18 mm', 1050, 'Microppose', micro('adherable-injection-ports-for-plant-mushroom-tissue-culture?variant=40121959284886'), 'culture block',
      'For compatible DIY lids when you want a syringe access port. Prepared jars and injection bags already have ports.', '', '2026-11-30']
  ]],
  ['Grain, substrates, casing, and outdoor beds', [
    ['rye', 'Whole untreated rye grain', '1 lb', 784, 'True Leaf Market', 'https://trueleafmarket.com/products/rye-grain-seed-organic?variant=38639488968', 'culture block',
      'An example grain for preparing spawn. Buy plain, untreated whole grain and compare local feed or bulk prices.', '', '2026-11-30'],
    ['millet', 'Bulk white millet', '40 lb, dehulled and triple-cleaned', 4799, 'Midwest Grow Kits', midwest('bulk-white-millet-grain-40-lbs'), 'culture block',
      'Grain for your own spawn jars. UF/IFAS calls millet an excellent oyster spawn grain; its small kernels give many starting points. Forty pounds covers years of jars.', 'white millet for mushroom spawn', '2026-12-02'],
    ['rye-bulk', 'Bulk organic rye berries', '40 lb', 4499, 'Midwest Grow Kits', midwest('bulk-organic-rye-berries-40-lbs'), 'culture block',
      'The other common spawn grain: larger kernels that hold more water. Either grain works; buy one.', 'rye berries for mushroom spawn', '2026-12-02'],
    ['sterile-grain', 'Pre-sterilized grain bag', '3 lb with injection port', 2299, 'North Spore', north('sterilized-grain-bags-with-injection-ports-3lbs?variant=43067821162598'), 'culture block',
      'Blank grain ready for a live culinary culture. Buy colonized grain spawn instead if you want to skip this growth stage.', '', '2026-11-30'],
    ['hardwood', 'Plain hardwood pellets', '40 lb store-priced bag', 649, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/wood-fuel-pellets-40-lb-3195163?store=672', 'block',
      'Check the bag for untreated hardwood without additives. Store-specific pricing and availability can vary.', '', '2026-11-30'],
    ['oak', 'Oak grilling pellets', '20 lb', 1899, 'Traeger', 'https://www.traeger.com/wood-pellets/oak-bbq-pellets', 'block',
      'Another source for hardwood pellets. Confirm the ingredients and suitability for your species and recipe.', '', '2026-11-30'],
    ['chopped-straw', 'Chopped straw', '2 cu ft bag, list price', 1549, 'Tractor Supply', 'https://www.tractorsupply.com/tsc/product/standlee-premium-western-forage-certified-chopped-straw-25-lb-1129332?store=332', 'bucket bed',
      'For a documented straw oyster or outdoor bed method. Chopped straw saves prep time. Use the treatment specified by your method.', '', '2026-11-30'],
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
    ['gypsum', 'Garden gypsum', '6 lb', 1399, 'Ace Hardware', 'https://www.acehardware.com/departments/lawn-and-garden/lawn-care/soil-conditioners/7335326', 'block',
      'An example calcium sulfate amendment for recipes that specify gypsum. Check the formulation and ingredient requirements.', '', '2026-11-30']
  ]],
  ['Preparation, containers, and monitoring', [
    ['canner', 'Presto 23-quart pressure canner', 'Model 01781', 18599, 'Blain’s Farm & Fleet',
      'https://www.farmandfleet.com/products/532883-presto-23-qt-pressure-canner-with-recipe-book-and-canning-rack.html', 'culture block',
      'For recipes requiring pressure processing. Verify stove compatibility, the correct rack, and the protocol’s operating requirements. Vent a steady stream of steam for 10 minutes before adding the weight, as USDA directs.', '', '2026-11-30'],
    ['integrator-strips', '3M steam integrator strips', '10 Type 5 chemical integrators', 999, 'Midwest Grow Kits', midwest('3m-sterilization-indicator-test-strips-for-autoclaves-and-pressure-cookers-10-pack'), 'culture block',
      'Bury one in the middle of a grain jar. It changes color only after enough time at sterilizing heat, so it shows whether the center of the jar got there. It is a chemical check, not a spore test.', '', '2026-12-02'],
    ['bucket', 'Food-grade 5-gallon bucket', '1 Leaktite bucket, lid separate', 598, 'Home Depot', depot('300197644'), 'bucket',
      'Buy two: drill one with ¼-inch holes for fruiting and keep one whole for soaking pellets. Online orders take two or more.', '', '2026-12-01'],
    ['bucket-lid', 'Lid for the 5-gallon bucket', '1 Leaktite snap lid', 298, 'Home Depot', depot('202264045'), 'bucket',
      'One lid for the drilled bucket. Screw-top lids don’t fit this bucket.', '', '2026-12-01'],
    ['bucket-2', 'Food-grade 2-gallon buckets with lids', '5 House Naturals pails, screw-on lids', 6375, 'Walmart', walmart('18415024441'), 'bucket',
      'Opaque and food-grade. Drill two or three for fruiting and keep the rest for later rounds. A plain 2-gallon paint pail costs about $4 but isn’t rated food-grade.', '', '2026-12-02'],
    ['log-bit', 'Brad-point bit for plug spawn', '5/16 in, one bit', 750, 'Field & Forest', field('5-16-brad-point-drill-bit'), 'logs',
      'Common size for plug projects. Match drill diameter and depth to your spawn supplier’s instructions.', '', '2026-11-30'],
    ['log-wax', 'Log inoculation sealing wax', 'Small plug wax tub', 300, 'Field & Forest', field('plug-wax'), 'logs',
      'Seals plugged holes after inoculating logs. A small tub is for a small project.', '', '2026-11-30'],
    ['filter-bags', 'Unicorn 10T filter-patch bags', '50 bags, 0.2 µm', 3499, 'Midwest Grow Kits', midwest('unicorn-medium-spawn-bags-50-pack-10t-0-2-micron-filter'), 'culture block',
      'Choose the bag dimensions and filter suited to your grain or block method. A prepared substrate bag comes in its own container.', '', '2026-11-30'],
    ['injection-bags', 'Unicorn 10T bags with injection ports', '10 bags, 0.2 µm', 2699, 'North Spore', north('unicorn-10t-inj-mushroom-grow-bags'), 'culture block',
      'An alternative when your process calls for an injection port on the bag.', '', '2026-11-30'],
    ['sealer', 'Impulse heat sealer', '12 in, PFS-300', 7499, 'Midwest Grow Kits', midwest('bonsai-12-pfs-300-professional-impulse-heat-sealer-with-6mm-8mm-seal-wires'), 'block culture',
      'Useful for repeat runs of compatible filter bags. Match the seal width and film to the bag.', '', '2026-11-30'],
    ['probe', 'Clip-on probe thermometer', '1 TempPro TP509', 1999, 'TempPro', 'https://buythermopro.com/products/tp509-candy-thermometer', 'bucket block',
      'Measure the water or material temperature for a documented pasteurization method. This is separate from a room thermometer.', '', '2026-11-30'],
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
    ['clear-bag', 'Large clear plastic bags', '50 HDX 33–39 gal clear bags', 1997, 'Home Depot', depot('326854374'), 'bucket',
      'Drape one loosely over the bucket, with a few slits, to hold humidity; reuse it every round. Any large clear bag works.', '', '2026-12-01'],
    ['mister', 'Hand pump fine mister', '12 oz', 499, 'Midwest Grow Kits', midwest('12oz-ultra-fine-atomizing-continuous-spray-pump-mister'), 'kit bucket block',
      'Useful for kits that call for hand misting. Check whether the kit already includes one.', '', '2026-11-30'],
    ['hygrometer', 'Digital thermometer and hygrometer', '1 TempPro TP50', 1599, 'TempPro', 'https://buythermopro.com/products/tp50-digital-indoor-hygrometer-thermometer?variant=43934516838436', 'kit bucket block tent',
      'Check room temperature and relative humidity. Verify that a sensor can tolerate condensation before placing it inside a very humid tent.', '', '2026-11-30'],
    ['tent', 'Martha-style fruiting tent and rack', '1 rack with cover', 9999, 'North Spore', north('boomroom-mushroom-grow-tent'), 'tent',
      'Start here if building a modular tent. Add appropriate humidity, airflow, and drainage equipment if needed.', '', '2026-11-30'],
    ['humidifier', 'Compact mushroom humidifier', 'Myco-Mister Mini with hose', 6499, 'North Spore', north('myco-mister-mini-humidifier-with-hose'), 'tent',
      'For a small controlled fruiting area. Check water and controller compatibility.', '', '2026-11-30'],
    ['humidistat', 'Plug-in humidity controller', 'IHC-200, one unit', 4599, 'INKBIRD', 'https://www.inkbird.com/products/humidity-controller-ihc-200', 'tent',
      'Cycles a compatible humidifier. Some electronic humidifiers do not restart automatically after power is restored.', '', '2026-11-30'],
    ['fan', '4-inch inline exhaust fan', 'CLOUDLINE S4 with controller', 8999, 'AC Infinity', 'https://acinfinity.com/cloudline-s4-quiet-inline-fan-4-with-speed-controller/', 'tent',
      'For planned fresh-air exchange and exhaust. Check duct diameter and sizing for your enclosure.', '', '2026-11-30'],
    ['duct', 'Flexible 4-inch exhaust duct', '8 ft with clamps', 1299, 'Trimleaf', 'https://trimleaf.com/products/ac-infinity-flexible-four-layer-ducting-4-x-8', 'tent',
      'Used to route a matching 4-inch inline exhaust. Check the length and bends before buying.', '', '2026-11-30'],
    ['carbon-dioxide', 'Digital CO₂ monitor', 'INKBIRD PTH-9C', 6999, 'INKBIRD', 'https://www.inkbird.com/products/digital-3-in-1-co2-detector-pth-9c', 'tent',
      'Optional diagnostic tool for dialing in fresh-air exchange. A basic countertop kit normally needs no CO₂ monitor.', '', '2026-11-30'],
    ['drip-tray', 'Fruiting tent drip tray', '1 Spore Floor II liner', 3999, 'North Spore', north('spore-floor'), 'tent',
      'Catches drips beneath a compatible rack. Check the dimensions before ordering.', '', '2026-11-30'],
    ['timer', 'Plug-in mechanical timer', '1 timer, 48 switching positions', 899, 'Midwest Grow Kits', midwest('110v-plug-in-heavy-duty-24-hour-timer-48-on-off-cycles-per-day'), 'tent',
      'Useful for a compatible light or fan when simple timed operation fits the setup.', '', '2026-11-30'],
    ['tent-kit', 'Automated fruiting tent bundle', 'BoomRoom II system', 47900, 'North Spore', north('boomroom-ii-automated-martha-tent-mushroom-grow-system'), 'tent',
      'An alternative to assembling the equipment one item at a time. Compare the included cabinet, humidity, and airflow parts.', '', '2026-11-30'],
    ['scale', 'Digital kitchen scale', 'Escali Primo, 11 lb capacity', 2500, 'Target', 'https://www.target.com/p/-/A-1005313332', 'kit bucket bed logs block culture tent',
      'Weigh fresh harvests and larger substrate ingredients in grams. Use a finer scale if your recipe calls for very small amounts.', '', '2026-11-30'],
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
// Culture-seller rows count too, as 'seller:<id>', so the check flags them when they go stale.
export function priceDates(today = isoToday()) {
  const checked = purchaseCatalog.flatMap(([, list]) => list).map(item => [item[0], priceCheckedOn(item)])
    .concat(cultureSellers.map(seller => ['seller:' + seller.id, seller.checked]));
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
  'ff-blue-grain': ['optional', 'Ready-made spawn if a grain bag fails and you want the next bucket on schedule.'],
  'blue-grain': ['optional', 'Bulk ready-made spawn; your plan grows its own grain from the syringe.'],
  'wine-spawn': ['skip', 'An outdoor wood-chip bed, not part of the indoor plan.'],
  'shiitake-plugs': ['skip', 'An outdoor log project, not part of the indoor plan.'],
  'harbor-plate': ['optional', 'The same strain already on agar: a fallback if the syringe or the vault fails.'],
  'blue-lc': ['optional', `A cheaper strain with no name; the fallback is ${R.strain.short} because it can be bought again.`],
  'blue-plate': ['optional', 'An unnamed blue oyster already on agar, as a cheap backup start.'],
  'chestnut-plate': ['skip', 'Chestnut fruits from sterile blocks, not from the bucket.'],
  'still-air': ['optional', 'Buy instead of building the tote box.'],
  hood: ['skip', 'A still-air box handles plates, vials and jars at this scale.'],
  'scalpel-handle': ['optional', 'Cheaper over time, but each blade needs a foil-wrapped pot cycle.'],
  parafilm: ['optional', 'Seals plate and slant seams; screw-cap vials don’t need it.'],
  'agar-mix': ['optional', 'One powder instead of agar powder plus malt, if you pour your own plates.'],
  dextrose: ['skip', 'The plan’s broth and agar use malt.'],
  'broth-kit': ['optional', 'Skips cooking broth once; the plan cooks its own in the pot run.'],
  'mason-jars': ['optional', 'Quart jars for grain in a 15 psi canner. They may not clear the Pro’s lid, so its grain jars are pints.'],
  'lid-filters': ['optional', 'For making your own filtered lids: stick one over a ¼-inch hole in a canning lid.'],
  'injection-ports': ['optional', 'For making your own lids: stick one over a small hole so a needle can go through and it reseals.'],
  rye: ['skip', 'The plan buys sterile grain bags; the Pro isn’t tested on dense grain.'],
  oak: ['optional', 'Another source of plain hardwood pellets; check the bag for additives.'],
  'chopped-straw': ['skip', 'Straw needs a hot-water bath or lime; the plan uses pellets and boiling water.'],
  aspen: ['skip', 'Not part of the pellet bucket.'],
  soy: ['skip', 'Soy-hull blocks need a 15 psi canner, which the plan skips.'],
  'masters-mix': ['optional', 'A sterile supplemented bag: the standard way to fruit lion’s mane from its grain bag. Oysters in the bucket don’t need it.'],
  'wood-lovr': ['skip', 'A sterile bag for other species; not needed for the bucket.'],
  coir: ['optional', 'For the 25% coir trial after two plain buckets. You may already have coir.'],
  compost: ['skip', 'For outdoor beds and casing layers, not the bucket.'],
  vermiculite: ['skip', 'For tub and casing mixes, not the bucket.'],
  gypsum: ['skip', 'An additive for other recipes; plain pellets don’t need it.'],
  canner: ['skip', 'Only needed to sterilize your own grain or supplemented blocks.'],
  'log-bit': ['skip', 'For outdoor logs.'],
  'log-wax': ['skip', 'For outdoor logs.'],
  'filter-bags': ['skip', 'Grain comes in its own bag, and the bucket replaces fruiting bags.'],
  'injection-bags': ['skip', 'Grain comes in its own bag, and the bucket replaces fruiting bags.'],
  sealer: ['skip', 'For sealing your own filter bags; the plan uses none.'],
  probe: ['skip', 'For a hot-water straw bath; boiling water over pellets needs no thermometer.'],
  'ph-meter': ['skip', 'Only for lime-treated straw; the plan doesn’t use lime.'],
  'ph-strips': ['skip', 'Only for lime-treated straw; the plan doesn’t use lime.'],
  'ph-buffers': ['skip', 'Only for a pH meter, which the plan doesn’t need.'],
  'ph-care': ['skip', 'Only for a pH meter, which the plan doesn’t need.'],
  'fruit-tote': ['optional', 'For small test bags in a holed tote, when you run a trial.'],
  tent: ['skip', 'A loose clear bag does the same job for one or two buckets.'],
  humidifier: ['skip', 'Tent equipment; the bag over the bucket holds the humidity.'],
  humidistat: ['skip', 'Tent equipment; the bag over the bucket holds the humidity.'],
  fan: ['skip', 'Tent equipment; the bucket’s holes and the bag’s slits give the air.'],
  duct: ['skip', 'Tent equipment.'],
  'carbon-dioxide': ['skip', 'Long stems and small caps already tell you the bucket wants more air.'],
  'drip-tray': ['skip', 'Tent equipment; a plain tray under the bucket catches its drips.'],
  timer: ['optional', 'For the light trial: an LED on a timer.'],
  'tent-kit': ['skip', 'An automated tent, far more than one or two buckets need.'],
  scale: ['optional', 'Weigh every pick in grams; buy one only if you don’t own a 1 g scale.'],
  dehydrator: ['optional', 'For drying a surplus harvest.'],
  'storage-bags': ['optional', 'For dried mushrooms, with a vacuum sealer you already own.']
};

