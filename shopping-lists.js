// The shopping list's four versions, from cheapest over the years to the plan as written. The toggle at the top
// of #purchase picks one; each row has a "have it" check, so the total is only what you still need to buy.
// Prices come from purchase-catalog.js and quantities from route.js, so nothing here can drift from the plan.
//
// A version: { id, name, short, summary, caveat, perBucket: [cents, words], groups }
// A group: [title, tier ('now' | 'later' | 'have'), items]
// An item: [catalog id or '', quantity, note, label for an item that isn't in the catalog, owned by default]
import { R, firstOrder } from './route.js';
import { catalog, price, money } from './cart.js';

const S = R.smallBucket, G = R.grainJar;
const perLb = id => price(id) / parseFloat(catalog.get(id)[2]);

// What one more small bucket costs: about half a pound of dry grain per bucket (it roughly doubles as it soaks up
// water) and the bucket's pellets. The bought-grain version spends one of a pair of sterile grain bags on two buckets instead.
const pellets = Math.round(perLb('hardwood') * S.pelletsLb);
const homeGrain = Math.round(perLb('rye-azure') * 0.5) + pellets;
const boughtGrain = Math.round(price('rye-bags') / 4) + pellets;
const planBucket = price('sterile-grain') + Math.round(perLb('hardwood') * R.bucket.pelletsLb);

// The rows every make-it-yourself version shares.
const bench = ['Still-air box and tools', 'now', [
  ['clear-tote', 1, 'Becomes the shell of the still-air box. Reuse a suitable tote if you have one.'],
  ['sab-covers', 1, 'Two become the elastic cuffs on the arm holes.'],
  ['hole-saw', 1, 'A 4 in saw with its arbor cuts both arm holes. Skip it if you own a 4 or 5 in hole saw and arbor.'],
  ['alcohol', 1, 'A 32 oz bottle for the box, gloves, jar tops and ports. 70% works better than 91% or 99%.'],
  ['gloves', 1, 'Easier to keep clean than skin.'],
  ['scalpels', 1, 'One per session, straight from the wrapper.'],
  ['syringes', 1, 'Move broth from Jar A to Jar B, and from Jar B into grain jars.'],
  ['needles', 1, 'Fit the syringes; a needle tip also lifts plugs out of vials.'],
  ['sharps', 1, 'Used blades and needles go straight in.']
]];
const agar = ['Agar plates and the vault, made at home', 'now', [
  ['agar-powder', 1, `${R.agar.agarG} g in ${R.agar.waterMl} mL makes ${R.agar.plates} plates, so 8 oz is years of plates.`],
  ['malt', 1, `${R.agar.maltG} g per agar batch, ${R.broth.jarA.maltG} g for Jar A and ${R.broth.jarB.maltG} g for Jar B. A pound lasts several years.`],
  ['reusable-dishes', 1, 'Pour your own plates into these, then wash and re-sterilize them. Nothing pre-poured.'],
  ['cryovials', 1, `The Castellani vault: ${R.bank.plugs} agar plugs in each vial of sterile water. A hundred covers the vault, a second set kept somewhere else, and re-banking.`],
  ['distilled-water', 1, 'For vials, broth and agar. Never bacteriostatic water.'],
  ['parafilm', 1, 'Wraps the seam of each plate, so it stays clean and dries slowly.']
]];
const lids = ['Broth jars, with lids you make', 'now', [
  ['pint-jars', 1, 'Two broth jars, two agar jars, one to stand the vials in, and grain jars.'],
  ['injection-ports', 1, 'Drill a small hole in a canning lid and stick a port over it: a needle goes through and it reseals.'],
  ['lid-filters', 1, 'Drill a ¼-inch hole and stick a 0.22 µm filter over it, so the jar breathes but keeps spores out.'],
  ['stir-plate', 1, 'Optional: stirs the broth so it stays even and draws cleanly. A daily swirl works too.']
]];
const buckets = ['Buckets and fruiting', 'now', [
  ['bucket', 1, `Kept whole: hydrate pellets for two small buckets at a time, or pasteurize straw in your pillowcase.`],
  ['bucket-lid', 1, 'Three lids: one covers the hydrating bucket while it cools overnight.'],
  ['bucket-2', 1, `Drill ¼-inch holes about ${R.bucket.holeSpacingIn} inches apart (${S.holes} a bucket) and ${S.drains} ⅛-inch drain holes. Each takes ${S.pelletsLb} lb of pellets, ${S.waterLb} lb (${S.waterGal} gallon) of boiling water and ${S.grainLb} lb of grain.`],
  ['hardwood', 1, `Forty pounds fills about ten 2-gallon buckets at ${S.pelletsLb} lb each.`],
  ['clear-bag', 1, 'Drape one loosely over each bucket once pins show.'],
  ['hygrometer', 1, 'Room temperature and humidity at the bucket.'],
  ['n95', 1, 'For harvest days: oyster spores are a known allergen.']
]];
const later = ['Only if you want them', 'later', [
  ['gypsum', 1, 'A teaspoon per jar keeps grain from clumping. Optional.'],
  ['probe', 1, 'Checks that hot water and pellets have cooled before spawning, and holds a straw bath near 160 °F.'],
  ['chopped-straw', 1, 'Only to try straw: hold it in your pillowcase in the 5-gallon bucket of water at about 160 °F for 1–2 hours.']
]];
const have = extra => ['You already have these', 'have', [
  ['bttr-kit', 1, 'Your pearl oyster kit: fruit it, then clone a young mushroom from it.', '', true],
  ['mister', 1, 'Your spray bottles do this job.', '', true],
  ['', 1, 'Your 6-quart Instant Pot Pro sterilizes broth, vials, agar and dishes.', '6-quart Instant Pot Pro', true],
  ['', 1, 'Holds straw in the hot-water bath, if you try straw.', 'A pillowcase', true],
  ['', 1, 'A kitchen scale with 1 g steps.', 'Kitchen scale', false],
  ['', 1, 'A drill with ¼-inch and ⅛-inch bits, for lids and buckets.', 'Drill and bits', false],
  ['', 1, 'Aluminum foil, a stockpot for simmering grain, a colander to drain it, an oven mitt, paper towels, labels, a permanent marker and a small lidded box for the fridge.', 'Kitchen odds and ends', false],
  ['', 1, 'Two gallon zipper bags, clear packing tape and two smooth 6 in metal weights for the still-air box’s flaps.', 'Flap supplies', false],
  ...extra
]];

