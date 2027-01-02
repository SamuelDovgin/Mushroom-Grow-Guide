import { sources } from './content.js';
import { fixSources } from './sources-fix.js';
import { energySources } from './sources-energy.js';
import { chamberSources } from './sources-chamber.js';
import { toc, docLayout } from './ui.js';
import { escape } from './journal.js';

// Sources and evidence: every source the guide cites, grouped by the step of the route it supports,
// labeled by kind, and linked to its record in the research archive where one exists.

const ARCHIVE = 'https://github.com/SamuelDovgin/Mushroom-Grow-Guide/blob/main/research/source_docs/README.md';
const ARCHIVE_HOME = 'https://github.com/SamuelDovgin/Mushroom-Grow-Guide/blob/main/research/README.md';

// Generated from research/catalog.json: [archive id, anchor in research/source_docs/README.md, or "" for a reading-queue record].
const archive = {
  straw: ['S16', 's16'], substrate: ['S22', 's22'], coirStudy: ['S17', 's17'], bucket: ['S21', 's21'],
  pellet: ['S54', 's54'], ipmanual: ['S04', 's04'], ipstudy: ['S01', 's01'], ipagar: ['S02', 's02'],
  stages: ['S23', 's23'], labskills: ['S24', 's24'], premadest: ['S56', 's56'], oysterStorage: ['S30', 's30'],
  strawhtml: ['S16', 's16'], ncat: ['S53', 's53'], tierOutdoor: ['S26', 's26'], tierGold: ['S20', 's20'],
  tierChicken: ['PMC3599174', ''], tierCordyceps: ['S86', 's86'], tierSnow: ['PMC13117257', ''], tierChanterelle: ['S32', 's32'],
  tierElm: ['S27', 's27'], tierBailinggu: ['PMC6333644', ''], tierIndoorMorel: ['S28', 's28'], richter2008: ['S12', 's12'],
  richter2016: ['S31', 's31'], richter2010: ['S34', 's34'], burdsall: ['S72', 's72'], croan1999: ['S73', 's73'],
  nakasone: ['S29', 's29'], homolkaReview: ['S74', 's74'], homolkaPerlite: ['S75', 's75'], homolkaOil: ['S35', 's35'],
  perlite10: ['S76', 's76'], freezeRate: ['S77', 's77'], oysterCryo: ['S14', 's14'], grainFrozen: ['S78', 's78'],
  grainNitrogen: ['S79', 's79'], homeFreezer: ['PMC3209878', 'pmc3209878'], degeneration: ['S09', 's09'], degenerationReview: ['S10', 's10'],
  degenerationStraw: ['PMC11766388', 'pmc11766388'], volvaTissue2023: ['PMC10397519', 'pmc10397519'], volvaSubculture2019: ['PMC6733957', 'pmc6733957'], cordycepsYin2017: ['PMC5657973', 'pmc5657973'], cordycepsSung2006: ['S33', 's33'], agaricusDegen2026: ['PMC13321679', 'pmc13321679'], pennStateCultures: ['S109', 's109'], laMycosphereLc: ['S110', 's110'], liquidFungiFaq: ['S111', 's111'], fpGrainSpawn: ['S112', 's112'], cellBank: ['S80', 's80'], seedLot: ['S81', 's81'], filterPaper: ['S82', 's82'],
  bacteriostatic: ['S83', 's83'], cdcAlcohol: ['S84', 's84'], cdcSteam: ['S03', 's03'], sharps: ['S85', 's85'],
  pleurotusFactors: ['S65', 's65'], spawnRate: ['S66', 's66'], hotWaterStraw: ['S67', 's67'], co2Shape: ['S68', 's68'],
  co2Morphology: ['S18', 's18'], greenMoldHeat: ['PMC5658199', 'pmc5658199'], strainYield1997: ['S70', 's70'], strainYield2011: ['S71', 's71'],
  coirSupplemented: ['S69', 's69'], coirBlend: ['S45', 's45'], limeStraw: ['S57', 's57'], pelletTrial: ['S39', 's39'],
  basementStrains: ['S40', 's40'], pasteurizationTrial: ['S15', 's15'], cornellMethods: ['S60', 's60'], nchfpVent: ['S87', 's87'],
  nchfpMulticooker: ['S88', 's88'], ffOysterBlocks: ['S94', 's94'], ffOysterDiy: ['S95', 's95'], sgfc: ['S93', 's93'],
  bagPosition: ['S89', 's89'], bucketBags: ['S90', 's90'], bagPlacement: ['S91', 's91'], preFruitTemp: ['S92', 's92'],
  sporeAllergy: ['S96', 's96'], lightWavelength2025: ['S41', 's41'], retailStorage: ['S19', 's19'], dryingNutrition: ['PMC5608979', ''],
  uvReview: ['S106', 's106'], uvWinterTrial: ['S107', 's107'], degenerationWang: ['S98', 's98'], grainCryo2025: ['S97', 's97'],
  lcAge2026: ['S08', 's08'], lowSterile2026: ['PMC13302646', 'pmc13302646'], blueLight2026: ['S99', 's99'], lightRegime2026: ['PMC13301140', 'pmc13301140'],
  spentReuse2025: ['S101', 's101'], spentMetabolites2026: ['S102', 's102'], greenMoldReview: ['PMC13462021', 'pmc13462021'], brownBlotch: ['PMC13364761', 'pmc13364761'],
  outGrowGrainJars: ['S113', 's113'], magicMycologyGrain: ['S114', 's114'],
  holeTrial: ['S115', 's115'], bagOpening: ['S116', 's116'], grocycleBuckets: ['S117', 's117'], almanacBuckets: ['S118', 's118'],
  epicBuckets: ['S119', 's119'], johnnysOyster: ['S120', 's120'], motherLoves: ['S121', 's121'], zumwaltProtocol: ['S122', 's122'],
  zumwaltLog: ['S123', 's123'], permiesBuckets: ['S124', 's124'], permiesHoles: ['S125', 's125'], milkwoodBucket: ['S126', 's126'],
  nsLionSheet: ['S127', 's127'], nsBlockBooklet: ['S128', 's128'], toyamaLion: ['S129', 's129'], folkFungiBucket: ['S130', 's130'],
  reusableBucketTrial: ['S131', 's131'],
  spawnGrainStudy: ['S132', 's132'], funguyMoisture: ['S133', 's133'], mushroomCultivator: ['S134', 's134'],
  enMiskiewicz2025: ['PMC12663327', ''], enGirmay2016: ['PMC5050175', ''], enTesfay2020: ['PMC6969873', ''], enLu2024: ['S46', 's46'],
  enLu2025: ['S47', 's47'], enZhang2026: ['PMC12985026', ''], enYang2026: ['PMC13117637', ''], enJatuwong2026: ['PMC13705923', ''],
  enColavolpe2014: ['PMC4323299', '']
};

