// Routes, menus and redirects. No DOM access here, so the check script can import it in Node.
// Each page: [title, intro, menu label, last checked against the plan].
export const routeData = {
  start: ['Start here', 'Your kit, a first-kit checklist, the first weeks on one clock, and the questions every first grow raises.', 'Start here', '2026-12-02'],
  finder: ['Find your method', 'Three questions about your goal, budget and room, and one suggestion for where to start.', 'Find your method', '2026-12-02'],
  lab: ['Cultivation Lab', 'Every sitting at the bench in order, with its day, its printable card and the method behind it.', 'Cultivation Lab', '2026-12-05'],
  'still-air-box': ['Still-air box guide', 'Build or buy, what the one controlled study found, the covered box built from your Homz 112 qt tote, and the routine that keeps the air still.', 'Still-air box', '2026-12-18'],
  recipes: ['Cultivation recipes', 'The route’s agar, broth, pot run and bucket in one place, and the published protocols the guide draws on.', 'Recipes', '2026-12-02'],
  setup: ['My setup', 'Your two cultures, your bench and room, and the routine you are building toward, read from your records.', 'My setup', '2026-12-02'],
  plan: ['The plan', 'Your whole route on one clock, from the kit to the next bucket. Each step says what done looks like, what to do if it isn’t, and how much evidence stands behind it.', 'The plan', '2026-12-08'],
  cards: ['Bench cards', 'One printable card for building the still-air box, then one for each session at the bench. Print one, prop it beside the box, and work down it with gloved hands.', 'Bench cards', '2026-12-05'],
  fix: ['Fix a problem', 'What you see, the likely cause, what to do, and whether to keep or throw it away, for every living stage of the route.', 'Fix a problem', '2026-12-02'],
  today: ['Today', 'Your dated run sheet: every task on the route from the day the kit arrives, and the daily care for each batch.', 'Today', '2026-12-05'],
  'bucket-plan': ['Bucket handbook', 'Your living document for pearl oyster and lion’s mane in reusable buckets: your setup, the recipe, every step from pellets to the last flush, cleaning, and the records that revise it.', 'Bucket handbook', '2026-12-08'],
  'fruiting-chamber': ['Shelf fruiting chamber', 'Cover a wire rack of its own and humidify it so your buckets fruit in steady, humid air: what it has to hold, which enclosure, the build, the settings, the daily routine, and the safety rules that come with a humid box indoors.', 'Fruiting chamber', '2026-12-20'],
  records: ['Records', 'Everything you log, in one place, and the backup file that keeps it safe beyond this browser.', 'Records and backup', '2026-12-01'],
  grows: ['My grows', 'Every batch on one board, from the plates and broth to the grain jars, the buckets and the vault: each card moves lane to lane with one tap, with its prep, what to expect and when it’s ready.', 'My grows', '2026-12-08'],
  'bank-log': ['Bank log', 'The vault and slants you have made, what is left, and when each check or re-bank is due.', 'Bank log', '2026-12-02'],
  purchase: ['Shopping list', 'Four versions of your list, from making nearly everything yourself to buying the hard parts. What you still need is highlighted, what you have or aren’t buying is greyed out, and the total is what’s left to buy.', 'Shopping list', '2026-12-07'],
  trials: ['Trials', 'Small side-by-side tests that turn your buckets into evidence. Change one thing, keep the rest equal, weigh every flush.', 'Trials', '2026-12-08'],
  calculators: ['Calculators', 'Size a bucket, plan grain hydration, space out the next grows, and see what your harvests cost per pound.', 'Calculators', '2026-12-02'],
  reference: ['Reference', 'The deeper pages behind the plan: the reasoning, the methods and the background, for when you want to know why.', 'Reference', '2026-12-02'],
  'grow-methods': ['Why this route', 'Kits, buckets, bags, tubs and beds compared with the research, and why the plan clones a kit, banks it and fruits it in a drilled bucket.', 'Why this route', '2026-12-02'],
  'substrate-energy': ['Substrate energy explorer', 'A working model of where a substrate’s calories sit, which mushrooms can unlock them, what molds reach first and what the grain spawn brings, checked against published yields.', 'Substrate energy', '2026-12-08'],
  'starter-lab': ['Bench and methods', 'The still-air box, the Instant Pot cycle, agar, broth, jar lids and water vials in detail, with the evidence for each.', 'Bench and methods', '2026-12-02'],
  'culture-bank': ['How a culture bank works', 'Why a vault of identical copies keeps a strain productive for years, and every storage method growers use, compared.', 'Culture bank methods', '2026-12-02'],
  'mushroom-tiers': ['Choose a species', 'Compare 41 mushrooms for home growing, see where lion’s mane, your second culture, fits, and check any other against your bucket, your room by season and your fridge.', 'Choose a species', '2026-12-08'],
  'after-harvest': ['After the harvest', 'Picking, storing, drying and cooking oysters, vitamin D from light, and what to do with a spent bucket.', 'After the harvest', '2026-12-01'],
  learn: ['Learning cards', 'Short answers to the questions behind the plan, from how mushrooms grow to why a plate shows contamination broth hides.', 'Learning cards', '2026-12-02'],
  kits: ['Ready-to-fruit kits', 'Your route starts with a kit: fruit it, then clone a young mushroom from it. Here is what to expect from one, and where to buy the next.', 'Kits', '2026-12-02'],
  resources: ['Sources and evidence', 'Every source the guide cites, grouped by the step it supports and labeled by kind, with links into the research archive.', 'Sources', '2026-12-01'],
  'paper-archive': ['Paper Archive', 'Search cultivation papers, read study findings and limitations, and open the original sources.', 'Paper Archive'],
  'decision-log': ['Decision log', 'Each choice behind the plan, when it was made, why, and which pages it touched.', 'Decision log', '2026-12-05']
};

