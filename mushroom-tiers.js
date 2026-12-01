import { link } from './tools.js';

const tiers = [
  ['S', 'First-grow favorites', 'The strongest combination of forgiving setup, dependable harvests, and kitchen value.'],
  ['A', 'Excellent with the right setup', 'Strong picks when your room, outdoor space, or starting block matches the mushroom.'],
  ['B', 'Worth growing next', 'Established methods and interesting harvests with a little more attention or patience.'],
  ['C', 'Specialized grows', 'Established crops that usually need a more involved substrate, environment, or fruiting method.'],
  ['D', 'Hobby experiments', 'Can fruit in cultivation, but home harvests can be inconsistent or hard to time.'],
  ['E', 'Specialist projects', 'Documented growing methods require unusual conditions, partners, or long timelines.'],
  ['F', 'Low priority for home growing', 'Primarily wild-sourced, or deliberately ranked down because of ecological risk.']
];

// Each entry: name, scientific name, setup, cultivation status, flavor, productivity, reason, references.
const mushrooms = {
  S: [
    ['Blue oyster', 'Pleurotus ostreatus · blue cultivars', 'Indoor', 'Easy · Kit, pellet bucket or bag, often cool-preferring',
      'Savory and meaty with a firmer bite. The blue color is strongest on young caps.', 'High under suitable temperatures and airflow. Stuffy conditions can leave long stems and small caps.',
      'The guide’s pick for a room that runs 55–75 °F, grown in a pellet bucket: a strong first choice for cooler indoor spaces, and its culture banks in the fridge. A ready-to-fruit kit is the simplest entry point; ‘Harbor Blue’ is the strain to buy as a culture.', ['north', 'tierOysters', 'ncat']],
    ['Grey / pearl oyster', 'Pleurotus ostreatus · includes Grey Dove', 'Indoor', 'Easy · Ready-to-fruit block or DIY bucket',
      'Mild, savory, and tender. Browns well in a skillet.', 'High relative to most simple home setups. Fast clusters, with later flushes generally smaller.',
      'An excellent all-around first grow, handled the same way as blue. Easy to source and forgiving on several substrates when the strain matches your room.', ['tierBasics', 'tierOysters', 'bucket']],
    ['Phoenix / Italian oyster', 'Pleurotus pulmonarius', 'Indoor', 'Easy · Kit or DIY bucket, often warmer-fruiting',
      'Mild and light, with delicate caps that crisp at the edges.', 'High under suitable conditions. Vigorous strains can crop well on straw.',
      'A good alternative to blue oyster when the growing room is warmer. Check the temperature range for the strain on sale.', ['tierOysters', 'field', 'strawhtml']]
  ],
  A: [
    ['PoHu oyster', 'Pleurotus ostreatus · PoHu strain', 'Indoor', 'Easy · Kit or supplier-specified pellet block',
      'Mild, savory oyster flavor with tender pale caps.', 'High potential on its recommended substrate. Compare harvests by batch and flush.',
      'A good first DIY block option when you can buy a proven strain and follow its matching instructions.', ['pellet', 'tierOysters']],
    ['Pink oyster', 'Pleurotus djamor', 'Indoor', 'Easy in warm conditions · Ready-to-fruit block or straw',
      'Savory and chewy. Its vivid pink fades with cooking.', 'Often fast and productive in warmth. Delicate clusters have a short postharvest life.',
      'Choose it for a warm room and a colorful project if you can cook the harvest promptly.', ['tierOysters', 'tierSheets']],
    ['Lion’s mane', 'Hericium erinaceus', 'Indoor', 'Easy with a kit · Standard supplemented hardwood blocks',
      'Delicate and slightly sweet, with a texture often compared to crab or lobster.', 'Moderate to good on a suitable block. Humidity and fresh air affect cluster shape and quality.',
      'An excellent second kit or a first for someone who wants a distinctive texture. More sensitive to drying than most oyster kits.', ['lion', 'ncat', 'tierSurvey']],
    ['Shiitake', 'Lentinula edodes', 'Indoor · Outdoor', 'Standard · Mature fruiting block or hardwood logs',
      'Deep umami, earthy aroma, and chewy caps. Good dried as well as fresh.', 'Reliable with an established strain. Blocks need time to mature, while suitable logs can crop over several seasons.',
      'One of Cornell’s beginner picks and the most commonly grown species in its grower survey. Choose a mature block for speed or logs for repeat seasonal harvests.', ['tierBasics', 'tierOutdoor', 'tierSurvey']],
    ['Wine cap / king stropharia', 'Stropharia rugosoannulata', 'Outdoor', 'Easy outdoors · Wood-chip bed',
      'Young caps have a mild, earthy flavor and firm texture.', 'Can produce large flushes after establishment. Timing depends on weather and the bed.',
      'The best first garden bed pick here. Low equipment needs make sense if you have a suitable outdoor space and can wait for seasonal fruiting.', ['tierBasics', 'tierOutdoor', 'tierBeds']]
  ],
  B: [
    ['King oyster / king trumpet', 'Pleurotus eryngii', 'Indoor', 'Standard · Controlled hardwood fruiting block',
      'Mild and deeply savory when browned. Thick stems stay firm and work well sliced into “scallops.”', 'Good under controlled conditions. Often fewer, heavier mushrooms than fan oysters.',
      'One of the best choices for texture. Fruiting conditions and block setup matter more than with a pearl oyster bucket.', ['tierOysters', 'ncat', 'tierSurvey']],
    ['Elm oyster', 'Hypsizygus ulmarius', 'Indoor', 'Established · Commercial strains and documented bag cultivation',
      'Mild and pleasantly firm, with large pale caps.', 'Can be productive on a proven substrate. Trials show that substrate choice affects the harvest.',
      'Worth trying after a fan oyster for its larger caps. The common name includes “oyster,” but it belongs to a different genus.', ['tierElm']],
    ['Black pearl king oyster', 'Pleurotus hybrid · sold as Black Pearl King', 'Indoor', 'Standard with a prepared block · Supplier protocol varies',
      'Savory brown caps and a firm stem between a fan oyster and a king trumpet.', 'Good potential on a proven block. Shape and usable stem size depend on fruiting conditions.',
      'An interesting follow-up to blue oysters. Buy by verified strain name and use that supplier’s instructions.', ['tierOysters', 'tierSupplier']],
    ['Chestnut mushroom', 'Pholiota adiposa · cultivated chestnut', 'Indoor', 'Standard · Supplemented hardwood block',
      'Nutty and earthy, with crisp clusters and pleasantly chewy stems.', 'Moderate. Blocks may need more patience to pin than fast oysters.',
      'A good next step if texture matters. The scaly caps also make it one of the more visually distinctive blocks.', ['ncat', 'tierSheets', 'tierSurvey']],
    ['Pioppino / black poplar', 'Cyclocybe aegerita · also Agrocybe aegerita', 'Indoor', 'Standard · Hardwood block or prepared kit',
      'Earthy and nutty with firm stems. Especially good in pasta and risotto.', 'Moderate. Established indoor crop, with yield depending on the block and fruiting conditions.',
      'A strong cooking pick after an oyster kit, particularly if you can manage humidity while clusters form.', ['ncat', 'tierSheets', 'tierSurvey']],
    ['Almond agaricus', 'Agaricus subrufescens · often sold as A. blazei', 'Outdoor', 'Established · Warm compost bed',
      'Distinct almond aroma with a mild, savory base.', 'Seasonal and variable. Can be productive in suitable warm beds with adequate moisture.',
      'An interesting second outdoor project with a different flavor and substrate from wine cap. Choose it for a warm season.', ['tierAlmond', 'tierOutdoor']],
    ['Bear’s head tooth / comb tooth', 'Hericium americanum', 'Indoor · Outdoor', 'Established specialty · Hardwood block or logs',
      'Mild and tender with a seafood-like texture similar to lion’s mane.', 'Variable with strain and setup. Use a proven block when comparing to lion’s mane.',
      'Worth trying after lion’s mane for its branching clusters and similar culinary uses.', ['tierHericium', 'tierSurvey']],
    ['Coral tooth', 'Hericium coralloides', 'Indoor · Outdoor', 'Established specialty · Proven hardwood strain',
      'Delicate, mild, and tender. Fine branches give it a different texture from lion’s mane.', 'Variable. Small branching clusters offer less predictable usable weight across strains.',
      'A visually interesting second Hericium grow. Look for a supplier with specific fruiting directions.', ['tierHericium', 'tierSurvey']]
  ],
  C: [
    ['Nameko', 'Pholiota microspora · also P. nameko', 'Indoor · Outdoor', 'Established · Hardwood blocks or logs',
      'Earthy, with a naturally glossy coating that helps thicken soup.', 'Moderate in a suitable setup. Outdoor logs are seasonal and slower to start.',
      'Especially worthwhile for soups and miso. Choose a matched strain and method rather than reusing an oyster setup.', ['tierOutdoor', 'tierSheets', 'tierTech']],
    ['Button / cremini / portobello', 'Agaricus bisporus · related market forms', 'Indoor', 'Standard commercial crop · Prepared compost and casing',
      'White buttons are mild. Brown cremini and larger mature portobellos offer an earthier, meatier bite.', 'High in commercial systems. Consistent indoor production depends on compost and casing management.',
      'Use a prepared kit if you want to try it. Starting from scratch requires more substrate work than an oyster bucket.', ['psu', 'tierTari']],
    ['Brown and white beech / buna-shimeji', 'Hypsizygus marmoreus', 'Indoor', 'Standard commercial crop · Controlled block or bottle',
      'Mildly nutty after cooking with firm, crisp stems.', 'Good in optimized production. Longer cultivation cycles tie up space in small setups.',
      'Great stir-fry texture if you can source a ready-to-fruit block. A slower from-scratch project than oysters.', ['tierTech']],
    ['Enoki', 'Flammulina filiformis · cultivated Asian enoki', 'Indoor', 'Standard commercial crop · Cool, controlled fruiting',
      'Mild and lightly sweet, with slender stems that keep a little crunch when cooked.', 'Good in optimized bottle systems. Harvest form and usable weight depend on conditions.',
      'A fun specialist grow. Producing the long, pale supermarket form takes more environmental control than a basic kit.', ['tierTech', 'ncat']],
    ['Wood ear', 'Auricularia spp. · cultivated wood ears', 'Indoor · Outdoor', 'Standard commercial crop · Wood-based substrate',
      'Mild flavor. The springy crunch is the main reason to grow it.', 'Productive on a compatible substrate, with performance varying by species and strain.',
      'Useful if you cook soups or stir-fries often. Buy an identified culinary strain since the market name covers multiple species.', ['tierTech']],
    ['Maitake / hen of the woods', 'Grifola frondosa', 'Indoor · Outdoor', 'Established · Specialized hardwood blocks or suitable logs',
      'Rich, woodsy umami. Thin fronds crisp beautifully when roasted.', 'Variable at home. Commercial methods exist, but fruiting and timing are less forgiving than oysters.',
      'Excellent flavor and striking fronds make it worth trying once you have a reliable fruiting setup.', ['ncat', 'tierEcology', 'tierSurvey']],
    ['Milky mushroom', 'Calocybe indica', 'Indoor', 'Standard in warm climates · Straw and casing',
      'Mild and firm, with thick white stems that hold up in cooking.', 'Good in warm systems with a suitable casing and strain. Cooler rooms are a poor fit.',
      'A practical option in tropical heat, particularly if pink oyster is already working for you and you want a firmer mushroom.', ['tierMilky']],
    ['Paddy straw mushroom', 'Volvariella volvacea', 'Indoor · Outdoor', 'Standard in warm climates · Warm straw-based grow',
      'Mild and earthy with a soft, meaty texture at the egg stage.', 'Fast in tropical conditions, but highly dependent on warmth and quick harvest timing.',
      'A useful crop in a consistently hot climate. Harder to fit into a temperate home and best used promptly.', ['tierTech', 'tierTari']],
    ['Turkey tail', 'Trametes versicolor', 'Outdoor', 'Established for logs · Specialty grow',
      'Woody and leathery. Commonly simmered for an earthy infusion.', 'Can cover compatible logs with many small brackets. Fresh weight measures a different product from an oyster harvest.',
      'Worth growing for its banded appearance or as a log project. A poor choice for a meal-sized harvest.', ['tierTurkey', 'tierSheets']],
    ['Reishi / lingzhi', 'Ganoderma spp. · verify the supplier’s species', 'Indoor · Outdoor', 'Established specialty · Hardwood-supported blocks or logs',
      'Bitter and woody. Generally used for infusions.', 'Can produce conspicuous antlers or conks over a longer cycle. Usable dry weight varies by strain and form.',
      'An interesting shape and color project with existing grow instructions. Choose a gourmet species if your goal is cooking dinner.', ['tierSheets', 'ncat']]
  ],
  D: [
    ['Wood blewit', 'Collybia nuda · also Clitocybe / Lepista nuda', 'Outdoor', 'Possible · Temperamental compost or litter bed',
      'Earthy and aromatic with a tender cap.', 'Unpredictable in garden beds. Fruiting depends on the bed material and weather.',
      'Try it as an experimental bed once wine cap works. Its lavender color is a draw, but it ranks low for dependable harvests.', ['tierBeds', 'tierTari']],
    ['Shaggy mane', 'Coprinus comatus', 'Indoor · Outdoor', 'Documented · Compost, with a very short harvest window',
      'Young caps are mild and delicate.', 'A crop can be produced, but caps deteriorate rapidly, reducing the usable harvest if you miss the window.',
      'An interesting short-lived crop for someone who can monitor and cook it promptly. A poor first choice for storing or sharing later.', ['tierTari']],
    ['Chicken of the woods', 'Laetiporus sulphureus · other Laetiporus vary', 'Indoor · Outdoor', 'Documented · Strain-specific artificial substrates or wood',
      'Young tissue has a dense, fibrous bite reminiscent of chicken.', 'Variable at home even though controlled fruiting has been demonstrated.',
      'A high-interest kitchen mushroom with less predictable home results. Try only with a supplier that documents the exact strain and method.', ['tierChicken', 'tierSurvey']],
    ['Scarlet caterpillar fungus / cultivated cordyceps', 'Cordyceps militaris', 'Indoor', 'Established specialty · Controlled solid-substrate containers',
      'Mild and earthy. Typically used in small quantities in broth or tea.', 'Strain-dependent, with small fruiting bodies. Fresh weights are a poor comparison to bulk oyster crops.',
      'A striking orange hobby grow if you are interested in the organism or small culinary uses. Less rewarding for dinner-sized harvests.', ['tierCordyceps', 'tierEcology']],
    ['Bailinggu / white king oyster', 'Pleurotus tuoliensis', 'Indoor', 'Commercial specialty · Long maturation and controlled fruiting',
      'Mild and savory, with dense white flesh suited to thick slices.', 'Can produce sizeable fruiting bodies. Research describes unstable yields and a longer cycle.',
      'A worthwhile specialty pick for king oyster fans who can get a verified strain with instructions.', ['tierBailinggu']],
    ['Giant mushroom', 'Macrocybe gigantea', 'Indoor', 'Documented specialty · Warm compost cultivation',
      'Mild mushroom flavor and a thick, meaty texture.', 'Large individual mushrooms are possible. Output depends on the growing conditions and strain.',
      'Interesting for the size alone, but less approachable than other warm-weather choices such as pink oyster or milky mushroom.', ['tierGiant']]
  ],
  E: [
    ['Black morels', 'Morchella spp. · including M. importuna', 'Specialist', 'Advanced · Documented field cultivation with selected species',
      'Nutty, earthy, and aromatic, with a honeycomb texture.', 'Highly variable across sites and seasons. A bed can produce little or nothing.',
      'Excellent flavor makes this an appealing experiment, but published field trials and specialized methods put it well beyond a first backyard grow.', ['tierMorel', 'tierBeds']],
    ['Blushing morel', 'Morchella rufobrunnea', 'Specialist', 'Advanced · Documented indoor production',
      'Earthy and savory with the hollow, honeycombed texture of a true morel.', 'Research confirms indoor fruiting, but there is no dependable harvest estimate for a home setup.',
      'A fascinating indoor research crop. Choose a tried kit species if you want repeatable harvests.', ['tierIndoorMorel']],
    ['Cauliflower mushroom', 'Sparassis spp. · including S. crispa', 'Specialist', 'Established specialty · Strain-specific controlled cultivation',
      'Mild and nutty with ruffled, springy folds that hold sauce.', 'Documented fruiting on matched substrates. Home yields vary with species and method.',
      'Unusual enough to be worth a specialist grow. Check that the culture and protocol refer to the same species.', ['tierCauliflower']],
    ['Snow fungus / silver ear', 'Tremella fuciformis', 'Specialist', 'Specialized commercial crop · Paired culture',
      'Very mild, with a slippery, gelatinous crunch. Used in sweet soups and savory dishes.', 'Commercial crops are feasible with a compatible partner fungus. Poor odds for a generic single-species kit.',
      'A distinctive culinary texture with an unusual two-organism system. Grow it only if you want that specialist project.', ['tierSnow']],
    ['Périgord black truffle', 'Tuber melanosporum', 'Specialist', 'Orchard cultivation · Inoculated host trees and suitable soil',
      'Intense earthy fragrance with savory, sometimes cocoa-like notes.', 'Multi-year wait with orchard-dependent or zero yields.',
      'A proven specialty orchard crop and prized ingredient. The land, time, and host-tree requirements make it a poor home mushroom project.', ['tierTruffle', 'tierEcology']]
  ],
  F: [
    ['Golden / yellow oyster', 'Pleurotus citrinopileatus', 'Indoor', 'Easy to fruit · Avoid home growing where invasive',
      'Delicate and savory, with bright yellow caps that fade when cooked.', 'Can produce vigorous clusters in controlled cultivation.',
      'Ranks low because research documents harm to native fungal communities as it spreads in North America. Choose a locally appropriate oyster and avoid spreading golden oyster outdoors.', ['tierGold', 'tierOysters']],
    ['Chanterelles', 'Cantharellus spp.', 'Specialist', 'Primarily wild-sourced · Live-tree association',
      'Fruity, often apricot-like aroma, with a delicate peppery edge.', 'No dependable home harvest to plan around.',
      'Outstanding flavor and a poor candidate for a home kit. Its association with living roots makes cultivation a different project from growing oysters.', ['tierChanterelle', 'tierEcology']],
    ['Porcini / king boletes', 'Boletus edulis group', 'Specialist', 'Primarily wild-sourced · Live-tree association',
      'Deeply savory and nutty, especially when dried.', 'No dependable home harvest to plan around.',
      'A top cooking mushroom and a poor choice for a bag or bucket grow. Its root partnership and soil ecology are major barriers.', ['tierEcology']],
    ['Matsutake', 'Tricholoma matsutake and regional relatives', 'Specialist', 'Primarily wild-sourced · Live-tree association',
      'Distinctive spicy, pine-like aroma and firm flesh.', 'No dependable home harvest to plan around.',
      'Highly interesting as an ingredient, but reliably recreating its forest conditions is beyond ordinary home cultivation.', ['tierMatsutake', 'tierEcology']]
  ]
};

