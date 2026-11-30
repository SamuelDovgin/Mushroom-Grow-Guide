export const sources = {
  florida: ['UF/IFAS · Growing mushrooms at home', 'https://gardeningsolutions.ifas.ufl.edu/plants/edibles/vegetables/growing-mushrooms-at-home/'],
  straw: ['UF/IFAS · DIY oyster mushroom guide (PDF)', 'https://ask.ifas.ufl.edu/publication/SS662/pdf'],
  cornell: ['Cornell Small Farms · Mycology 101', 'https://smallfarms.cornell.edu/resources/mycology-101/'],
  substrate: ['Cornell Small Farms · DIY mushroom substrates', 'https://smallfarms.cornell.edu/2025/04/the-science-of-diy-mushroom-substrates/'],
  bucket: ['UW–Madison Extension · Growing mushrooms in buckets', 'https://forestry.extension.wisc.edu/learn/grow-and-gather/mushrooms-in-buckets/'],
  utah: ['Utah State Extension · Beginner’s guide', 'https://extension.usu.edu/yardandgarden/research/a-beginners-guide-to-growing-mushrooms-at-home'],
  field: ['Field & Forest · Oyster Table Top Farm', 'https://fieldforest.net/oyster-table-top-farm/'],
  roots: ['Back to the Roots · Original Mushroom Grow Kit', 'https://backtotheroots.com/products/mushroom-grow-kit'],
  north: ['North Spore · Blue Oyster Spray & Grow', 'https://northspore.com/products/grow-your-own-oyster-mushrooms'],
  west: ['Far West Fungi · Mini-Farm grow kits', 'https://farwestfungi.com/products/mushroom-mini-farm-grow-kits'],
  pellet: ['Field & Forest · PoHu oyster pellet block kit', 'https://fieldforest.net/pohu-oyster-hardwood-pellet-block-kit/'],
  lion: ['Field & Forest · Lion’s Mane Table Top Farm', 'https://fieldforest.net/lions-mane-table-top-farm/'],
  second: ['North Spore · Fruiting block FAQ', 'https://northspore.com/pages/fruiting-block-kit-faq'],
  cook: ['Mushroom Council · Sautéed mushrooms', 'https://www.mushroomcouncil.com/recipes/simple-sauteed-mushrooms/'],
  recipes: ['Far West Fungi · Recipe library', 'https://farwestfungi.com/pages/mushroom-recipes'],
  reddit: ['r/mycology · Starting an indoor grow discussion', 'https://www.reddit.com/r/mycology/comments/1rwg55s/looking_for_starting_indoor_grow_advice/'],
  photo: ['Bernard Spragg. NZ · Oyster mushroom photograph (CC0)', 'https://commons.wikimedia.org/wiki/File:Pleurotus_ostreatus,_(26156491568).jpg']
};