export const listVariants = [
  {
    id: 'diy-pot', name: 'Make it all, Instant Pot only', short: 'Cheapest. Grain in the Pro needs testing first.',
    summary: `You pour your own plates, make your own broth and lids, and sterilize grain in pint jars in the Instant Pot, ${G.potPints} at a time, then fruit in 2-gallon buckets. After the first order a bucket costs about ${money(homeGrain)}.`,
    caveat: `The Pro reaches ${R.pot.psi}, not 15 psi, and nobody has tested grain jars in one. Run each load twice, ${G.gapHours} hours apart, as UC does for grain, with a steam integrator buried in one jar and one jar left uninoculated for two weeks. Until those pass, treat Pro grain as a trial.`,
    perBucket: [homeGrain, `${S.gallons}-gallon bucket, your own grain`],
    groups: [bench, agar, lids,
      ['Grain jars, made in the Instant Pot', 'now', [
        ['rye-azure', 1, `Soak about ${G.soakHours} hours, simmer ${G.simmerMin} minutes, let the surface dry, and fill pint jars to ${G.headroomIn} inches below the rim. Two pints spawn one 2-gallon bucket.`],
        ['integrator-strips', 1, 'One in the middle of a grain jar on each of your first loads. If it doesn’t change, the center didn’t get enough heat.']
      ]],
      buckets, later, have([])]
  },
  {
    id: 'diy-canner', name: 'Make it all, with a 15 psi canner', short: 'Costs more up front, but grain gets the standard cook.',
    summary: `The same as making it all, but grain goes in quart jars in a pressure canner that holds 15 psi, ${G.cannerQuarts} jars a load for the standard ${G.cannerMinutes} minutes. After the first order a bucket costs about ${money(homeGrain)}.`,
    caveat: 'The canner removes the open question about grain in the Pro. Broth, vials and agar can stay in the Pro.',
    perBucket: [homeGrain, `${S.gallons}-gallon bucket, your own grain`],
    groups: [bench, agar, lids,
      ['Grain jars, made in a pressure canner', 'now', [
        ['canner', 1, `Holds 15 psi, so quart jars of grain get ${G.cannerMinutes} minutes, as GroCycle’s method does. Seven quarts a load.`],
        ['mason-jars', 1, 'Quart jars for grain, with lids you drill the same way.'],
        ['rye-azure', 1, `Soak about ${G.soakHours} hours, simmer ${G.simmerMin} minutes, let the surface dry, and fill to ${G.headroomIn} inches below the rim. One quart spawns one 2-gallon bucket.`],
        ['integrator-strips', 1, 'Optional for a canner: one in the first load confirms the middle of a full jar gets there.']
      ]],
      buckets, later, have([])]
  },
  {
    id: 'buy-grain', name: 'Make the rest, buy the grain', short: 'Homemade plates, broth and lids; grain bought sterile.',
    summary: `You make plates, broth and lids, and buy grain sterile, since grain is the hardest thing to sterilize at home. A pair of 2¼–2½ lb grain bags spawns four 2-gallon buckets, so after the first order a bucket costs about ${money(boughtGrain)}.`,
    caveat: 'A good way to start while you test the Pro with grain jars on the side. Switch to making grain once the integrator strips and control jars pass.',
    perBucket: [boughtGrain, `${S.gallons}-gallon bucket, bought grain`],
    groups: [bench, agar, lids,
      ['Grain, bought sterile', 'now', [
        ['rye-bags', 1, `Two sterile grain bags with rye in the mix and injection ports. Each bag spawns two 2-gallon buckets, about ${S.grainLb} lb apiece.`]
      ]],
      buckets, later, have([])]
  },
  {
    id: 'plan', name: 'The plan as written', short: 'Bought plates, slants, lids and grain, and 5-gallon buckets.',
    summary: `The plan’s own first order: bought plates and slants, ready-made broth lids, a sterile grain bag and a ${R.bucket.gallons}-gallon bucket. The least to make, and the most to buy again.`,
    caveat: 'The numbers on the plan, the run sheet and the bench cards follow this version.',
    perBucket: [planBucket, `${R.bucket.gallons}-gallon bucket, bought grain`],
    groups: firstOrder.map(([title, tier, items]) => [title, tier, items.map(([id, qty, note, label]) => [id, qty, note, label ?? '', tier === 'have'])])
  }
];

