import { link } from './tools.js';
import { species } from './content.js';
import { R, rules } from './route.js';
import { catalog, price, money } from './cart.js';
import { countWords, holeVerdicts } from './bucket-holes.js';

const tiers = [
  ['S', 'First-grow favorites', 'The strongest combination of forgiving setup, dependable harvests, and kitchen value.'],
  ['A', 'Excellent with the right setup', 'Strong picks when your room, outdoor space, or starting block matches the mushroom.'],
  ['B', 'Worth growing next', 'Established methods and interesting harvests with a little more attention or patience.'],
  ['C', 'Specialized grows', 'Established crops that usually need a more involved substrate, environment, or fruiting method.'],
  ['D', 'Hobby experiments', 'Can fruit in cultivation, but home harvests can be inconsistent or hard to time.'],
  ['E', 'Specialist projects', 'Documented growing methods require unusual conditions, partners, or long timelines.'],
  ['F', 'Low priority for home growing', 'Primarily wild-sourced, or deliberately ranked down because of ecological risk.']
];

// Printed from route.js so the spore advice reads the same on every page.
const sporeRule = rules.find(([id]) => id === 'spores')[2];

// Each entry: name, scientific name, setup, cultivation status, flavor, productivity, reason, references.
const mushrooms = {
  S: [
    ['Blue oyster', 'Pleurotus ostreatus · blue cultivars', 'Indoor', 'Easy · Kit, pellet bucket or bag, often cool-preferring',
      'Savory and meaty with a firmer bite. The blue color is strongest on young caps.', 'High under suitable temperatures and airflow. Stuffy conditions can leave long stems and small caps.',
      `The named fallback for your plan: ‘${R.strain.short}’ in a drilled pellet bucket, for a room that runs ${R.fruitF.room} °F. A strong first choice for cooler indoor spaces; a ready-to-fruit kit is the quick way to taste it without a lab. ${sporeRule}`, ['north', 'tierOysters', 'ncat', 'sporeAllergy']],
    ['Grey / pearl oyster', 'Pleurotus ostreatus · includes Grey Dove', 'Indoor', 'Easy · Ready-to-fruit block or DIY bucket',
      'Mild, savory, and tender. Browns well in a skillet.', 'High relative to most simple home setups. Fast clusters, with later flushes generally smaller.',
      `Your first culture: fruit your ${R.parent.kitName}, then clone a young mushroom from it. An excellent all-around first grow, handled the same way as blue. Easy to source and forgiving on several substrates when the strain matches your room.`, ['roots', 'tierBasics', 'tierOysters', 'bucket']],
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
      'A distinctive texture and an easy kit, but it wants a supplemented block and dries out faster than oysters. It is your second culture.', ['lion', 'ncat', 'tierSurvey']],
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
      'A strong cooking pick once your oyster buckets run steadily, particularly if you can manage humidity while clusters form.', ['ncat', 'tierSheets', 'tierSurvey']],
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
  'Blue oyster': [`From the sides. UW–Madison’s bucket method packs spawned pellets into a ${R.bucket.gallons}-gallon bucket drilled with ${R.bucket.holeIn}-inch holes, keeps a loose clear bag over it and mists under the bag ${R.bucket.mist}; the mushrooms grow out of the holes. Your ${R.bucketPlan.gallons}-gallon pails take fewer, larger holes: <a href="#bucket-plan/holes">Drilling the holes</a>. A bag with 1-inch X’s cut around it works too. Field & Forest lists its Blue Oyster at ${R.fruitF.seller} °F; North Spore’s ‘${R.strain.short}’ fruits best cool and still performs in warmer months.`,
    `The fallback strain for your route: a syringe of ‘${R.strain.short}’ goes onto bought plates, into Jar A and into a sterile grain bag, and the grain is layered with plain hardwood pellets hydrated with boiling water. The pellets need no pressure cooker, but the plates, broth and vault vials do: the bank steps use the ${R.pot.minutes}-minute Instant Pot cycle. The culture banks in the fridge. <a href="#plan">Follow the plan</a>`, ['harborBlue', 'ffBlueGrain', 'bucket', 'ffOysterBlocks', 'ipstudy']],
  'Grey / pearl oyster': ['The same as blue: holes in a bucket or X’s in a bag, humid air and plenty of fresh air. Field & Forest lists its Grey Dove strain at 55–68 °F and fruits its grey oyster blocks at 55–70 °F; it lists PoHu, the most productive oyster it has tested, at 55–85 °F.',
    `Your first culture: fruit your ${R.parent.kitName}, clone a young mushroom onto bought plates, and bank the clone. From there it is the same pellet route as blue oyster, and it banks in the fridge. <a href="#plan/clone">Clone day</a>`, ['roots', 'ffGreyDove', 'ffPohuGrain', 'ffOysterBlocks']],
  'Phoenix / Italian oyster': ['From the sides like other oysters: holes in a bucket or X’s in a bag. Field & Forest fruits its Italian oyster blocks at 55–70 °F and lists 50–70 °F for the strain; research puts the species’ best fruiting at 20–25 °C. Check the range of the strain you buy.',
    'The same pellet route as blue oyster. Banks in the fridge.', ['ffItalian', 'ffOysterBlocks', 'pleurotusFactors']],
  'PoHu oyster': ['From holes in a bucket or X’s in a bag, in a humid spot. Field & Forest lists 55–85 °F and calls it the most productive oyster it has tested. Pick clusters early and gently, because the caps are fragile.',
    'Sold as grain spawn rather than a syringe: spawn a pellet bucket straight from the bag, and plate two or three kernels to bank it. Banks in the fridge.', ['ffPohuGrain']],
  'Pink oyster': ['From holes in a bucket or X’s in a bag, in warmth: Field & Forest fruits its blocks at 68–85 °F. Cook the harvest the day you pick it.',
    'The same pellet route, but never refrigerate the culture: bank it at room temperature.', ['ffOysterBlocks', 'oysterStorage']],
  'Lion’s mane': ['From the sides, through a few 1-inch openings with the mix or the bag pressed tight behind each, so it doesn’t fruit inside. A block fruits standing upside down, and spines hang from each opening. Field & Forest fruits it at 55–65 °F and 70–80% humidity. It dries out easily.',
    `Field & Forest recommends sterilized sawdust or pellets and gives a 20% spawn rate for substrate that isn’t sterilized. On oak pellets with nothing added, it averaged about 271 g per bag in an Oregon farm trial’s first flush. Banks in the fridge. Your plan starts it from a kit bought on sale, fruited and then cloned, with a ${catalog.get(R.second.catalogId)[4]} syringe as the fallback: <a href="#plan/lion">the plan for it</a>.`, ['ffLionBlocks', 'ffLionGrain', 'pelletTrial']],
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