// How each mushroom fruits and what it takes from a purchased culture, keyed by profile name:
// [how to fruit it, starting from a culture (optional), extra source keys].
const fruiting = {
  'Blue oyster': ['From the sides. Pack spawned pellets into a 5-gallon bucket drilled with ¼-inch holes, keep a loose clear bag over it and mist under the bag twice a day; the mushrooms grow out of the holes. A bag with 1-inch X’s cut around it works too. Field & Forest lists its Blue Oyster at 55–65 °F; North Spore’s ‘Harbor Blue’ fruits best cool and still performs in warmer months.',
    'The easiest route from a syringe: inject a sterile grain bag, then layer it with plain hardwood pellets hydrated with boiling water. Nothing needs pressure-sterilizing, and the culture banks in the fridge.', ['harborBlue', 'ffBlueGrain', 'bucket', 'ffOysterBlocks']],
  'Grey / pearl oyster': ['The same as blue: holes in a bucket or X’s in a bag, humid air and plenty of fresh air. Field & Forest lists Grey Dove at 55–68 °F, and PoHu, the most productive oyster it has tested, at 55–85 °F.',
    'The same pellet route as blue oyster. Banks in the fridge.', ['ffGreyDove', 'ffPohuGrain', 'ffOysterBlocks']],
  'Phoenix / Italian oyster': ['From the sides like other oysters: holes in a bucket or X’s in a bag. Field & Forest fruits its Italian oyster blocks at 55–70 °F and lists 50–70 °F for the strain; research puts the species’ best fruiting at 20–25 °C. Check the range of the strain you buy.',
    'The same pellet route as blue oyster. Banks in the fridge.', ['ffItalian', 'ffOysterBlocks', 'pleurotusFactors']],
  'PoHu oyster': ['From holes in a bucket or X’s in a bag, in a humid spot. Field & Forest lists 55–85 °F and calls it the most productive oyster it has tested. Pick clusters early and gently, because the caps are fragile.',
    'Sold as grain spawn rather than a syringe: spawn a pellet bucket straight from the bag, and plate two or three kernels to bank it. Banks in the fridge.', ['ffPohuGrain']],
  'Pink oyster': ['From holes in a bucket or X’s in a bag, in warmth: Field & Forest fruits its blocks at 68–85 °F. Cook the harvest the day you pick it.',
    'The same pellet route, but never refrigerate the culture: bank it at room temperature.', ['ffOysterBlocks', 'oysterStorage']],
  'Lion’s mane': ['From the sides, with the same X pattern as oysters and the block standing upside down; spines hang from each cut. Field & Forest fruits it at 55–65 °F and 70–80% humidity. It dries out easily.',
    'Field & Forest recommends sterilized sawdust or pellets and gives a 20% spawn rate for substrate that isn’t sterilized. On oak pellets with nothing added, it averaged about 271 g per bag in an Oregon farm trial’s first flush. Banks in the fridge.', ['ffLionBlocks', 'ffLionGrain', 'pelletTrial']],
  'Shiitake': ['Out of the bag: chill the mature block for 24 hours, take it out of the bag and fruit it at 60–68 °F and 80–90% humidity. Hardwood logs outdoors are the slower, multi-season route.',
    'Needs sterilized, supplemented sawdust and a long incubation: Field & Forest’s LE3790 block strain does best at 16 weeks. Buy a ready-to-fruit block, or use logs.', ['ffShiitakeBlocks', 'ffShiitakeGrain']],
  'Wine cap / king stropharia': ['Outdoors in a wood-chip bed; the weather sets the timing.', 'Start the bed with sawdust spawn rather than a syringe.', []],
  'King oyster / king trumpet': ['From the top. Keep the bag closed until pins are ½–1 inch tall, then cut the top off, leaving 6 inches of sides. It only pins below 62 °F, wants 65% humidity or less and 10 or more hours of light, and usually fruits once.',
    'Needs sterilized, supplemented sawdust: buy sterile bags or use a 15 psi canner. Field & Forest calls it more difficult than other oysters.', ['ffKingBlocks', 'ffKingGrain']],
  'Elm oyster': ['Bag cultivation is documented, and substrate choice changed the harvest in trials. Follow the strain seller’s fruiting directions.',
    'Use the substrate the seller specifies, and check its storage advice before banking it.', []],
  'Black pearl king oyster': ['From the top: cut the bag off above the filter patch, leaving a 6-inch collar. It needs 50–62 °F and 85–95% humidity, so it suits a cool season.',
    'Prefers sterilized, supplemented sawdust: buy sterile bags or use a canner.', ['ffPearlBlocks']],
  'Chestnut mushroom': ['One large diagonal slash across the front of the block, at 55–65 °F and 70–85% humidity. Pins can take 12–28 days.',
    'Needs a sterilized substrate mix. Its mycelium is fine and wispy rather than thick and white.', ['ffChestnutBlocks']],
  'Pioppino / black poplar': ['From the top, inside the closed bag: keep it sealed until pins are 2 inches tall, then cut the top of the bag off. Field & Forest fruits it at 60–72 °F and 60% humidity or more. It is one of the species a one-box tub suits.',
    'Needs supplemented hardwood: buy sterile bags or use a canner.', ['ffPioppinoBlocks', 'ffPioppinoGrain']],
  'Almond agaricus': ['Outdoors in a warm compost bed during the warm season.', 'Its cultures can’t be refrigerated, so bank it at room temperature.', ['oysterStorage']],
  'Bear’s head tooth / comb tooth': ['Grown like lion’s mane, on hardwood blocks or logs. Follow the supplier’s fruiting directions.', 'A sterile supplemented block, or logs.', []],
  'Coral tooth': ['Grown like lion’s mane. Look for a supplier with specific fruiting directions.', 'A sterile supplemented block, or logs.', []],
  'Nameko': ['On hardwood blocks or logs with a matched strain and method, not an oyster setup.', 'Follow the strain supplier’s protocol.', []],
  'Button / cremini / portobello': ['On prepared compost under a casing layer.', 'Buy a prepared kit; it isn’t a syringe-and-pellets crop.', []],
  'Brown and white beech / buna-shimeji': ['In controlled blocks or bottles, over a long cycle.', 'Buy a ready-to-fruit block.', []],
  'Enoki': ['Cool, controlled bottle or block fruiting. The long, pale supermarket form takes tight environmental control.', 'A specialist project.', []],
  'Wood ear': ['On a wood-based substrate in humid conditions.', 'Buy an identified culinary strain.', []],
  'Maitake / hen of the woods': ['Field & Forest incubates its block strain for 6–8 weeks and fruits it below 68 °F, with precise environmental control.', 'A sterilized block; a project for after oysters.', ['ffMaitakeGrain']],
  'Milky mushroom': ['On straw under a casing layer, in sustained warmth.', 'A warm-climate crop.', []],
  'Paddy straw mushroom': ['In warm straw beds, harvested at the egg stage.', 'A hot-climate crop.', []],
  'Turkey tail': ['On outdoor logs.', 'Plug spawn into logs.', []],
  'Reishi / lingzhi': ['Warm and humid: Field & Forest lists its red reishi block strain at 65–80 °F or more.', 'Sterilized hardwood blocks, or logs.', ['ffReishiGrain']],
  'Wood blewit': ['In an experimental compost or leaf-litter bed outdoors.'],
  'Shaggy mane': ['In a compost bed. Harvest quickly, before the caps deteriorate.'],
  'Chicken of the woods': ['On strain-specific artificial substrates or wood. Fruiting at home is inconsistent.'],
  'Scarlet caterpillar fungus / cultivated cordyceps': ['In controlled solid-substrate containers.'],
  'Bailinggu / white king oyster': ['After a long maturation, under controlled fruiting conditions.'],
  'Giant mushroom': ['In warm compost cultivation.'],
  'Black morels': ['In outdoor field beds. Harvests vary widely between sites and seasons.'],
  'Blushing morel': ['In indoor research systems so far.'],
  'Cauliflower mushroom': ['In strain-specific controlled cultivation on a matched substrate.'],
  'Snow fungus / silver ear': ['Only alongside a compatible partner fungus.'],
  'Périgord black truffle': ['From inoculated host trees in a suitable orchard.'],
  'Golden / yellow oyster': ['It fruits as easily as other oysters, which is the problem: it is invasive in North America. Don’t grow it.'],
  'Chanterelles': ['Not at home: it needs living tree roots.'],
  'Porcini / king boletes': ['Not at home: it needs living tree roots.'],
  'Matsutake': ['Not at home: it needs living tree roots.']
};

