// The shopping list's four versions, from cheapest over the years to the plan as written. The toggle at the top
// of #purchase picks one; each row has a "have it" check, so the total is only what you still need to buy.
// Prices come from purchase-catalog.js and quantities from route.js, so nothing here can drift from the plan.
//
// A version: { id, name, short, summary, caveat, perBucket: [cents, words], groups }
// A group: [title, tier ('now' | 'later' | 'have'), items]
// An item: [catalog id or '', quantity, note, label for an item that isn't in the catalog, owned by default]
import { R, firstOrder } from './route.js';
import { catalog, price, money } from './cart.js';
import { grams, gramsPerPound } from './journal.js';
import { gear, isSkipped } from './my-gear.js';
import { ryeBuckets, ryeLbPerBucket, wheatBuckets, wheatLb } from './local-pickup.js';

const S = R.bucketPlan, G = R.grainJar;
const perLb = id => price(id) / parseFloat(catalog.get(id)[2]);

// Per-bucket estimates use the pearl oyster recipe. Home rye roughly doubles in weight when hydrated.
const oysterSpawnLb = (S.pelletsG + S.waterG) * S.oyster.spawnPercent / 100 / gramsPerPound;
const pellets = Math.round(perLb('hardwood') * S.pelletsG / gramsPerPound);
const homeGrain = Math.round(perLb('rye-azure') * oysterSpawnLb / 2) + pellets;
const boughtGrain = Math.round(price('rye-bags') * oysterSpawnLb / (2 * 2.25)) + pellets;
const planBucket = Math.round(perLb('sterile-grain') * oysterSpawnLb) + pellets;

