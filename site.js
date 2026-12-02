// Routes, menus and redirects. No DOM access here, so the check script can import it in Node.
// Each page: [title, intro, menu label, last checked against the plan].
export const routeData = {
  plan: ['The plan', 'Your whole route on one clock, from the kit to the next bucket. Each step says what done looks like, what to do if it isn’t, and how much evidence stands behind it.', 'The plan', '2026-12-02'],
  cards: ['Bench cards', 'Six one-page cards for the six sessions at the bench. Print one, prop it beside the still-air box, and work down it with gloved hands.', 'Bench cards', '2026-12-02'],
  fix: ['Fix a problem', 'What you see, the likely cause, what to do, and whether to keep or throw it away, for every living stage of the route.', 'Fix a problem', '2026-12-02'],
  today: ['Today', 'Your dated run sheet: every task on the route from the day the kit arrives, and the daily care for each bucket.', 'Today', '2026-12-02'],
  records: ['Records', 'Everything you log, in one place, and the backup file that keeps it safe beyond this browser.', 'Records and backup', '2026-12-01'],
  grows: ['My grows', 'Each grain bag and bucket, traced to the culture it came from, with every pick weighed.', 'My grows', '2026-12-02'],
  'bank-log': ['Bank log', 'The vault and slants you have made, what is left, and when each check or re-bank is due.', 'Bank log', '2026-12-02'],
  purchase: ['Shopping list', 'Your route’s first order, with one total. Everything else the guide has priced is one switch away.', 'Shopping list', '2026-12-02'],
  trials: ['Trials', 'Small side-by-side tests that turn your buckets into evidence. Change one thing, keep the rest equal, weigh every flush.', 'Trials', '2026-12-01'],
  calculators: ['Calculators', 'Size a bucket, space out the next ones, and see what your harvests cost per pound.', 'Calculators', '2026-12-02'],
  reference: ['Reference', 'The reasoning, methods and background behind the plan, for when you want to know why.', 'Reference', '2026-12-01'],
  'grow-methods': ['Why this route', 'Kits, buckets, bags, tubs and beds compared with the research, and why the plan clones a kit, banks it and fruits it in a drilled bucket.', 'Why this route', '2026-12-02'],
  'starter-lab': ['Bench and methods', 'The still-air box, the Instant Pot cycle, agar, broth, jar lids and water vials in detail, with the evidence for each.', 'Bench and methods', '2026-12-02'],
  'culture-bank': ['How a culture bank works', 'Why a vault of identical copies keeps a strain productive for years, and every storage method growers use, compared.', 'Culture bank methods', '2026-12-02'],
  'mushroom-tiers': ['Choose a species', 'Compare 41 mushrooms for home growing, see where lion’s mane, your second culture, fits, and check any other against your bucket, your room by season and your fridge.', 'Choose a species', '2026-12-02'],
  'after-harvest': ['After the harvest', 'Picking, storing, drying and cooking oysters, vitamin D from light, and what to do with a spent bucket.', 'After the harvest', '2026-12-01'],
  learn: ['Learning cards', 'Short answers to the questions behind the plan, from how mushrooms grow to why a plate shows contamination broth hides.', 'Learning cards', '2026-12-02'],
  kits: ['Ready-to-fruit kits', 'Your route starts with a kit: fruit it, then clone a young mushroom from it. Here is what to expect from one, and where to buy the next.', 'Kits', '2026-12-02'],
  resources: ['Sources and evidence', 'Every source the guide cites, grouped by the step it supports and labeled by kind, with links into the research archive.', 'Sources', '2026-12-01'],
  'decision-log': ['Decision log', 'Each choice behind the plan, when it was made, why, and which pages it touched.', 'Decision log', '2026-12-02']
};

export const navLabel = route => routeData[route]?.[2] ?? routeData[route]?.[0] ?? route;