// The second-culture chooser. Rooms come from route.js: a winter room at the bottom of the grower's
// range (about 55–65 °F) and a summer room above 70 °F. A range fits winter if it covers the winter
// room's middle, and summer if it reaches the top of the room's range.
const room = R.fruitF.room.split('–').map(Number);
const winter = [room[0], room[0] + 10], summerFrom = room[1] - 5;
const blueRange = R.fruitF.seller.split('–').map(Number);

// [mushroom, tier, fruits from, how to open it, listed range, [low, high] °F, route from a syringe,
//  [drilled bucket: 'yes' | 'try' | 'no', why], banks in the fridge]
const glance = [
  ['Blue oyster', 'S', 'Sides', 'Holes in a bucket, or X’s in a bag', `${R.fruitF.seller} °F`, blueRange, 'Pellets and boiling water', ['yes', 'The plan’s bucket: it fruits from the holes.'], true],
  ['Grey / pearl oyster', 'S', 'Sides', 'Holes in a bucket, or X’s in a bag', '55–68 °F (Grey Dove strain); blocks 55–70 °F', [55, 68], 'Pellets and boiling water', ['yes', 'Handled the same way as blue.'], true],
  ['Phoenix / Italian oyster', 'S', 'Sides', 'Holes in a bucket, or X’s in a bag', '50–70 °F (strain); blocks 55–70 °F', [50, 70], 'Pellets and boiling water', ['yes', 'Side-fruiting, like blue.'], true],
  ['PoHu oyster', 'A', 'Sides', 'Holes in a bucket, or X’s in a bag', '55–85 °F', [55, 85], 'Grain spawn into pellets', ['yes', 'Spawn a bucket straight from the grain bag.'], true],
  ['Pink oyster', 'A', 'Sides', 'Holes in a bucket, or X’s in a bag', '68–85 °F', [68, 85], 'Pellets and boiling water', ['yes', 'Side-fruiting, in a warm room.'], false],
  ['Lion’s mane', 'A', 'Sides', `${countWords(R.bucketPlan.lion.holes).replace(/^./, letter => letter.toUpperCase())} ${R.bucketPlan.lion.holeIn}-inch side holes in the bucket`, '55–65 °F', [55, 65], 'Plain pellets for the trial, sterile bag as fallback', ['try', 'Side-fruiting. The current hot-water pellet recipe is a home trial.'], true],
  ['Shiitake', 'A', 'Whole block', 'Chill 24 hours, remove the bag', '60–68 °F', [60, 68], 'Sterile bag, then months', ['no', 'Fruits from the whole block after months of browning.'], true],
  ['King oyster / king trumpet', 'B', 'Top', 'Cut the top off once pins form', '50–62 °F', [50, 62], 'Sterile bag', ['no', 'Fruits from the top of a sterile supplemented bag.'], true],
  ['Black pearl king oyster', 'B', 'Top', 'Leave a 6-inch collar', '50–62 °F', [50, 62], 'Sterile bag', ['no', 'Fruits from the top of a sterile bag.'], true],
  ['Chestnut mushroom', 'B', 'Front', 'One diagonal slash', '55–65 °F', [55, 65], 'Sterile bag', ['no', 'Fruits from one slash in a sterile block.'], true],
  ['Pioppino / black poplar', 'B', 'Top', 'Closed until 2-inch pins', '60–72 °F', [60, 72], 'Sterile bag', ['no', 'Fruits from the top; a one-box tub suits it.'], true]
];