// The rows every make-it-yourself version shares.
const bench = ['Still-air box and tools', 'now', [
  ['clear-tote', 1, 'Becomes the shell of the still-air box. Reuse a suitable tote if you have one.'],
  ['sab-covers', 1, 'Two become the elastic cuffs on the arm holes.'],
  ['hole-saw', 1, 'This 4 in saw cuts only the compact holes. Your Homz layout <a href="#still-air-box/build">drills and snips 6 in holes</a>, so you can skip it.'],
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
  ['injection-ports', 1, 'Center the port over its own hole in a steam-rated lid. See the <a href="#starter-lab/lids">lid drilling and assembly guide</a>.'],
  ['lid-filters', 1, 'Center the filter over its own ¼ in hole. Check the package for the drilling dimensions and steam rating.'],
  ['stir-plate', 1, 'Optional: stirs the broth so it stays even and draws cleanly. A daily swirl works too.']
]];
// Making your own grain adds the lidded buckets that hold the bulk rye.
const buckets = ownGrain => ['Buckets and fruiting', 'now', [
  ownGrain
    ? ['bucket', 1, `A four-pack: one kept undrilled, for the pellets, mixing and soaking a bucket between flushes, ${ryeBuckets === 2 ? 'two' : ryeBuckets} that keep the ${ryeBuckets * ryeLbPerBucket} lb of rye dry and sealed, ${ryeLbPerBucket} lb each, and ${wheatBuckets === 1 ? 'one' : wheatBuckets} for the ${wheatLb} lb bag of wheat berries. If the pellets take their boiling water in here, stand it where it will stay before you pour, and leave it until it cools.`]
    : ['bucket', 1, 'A four-pack: keep one undrilled for the pellets, mixing and soaking a bucket between flushes, and the rest for storage. If the pellets take their boiling water in here, stand it where it will stay before you pour, and leave it until it cools.'],
  ['bucket-lid', ownGrain ? 1 + ryeBuckets + wheatBuckets : 1, ownGrain ? 'One gasketed lid for each bucket. On the mixing bucket, rest it on without snapping it down while the pellets are hot.' : 'Keeps the undrilled bucket covered between uses.'],
  ['bucket-2', S.buckets.length + S.spares, `Six ${S.gallons}-gallon pails with lids: four for the handbook, two per species, and two spares. Pearl oyster gets ${S.oyster.holes} side holes of ${S.oyster.holeIn} inch, lion’s mane ${S.lion.holes} of ${S.lion.holeIn} inch, as your bucket handbook shows.`],
  ['step-bit', 1, `One bit for every pail: stop at its ${S.oyster.holeIn} in step for pearl oyster and its ${S.lion.holeIn} in step for lion’s mane. Its ¼ in step drills jar lids too.`],
  ['hardwood', 1, `Weigh out ${grams(S.pelletsG)} plain pellets per bucket. A 40 lb bag makes about ${Math.floor(40 * gramsPerPound / S.pelletsG)} full batches.`],
  ['clear-bag', 1, 'Drape one loosely over each lidded bucket from packing through fruiting. Wash it between batches.'],
  ['hygrometer', 1, 'Room temperature and humidity at the bucket.'],
  ['n95', 1, 'For harvest days: oyster spores are a known allergen.']
]];
const later = ['Only if you want them', 'later', [
  ['gypsum', 1, 'A teaspoon per jar keeps grain from clumping. Optional.'],
  ['probe', 1, `Measures the heat hold, ${S.holdF} °F for about ${S.holdHours} hours for pellets or straw, and checks the mix has cooled before spawning. Without one, the hold goes in your log as unmeasured.`],
  ['chopped-straw', 1, `Only to try straw: chop it to ${S.straw.chopIn} inches, hold it in a heat-rated pot at ${S.holdF} °F for at least ${S.holdHours} hours, then lift it out in your pillowcase to drain.`]
]];
const have = extra => ['You already have these', 'have', [
  ['bttr-kit', 1, 'Your pearl oyster kit: fruit it, then clone a young mushroom from it.', '', true],
  ['mister', 1, 'Your spray bottles do this job.', '', true],
  ['', 1, 'Your 6-quart Instant Pot Pro sterilizes broth, vials, agar and dishes.', '6-quart Instant Pot Pro', true],
  ['', 1, 'Holds straw in the hot-water bath, if you try straw.', 'A pillowcase', true],
  ['', 1, 'A kitchen scale with 1 g steps.', 'Kitchen scale', true],
  ['', 1, `A drill, a sharp ¼-inch bit for the still-air box’s arm holes, and a ${S.drainIn}-inch bit for drains. The step bit above drills the pails.`, 'Drill and bits', false],
  ['', 1, 'Aluminum foil, a stockpot for simmering grain, a heat-rated pot with a lid for the pellets’ heat hold (the stockpot works), a colander, oven mitts, towels to wrap the pot, paper towels, labels, a permanent marker and a small lidded box for the fridge.', 'Kitchen odds and ends', false],
  ['', 1, 'Two gallon zipper bags, clear packing tape and four to six wooden chopsticks, cut to 8½ in, to weight the still-air box’s flaps.', 'Flap supplies', false],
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
        ['rye-azure', 1, `Soak about ${G.soakHours} hours, simmer ${G.simmerMin} minutes, let the surface dry, and fill pint jars to ${G.headroomIn} inches below the rim. Weigh out finished spawn by species.`],
        ['integrator-strips', 1, 'One in the middle of a grain jar on each of your first loads. If it doesn’t change, the center didn’t get enough heat.']
      ]],
      buckets(true), later, have([])]
  },
  {
    id: 'diy-canner', name: 'Make it all, with a 15 psi canner', short: 'Costs more up front, but grain gets the standard cook.',
    summary: `The same as making it all, but grain goes in quart jars in a pressure canner that holds 15 psi, ${G.cannerQuarts} jars a load for the standard ${G.cannerMinutes} minutes. After the first order a bucket costs about ${money(homeGrain)}.`,
    caveat: 'The canner removes the open question about grain in the Pro. Broth, vials and agar can stay in the Pro.',
    perBucket: [homeGrain, `${S.gallons}-gallon bucket, your own grain`],
    groups: [bench, agar, lids,
      ['Grain jars, made in a pressure canner', 'now', [
        ['canner', 1, `Holds 15 psi, so quart jars of grain get ${G.cannerMinutes} minutes, as GroCycle’s method does. Seven quarts a load.`],
        ['mason-jars', 1, 'Quart jars for grain, with <a href="#starter-lab/lids">lids you drill the same way</a>.'],
        ['rye-azure', 1, `Soak about ${G.soakHours} hours, simmer ${G.simmerMin} minutes, let the surface dry, and fill to ${G.headroomIn} inches below the rim. Weigh out finished spawn by species.`],
        ['integrator-strips', 1, 'Optional for a canner: one in the first load confirms the middle of a full jar gets there.']
      ]],
      buckets(true), later, have([])]
  },
  {
    id: 'buy-grain', name: 'Make the rest, buy the grain', short: 'Homemade plates, broth and lids; grain bought sterile.',
    summary: `You make plates, broth and lids, and buy grain sterile. Once it’s colonized, weigh it by species for each bucket. The estimated pearl oyster ingredient cost is ${money(boughtGrain)} per bucket.`,
    caveat: 'A good way to start while you test the Pro with grain jars on the side. Switch to making grain once the integrator strips and control jars pass.',
    perBucket: [boughtGrain, `${S.gallons}-gallon bucket, bought grain`],
    groups: [bench, agar, lids,
      ['Grain, bought sterile', 'now', [
        ['rye-bags', 1, 'Two sterile grain bags with rye in the mix and injection ports. Weigh out the colonized grain for each bucket.']
      ]],
      buckets(false), later, have([])]
  },
  {
    id: 'plan', name: 'The plan as written', short: 'Bought plates, slants, lids and grain, with reusable buckets.',
    summary: `The plan’s first order includes bought plates and slants, ready-made broth lids, a sterile grain bag and ${S.gallons}-gallon buckets.`,
    caveat: 'The per-bucket estimate is for pearl oyster ingredients, using a share of the grain bag.',
    perBucket: [planBucket, `${S.gallons}-gallon pearl oyster bucket, bought grain`],
    groups: firstOrder.map(([title, tier, items]) => [title, tier, items.map(([id, qty, note, label]) => [id, qty, note, label ?? '', tier === 'have'])])
  }
];