// [mushroom, tier, fruits from, how to open it, fruiting range, route from a syringe, fridge bank]
const glance = [
  ['Blue oyster', 'S', 'Sides', 'Holes in a bucket, or X’s in a bag', '55–65 °F', 'Pellets and boiling water', 'Yes'],
  ['Grey / pearl oyster', 'S', 'Sides', 'Holes in a bucket, or X’s in a bag', '55–68 °F (Grey Dove)', 'Pellets and boiling water', 'Yes'],
  ['Phoenix / Italian oyster', 'S', 'Sides', 'Holes in a bucket, or X’s in a bag', '50–70 °F', 'Pellets and boiling water', 'Yes'],
  ['PoHu oyster', 'A', 'Sides', 'Holes in a bucket, or X’s in a bag', '55–85 °F', 'Grain spawn into pellets', 'Yes'],
  ['Pink oyster', 'A', 'Sides', 'Holes in a bucket, or X’s in a bag', '68–85 °F', 'Pellets and boiling water', 'No: room temperature'],
  ['Lion’s mane', 'A', 'Sides', 'X’s, block upside down', '55–65 °F', 'Sterile bag, or pellets at 20% spawn', 'Yes'],
  ['Shiitake', 'A', 'Whole block', 'Chill 24 hours, remove the bag', '60–68 °F', 'Sterile bag, then months', 'Yes'],
  ['King oyster / king trumpet', 'B', 'Top', 'Cut the top off once pins form', '50–62 °F', 'Sterile bag', 'Yes'],
  ['Black pearl king oyster', 'B', 'Top', 'Leave a 6-inch collar', '50–62 °F', 'Sterile bag', 'Yes'],
  ['Chestnut mushroom', 'B', 'Front', 'One diagonal slash', '55–65 °F', 'Sterile bag', 'Yes'],
  ['Pioppino / black poplar', 'B', 'Top', 'Closed until 2-inch pins', '60–72 °F', 'Sterile bag', 'Yes']
];