export const modules = [
  ['start', 'Buying your first kit', [
    ['What is the easiest way to start growing mushrooms?', 'Buy a fully colonized, ready-to-fruit oyster kit.', 'The supplier has already prepared the substrate and grown mycelium through it. For your first batch, focus on getting that established culture to fruit. Use the kit instructions for opening, misting, and harvest.', ['florida', 'field']],
    ['What type of mushroom grow bag should I buy?', 'Look for “ready to fruit” or “fully colonized” on the listing.', 'A substrate bag contains prepared food. Grain spawn carries living mycelium used to inoculate substrate. Empty filter bags are containers. For a first countertop grow, buy the finished fruiting block.', ['florida', 'cornell']],
    ['Which mushrooms are easiest to grow?', 'Start with a grey, pearl, or blue oyster kit suited to your room.', 'Check the strain’s fruiting range on the listing. Lion’s mane makes a useful second grow because its fruiting body develops differently. Shiitake logs are a longer outdoor project.', ['utah', 'field', 'lion'], 'species'],
    ['Where can I purchase my first grow bag?', 'Compare complete kits by delivered price, room temperature, and included supplies.', 'Field & Forest offers a tabletop block, Back to the Roots has a lower listed entry price, and North Spore includes a mister with the blue oyster kit. Availability and the delivered total can change.', ['field', 'roots', 'north'], 'suppliers'],
    ['What can I learn from experienced growers?', 'Use grow reports to spot practical questions to ask before buying.', 'Look for reports with the same supplier, strain, room conditions, and time of year. Compare several experiences and follow the manufacturer’s directions for your specific kit.', ['reddit', 'florida']],
    ['When do multi-packs make sense?', 'Try one block first, then compare delivered cost per block.', 'Multi-packs make more sense after you know how many blocks you can fruit at once and how long unopened blocks can be stored. Divide the full checkout total by the number of blocks you expect to use.', ['west', 'pellet']],
    ['What should I buy on day one?', 'One ready-to-fruit kit and a mister if the kit needs one.', 'Use a washable tray and an existing kitchen scale if you have them. Add a thermometer if your space changes temperature during the day.', ['florida', 'north']]
  ]],
  ['fundamentals', 'How mushrooms grow', [
    ['What actually is a mushroom?', 'A mushroom is a fruiting body produced by a fungus.', 'The mycelium is a network of fungal threads growing through its food source. The visible fruiting body develops under favorable conditions and produces spores.', ['cornell']],
    ['Which terms should I know?', 'Start with substrate, spawn, colonization, pinning, and flush.', 'Substrate is the growing material. Spawn introduces mycelium. Colonization is when it spreads through substrate. Pins are young mushrooms. A flush is a wave of fruiting.', ['cornell', 'straw']],
    ['What does a mushroom’s life cycle look like?', 'Mycelium colonizes substrate, forms pins, and develops fruiting bodies.', 'Mature fruiting bodies release spores. Home growers usually start from an existing culture in a kit or purchased spawn and observe the fruiting portion of the cycle.', ['cornell']],
    ['What do culinary mushrooms grow on?', 'The substrate depends on the species and cultivation method.', 'Wood-decomposing species can use materials such as untreated hardwood, and oysters can also use straw. Choose substrate ingredients from a published protocol for the specific species.', ['substrate', 'straw']]
  ]],
  ['environment', 'Fruiting your first bag', [
    ['Where should I put my first kit?', 'Choose a washable spot with indirect light, room air, and a stable temperature.', 'Keep it out of direct sun and away from heating vents. Choose a spot you pass daily so you can catch new pins and changing cap shape.', ['florida', 'north']],
    ['What do I do when the kit arrives?', 'Read the supplier’s directions before opening or soaking the block.', 'Unbox it promptly, check its condition, and use the marked fruiting opening. Some kits call for a soak, others start with a small opening and misting. Record the activation date.', ['field', 'roots', 'north']],
    ['How long until the first harvest?', 'Plan for roughly one to three weeks after activating a ready-to-fruit oyster kit.', 'Check the kit’s own estimate. Field & Forest lists 10–21 days after removing its oyster kit from cold storage. Once pins appear, watch them daily. DIY batches also need time to colonize.', ['field', 'north', 'bucket'], 'calendar'],
    ['What temperature and humidity do I need?', 'Match temperature to the strain and keep the fruiting surface from drying.', 'A room humidity reading does not directly measure conditions at the cut in a bag. Follow kit-specific instructions for misting and use a thermometer at kit height to check the spot.', ['utah', 'field', 'north']],
    ['Why does fresh-air exchange matter?', 'Growing mushrooms release carbon dioxide and need air exchange.', 'Oysters can form long stems and small caps under insufficient fresh air. Use a ventilated spot without putting a fan directly on the kit, where it could dry the fruiting surface.', ['straw', 'cornell']],
    ['Do I need a grow light?', 'Most countertop oyster kits can use indirect room light.', 'Follow your species and kit directions. Bright direct sun can heat or dry the block. Lighting controls are mainly useful when you choose a dedicated indoor enclosure.', ['utah', 'north']]
  ]],
  ['harvest', 'Harvest and yield', [
    ['When should I pick oyster mushrooms?', 'Check daily once caps expand and pick near the maturity described by the kit.', 'Oyster cap margins start curled and tend to flatten as the mushrooms mature. Follow the supplier’s removal method, harvest the cluster together, and weigh it after trimming away substrate.', ['north', 'straw']],
    ['How many times can I harvest from one bag?', 'A block may produce several flushes, with yields changing between flushes.', 'Weigh each flush separately. Measure success against your total fresh harvest and delivered cost. Treat seller yield figures as potential yields.', ['field', 'second'], 'grows'],
    ['How do I try for a second flush?', 'Rest or rehydrate the block as specified by its supplier.', 'Rehydration and storage instructions vary. Check the block before trying again and record the date if you restart it. Retire a block with suspected contamination.', ['second', 'field']],
    ['Is growing cheaper than buying mushrooms?', 'Use what you actually spend and what you actually harvest.', 'Divide delivered cost by total marketable fresh pounds. Include supplies and energy if you want a full recurring cost. Try low and high yields to see how much the result can move.', ['field', 'cornell'], 'calculators']
  ]],
  ['recipes', 'DIY cultivation recipes', [
    ['Which DIY growing method should I try first?', 'An oyster bucket with purchased spawn is a good first DIY project.', 'Follow UW–Madison’s wood-chip method or UF/IFAS’s straw guide. Match the spawn and substrate to the chosen method. Learn basic fruiting with a kit before comparing DIY batches.', ['bucket', 'straw']],
    ['How do I grow oysters in a bucket?', 'Use the UW–Madison bucket protocol with clean hardwood chips and oyster spawn.', 'Plan for a food-grade bucket, appropriately sized fruiting holes, and a separately sourced bag of oyster spawn. Prepare the chips, layer the spawn, and monitor colonization as described in the extension guide. Expect a project measured in weeks.', ['bucket']],
    ['Can I make oyster blocks without a pressure cooker?', 'Use a documented low-tech pellet method built for oyster spawn.', 'The PoHu kit includes premeasured materials and instructions for eight blocks. At a $60 kit price that is $7.50 in kit materials per block before shipping and any failed batches.', ['pellet', 'substrate']],
    ['What is Master’s Mix?', 'It is a dry blend of equal weights hardwood and soy hulls.', 'Measure hardwood and soy hulls by dry weight, then add water for the target moisture your protocol specifies. Nutrient-rich supplemented mixes need an appropriate sterilization protocol and clean inoculation.', ['substrate'], 'calculators'],
    ['Where can I find published growing recipes?', 'Choose a complete guide from a university extension or the supplier of your spawn.', 'For each guide, note the species, substrate treatment, colonization signs, and fruiting instructions before purchasing. Keep the protocol consistent across your first batch.', ['bucket', 'straw', 'substrate', 'pellet']]
  ]],
  ['troubleshoot', 'Troubleshooting and sanitation', [
    ['What does healthy mycelium look like?', 'Many culinary strains form white mycelium. Color alone cannot confirm identity.', 'Unexpected spreading color, slime, or strong off odors warrant isolating the grow. Keep a suspect block closed, avoid sniffing it, and send photos to the supplier for guidance.', ['utah', 'second']],
    ['How do pasteurization and sterilization differ?', 'Pasteurization reduces microbes. Sterilization aims to eliminate viable microbial life.', 'The choice depends on substrate and recipe. Use the treatment specified by the published method, particularly when switching to nutrient-supplemented mixes.', ['straw', 'substrate']],
    ['Can I use an Instant Pot for mushroom substrate?', 'Choose a published low-tech method if you lack equipment specified by a sterilization protocol.', 'Electric multicooker settings, loads, and temperatures vary. Use your exact appliance manual for permitted operation and avoid substituting a generic kitchen cycle for a validated treatment.', ['bucket', 'substrate']],
    ['How do I prevent contamination?', 'Start with clean materials, clean hands, and a protocol matched to your substrate.', 'Clean and dry work surfaces, keep untreated material separate from prepared substrate, and minimize how long bags stay open during mixing. Start with a few batches to learn where problems appear.', ['utah', 'straw']],
    ['What if the kit is slow or the caps look odd?', 'Check activation date, strain temperature, moisture, and air exchange.', 'Long stems and small caps can suggest low fresh-air exchange. Dry edges can suggest drying. Change one condition at a time and keep photos. Ask the supplier to review a stalled kit or suspected contamination.', ['straw', 'second']]
  ]],
  ['equipment', 'Equipment and production', [
    ['What equipment is worth buying first?', 'Start with a kit, its mister if required, a tray, and a scale for logging.', 'Add a thermometer or humidity sensor to answer a specific growing question. Consider an enclosure only after measuring conditions across a few successful grows.', ['florida', 'cornell']],
    ['What does an automated grow setup control?', 'It manages humidity, air exchange, light, and sometimes temperature.', 'A small enclosure needs a way to exchange air and handle condensation. Place sensors near the actual crop, track changes, and keep the equipment accessible for cleaning.', ['cornell', 'utah']],
    ['How do I schedule a continuous harvest?', 'Stagger small starts and adjust from the dates you record.', 'Pick a manageable interval and note the activation, first pins, first harvest, and yield for each batch. Shift the next start after comparing the real results with your cooking schedule.', ['cornell', 'field'], 'calendar']
  ]],
  ['cooking', 'Kitchen and food safety', [
    ['What should I consider when growing indoors?', 'Use known culinary strains from a trusted supplier and keep the grow area clean and ventilated.', 'Harvest at the kit’s recommended maturity. Remove contaminated batches from your growing area and follow local guidance for disposing of spent blocks, especially when using nonnative species.', ['utah', 'florida']],
    ['How should I store my fresh harvest?', 'Refrigerate clean, dry mushrooms promptly in breathable packaging.', 'Trim away substrate before packing and keep moisture from collecting around the mushrooms. Cook them soon after harvest and discard mushrooms showing signs of spoilage.', ['utah', 'recipes']],
    ['How should I cook my first harvest?', 'Sauté oyster mushrooms in a wide pan, or slice and sear lion’s mane.', 'Cook in batches so the mushrooms brown. Use the harvest scaler for approximate amounts and season to taste.', ['cook', 'recipes'], 'cooking']
  ]],
  ['grows', 'Grow journal and planning', [
    ['What should I record for each grow?', 'Track batch name, strain, start date, method, cost, stage, and the weight of each flush.', 'Log environmental observations in notes. Calculate biological efficiency only when you know the initial dry substrate mass.', [], 'grows'],
    ['What should I do today?', 'Use the care checklist for the current stage of each active batch.', 'Check a colonizing batch for progress, a fruiting block for moisture and airflow, and a resting block against supplier instructions for its next flush.', ['cornell', 'second'], 'calendar'],
    ['Which method should I start with?', 'Choose a method based on your goal, indoor temperature, and budget.', 'For an easy start, choose a kit with strain-specific instructions. If you value lower recurring cost and have already fruited a block, try a published oyster bucket recipe.', ['florida', 'bucket'], 'finder']
  ]]
];