export const variantById = new Map(listVariants.map(variant => [variant.id, variant]));
export const defaultVariant = 'diy-pot';

// The key a "have it" check is saved under: the catalog id, or the label for things that aren't in the catalog.
export const haveKey = (id, label) => id || 'x-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Whether a row counts as owned: your own check if you made one, otherwise the row's default.
export const isOwned = (state, [id, , , label, owned]) => {
  const saved = state.have?.[haveKey(id, label)];
  return saved === undefined ? Boolean(owned) : saved;
};

// One version's rows with prices: [group title, tier, [{ key, id, qty, note, name, pack, retailer, url, cents, owned }]].
export function variantRows(variant, state) {
  return variant.groups.map(([title, tier, items]) => [title, tier, items.map(item => {
    const [id, qty, note, label] = item;
    const product = id ? catalog.get(id) : null;
    return {
      key: haveKey(id, label ?? ''), id, qty, note, tier,
      name: product ? product[1] : label, pack: product?.[2] ?? '', retailer: product?.[4] ?? '', url: product?.[5] ?? '',
      cents: product && tier !== 'have' ? product[3] * qty : 0, owned: isOwned(state, item)
    };
  })]);
}

// Totals for the "to buy now" box: what's left to buy now, what's owned, and what waits for later.
export function variantTotals(variant, state) {
  const rows = variantRows(variant, state).flatMap(([, , items]) => items);
  const now = rows.filter(row => row.tier === 'now');
  const toBuy = now.filter(row => !row.owned);
  return {
    toBuyCents: toBuy.reduce((sum, row) => sum + row.cents, 0), toBuyCount: toBuy.length,
    haveCount: rows.filter(row => row.owned).length, rowCount: rows.length,
    laterCents: rows.filter(row => row.tier === 'later' && !row.owned).reduce((sum, row) => sum + row.cents, 0)
  };
}