// Home plus five destinations. Every page is in one group, so it is two taps from home.
export const siteMap = [
  ['Learn', ['learn', 'grow-methods', 'starter-lab', 'culture-bank', 'mushroom-tiers', 'after-harvest']],
  ['Plan', ['plan', 'cards', 'today']],
  ['Fix', ['fix']],
  ['Records', ['records', 'today', 'grows', 'bank-log', 'purchase', 'trials', 'calculators']],
  ['Reference', ['reference', 'kits', 'resources', 'decision-log']]
];
export const primaryNav = [['learn', 'Learn'], ['plan', 'Plan'], ['fix', 'Fix'], ['records', 'Records'], ['reference', 'Reference']];
// A page listed in two menu groups belongs to this one for breadcrumbs and the header highlight.
const homeGroup = { today: 'Records' };
export const groupOf = route => homeGroup[route] ?? siteMap.find(([, routes]) => routes.includes(route))?.[0] ?? '';

// Old links keep working. A full "route/anchor" match wins; otherwise the route alone is mapped
// and its old anchor dropped, unless the anchor is kept on the new page (keepAnchor).
export const legacy = {
  'grow-methods/plan': 'plan/grain',
  'culture-bank/build': 'plan/bank', 'culture-bank/revive': 'plan/restart', 'culture-bank/schedule': 'plan/year',
  'culture-bank/planner': 'bank-log/planner', 'culture-bank/tracker': 'bank-log/tracker',
  'lab/liquid-only': 'starter-lab/broth', 'lab/pressure': 'starter-lab/pot', 'lab/jars': 'starter-lab/lids', 'lab/agar': 'starter-lab/agar',
  'lab/liquid': 'starter-lab/broth', 'lab/library': 'culture-bank', 'lab/shopping': 'purchase', 'lab/masters': 'grow-methods/substrate', 'lab/straw': 'grow-methods/substrate',
  'lab/target-setup': 'plan', 'lab/current-setup': 'plan', 'setup/target': 'plan', 'setup/current': 'plan', 'setup/instant-pot': 'starter-lab/pot',
  'oyster-guide/recipes': 'calculators/bucket', 'oyster-guide/trial': 'trials', 'oyster-guide/substrates': 'grow-methods/more',
  'syringe/picture': 'plan/picture', 'syringe/terms': 'plan/terms', 'syringe/bank': 'plan/bank', 'syringe/working': 'plan/working',
  'syringe/grow': 'plan/grain', 'syringe/safety': 'plan/rules', 'syringe/cost': 'plan/order',
  'process/bench': 'plan/bench', 'process/bank': 'plan/bank', 'process/grow': 'plan/grain', 'process/read': 'plan/evidence',
  start: 'plan', finder: 'plan', suppliers: 'kits', species: 'mushroom-tiers', environment: 'plan/bucket', equipment: 'purchase',
  recipes: 'starter-lab', syringe: 'plan', process: 'plan', setup: 'plan', 'oyster-guide': 'grow-methods/more', troubleshoot: 'fix',
  calendar: 'today', harvest: 'plan/harvest', fundamentals: 'learn/fundamentals', lab: 'starter-lab', cooking: 'after-harvest'
};

// Element ids on each page are this prefix plus the anchor in the link (#route/anchor).
export const anchorPrefix = {
  plan: 'plan-', cards: 'card-', fix: 'fix-', today: 'today-', records: 'records-', grows: 'batch-', 'bank-log': 'banklog-',
  purchase: 'purchase-', trials: 'trial-', calculators: 'calc-', reference: 'ref-', learn: 'module-', 'grow-methods': 'grow-',
  'starter-lab': 'starter-', 'culture-bank': 'bank-', 'mushroom-tiers': 'mushroom-tiers/', 'after-harvest': 'harvest-',
  kits: 'kits-', resources: 'src-', 'decision-log': 'decision-'
};

// Pages where an in-page link scrolls instead of re-rendering.
export const documentRoutes = new Set(['plan', 'cards', 'fix', 'today', 'records', 'trials', 'calculators', 'reference', 'learn', 'grow-methods',
  'starter-lab', 'culture-bank', 'mushroom-tiers', 'after-harvest', 'kits', 'resources', 'decision-log', 'bank-log']);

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