export const suppliers = [
  ['roots', 'Low listed kit price', '$19.99', 'Pearl oyster kit with a mister. The vendor advertises a harvest in about 10 days.'],
  ['field', 'Tabletop block', '$20 listed', 'Grey Dove, Italian, or PoHu oyster depending on supply. Seller lists 10–21 days after cold storage.'],
  ['north', 'Guided countertop kit', '$34.99', 'Blue oyster with an included mister. The seller advertises harvests in as little as seven days.'],
  ['west', 'Compare multi-packs', 'See current options', 'Choose a single kit or mix of kits. Compare the delivered cost per block and confirm storage requirements.']
];

export const species = [
  ['Grey or pearl oyster', 'Pleurotus ostreatus', 'A good first kit. Check the exact strain’s fruiting range.'],
  ['Blue oyster', 'Pleurotus ostreatus', 'A common countertop option. Look for a kit rated for your room temperature.'],
  ['Pink oyster', 'Pleurotus djamor', 'A warm-room option. Check the product’s temperature range before ordering.'],
  ['Lion’s mane', 'Hericium erinaceus', 'Try after an oyster kit. Look for clusters with developing teeth.'],
  ['Shiitake', 'Lentinula edodes', 'Available in indoor kits and as a longer outdoor hardwood-log project.'],
  ['Wine cap', 'Stropharia rugosoannulata', 'An outdoor wood-chip bed project with seasonal fruiting.']
];
