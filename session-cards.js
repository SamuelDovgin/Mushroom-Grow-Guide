import { R, rules, sessions, schedule } from './route.js';
import { sourcesLine, toc, docLayout } from './ui.js';
import { sabCard, sabTitle } from './still-air-box.js';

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
    label: 'Each broth jar: “Jar A” or “Jar B”, “blank” and the date. The plate sleeve and the vial jar: the date of the run.',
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
      'A fresh sterile scalpel, straight from its wrapper, and the sharps container',
      'A pencil, labels and tape'
    ],
    moves: [
      'Wipe the box, gloves and plate edges with alcohol; let it dry. No flame anywhere near.',
      'Wipe the outside of the mushroom with a paper towel damp with alcohol, then let it dry.',
      'Tear the mushroom open by hand, lengthwise through the stem, so the inside is exposed without a blade touching the outside.',
      `With the scalpel, lift a piece of inner tissue about ${R.clone.pieceMm} mm across from where the stem meets the cap.`,
      `Lift each plate lid just enough to set the piece down. ${R.clone.pieces} pieces a plate, all ${numberWords[R.clone.plates]} plates, a fresh piece each time.`,
      'Tape the plates shut. Blade into the sharps container.',
      `Plates upside down at ${F}, out of direct sun.`
    ],
    numbers: [
      ['Plates', `${R.clone.plates}, ${R.clone.pieces} pieces each`],
      ['Piece size', `About ${R.clone.pieceMm} mm`],
      ['Room', F]
    ],
    label: `Plates <b>${R.parent.code} · P1 · PL1</b> to <b>PL${R.clone.plates}</b> and the date. A second culture gets its own code, such as <b>${R.second.code}</b>, and its own session.`,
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
    label: `<b>${code} · P2 · PL</b> and the date. This plate is the copy you bank.`,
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
      'Log the vials and the slants as two entries in the Bank log.'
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
    step: 'grain', fix: 'grain', keys: ['greenMoldHeat', 'labskills'],
    when: `About every ${R.timing.nextBucketWeeks} weeks, ${span(gap('grain2'))} after packing the last bucket · about 15 minutes. The first bag comes from the first Jar B.`,
    layout: [
      'Gloves, 70% alcohol and paper towels',
      'Jar B',
      'A new sterile 10 mL syringe and 16G needle',
      `A ${R.grain.bagLb} lb sterile grain bag`,
      'The sharps container, a pencil and a label'
    ],
    moves: [
      'Swirl Jar B gently to break up the mycelium. Keep the filter dry.',
      'Wipe both injection ports with alcohol and let them dry.',
      `With the new syringe and needle, draw ${R.syringeDay.grainMl} mL from Jar B.`,
      'Inject it through the bag’s port. Needle and syringe go into the sharps container.',
      `Keep the bag at ${F}, away from heat.`,
      `Massage it when it is ${R.grain.massage}. It is ready when fully white, in about ${R.grain.weeks} weeks.`
    ],
    numbers: [
      ['Culture', `${R.syringeDay.grainMl} mL of Jar B`],
      ['Bag', `${R.grain.bagLb} lb`],
      ['Room', F],
      ['Ready in', `${R.grain.weeks} weeks`]
    ],
    label: `<b>${code} · P</b> (one more than Jar B) <b>· GR</b> and the date. After a vault restart that is P6.`,
    check: [
      'Within a week: white spreading from the port.',
      'Green, wet, slimy or sour grain: see Fix.'
    ],
    rules: ['vault', 'suspect']
  },
  pack: {
    step: 'bucket', fix: 'colonizing', keys: ['bucket', 'bucketBags', 'ffOysterDiy'],
    when: '5-gallon oyster reference card. For this round, use the <a href="#bucket-plan/pack">current 2-gallon packing instructions</a>.',
    layout: [
      'The undrilled bucket for soaking, the drilled bucket and its lid',
      `${R.bucket.pelletsLb} lb of plain hardwood pellets`,
      `A kettle or pot for ${R.bucket.waterLb} lb (${R.bucket.waterGal} gallons) of boiling water, and oven mitts`,
      'The colonized grain bag, clean scissors and 70% alcohol',
      'A tray, a large clear bag and the kitchen scale'
    ],
    moves: [
      'Evening: undrilled bucket on the floor, pellets in. Pour the boiling water over them slowly, mitts on.',
      'Cover it overnight. The pellets fall apart into damp sawdust.',
      'Next day: check it has cooled to room temperature all the way through.',
      'Wash your hands; wipe the grain bag and scissors with alcohol; break up the grain in its bag.',
      'Layer two double handfuls of sawdust and a scatter of grain, pressing each layer down, until full.',
      `Use the whole ${R.grain.bagLb} lb bag, finish with a thin plain layer, and snap the lid on.`,
      `Tray under it, ${R.bucket.colonizeF} °F, out of the sun, the clear bag draped loosely with a few slits.`
    ],
    numbers: [
      ['Pellets', `${R.bucket.pelletsLb} lb`],
      ['Boiling water', `${R.bucket.waterLb} lb (${R.bucket.waterGal} gal)`],
      ['Grain', `${R.grain.bagLb} lb, about ${R.bucket.spawnPercent}% of the wet weight`],
      ['Holes', `${R.bucket.holeIn}-inch, about ${R.bucket.holeSpacingIn} in apart, ${R.bucket.holes}, plus ${R.bucket.drains} ${R.bucket.drainIn}-inch drains`],
      ['Pins', `About ${R.bucket.pinsWeeks} weeks after packing`]
    ],
    label: 'Bucket number, date packed and the grain bag’s code. Log it in My grows with the pellets it actually took.',
    check: [
      `White growth spreading out to the holes over ${R.bucket.colonizeWeeks} weeks.`,
      `Pins about ${R.bucket.pinsWeeks} weeks after packing; then mist under the bag ${R.bucket.mist}.`,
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