// Route stages, in the order the plan runs. A key not listed falls into Fix (if the Fix page added it) or Background.
const stages = [
  ['order', 'Choosing and ordering', 'The strain, the sellers, and why a named culture beats spores. Kit listings sit here too.',
    'harborBlue harborPlate mgkBlueLc mgkBluePlate nsReplacement mycoLabsLion mycoLabsFaq ffTerms ffBlueGrain ffPohuGrain strainYield1997 strainYield2011 preFruitTemp basementStrains sporesVsSpawn roots field north west lion pellet'],
  ['bench', 'The bench', 'The still-air box, alcohol, sharps, the Instant Pot, jar lids and agar.',
    'ufSpawn ucSpawn grocycleGrain sabStudy sabStudyText rake1978 fidler2021 sabBuild sabUse cdcAlcohol cdcSteam sharps proManual ipmanual proofficial proManualIndex ipstudy ipagar nchfpVent nchfpMulticooker nchfpJars jarBreakage ipreddit1 ipreddit2 ipreddit3 ipSiliconeReport ipSiliconeLiner ipSiliconeReddit prestoRack prestoRackSize instantRoastingRack agarreddit noPourReddit jarSupplies'],
  ['bank', 'The vault', 'Keeping a culture for years: water vials, slants, freezing, and the bank system itself.',
    'pennStateCultures laMycosphereLc liquidFungiFaq fpGrainSpawn volvaTissue2023 volvaSubculture2019 cordycepsYin2017 cordycepsSung2006 agaricusDegen2026 castellani1963 richter2008 richter2016 richter2010 burdsall cdcWater croan1999 nakasone homolkaReview homolkaPerlite homolkaOil perlite10 freezeRate oysterCryo grainFrozen grainNitrogen homeFreezer grainCryo2025 kishWater mgkSlants castellaniGuide filterPaper bacteriostatic cryovialBoekel cryovialNest agarstorage storage oysterStorage cellBank seedLot stametsP'],
  ['working', 'The working line', 'Jar A and Jar B, liquid culture, and why cultures wear out.',
    'labskills liquidKit lcReddit grocycleLc spawnmaster psu degeneration degenerationReview degenerationStraw degenerationWang lcAge2026'],
  ['grain', 'Grain spawn', 'Spawn, the stages of cultivation, and keeping grain clean.',
    'mother stages cornellMethods spawnRate greenMoldHeat fungaiaGrain grainSoakTest psuGrainPrep grainOysterStudy outGrowGrainJars magicMycologyGrain funguyMoisture spawnGrainStudy mushroomCultivator fungiAcademyGrain'],
  ['bucket', 'The bucket', 'Substrate, heat treatment, containers, air, light and fruiting, and the spore warning.',
    'bucket bucketBags bagPosition bagPlacement co2Shape co2Morphology pleurotusFactors lightWavelength2025 blueLight2026 lightRegime2026 sgfc ffOysterDiy ffOysterBlocks pelletTrial substrate straw strawhtml hotWaterStraw limeStraw pasteurizationTrial lowSterile2026 coirStudy coirSupplemented coirBlend masters soyhulls premadest pelletreddit laMycospherePellets ffOysterStraw ncat sporeAllergy cdcBleach holeTrial bagOpening grocycleBuckets almanacBuckets epicBuckets johnnysOyster motherLoves zumwaltProtocol zumwaltLog permiesBuckets permiesHoles milkwoodBucket'],
  ['chamber', 'The fruiting chamber', 'Closing in a shelf: humidity, fresh air, light, the gear that runs it, and the safety rules for a humid box indoors.',
    Object.keys(chamberSources).join(' ')],
  ['harvest', 'Harvest and kitchen', 'Flushes, storage, drying, vitamin D, the spent bucket and cooking.',
    'second cook recipes retailStorage dryingNutrition dryingKinetics uvReview uvWinterTrial spentReuse2025 spentMetabolites2026'],
  ['species', 'Species', 'The tier list and the species you might grow next.',
    'ffGreyDove ffItalian ffLionBlocks ffShiitakeBlocks ffKingBlocks ffPearlBlocks ffChestnutBlocks ffPioppinoBlocks ffLionGrain ffShiitakeGrain ffKingGrain ffPioppinoGrain ffMaitakeGrain ffReishiGrain pioppinoBlock freshcapLion nsLionSheet nsBlockBooklet toyamaLion folkFungiBucket'],
  ['energy', 'Substrate energy', 'Composition tables, yield studies and grower reports behind the substrate energy explorer.',
    Object.keys(energySources).join(' ')],
  ['fix', 'Fixing problems', 'Sources the Fix page added for contamination and disease.', ''],
  ['background', 'Background', 'General guides, the photo credit, and sources not tied to one step. Nothing the guide has cited is dropped.',
    'florida cornell utah reddit repeatGrowVideo webkitStorage photo']
];