const total = Object.values(mushrooms).flat().length;
const searchText = text => text.toLowerCase().replace(/[’']/g, '');

export function mushroomTierPage() {
  return `
    <section class="panel tier-overview">
      <h2>What should I grow first?</h2>
      <div class="tier-picks">
        <p><strong>Best first indoor grow</strong> Blue oyster, strain ‘Harbor Blue’, on plain hardwood pellets in a 5-gallon bucket with holes. Grey or pearl oyster handles the same way, and PoHu covers a warm summer room. <a href="#grow-methods/strain">Where to buy it</a></p>
        <p><strong>Best first outdoor grow</strong> Wine cap in a wood-chip bed. Choose shiitake for a longer-term log project.</p>
        <p><strong>Best next kit for flavor or texture</strong> Try lion’s mane for a seafood-like bite, shiitake for umami, or king oyster for firm stems.</p>
      </div>
      <p>Cornell recommends oysters, shiitake, and wine caps as accessible starting points. Shiitake led its specialty grower survey, with oysters and lion’s mane also popular. ${link('tierBasics')} · ${link('tierSurvey')}</p>
      <details>
        <summary>How the tiers were chosen</summary>
        <p>These S–F tiers are editorial judgments for a typical home grower. Likelihood of fruiting and beginner friendliness carry the most weight, followed by usable harvest, flavor, and novelty. Each profile also says how the mushroom fruits and what it takes to start it from a purchased culture with this guide’s beginner setup: an Instant Pot, a still-air box and no pressure canner. Ease assumes the setup listed. Commercially standard crops may still be hard at home, and climate or an ecological constraint can move a variety down the list.</p>
        <p>Productivity descriptions are qualitative. Strain, substrate, equipment, and harvest timing vary too much for a single comparable yield number across kits, beds, logs, and orchards. Flavor notes describe typical impressions. The guide covers culinary varieties and named strains, with a few specialty and wild market mushrooms for comparison.</p>
      </details>
    </section>
    <section class="panel tier-glance" id="mushroom-tiers/fruiting">
      <h2>How the beginner species fruit</h2>
      <p class="muted">Indoor species you could start from a purchased culture, with where each one fruits from and how to open the block. Side-fruiting species suit a bucket with holes or a bag with cuts; top-fruiting ones are the few a one-box tub suits.</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="How the beginner species fruit">
        <table class="oyster-table oyster-table-wide"><caption>Fruiting at a glance</caption>
          <thead><tr><th scope="col">Mushroom</th><th scope="col">Tier</th><th scope="col">Fruits from</th><th scope="col">Open the block</th><th scope="col">Fruiting range</th><th scope="col">From a syringe</th><th scope="col">Banks in the fridge</th></tr></thead>
          <tbody>${glance.map(([name, tier, where, open, range, route, fridge], index) => `<tr${index === 0 ? ' class="is-pick"' : ''}><th scope="row">${name}</th><td><span class="tier-letter tier-letter-sm" data-tier="${tier}">${tier}</span></td><td>${where}</td><td>${open}</td><td>${range}</td><td>${route}</td><td>${fridge}</td></tr>`).join('')}</tbody>
        </table></div>
      <p class="help">Ranges are the sellers’ own block and strain settings, mostly Field & Forest’s. “Sterile bag” means a bought sterile supplemented bag or a 15 psi canner. North Spore’s storage guidance rules out refrigerating pink oyster and almond agaricus cultures. <a href="#grow-methods/fruiting">Compare fruiting setups</a></p>
      <p class="help">Sources · ${['ffOysterBlocks', 'ffLionBlocks', 'ffShiitakeBlocks', 'ffKingBlocks', 'ffPearlBlocks', 'ffChestnutBlocks', 'ffPioppinoBlocks', 'ffBlueGrain', 'ffGreyDove', 'ffItalian', 'ffPohuGrain', 'oysterStorage'].map(link).join(' · ')}</p>
    </section>
    <form class="tier-filters" data-tier-filters role="search" aria-label="Filter mushroom profiles">
      <div class="fields">
        <label>Find a mushroom <input name="mushroom" type="search" placeholder="Name, flavor, or growing method"></label>
        <label>Growing setup <select name="setup"><option value="">All setups</option><option>Indoor</option><option>Outdoor</option><option>Specialist</option></select></label>
      </div>
    </form>
    <div class="tier-controls">
      <p class="help" data-tier-count role="status">${total} of ${total} profiles</p>
      <nav aria-label="Jump to a tier">${tiers.map(([tier]) => `<a class="chip" href="#mushroom-tiers/${tier}">Tier ${tier}</a>`).join('')}</nav>
    </div>
    <p class="panel" data-tier-empty hidden>No matches. Try a different name, flavor, or setup.</p>
    ${tiers.map(([tier, title, description]) => `
      <section class="block tier-section" id="mushroom-tiers/${tier}" data-tier-section>
        <h2 tabindex="-1"><span class="tier-letter" data-tier="${tier}">${tier}</span> ${title}</h2>
        <p class="muted">${description}</p>
        <div class="tier-profiles">
          ${mushrooms[tier].map(([name, scientific, setup, cultivation, flavor, productivity, reason, references]) => `
            <details class="card tier-profile" data-tier-profile data-setup="${setup}">
              <summary><h3>${name}</h3><p class="help"><i>${scientific}</i> · ${cultivation.split(' · ')[0]}</p></summary>
              <div class="card-body">
                <dl class="tier-facts">
                  <div><dt>Cultivation</dt><dd>${cultivation}</dd></div>
                  <div><dt>Flavor and texture</dt><dd>${flavor}</dd></div>
                  <div><dt>Productivity</dt><dd>${productivity}</dd></div>
                  <div><dt>Why tier ${tier}?</dt><dd>${reason}</dd></div>
                  ${fruiting[name] ? `<div class="tier-fruit"><dt>How to fruit it</dt><dd>${fruiting[name][0]}</dd></div>` : ''}
                  ${fruiting[name]?.[1] ? `<div class="tier-fruit"><dt>Starting from a culture</dt><dd>${fruiting[name][1]}</dd></div>` : ''}
                </dl>
                <p class="help">Sources · ${[...new Set([...references, ...(fruiting[name]?.[2] ?? [])])].map(link).join(' · ')}</p>
              </div>
            </details>
          `).join('')}
        </div>
      </section>
    `).join('')}`;
}

export function filterMushroomTiers(form) {
  const words = searchText(form.elements.mushroom.value).trim().split(/\s+/).filter(Boolean);
  const setup = form.elements.setup.value;
  let shown = 0;
  for (const section of document.querySelectorAll('[data-tier-section]')) {
    let count = 0;
    for (const profile of section.querySelectorAll('[data-tier-profile]')) {
      const text = searchText(profile.querySelector('summary').textContent + ' ' + profile.querySelector('.tier-facts').textContent);
      const matches = (!setup || profile.dataset.setup.includes(setup)) && words.every(word => text.includes(word));
      profile.hidden = !matches;
      count += Number(matches);
    }
    section.hidden = count === 0;
    shown += count;
  }
  document.querySelector('[data-tier-count]').textContent = `${shown} of ${total} profiles`;
  document.querySelector('[data-tier-empty]').hidden = shown > 0;
  document.querySelectorAll('.tier-controls nav a').forEach(anchor => {
    anchor.hidden = document.getElementById(anchor.hash.slice(1)).hidden;
  });
}