// Which seasons a listed range fits: [['winter', 'summer'], label].
function seasons([low, high]) {
  const middle = (winter[0] + winter[1]) / 2;
  const fits = [low <= middle && high >= middle && 'winter', high >= room[1] && 'summer'].filter(Boolean);
  const label = fits.length === 2 ? 'Winter and summer'
    : fits[0] === 'winter' ? (high > winter[1] ? `Winter, to ${high} °F` : 'Winter')
      : fits[0] === 'summer' ? 'Summer' : 'Neither';
  return [fits, label];
}
const seasonTone = fits => fits.length === 2 ? 'fit-best' : fits.length ? 'fit-ok' : 'fit-skip';
const bucketBadge = { yes: ['fit-best', 'Yes'], try: ['fit-ok', 'Untested'], no: ['fit-skip', 'No'] };
const chooser = new Map(glance.map(row => [row[0], { bucket: row[7][0], seasons: seasons(row[5])[0], fridge: row[8] ? 'yes' : 'no' }]));
export const slug = name => name.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const words = text => text.toLowerCase().replace(/[’']/g, '').split(/[^a-z]+/).filter(word => word && word !== 'or');
// Every profile's name, in tier order. Each one has a verdict in bucket-holes.js (tests/holes.test.mjs checks it).
export const allProfiles = () => Object.values(mushrooms).flat().map(([name]) => name);
// The species guide's short names ("Grey or pearl oyster") point at the matching full profile.
const profileFor = name => allProfiles().find(profile => words(name).every(word => words(profile).includes(word)));

const total = Object.values(mushrooms).flat().length;
const searchText = text => text.toLowerCase().replace(/[’']/g, '');

function glanceRow([name, tier, where, open, range, limits, route, [bucket, bucketWhy], fridge], index) {
  const [fits, seasonLabel] = seasons(limits);
  const profile = profileFor(name) ?? name;
  return `<tr${index === 0 ? ' class="is-pick"' : ''} data-glance-row data-bucket="${bucket}" data-season="${fits.join(' ')}" data-fridge="${fridge ? 'yes' : 'no'}">
    <th scope="row"><a href="#mushroom-tiers/${slug(profile)}">${name}</a></th>
    <td data-label="Tier"><span class="tier-letter tier-letter-sm" data-tier="${tier}">${tier}</span></td>
    <td data-label="Fruits from">${where}</td>
    <td data-label="Open the block">${open}</td>
    <td data-label="Listed range">${range}</td>
    <td data-label="Your room"><span class="fit ${seasonTone(fits)}">${seasonLabel}</span></td>
    <td data-label="Drilled bucket"><span class="fit ${bucketBadge[bucket][0]}">${bucketBadge[bucket][1]}</span><small class="chooser-why">${bucketWhy}</small></td>
    <td data-label="From a syringe">${route}</td>
    <td data-label="Fridge bank">${fridge ? '<span class="fit fit-ok">Yes</span>' : '<span class="fit fit-skip">No</span><small class="chooser-why">Keep at room temperature</small>'}</td>
  </tr>`;
}

export function mushroomTierPage() {
  const pohu = catalog.get('pohu-grain');
  return `
    <section class="panel tier-overview">
      <h2>Both cultures are chosen. Here is how the rest compare.</h2>
      <div class="tier-picks">
        <p><strong>Your first culture</strong> ${R.parent.name}, cloned from your kit, in a drilled pellet bucket, banked in the fridge. ‘${R.strain.short}’ blue oyster is the named fallback. <a href="#plan/clone">Clone day</a> · <a href="#grow-methods/strain">Where it comes from</a></p>
        <p><strong>Your second culture</strong> ${R.second.name}, from a kit bought on sale and cloned and banked like the oyster. Its first bulk grow is a bucket trial in the same cool room. <a href="#bucket-plan">Your bucket handbook</a> · <a href="#mushroom-tiers/lions-mane">Its profile</a></p>
        <p><strong>For summer, or a third</strong> PoHu oyster, which Field & Forest lists at 55–85 °F, keeps a bucket going when the room passes ${summerFrom} °F. Shiitake and king oyster need sterilized blocks, so a ready-to-fruit block is the easy way to try them. <a href="#mushroom-tiers/summer">The summer note</a> · <a href="#kits">Kits</a></p>
      </div>
      <p>Outdoors, wine cap in a wood-chip bed is the easiest start and shiitake on logs the longer project. Cornell recommends oysters, shiitake and wine caps as accessible starting points; shiitake led its specialty grower survey, with oysters and lion’s mane also popular. ${link('tierBasics')} · ${link('tierSurvey')}</p>
      <details>
        <summary>How the tiers were chosen</summary>
        <p>These S–F tiers are editorial judgments for a typical home grower. Likelihood of fruiting and beginner friendliness carry the most weight, followed by usable harvest, flavor, and novelty. Each profile also says how the mushroom fruits and what it takes to start it from a purchased culture with this guide’s beginner setup: an Instant Pot, a still-air box and no pressure canner. Ease assumes the setup listed. Commercially standard crops may still be hard at home, and climate or an ecological constraint can move a variety down the list.</p>
        <p>Productivity descriptions are qualitative. Strain, substrate, equipment, and harvest timing vary too much for a single comparable yield number across kits, beds, logs, and orchards. Flavor notes describe typical impressions. The guide covers culinary varieties and named strains, with a few specialty and wild market mushrooms for comparison.</p>
      </details>
    </section>
    <section class="panel tier-glance" id="mushroom-tiers/fruiting">
      <h2>Check any culture against your setup</h2>
      <p class="muted">The indoor species you could start from a bought culture, checked against your setup: does it fruit from the drilled bucket, does its listed range fit your room in winter (about ${winter[0]}–${winter[1]} °F) or summer (above ${summerFrom} °F), and can it join the vault in the fridge. The filters also narrow the full profiles further down.</p>
      <form class="tier-filters" data-tier-filters role="search" aria-label="Filter mushrooms">
        <div class="fields chooser-fields">
          <label>Find a mushroom <input name="mushroom" type="search" placeholder="Name, flavor, or growing method"></label>
          <label>Growing setup <select name="setup"><option value="">All setups</option><option>Indoor</option><option>Outdoor</option><option>Specialist</option></select></label>
          <label>In the drilled bucket <select name="bucket"><option value="">Any fruiting setup</option><option value="yes">Fits the bucket</option><option value="try">Fits it, or worth a test bag</option></select></label>
          <label>My room in <select name="season"><option value="">Any season</option><option value="winter">Winter, about ${winter[0]}–${winter[1]} °F</option><option value="summer">Summer, above ${summerFrom} °F</option></select></label>
          <label>Banks in the fridge <select name="fridge"><option value="">Either way</option><option value="yes">Yes, it can join the vault</option></select></label>
        </div>
      </form>
      <p class="help" data-glance-count role="status">${glance.length} of ${glance.length} indoor species</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Second-culture chooser">
        <table class="oyster-table oyster-table-wide stack-table chooser-table"><caption>Indoor species against your bucket, room and fridge</caption>
          <thead><tr><th scope="col">Mushroom</th><th scope="col">Tier</th><th scope="col">Fruits from</th><th scope="col">Open the block</th><th scope="col">Listed range</th><th scope="col">Your room</th><th scope="col">Drilled bucket</th><th scope="col">From a syringe</th><th scope="col">Fridge bank</th></tr></thead>
          <tbody>${glance.map(glanceRow).join('')}</tbody>
        </table></div>
      <p class="panel" data-glance-empty hidden>No indoor species fits all of these. Loosen a filter.</p>
      <p class="help">Ranges come from the sellers’ own strain listings and block sheets. “Your room” compares those ranges with your room. “Drilled bucket” is the guide’s judgment from where each species fruits. Your <a href="#bucket-plan">bucket handbook</a> covers pearl oyster and the lion’s mane trial. “Sterile bag” means a bought sterile supplemented bag or a 15 psi canner. North Spore’s storage guidance rules out refrigerating pink oyster and almond agaricus cultures.</p>
      <p class="help">Sources · ${['ffOysterBlocks', 'ffLionBlocks', 'ffShiitakeBlocks', 'ffKingBlocks', 'ffPearlBlocks', 'ffChestnutBlocks', 'ffPioppinoBlocks', 'ffBlueGrain', 'ffGreyDove', 'ffItalian', 'ffPohuGrain', 'oysterStorage'].map(link).join(' · ')}</p>
      <div class="callout tier-summer" id="mushroom-tiers/summer">
        <p><strong>When the room passes ${summerFrom} °F.</strong> Blue oyster’s listed range stops at ${blueRange[1]} °F, though North Spore says ‘${R.strain.short}’ still performs in warmer months. For the hot weeks, run a strain that likes heat: Field & Forest lists PoHu oyster at 55–85 °F and sells it as grain spawn (${money(price('pohu-grain'))} for ${pohu ? pohu[2] : '4 lb'}). Spawn a bucket straight from the bag, and plate two or three kernels in the still-air box to bank it beside ${R.strain.short}. Pink oyster fruits at 68–85 °F but can’t be refrigerated, so it can’t join the vault.</p>
        <p class="help">Sources · ${['ffPohuGrain', 'harborBlue', 'ffBlueGrain', 'oysterStorage'].map(link).join(' · ')}</p>
      </div>
    </section>
    <section class="panel tier-guide" id="mushroom-tiers/guide">
      <h2>Six common culinary mushrooms</h2>
      <p class="muted">The short species guide, now kept here. Each name opens its full profile below.</p>
      <ul class="tier-guide-list">${species.map(([name, scientific, note]) => {
        const profile = profileFor(name);
        return `<li><a href="#mushroom-tiers/${profile ? slug(profile) : 'fruiting'}"><strong>${name}</strong></a> <i>${scientific}</i><span>${note}</span></li>`;
      }).join('')}</ul>
      <p class="help">Sources · ${link('utah')} · ${link('cornell')}</p>
    </section>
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
          ${mushrooms[tier].map(([name, scientific, setup, cultivation, flavor, productivity, reason, references]) => {
            const fit = chooser.get(name);
            return `
            <details class="card tier-profile" id="mushroom-tiers/${slug(name)}" data-tier-profile data-setup="${setup}"${fit ? ` data-bucket="${fit.bucket}" data-season="${fit.seasons.join(' ')}" data-fridge="${fit.fridge}"` : ''}>
              <summary><h3>${name}</h3><p class="help"><i>${scientific}</i> · ${cultivation.split(' · ')[0]}</p></summary>
              <div class="card-body">
                <dl class="tier-facts">
                  <div><dt>Cultivation</dt><dd>${cultivation}</dd></div>
                  <div><dt>Flavor and texture</dt><dd>${flavor}</dd></div>
                  <div><dt>Productivity</dt><dd>${productivity}</dd></div>
                  <div><dt>Why tier ${tier}?</dt><dd>${reason}</dd></div>
                  ${fruiting[name] ? `<div class="tier-fruit"><dt>How to fruit it</dt><dd>${fruiting[name][0]}</dd></div>` : ''}
                  ${holeVerdicts[name] ? `<div class="tier-fruit"><dt>In a drilled bucket</dt><dd>${holeVerdicts[name][1]} <a href="#bucket-plan/hole-species">Holes by species</a></dd></div>` : ''}
                  ${fruiting[name]?.[1] ? `<div class="tier-fruit"><dt>Starting from a culture</dt><dd>${fruiting[name][1]}</dd></div>` : ''}
                </dl>
                <p class="help">Sources · ${[...new Set([...references, ...(fruiting[name]?.[2] ?? [])])].map(link).join(' · ')}</p>
              </div>
            </details>`;
          }).join('')}
        </div>
      </section>
    `).join('')}`;
}

// One form filters the chooser table and the profiles. The three chooser filters only know the
// indoor species in the table, so a profile without chooser data is hidden while one is set.
export function filterMushroomTiers(form) {
  const words = searchText(form.elements.mushroom.value).trim().split(/\s+/).filter(Boolean);
  const setup = form.elements.setup.value;
  const bucket = form.elements.bucket?.value ?? '';
  const season = form.elements.season?.value ?? '';
  const fridge = form.elements.fridge?.value ?? '';
  const choosing = Boolean(bucket || season || fridge);
  const fits = item => Boolean(item.dataset.bucket) &&
    (!bucket || (bucket === 'yes' ? item.dataset.bucket === 'yes' : ['yes', 'try'].includes(item.dataset.bucket))) &&
    (!season || item.dataset.season.split(' ').includes(season)) &&
    (!fridge || item.dataset.fridge === fridge);

  let rows = 0;
  const glanceRows = document.querySelectorAll('[data-glance-row]');
  for (const row of glanceRows) {
    const text = searchText(row.textContent);
    const matches = fits(row) && (!setup || setup === 'Indoor') && words.every(word => text.includes(word));
    row.hidden = !matches;
    rows += Number(matches);
  }
  const glanceCount = document.querySelector('[data-glance-count]');
  if (glanceCount) glanceCount.textContent = `${rows} of ${glanceRows.length} indoor species`;
  const glanceEmpty = document.querySelector('[data-glance-empty]');
  if (glanceEmpty) glanceEmpty.hidden = rows > 0;

  let shown = 0;
  for (const section of document.querySelectorAll('[data-tier-section]')) {
    let count = 0;
    for (const profile of section.querySelectorAll('[data-tier-profile]')) {
      const text = searchText(profile.querySelector('summary').textContent + ' ' + profile.querySelector('.tier-facts').textContent);
      const matches = (!setup || profile.dataset.setup.includes(setup)) && (!choosing || fits(profile)) && words.every(word => text.includes(word));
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