export const variantById = new Map(listVariants.map(variant => [variant.id, variant]));
// You have a 15 psi canner and quart jars, so the list opens on the version that uses them.
export const defaultVariant = 'diy-canner';

// The key a "have it" check is saved under: the catalog id, or the label for things that aren't in the catalog.
export const haveKey = (id, label) => id || 'x-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Whether a row counts as owned: your own check if you made one, otherwise the row's default or what my-gear.js
// says you have.
export const isOwned = (state, [id, , , label, owned]) => {
  const saved = state.have?.[haveKey(id, label)];
  return saved === undefined ? Boolean(owned) || gear[id]?.[0] === 'have' : saved;
};

// One version's rows with prices: [group title, tier, [{ key, id, qty, note, name, pack, retailer, url, cents, owned, skip, skippable }]].
// skip marks a row you aren't buying (my-gear.js); it stays on the list, greyed out, and out of the totals.
// skippable says it goes back to skipped if you untick "Have it".
export function variantRows(variant, state) {
  return variant.groups.map(([title, tier, items]) => [title, tier, items.map(item => {
    const [id, qty, note, label] = item;
    const product = id ? catalog.get(id) : null;
    const owned = isOwned(state, item);
    return {
      key: haveKey(id, label ?? ''), id, qty, note, tier,
      name: product ? product[1] : label, pack: product?.[2] ?? '', retailer: product?.[4] ?? '', url: product?.[5] ?? '',
      cents: product && tier !== 'have' ? product[3] * qty : 0, owned, skip: !owned && tier !== 'have' && isSkipped(state, id),
      skippable: tier !== 'have' && gear[id]?.[0] === 'skip'
    };
  })]);
}

// Totals for the "to buy now" box: what's left to buy now, what's owned, what you aren't buying and what waits for later.
export function variantTotals(variant, state) {
  const rows = variantRows(variant, state).flatMap(([, , items]) => items);
  const now = rows.filter(row => row.tier === 'now');
  const toBuy = now.filter(row => !row.owned && !row.skip);
  return {
    toBuyCents: toBuy.reduce((sum, row) => sum + row.cents, 0), toBuyCount: toBuy.length,
    haveCount: rows.filter(row => row.owned).length, skipCount: rows.filter(row => row.skip).length, rowCount: rows.length,
    laterCents: rows.filter(row => row.tier === 'later' && !row.owned && !row.skip).reduce((sum, row) => sum + row.cents, 0)
  };
}
