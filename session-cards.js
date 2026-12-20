import { R, rules, sessions, schedule } from './route.js';
import { sourcesLine, toc, docLayout } from './ui.js';
import { sabCard, sabTitle } from './still-air-box.js';
import { grams } from './journal.js';
import { dryGrainFor, quartJarsFor } from './calc.js';
import { jarsInWords } from './bucket-plan.js';

// Six printable bench cards, one per sitting at the bench. Every number comes from route.js, so a
// reprint always matches the plan. "Print" buttons carry data-print-card="<id>" or "all": app.js sets
// document.body.dataset.print to that value, calls window.print() and then clears it; the print rules
// in style-fix.css show only the chosen card.

const rule = Object.fromEntries(rules.map(([id, text, why], i) => [id, { n: i + 1, text, why }]));
const task = id => schedule.find(entry => entry.id === id);

// Day number on the run sheet, counting the day the kit arrives as Day 1.
function dayOf(id) {
  let day = 1;
  for (let entry = task(id); entry; entry = entry.after ? task(entry.after) : null) day += entry.days;
  return day;
}
const gap = id => task(id).days;
const span = days => ({ 7: 'a week', 14: 'two weeks', 21: 'three weeks', 28: 'four weeks' })[days] ?? `${days} days`;
const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const pad = n => String(n).padStart(2, '0');
const F = `${R.grain.colonizeF} °F`;
const code = R.parent.code;
// The grain and pack cards follow your bucket handbook (R.bucketPlan) and the canner's grain jars (R.grainJar).
// Spawn is a share of the hydrated wood before spawn, as the handbook defines it.
const S = R.bucketPlan, G = R.grainJar;
const spawnG = species => (S.pelletsG + S.waterG) * species.spawnPercent / 100;
const spawn = species => grams(spawnG(species));
// The least dry rye that hydrates to a bucket's spawn at the grain calculator's rye target.
const rye = species => grams(dryGrainFor(spawnG(species)));
// The quart jars that rye takes, in words, not counting the control.
const ryeJars = species => jarsInWords(quartJarsFor(dryGrainFor(spawnG(species))));
const oysterName = R.parent.name.toLowerCase(), lionName = R.second.name.toLowerCase();