// Kinds, judged from where a source is published. First matching rule wins.
const kinds = [
  ['study', 'Study', 'Peer-reviewed research, reviews and theses.', /doi\.org|pubmed\.ncbi|pmc\.ncbi|plos\.org|journal\.|research\.wur\.nl|researchwithrutgers|kjmycology|epubs\.icar|asianjournalofmycology|tandfonline|mdpi\.com|digitalcommons|wfs\.swst\.org|edepot\.wur\.nl|annals\.fih\.upt\.ro|bioresources\.cnr\.ncsu\.edu|hdl\.handle\.net|revistascca\.unam\.mx|hro\.or\.jp|globalsciencebooks/],
  ['video', 'Video', 'Recorded demonstrations.', /youtube\.com|youtu\.be/],
  ['photo', 'Photo', 'Image credits.', /commons\.wikimedia\.org/],
  ['community', 'Grower or community', 'Forum posts and grower write-ups: useful leads, not tests.', /reddit\.com|shroomery\.org|fungiacademy\.com|permies\.com|milkwood\.net|almanac\.com|epicgardening\.com/],
  ['agency', 'Agency', 'Government health, food, forestry and agriculture agencies.', /\.gov\b|\.gov\.|ema\.europa\.eu|dmrsolan\.res\.in|pref\.toyama\.jp/],
  ['extension', 'Extension', 'University extension guides and funded farm-trial reports.', /ifas\.ufl\.edu|smallfarms\.cornell\.edu|extension\.|plantpath\.psu\.edu|ces\.ncsu\.edu|web\.wsu\.edu|nchfp\.uga\.edu|projects\.sare\.org|ncat\.org/],
  ['database', 'Database', 'Feed and biomass composition tables.', /feedipedia\.org|phyllis\.nl|compost\.css\.cornell\.edu/],
  ['trade', 'Trade press', 'Industry magazines on electrical codes and standards.', /iaeimagazine\.org/],
  ['book', 'Book', 'Printed growing guides, linked to their library record.', /openlibrary\.org/],
  ['seller', 'Seller or maker', 'Product listings, manuals and the sellers’ own guides.', /./]
];
const kindOf = url => kinds.find(([, , , pattern]) => pattern.test(url)) ?? kinds.at(-1);