export const navLabel = route => routeData[route]?.[2] ?? routeData[route]?.[0] ?? route;

// Home plus five groups, in the order a grower meets them. Every page is in exactly one group, so it is
// two taps from home, and the first page in each group is that group's landing page.
export const siteMap = [
  ['Start', ['start', 'plan', 'kits', 'finder', 'purchase']],
  ['Learn', ['learn', 'mushroom-tiers', 'grow-methods', 'substrate-energy', 'after-harvest', 'reference', 'resources', 'paper-archive']],
  ['Lab', ['lab', 'still-air-box', 'starter-lab', 'culture-bank', 'cards', 'recipes']],
  ['Grow', ['today', 'bucket-plan', 'fruiting-chamber', 'fix', 'setup', 'calculators', 'trials']],
  ['Records', ['records', 'grows', 'bank-log', 'decision-log']]
];
export const groupHome = Object.fromEntries(siteMap.map(([group, routes]) => [group, routes[0]]));
export const primaryNav = siteMap.map(([group, routes]) => [routes[0], group]);
export const groupOf = route => siteMap.find(([, routes]) => routes.includes(route))?.[0] ?? '';

// Old links keep working. A full "route/anchor" match wins; otherwise the route alone is mapped
// and its old anchor dropped, unless the anchor is kept on the new page (keepAnchor).
export const legacy = {
  'grow-methods/plan': 'plan/grain',
  'culture-bank/build': 'plan/bank', 'culture-bank/revive': 'plan/restart', 'culture-bank/schedule': 'plan/year',
  'culture-bank/planner': 'bank-log/planner', 'culture-bank/tracker': 'bank-log/tracker',
  'lab/liquid-only': 'starter-lab/broth', 'lab/pressure': 'starter-lab/pot', 'lab/jars': 'starter-lab/lids', 'lab/agar': 'starter-lab/agar',
  'lab/liquid': 'starter-lab/broth', 'lab/library': 'culture-bank', 'lab/shopping': 'purchase', 'lab/masters': 'grow-methods/substrate', 'lab/straw': 'grow-methods/substrate',
  'lab/target-setup': 'setup/target', 'lab/current-setup': 'setup/current', 'setup/instant-pot': 'starter-lab/pot',
  'learn/environment': 'learn/start', 'learn/troubleshoot': 'learn/start', 'learn/grows': 'learn/equipment', 'learn/cooking': 'learn/harvest',
  'oyster-guide/recipes': 'calculators/bucket', 'oyster-guide/trial': 'trials', 'oyster-guide/substrates': 'grow-methods/more',
  'syringe/picture': 'plan/picture', 'syringe/terms': 'plan/terms', 'syringe/bank': 'plan/bank', 'syringe/working': 'plan/working',
  'syringe/grow': 'plan/grain', 'syringe/safety': 'plan/rules', 'syringe/cost': 'plan/order',
  'process/bench': 'plan/bench', 'process/bank': 'plan/bank', 'process/grow': 'plan/grain', 'process/read': 'plan/evidence',
  suppliers: 'kits', species: 'mushroom-tiers/guide', environment: 'learn/start', equipment: 'learn/equipment',
  syringe: 'plan/syringe', process: 'plan/picture', 'oyster-guide': 'grow-methods/more', troubleshoot: 'fix',
  calendar: 'today', harvest: 'plan/harvest', fundamentals: 'learn/fundamentals', cooking: 'after-harvest'
};

// Element ids on each page are this prefix plus the anchor in the link (#route/anchor).
export const anchorPrefix = {
  plan: 'plan-', cards: 'card-', fix: 'fix-', today: 'today-', records: 'records-', grows: 'batch-', 'bank-log': 'banklog-',
  purchase: 'purchase-', trials: 'trial-', calculators: 'calc-', reference: 'ref-', learn: 'module-', 'grow-methods': 'grow-',
  'starter-lab': 'starter-', 'culture-bank': 'bank-', 'mushroom-tiers': 'mushroom-tiers/', 'after-harvest': 'harvest-',
  kits: 'kits-', resources: 'src-', 'paper-archive': 'paper-', 'decision-log': 'decision-', start: 'start-', finder: 'finder-', lab: 'lab-',
  recipes: 'recipes-', setup: 'setup-', 'still-air-box': 'sab-', 'bucket-plan': 'bucket-plan-', 'substrate-energy': 'energy-',
  'fruiting-chamber': 'chamber-'
};

// Pages where an in-page link scrolls instead of re-rendering.
export const documentRoutes = new Set(['plan', 'cards', 'fix', 'today', 'records', 'grows', 'trials', 'calculators', 'reference', 'learn', 'grow-methods',
  'starter-lab', 'culture-bank', 'mushroom-tiers', 'after-harvest', 'kits', 'resources', 'paper-archive', 'decision-log', 'bank-log', 'start', 'lab', 'recipes', 'setup', 'still-air-box', 'bucket-plan',
  'substrate-energy', 'fruiting-chamber']);

export function resolveHash(hash) {
  const full = legacy[hash];
  if (full) return full;
  const [route, anchor] = hash.split('/');
  if (Object.hasOwn(routeData, route)) return hash;
  const mapped = legacy[route];
  return mapped ?? hash;
}

export function parseHash(hash) {
  const resolved = resolveHash(hash);
  const [route, anchor] = resolved.split('/');
  return [Object.hasOwn(routeData, route) ? route : 'home', anchor, resolved !== hash ? resolved : ''];
}