// step: the plan step (#plan/<step>); fix: the Fix page section or row (#fix/<fix>).
const cards = {
  pot: {
    step: 'bench', fix: 'plate-control', keys: ['ipstudy', 'ipagar', 'ipmanual'],
    when: `Day ${dayOf('pot')} after the kit arrives · about ${R.pot.runHours} hours, mostly waiting`,
    layout: [
      'The Instant Pot Pro and rack, foil, an oven mitt',
      `Jar A: ${R.broth.jarA.waterMl} mL distilled water, ${R.broth.jarA.maltG} g light malt. Jar B: ${R.broth.jarB.waterMl} mL, ${R.broth.jarB.maltG} g. Filtered lids finger-tight`,
      `${R.bank.vials} vials of ${R.bank.vialFillMl} mL distilled water, caps a quarter turn loose, in a pint jar under foil`,
      `Agar, if you pour your own: ${R.agar.waterMl} mL distilled water, ${R.agar.maltG} g malt, ${R.agar.agarG} g agar in ${numberWords[R.agar.jars]} pint jars`,
      'Foil-wrapped steel tools; the still-air box wiped for pouring'
    ],
    moves: [
      `Rack in, then ${R.pot.waterMl} mL of water in the pot.`,
      'Jars on the rack, lids loose or foil on top. Nothing touches the lid or valves, and the lid closes normally.',
      `${R.pot.setting}, ${R.pot.minutes} minutes, Keep Warm ${R.pot.keepWarm}.`,
      `Let it release on its own, ${R.pot.releaseMinutes} minutes or more; never switch to Venting. Open the lid away from your face.`,
      'Agar into the still-air box. Pour about 20 mL a plate once the jar is comfortable to hold.',
      'Tighten the cooled vial caps inside the box. Keep one plate and one vial as this run’s controls.'
    ],
    numbers: [
      ['Water in the pot', `${R.pot.waterMl} mL`],
      ['Program', `${R.pot.setting}, ${R.pot.minutes} min`],
      ['Pressure on High', R.pot.psi],
      ['Release', `Natural, ${R.pot.releaseMinutes} min`],
      ['Broth', `${R.broth.maltPercent}% light malt, under ${R.broth.maxMl} mL a jar`],
      ['Agar', `${R.agar.percent}% malt, ${R.agar.percent}% agar`]
    ],
    label: 'Each broth jar: “Jar A” or “Jar B”, “blank” and the date. The plate sleeve and the vial jar: the date of the run. In My grows, tap “Broth made today” on the rows for Jar A and Jar B.',
    check: [
      `Closed at room temperature: plates and broth ${R.pot.controlDays} days, vials ${R.pot.vialControlDays}.`,
      'Throw out, unopened, any plate that grows and any cloudy jar or vial.',
      'A control that grows means the whole run failed: run it again.'
    ],
    rules: ['pot', 'burns']
  },
  clone: {
    step: 'clone', fix: 'plate', keys: ['labskills', 'sabUse', 'stametsP'],
    when: `Day ${dayOf('clone')}, once the controls are clean and the kit has young mushrooms · about 30 minutes`,
    layout: [
      'The still-air box, gloves, 70% alcohol and paper towels',
      `${R.clone.plates} bought agar plates`,
      'One young, firm mushroom picked from the kit today, before its cap flattens',
      'A sterile scalpel or needle, still wrapped, plus a spare, and the sharps container',
      'A pencil, labels and pre-cut tape strips'
    ],
    moves: [
      'Wipe the box, gloves and plate edges with alcohol; let it dry. No flame anywhere near, and no spraying once a plate is open.',
      'Wipe the outside of the mushroom with a paper towel damp with alcohol, then let it dry.',
      'Tear the mushroom open by hand, lengthwise through the stem, so the inside is exposed without a blade touching the outside.',
      `Only now take a needle’s cap off. With the scalpel or needle, lift a piece of inner tissue about ${R.clone.pieceMm} mm across from where the stem meets the cap, never the gills or skin. If the tip touches anything but tissue or agar, use the spare.`,
      `Set the mushroom down, torn side up. Lift each plate lid just enough to set the piece down and press it in lightly so it comes off the tip. ${R.clone.pieces} pieces a plate, spread apart, all ${numberWords[R.clone.plates]} plates, each from a fresh face: the other half or a new tear.`,
      'Tape the plates shut. Blade or needle into the sharps container.',
      `Plates upside down at ${F}, out of direct sun.`
    ],
    numbers: [
      ['Plates', `${R.clone.plates}, ${R.clone.pieces} pieces each`],
      ['Piece size', `About ${R.clone.pieceMm} mm, a grain of rice`],
      ['Room', F]
    ],
    label: `On the bottom of each plate, not the lid: <b>${R.parent.code} · P1 · PL1</b> to <b>PL${R.clone.plates}</b> and the date. A second culture gets its own code, such as <b>${R.second.code}</b>, and its own session. In My grows, tap “Cloned today” on the clone plates’ row.`,
    check: [
      'Daily, without opening: white, fuzzy growth leaving the tissue within a few days.',
      'Shiny, wet, colored or fuzzy green: that plate or piece is contaminated. Clean up from the best one.',
      'Green, black, wet or cloudy: see Fix.'
    ],
    rules: ['plate', 'early', 'suspect']
  },
  cleanup: {
    step: 'cleanup', fix: 'plate', keys: ['labskills', 'sabUse'],
    when: `About ${span(gap('cleanup'))} after clone day (Day ${dayOf('cleanup')}) · about 20 minutes`,
    layout: [
      'The still-air box, gloves and 70% alcohol',
      'The clone plates',
      `${R.bank.cleanupPlates} fresh plates`,
      'One sterile scalpel, straight from its wrapper',
      'The sharps container, a pencil and labels'
    ],
    moves: [
      'Choose the plate with the most even white growth and nothing else on it.',
      `In the box, cut a small wedge, about ${R.bank.plugMm} mm, from its outer edge, where growth is newest and furthest from anything odd.`,
      'Set it mycelium side down in the middle of a fresh plate, and close the plate.',
      `Repeat until all ${numberWords[R.bank.cleanupPlates]} fresh plates have a wedge.`,
      'Scalpel into the sharps container.',
      'Wrap the best clone plate and keep it in the fridge until the vault is proven.'
    ],
    numbers: [
      ['Fresh plates', `${R.bank.cleanupPlates}`],
      ['Wedge', `About ${R.bank.plugMm} mm`],
      ['Room', F]
    ],
    label: `<b>${code} · P2 · PL</b> and the date. This plate is the copy you bank. In My grows, tap “Transferred today” on the clean-up plates’ row.`,
    check: [
      'In about a week: even white growth across the new plates.',
      `Bank when one is about two-thirds covered, about ${span(gap('bank'))} later.`,
      'Anything else grows: repeat the transfer from the cleanest edge.'
    ],
    rules: ['plate', 'suspect']
  },
  bank: {
    step: 'bank', fix: 'vault', keys: ['kishWater', 'richter2008', 'agarstorage'],
    when: `About ${span(gap('bank'))} after the clean-up (Day ${dayOf('bank')}), when a clean plate is about two-thirds covered · about 90 minutes`,
    layout: [
      'The still-air box, gloves and 70% alcohol',
      'The best clean-up plate',
      `${R.bank.vials} sterile vials that passed their ${R.pot.vialControlDays}-day check`,
      `${R.bank.slants} bought slants`,
      'Jar A, blank broth that passed its check',
      'A sterile scalpel, and a sterile needle to lift squares',
      'Labels written in pencil; a lidded box for the fridge'
    ],
    moves: [
      `In the box, cut the outer ring of growth into squares about ${R.bank.plugMm} mm across.`,
      `One vial at a time: open it, drop in ${R.bank.plugs} squares, close it tight.`,
      `Scrape a small piece onto each of the ${numberWords[R.bank.slants]} slants and recap them.`,
      'Drop one more square into Jar A through its opened lid, then close it: the first working culture.',
      'Wipe each container with alcohol and label it.',
      'Most go in the fridge box; a few vials go to a second place, such as another fridge.',
      'Log the vials and the slants as two entries in the Bank log: in My grows, “Banked today” on the vault’s row adds both, and “Inoculated today” goes on Jar A’s card.'
    ],
    numbers: [
      ['Vials', `${R.bank.vials}, each ${R.bank.vialFillMl} mL water`],
      ['Squares', `${R.bank.plugs} per vial, ${R.bank.plugMm} mm`],
      ['Slants', `${R.bank.slants}`],
      ['Never use the last', `${R.bank.reserve} vials: they are for re-banking`]
    ],
    label: `Vials like <b>${R.bank.label}</b>, numbered W01 to W${pad(R.bank.vials)}. Slants the same way, S01 to S${pad(R.bank.slants)}.`,
    check: [
      'Slants stay at room temperature until mostly white, then go in the fridge.',
      `In ${span(gap('prove'))}, prove the vault: plate one vial square and one slant scraping, and give them up to ${R.bank.reviveWeeks} weeks.`,
      'A cloudy vial: see Fix.'
    ],
    rules: ['early', 'plate', 'suspect']
  },
  grain: {
    step: 'grain', fix: 'grain', keys: ['ufSpawn', 'grocycleGrain', 'outGrowGrainJars', 'magicMycologyGrain', 'nchfpVent', 'greenMoldHeat', 'labskills'],
    when: `About every ${R.timing.nextBucketWeeks} weeks, ${span(gap('grain2'))} after packing the last bucket. Soak the rye the night before, cook the jars in the morning, and inoculate them once they are cool. The first jars come from the first Jar B.`,
    layout: [
      `Whole rye: a little over ${rye(S.oyster)} dry for each ${oysterName} bucket and ${rye(S.lion)} for each ${lionName} bucket, soaked about ${G.soakHours} hours`,
      'A stockpot and a colander',
      `Quart jars with filtered, ported lids: ${ryeJars(S.oyster)} for a ${oysterName} bucket or ${ryeJars(S.lion)} for a ${lionName} bucket, and one more for the control`,
      'Your 15 psi canner and its rack, with water as its manual says',
      'Gloves, 70% alcohol, paper towels and Jar B',
      'A new sterile 10 mL syringe and 16G needle, the sharps container, a pencil and labels'
    ],
    moves: [
      `Simmer the soaked rye ${G.simmerMin} minutes, drain it, and spread it out until the surface is dry.`,
      `Fill the jars to ${G.headroomIn} inches below the rim, wipe the rims and fit the lids.`,
      `Vent the canner as its manual says, bring it to 15 psi and hold ${G.cannerMinutes} minutes. Let the pressure fall on its own before you open it.`,
      'Let the jars cool to room temperature. Label the control jar and leave it uninoculated.',
      'In the still-air box, swirl Jar B gently, wipe the ports with alcohol and let them dry.',
      `With the new syringe and needle, draw from Jar B and put ${R.syringeDay.grainMl} mL into each jar through its port. Needle and syringe go into the sharps container.`,
      `Keep the jars at ${F}, away from heat. Shake each one when it is ${R.grain.massage}. They are ready when fully white, in about ${R.grain.weeks} weeks.`
    ],
    numbers: [
      ['Dry rye', `A little over ${rye(S.oyster)} a ${oysterName} bucket, ${rye(S.lion)} a ${lionName} bucket`],
      ['A quart jar', `About ${G.quartRyeMinG}–${G.quartRyeMaxG} g of dry rye`],
      ['Culture', `${R.syringeDay.grainMl} mL of Jar B a jar`],
      ['Canner', `15 psi, ${G.cannerMinutes} minutes`],
      ['A load', `Up to ${G.cannerQuarts} quarts`],
      ['Room', F],
      ['Ready in', `${R.grain.weeks} weeks`]
    ],
    label: `<b>${code} · P</b> (one more than Jar B) <b>· GR</b> and the date on each jar. After a vault restart that is P6. The control jar gets <b>Control</b> and the date. In My grows, tap “Grain prep started today” on the bucket’s row, then “Inoculated today” on the jars’ card.`,
    check: [
      'Within a week: white spreading from the port.',
      'The control jar stays clean. If it grows anything, the whole load failed.',
      'Green, wet, slimy or sour grain: see Fix.'
    ],
    rules: ['vault', 'burns', 'suspect']
  },
  pack: {
    step: 'bucket', fix: 'colonizing', keys: ['cornellMethods', 'ffOysterDiy', 'bucket', 'reusableBucketTrial'],
    when: `The evening before, heat-treat the pellets; next day, once they are cool, pack. Amounts are for one ${S.gallons}-gallon bucket from your <a href="#bucket-plan/pack">bucket handbook</a>.`,
    layout: [
      'A heat-rated pot with a lid, a probe thermometer, towels and oven mitts',
      `${grams(S.pelletsG)} of plain hardwood pellets and ${grams(S.waterG)} of drinking water`,
      'The drilled bucket, its lid, a tray and a clean clear bag',
      'Fully white grain jars, 70% alcohol and the gram scale',
      'A label and a pencil'
    ],
    moves: [
      'Evening: pellets into the pot. Pour the water in just off the boil, stir, cover, and push the probe into the middle.',
      `Hold the core at ${S.holdF} °F for about ${S.holdHours} hours, wrapped in towels. Write down the temperature at the start, every half hour and at the end.`,
      'No probe yet? Pour on water at a full boil, cover the pot, and log the batch as unmeasured.',
      'Leave it covered to cool overnight. Next day it should be cool all the way through and evenly damp, with no standing water.',
      `Wash your hands, wipe the worktop and the jar lids, break up the grain and weigh it: ${spawn(S.oyster)} for ${oysterName}, ${spawn(S.lion)} for ${lionName}.`,
      'Mix the spawn through the substrate, or layer it with spawn near the holes. Pack gently; don’t ram it in, but fill above the top row of holes, firm behind each one.',
      `Snap the lid on, label it with its ID, set it on its tray and drape the bag loosely, with no tape. Keep it near ${S.colonizeF} °F, out of the sun.`
    ],
    numbers: [
      ['Pellets', grams(S.pelletsG)],
      ['Water', `${grams(S.waterG)}, just off the boil`],
      ['Heat hold', `${S.holdF} °F, about ${S.holdHours} hours`],
      ['Spawn', `${spawn(S.oyster)} ${oysterName} (${S.oyster.spawnPercent}%), ${spawn(S.lion)} ${lionName} (${S.lion.spawnPercent}%)`],
      ['Holes', `${R.parent.name} ${S.oyster.holes} × ${S.oyster.holeIn} in, rows at ${S.oyster.rowsIn.join(' and ')} in; ${lionName} ${S.lion.holes} × ${S.lion.holeIn} in at ${S.lion.atIn} in`],
      ['Colonize', `${S.colonizeF} °F, ${S.colonizeWeeks} weeks`]
    ],
    label: `The bucket’s ID (${S.buckets.join(', ')}), the date packed and the grain jars’ code. In My grows, tap “Pellets heated today” on its row the evening before and “Bucket packed today” on its card when you pack.`,
    check: [
      `White growth spreading to the holes over ${S.colonizeWeeks} weeks. Look through the holes; don’t open the lid.`,
      `When it is colonized or pins show, open the bag for more air and fruit it at ${S.fruitF} °F.`,
      'Green, orange, black or sour: see Fix.'
    ],
    rules: ['burns', 'spores', 'suspect']
  }
};