// The stage a key is deliberately listed under, or '' if it only lands somewhere by default.
// The check script requires every source to be cited on a page or listed here.
export function listedStage(key) {
  if (key.startsWith('tier')) return 'species';
  return stages.find(([, , , keys]) => keys.split(' ').includes(key))?.[0] ?? '';
}

function stageOf(key) {
  return listedStage(key) || (Object.hasOwn(fixSources, key) ? 'fix' : 'background');
}

function archiveLink(key) {
  const record = archive[key];
  if (!record) return '';
  const [id, anchor] = record;
  return anchor
    ? `<a class="src-archive" href="${ARCHIVE}#${anchor}" title="Appraised record with its finding and limits">Archive ${id}</a>`
    : `<a class="src-archive" href="${ARCHIVE}#reading-queue" title="Indexed by title in the reading queue, not yet appraised">Archive ${id} · reading queue</a>`;
}

function sourceItem(key) {
  const [label, url] = sources[key];
  const [kind, kindLabel] = kindOf(url);
  return `<li id="src-key-${key}"><span class="src-kind" data-kind="${kind}">${kindLabel}</span><a href="${escape(url)}">${escape(label)}</a>${archiveLink(key)}</li>`;
}

const kindRank = key => kinds.findIndex(([kind]) => kind === kindOf(sources[key][1])[0]);

export function sourcesPage() {
  const keys = Object.keys(sources);
  const grouped = stages.map(([id, title, description]) => [id, title, description,
    keys.filter(key => stageOf(key) === id).sort((a, b) => kindRank(a) - kindRank(b) || sources[a][0].localeCompare(sources[b][0]))])
    .filter(([, , , items]) => items.length);
  const linked = keys.filter(key => archive[key]).length;
  const used = new Set(keys.map(key => kindOf(sources[key][1])[0]));
  return `<section class="panel src-intro">
    <p><a class="chip" href="#paper-archive">Browse the Paper Archive</a></p>
    <p><strong>${keys.length} sources</strong>, grouped by the step of the route they support. <strong>${linked}</strong> link to a record in the <a href="${ARCHIVE_HOME}">research archive</a>, where appraised records give the finding and its limits and the rest wait in the reading queue.</p>
    <dl class="src-legend">${kinds.filter(([kind]) => used.has(kind)).map(([kind, label, text]) => `<div><dt><span class="src-kind" data-kind="${kind}">${label}</span></dt><dd>${text}</dd></div>`).join('')}</dl>
  </section>
  ${docLayout(toc('resources', 'Source groups', grouped.map(([id, title]) => [id, title])), grouped.map(([id, title, description, items]) => `<section class="lab-section src-group" id="src-${id}" aria-labelledby="src-${id}-title">
    <header class="lab-section-heading"><h2 id="src-${id}-title">${title}</h2><p>${description} <span class="src-count">${items.length} ${items.length === 1 ? 'source' : 'sources'}</span></p></header>
    <ul class="src-list">${items.map(sourceItem).join('')}</ul>
  </section>`).join(''))}`;
}