const list = items => items.map(item => `<li>${item}</li>`).join('');

function sessionCard([id, title], index) {
  const c = cards[id];
  return `<article class="session-card" id="card-${id}" data-card="${id}" aria-labelledby="card-${id}-title">
    <header class="sc-head">
      <p class="sc-eyebrow">Bench card ${index + 1} of ${sessions.length}</p>
      <h2 id="card-${id}-title">${title}</h2>
      <p class="sc-when">${c.when}</p>
    </header>
    <div class="sc-cols">
      <section class="sc-block"><h3>Lay out</h3><ul class="sc-checks">${list(c.layout)}</ul></section>
      <section class="sc-block sc-numbers"><h3>The numbers</h3><dl>${c.numbers.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl></section>
    </div>
    <section class="sc-block sc-moves"><h3>Moves, in order</h3><ol>${list(c.moves)}</ol></section>
    <div class="sc-cols">
      <section class="sc-block"><h3>Label</h3><p>${c.label}</p></section>
      <section class="sc-block"><h3>Check afterwards</h3><ul class="sc-list">${list(c.check)}</ul></section>
    </div>
    <section class="sc-block sc-rules"><h3>Rules for this session</h3><ul>${c.rules.map(key => `<li><strong>Rule ${rule[key].n}: ${rule[key].text}.</strong> ${rule[key].why}</li>`).join('')}</ul></section>
    <div class="card-actions">
      <button class="button" type="button" data-print-card="${id}">Print this card</button>
      <a class="button secondary" href="#plan/${c.step}">Open the plan step</a>
      <a class="chip" href="#fix/${c.fix}">Something wrong?</a>
    </div>
    ${sourcesLine(...c.keys)}
  </article>`;
}

export function cardsPage() {
  const entries = [['sab', sabTitle], ...sessions];
  return docLayout(toc('cards', 'Bench cards', entries), `
  <section class="panel cards-intro">
    <h2>One card to build the box, one per sitting</h2>
    <p>The first card is for the workshop: what to buy, the sizes and the build. Each session card holds one sitting at the bench: what to lay out, the moves in order, the numbers, what to label and what to check afterwards. Print the one you need, prop it beside the still-air box, and work down it with gloved hands.</p>
    <div class="form-actions"><button class="button" type="button" data-print-card="all">Print all ${numberWords[entries.length] ?? entries.length}</button><a class="button secondary" href="#still-air-box">The still-air box guide</a><a class="chip" href="#plan">Open the plan</a></div>
    <p class="help">Every number on a session card comes from the plan, so a reprint always matches it. Black and white is fine; each card fits one sheet.</p>
  </section>
  ${sabCard()}
  ${sessions.map(sessionCard).join('')}`);
}
