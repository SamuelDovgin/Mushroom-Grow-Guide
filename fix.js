import { R, rules, fixStages } from './route.js';
import { sources } from './content.js';
import { escape } from './journal.js';
import { sourcesLine, sectionHeading, toc, docLayout } from './ui.js';

// The Fix page: one table per living stage of the route. Each row says what you see, the likely
// cause, what to do, whether to keep it, and how much evidence stands behind the advice.
// Row ids are fix-<stage>-<row>, so the plan links to them as #fix/<stage>-<row>.

const rule = Object.fromEntries(rules.map(([id, text, why, keys], i) => [id, { n: i + 1, text, why, keys }]));

// Plan steps the rows link back to (#plan/<step>).
const steps = {
  rules: 'Before you start', order: 'The order', bench: 'Bench week', kit: 'The kit', clone: 'Clone day', lion: 'Lion’s mane', syringe: 'Starting from a syringe', cleanup: 'Clean-up transfer',
  bank: 'Bank the strain', prove: 'Prove the vault', working: 'Jar A and Jar B', restart: 'Restart from the vault',
  grain: 'Grain jars', food: 'Heat-treat the pellets', bucket: 'Pack the bucket', harvest: 'Fruit and pick', next: 'Keep it rolling', year: 'Once a year'
};

const kinds = {
  study: ['Study', 'ev-supported', 'Published research measured or documented it.'],
  guidance: ['Guidance', 'ev-guidance', 'A seller’s, extension office’s or agency’s published instructions.'],
  practice: ['Grower practice', 'ev-practical', 'What experienced growers do. Nobody has tested it.']
};

const verdicts = {
  keep: ['Keep', 'fx-keep'],
  watch: ['Keep and watch', 'fx-watch'],
  rescue: ['Rescue a clean edge', 'fx-rescue'],
  replace: ['Replace it', 'fx-watch'],
  restart: ['Restart from the vault', 'fx-rescue'],
  discard: ['Throw it out', 'fx-discard']
};

const F = `${R.grain.colonizeF} °F`;

// { id, see, cause, todo, verdict, note (optional verdict detail), kinds, keys, step, rules }
const stages = {
  plate: {
    intro: 'Clone plates, clean-up plates and the plates you revive vials on. Healthy oyster growth is white and cottony and spreads evenly from where it started.',
    rows: [
      { id: 'mold', see: 'Fuzzy green, blue-green, black or grey patches',
        cause: 'Mold spores, carried on the tissue or in a syringe, or landing while the plate was open.',
        todo: 'Leave it closed. If white growth reaches well away from the mold, cut a wedge from that far edge onto a fresh plate; if not, tape the plate shut and throw it out. If every clone plate grows the same mold, the mushroom was carrying it: clone again from the inside of a younger, firmer one. If every syringe plate does, the syringe is the likely source: tell the seller.',
        verdict: 'rescue', kinds: ['guidance'], keys: ['labskills'], step: 'cleanup', rules: ['suspect'] },
      { id: 'wet', see: 'Shiny, wet or slimy spots, often cream, yellow or pink',
        cause: 'Bacteria or yeast, carried on the tissue or in syringe broth. Broth hides it.',
        todo: 'Cut from the leading edge of the white growth, as far from the spots as you can, onto a fresh plate. Repeat until a plate is clean. Never bank from a plate that has any.',
        verdict: 'rescue', kinds: ['guidance'], keys: ['labskills'], step: 'cleanup', rules: ['plate'] },
      { id: 'none', see: 'No white growth from a clone piece or a syringe drop after about a week',
        cause: 'A piece from the outside or from an old, dried mushroom, a cold room, or an old syringe.',
        todo: `Clone again from the inside of a younger, firmer mushroom, and keep plates at ${F}. For a syringe, shake it hard and put a bigger drop on a fresh plate; North Spore rates its syringes for about ${R.strain.syringeFridgeMonths} months in the fridge.`,
        verdict: 'watch', note: 'Some pieces start slowly', kinds: ['guidance'], keys: ['labskills', 'oysterStorage'], step: 'clone' },
      { id: 'uneven', see: 'Thin, patchy or sectored growth, or one colony unlike the others',
        cause: 'A different fungus, or a sector where the culture itself has changed.',
        todo: 'Do not bank from it. Choose the plate with the most even, typical growth and transfer from a typical stretch of its edge.',
        verdict: 'rescue', note: 'Use a better plate', kinds: ['study'], keys: ['degenerationReview'], step: 'cleanup', rules: ['plate'] },
      { id: 'droplets', see: 'Yellow or amber droplets on white growth',
        cause: 'Droplets the mycelium itself makes as it matures. Oysters often do this.',
        todo: 'Nothing, as long as the growth under them is white and even. Transfer from the fresh outer edge, not the old center.',
        verdict: 'keep', kinds: ['practice'], keys: ['repeatGrowVideo'], step: 'cleanup' },
      { id: 'control', see: 'The blank control plate or vial from a pot run grows anything',
        cause: 'The run did not sterilize: a short or aborted cycle, a jar sealed tight, or a load too crowded to heat through.',
        todo: 'Count every plate, jar and vial from that run as failed. Throw them out unopened, check the pot steps and run it again.',
        verdict: 'discard', note: 'The whole run', kinds: ['study'], keys: ['ipstudy', 'ipagar'], step: 'bench', rules: ['pot'] },
      { id: 'dry', see: 'Plates dried, cracked, or the agar pulled away from the rim',
        cause: 'Stored too long, too warm or unsealed.',
        todo: 'Use plates within about two months, stored upside down in a closed bag. Transfer from a dried plate only if its growth is clean and recent.',
        verdict: 'watch', kinds: ['guidance'], keys: ['labskills'], step: 'bench' }
    ]
  },
  jars: {
    intro: 'Healthy liquid culture stays clear, with white clouds or strands of mycelium that settle when the jar sits still.',
    rows: [
      { id: 'cloudy', see: 'Broth turns cloudy, milky or murky',
        cause: 'Bacteria or yeast growing in the broth.',
        todo: 'Do not use it, and do not open it indoors. Throw it out sealed. Replace Jar B from Jar A, or Jar A from a vault vial.',
        verdict: 'discard', kinds: ['guidance'], keys: ['labskills', 'liquidKit'], step: 'working', rules: ['suspect', 'vault'] },
      { id: 'sour', see: 'A sour or alcohol smell at the lid, foam, or a film on the surface',
        cause: 'Bacteria or yeast fermenting the malt.',
        todo: 'Treat it like cloudy broth: sealed, in the trash, never sniffed up close. Put a drop of the jar it came from on a plate before trusting that jar again.',
        verdict: 'discard', kinds: ['practice'], keys: ['labskills'], step: 'working', rules: ['suspect'] },
      { id: 'slow', see: 'Clear broth but no visible mycelium after two weeks',
        cause: 'Too little culture went in, the jar sat too cold, or the culture was weak.',
        todo: `Keep it at ${F} and leave it still: GroCycle doesn’t disturb a jar until clumps of mycelium form. North Spore’s broth kit shows growth in about ${R.broth.growDays} days. If nothing shows by three weeks, put a drop on a plate; no growth there means starting again from the vault.`,
        verdict: 'watch', kinds: ['guidance'], keys: ['liquidKit', 'grocycleLc'], step: 'working' },
      { id: 'hidden', see: 'The jar looks fine, but a grain jar it fed went wet, sour or green',
        cause: 'Broth can hide bacteria that only show once they reach grain.',
        todo: 'Put a drop of that jar on a plate. Anything other than white mycelium retires the jar and every jar started from it; restart from a vault vial.',
        verdict: 'restart', kinds: ['guidance'], keys: ['labskills'], step: 'restart', rules: ['plate', 'vault'] },
      { id: 'filter', see: 'The filter on the lid got wet',
        cause: 'Broth splashed up while the jar was swirled or moved.',
        todo: 'Swirl gently with the jar upright. A wet filter can wick microbes in, so use the jar for its next transfer soon and watch it for clouding.',
        verdict: 'watch', kinds: ['practice'], keys: ['lcReddit', 'jarSupplies'], step: 'working' },
      { id: 'cracked', see: 'A jar cracked in the pot or the canner',
        cause: 'The crack’s shape tells you. <strong>Around the base or low on the side:</strong> heat shock, from glass on the bare bottom, cold contents, or a hot jar set down somewhere cold. <strong>Up the side, forking in two:</strong> pressure, from too little headroom, a tight lid or steam let out early. <strong>Out from one point:</strong> a knock or a scratch.',
        todo: 'Throw out the jar with what was in it. Next time use a canning jar with no chips or scratches, on the rack, lid loose, and don’t set a cold jar over hot water. Let the pressure fall on its own, then cool the jar on a towel, away from drafts. The amount of water is an unlikely cause: stovetop canners run with 2–3 inches of it. <a href="#starter-lab/pot">How much to use</a>',
        verdict: 'discard', kinds: ['guidance'], keys: ['jarBreakage', 'nchfpJars', 'nchfpVent'], step: 'bench', rules: ['pot'] },
      { id: 'old', see: `Jar B is past ${R.working.jarBMonths} months, or Jar A past ${R.working.jarAMonths}`,
        cause: `Age. North Spore rates colonized broth from its kit for up to ${R.broth.fridgeMonths} months in the fridge, and the liquid cultures it sells for less.`,
        todo: 'Replace it on schedule: Jar B from Jar A, and Jar A from a vault vial through a plate. Never refill Jar A from Jar B.',
        verdict: 'replace', kinds: ['guidance'], keys: ['oysterStorage', 'liquidKit'], step: 'restart', rules: ['vault'] }
    ]
  },
  vault: {
    intro: 'The sealed water vials and the backup slants. Most failures here cost one container; losing the strain takes several failures at once.',
    rows: [
      { id: 'cloudy', see: 'Cloudy water, a film or colored specks in a vial',
        cause: 'Contamination, from the plug or a cap that let air in.',
        todo: 'Do not open it. Throw it out sealed and log it as used in the Bank log. The other vials are separate containers and stay usable.',
        verdict: 'discard', note: 'That vial only', kinds: ['practice'], keys: ['kishWater'], step: 'bank', rules: ['suspect'] },
      { id: 'norevive', see: `A plug shows no growth after ${R.bank.reviveWeeks} weeks`,
        cause: 'The plug died, or it is slow to wake. In a 20-year study, 57 of 69 cultures stored this way revived, so some loss is normal.',
        todo: 'Plate a second plug from the same vial, then try a second vial. If a whole batch fails, revive a backup slant and re-bank from whatever grows best.',
        verdict: 'watch', note: 'Try another plug', kinds: ['study'], keys: ['richter2008', 'richter2016'], step: 'prove' },
      { id: 'different', see: 'Revived growth looks different from before',
        cause: 'Contamination, a change in the culture, or decline after many transfers.',
        todo: 'Revive a second container to compare and use the more typical one. The real test is the next bucket: log its harvest in the grow planner, which keeps its passage number.',
        verdict: 'watch', kinds: ['study'], keys: ['degenerationReview', 'degenerationWang'], step: 'restart', rules: ['harvest'] },
      { id: 'slants', see: 'Slants dried, cracked or pulled away from the glass',
        cause: 'Age, or caps that let the agar dry out.',
        todo: `Make fresh slants from a vault vial’s revival plate, or buy pre-poured ones. Replace them every ${R.bank.slantRefreshMonths} months anyway, and keep the tubes in a closed box.`,
        verdict: 'replace', kinds: ['guidance'], keys: ['agarstorage', 'mgkSlants'], step: 'year' },
      { id: 'label', see: 'A label is missing or unreadable',
        cause: 'Marker wiped off with alcohol, or the label came loose.',
        todo: 'Treat the container as unknown and never restart or re-bank from it. Next time, write in pencil on paper under clear tape.',
        verdict: 'discard', note: 'Or keep it apart, unused', kinds: ['practice'], keys: ['seedLot', 'stametsP'], step: 'bank' },
      { id: 'water', see: 'The water level dropped, or plugs sit above the water',
        cause: 'A cap that was not fully tight.',
        todo: 'Tighten it, and make that vial the next one you revive. Look over every container without opening it about twice a year.',
        verdict: 'watch', kinds: ['practice'], keys: ['kishWater'], step: 'year' },
      { id: 'power', see: 'The fridge failed, froze or lost power for a long stretch',
        cause: 'Storage outside the steady cold the long-term studies used.',
        todo: 'Revive one vial and one slant promptly to test them. Lean on the copies kept in the second place until you know.',
        verdict: 'watch', kinds: ['practice'], keys: ['richter2008'], step: 'bank' },
      { id: 'allfailed', see: 'Every stored copy failed',
        cause: 'Several failures at once, or one cause hitting a single storage place.',
        todo: 'Take a tissue clone from a healthy mushroom onto a plate, or plate a few kernels of clean colonized grain, and re-bank from that. Spores grow a new, different strain, so they are a last resort. Or buy the same strain again.',
        verdict: 'rescue', note: 'Clone, or rebuy', kinds: ['guidance'], keys: ['sporesVsSpawn', 'harborBlue', 'harborPlate'], step: 'year' }
    ]
  },
  grain: {
    intro: `A healthy grain jar turns white outward from the injection point and is fully white in about ${R.grain.weeks} weeks at ${F}. The same signs apply to a bought grain bag, which your shopping list still offers as a fallback.`,
    rows: [
      { id: 'nostart', see: 'No white growth at the injection point after 10 days',
        cause: 'Too cold, too little culture, or culture that did not survive.',
        todo: `Keep it at ${F}. If nothing shows by two weeks, inject 2–3 mL more from Jar B through the port, and put a drop of that jar on a plate.`,
        verdict: 'watch', kinds: ['practice'], keys: [], step: 'grain' },
      { id: 'stall', see: 'Growth stopped partway for more than a week',
        cause: 'Heat, a patch of bacteria, or a slow spot.',
        todo: 'Look for wet, greasy or discolored grain that the white avoids, and treat that as contamination. If the grain looks clean, shake the jar to spread the white and give it another week, somewhere cooler if the room runs warm.',
        verdict: 'watch', kinds: ['study', 'practice'], keys: ['greenMoldHeat'], step: 'grain' },
      { id: 'green', see: 'Green spots or green powder in the grain',
        cause: 'Green mold (Trichoderma). It overtakes heat-stressed oyster mycelium more easily.',
        todo: 'Do not open the jar. Seal it in a bag and throw it out. Put a drop of the Jar B that fed it on a plate before the next load of jars, and keep grain cooler.',
        verdict: 'discard', kinds: ['study'], keys: ['greenMoldHeat', 'greenMoldReview'], step: 'grain', rules: ['suspect'] },
      { id: 'sour', see: 'Wet, slimy or yellow-brown grain, or a sour smell without opening it',
        cause: 'Bacteria, often from the liquid culture or a wet injection.',
        todo: 'Keep the jar shut, seal it in a bag and throw it out. Put a drop of the Jar B that fed it on a plate before using that Jar B again.',
        verdict: 'discard', kinds: ['practice'], keys: ['labskills'], step: 'grain', rules: ['suspect'] },
      { id: 'droplets', see: 'Yellow or amber droplets on the inside of the jar',
        cause: 'Droplets the mycelium makes once the grain is well grown.',
        todo: 'Nothing. Pack it soon.',
        verdict: 'keep', kinds: ['practice'], keys: ['repeatGrowVideo'], step: 'grain' },
      { id: 'pins', see: 'Small mushrooms forming inside the jar',
        cause: 'The grain is fully grown and ready to fruit; light or cool air set it off.',
        todo: 'Pack the bucket now. If the bucket is not ready, keep the jar cool and dark for a day or two.',
        verdict: 'keep', note: 'Pack it now', kinds: ['practice'], keys: [], step: 'bucket' },
      { id: 'waiting', see: 'Fully white, but the bucket will not be ready for a week or more',
        cause: 'Timing.',
        todo: 'Keep the jars in the fridge, as sellers direct for their own grain spawn, and pack them as soon as you can. Older spawn is slower to take over a bucket.',
        verdict: 'keep', kinds: ['guidance'], keys: ['oysterStorage'], step: 'next' }
    ]
  },
  colonizing: {
    intro: `For ${R.bucket.colonizeWeeks} weeks after packing, white growth should spread through the sawdust and show at the holes. Pins usually follow about ${R.bucket.pinsWeeks} weeks after packing.`,
    rows: [
      { id: 'green', see: 'Green mold at a hole or on the surface',
        cause: 'Green mold that survived the boiling water or came in with the grain, helped by warmth or too little spawn.',
        todo: 'One small patch with strong white growth around it: tape over that hole and move the bucket away from your bench and grain jars. If it spreads, put the whole bucket in a bag and take it outside to the trash without opening it indoors.',
        verdict: 'watch', note: 'Throw it out if it spreads', kinds: ['study', 'practice'], keys: ['greenMoldHeat', 'greenMoldReview'], step: 'food', rules: ['suspect'] },
      { id: 'slow', see: 'Little white growth after three weeks, or dark, wet patches',
        cause: 'Too cold, too wet at the bottom, or bacteria.',
        todo: `Check the room is ${R.bucket.colonizeF} °F and the drain holes and tray are clear. A sour smell or soupy sawdust at the bottom means bacteria: bag it and throw it out.`,
        verdict: 'watch', kinds: ['guidance'], keys: ['bucket'], step: 'bucket' },
      { id: 'pooling', see: 'Water dripping into the tray or pooling at the bottom',
        cause: 'Extra water draining from the pellets, or blocked drain holes.',
        todo: 'Empty the tray and clear the drain holes. Note it on the batch in the grow planner, so a change in water can be tested as a trial rather than guessed.',
        verdict: 'keep', kinds: ['practice'], keys: ['bucket'], step: 'food' },
      { id: 'other', see: 'Orange, pink or black mold, or a slimy film',
        cause: 'Other molds or bacteria the boiling water did not knock back.',
        todo: 'Bag the bucket and put it outside in the trash without opening it indoors. Next round, use water at a full rolling boil and cover the bucket as soon as it is poured.',
        verdict: 'discard', kinds: ['practice'], keys: [], step: 'food', rules: ['suspect', 'burns'] },
      { id: 'top', see: 'Pins under the lid or on top, instead of at the holes',
        cause: 'Grain near the top surface, an air gap under the lid, holes drilled above where the mix sits, or a gap between the mix and a hole.',
        todo: 'Let them grow and pick them. Next time, pack it full, firm behind every hole and above the top row, and finish with a thin plain layer with no grain. Mark where the mix sits on the pail, and keep new holes below it.',
        verdict: 'keep', kinds: ['practice'], keys: [], step: 'bucket' }
    ]
  },
  fruiting: {
    intro: `Once pins show, the bucket needs moist air (aim for ${R.bucket.humidity}), fresh air and some light. Change one thing at a time.`,
    rows: [
      { id: 'nopins', see: `No pins ${R.bucket.pinsWeeks} weeks after packing, or still none a week later`,
        cause: 'Not fully grown through yet, too warm, or too little fresh air, light or moisture.',
        todo: `Check the holes for white growth. Give it daylight or a lamp, open the bag a little more, mist under it ${R.bucket.mist}, and try a cooler spot near ${R.fruitF.seller} °F for a few days.`,
        verdict: 'keep', kinds: ['study', 'guidance'], keys: ['pleurotusFactors', 'preFruitTemp', 'ffBlueGrain'], step: 'harvest' },
      { id: 'stems', see: 'Long stems and small caps, or cauliflower-like clumps',
        cause: 'Too much carbon dioxide: the bag is holding in stale air.',
        todo: 'Open the bag more, add slits, or lift it off for longer when you mist. More light helps too. The mushrooms are still good to eat.',
        verdict: 'keep', kinds: ['study'], keys: ['co2Shape', 'co2Morphology'], step: 'harvest' },
      { id: 'dry', see: 'Dry, cracked or crispy caps, or pins that turn yellow and stop',
        cause: 'Air too dry, or air moving too fast over them.',
        todo: `Mist more often and keep the bag on, with fewer slits. Aim for ${R.bucket.humidity} on the hygrometer.`,
        verdict: 'keep', kinds: ['study', 'guidance'], keys: ['pleurotusFactors', 'ffOysterBlocks'], step: 'harvest' },
      { id: 'blotch', see: 'Yellow, brown or slimy spots on the caps',
        cause: 'Bacterial blotch, which in oysters is caused by Pseudomonas tolaasii. Water left sitting on caps helps it spread.',
        todo: 'Mist the bucket and the air, not the caps, and give more fresh air. Pick the spotted clusters and throw them away.',
        verdict: 'discard', note: 'The spotted clusters', kinds: ['study', 'practice'], keys: ['brownBlotch'], step: 'harvest', rules: ['suspect'] },
      { id: 'green', see: 'Green mold at a hole after a few flushes',
        cause: 'A tired bucket losing ground to green mold.',
        todo: `Near the end of its ${R.bucket.pickWeeks} weeks of picking, end it: bag it and compost or bin it outdoors. Earlier on, tape over that hole and keep picking from the rest.`,
        verdict: 'watch', note: 'End it if it is nearly spent', kinds: ['study', 'practice'], keys: ['greenMoldReview', 'bucket'], step: 'next', rules: ['suspect'] },
      { id: 'spores', see: 'White dust around the bucket, or you cough or wheeze near it',
        cause: 'Spores from caps left to flatten. Oyster spores are a documented allergen for people who grow them.',
        todo: 'Pick as the cap edges start to flatten, keep the bag on, and move the bucket away from living space. If symptoms continue, stop growing indoors and see a doctor.',
        verdict: 'keep', note: 'Move it, pick sooner', kinds: ['study'], keys: ['sporeAllergy'], step: 'harvest', rules: ['spores'] },
      { id: 'ended', see: `Flushes shrink and stop after about ${R.bucket.pickWeeks} weeks`,
        cause: 'The bucket is spent. This is normal.',
        todo: 'Log the total grams, then compost the contents, wash the bucket and start the next round.',
        verdict: 'replace', note: 'Start the next one', kinds: ['guidance'], keys: ['bucket'], step: 'next' },
      { id: 'falling', see: 'Each bucket from the same line yields less than the one before',
        cause: 'If the setup has not changed, the culture may be declining with each transfer.',
        todo: 'Compare grams per bucket against passage number in the grow planner’s History. Start the next Jar A from a vault vial instead of the current line.',
        verdict: 'restart', kinds: ['study'], keys: ['degeneration', 'degenerationWang'], step: 'restart', rules: ['harvest', 'vault'] }
    ]
  }
};

const short = key => {
  const [label, url] = sources[key];
  return `<a href="${url}" aria-label="${escape(label)}">${label.split(' · ')[0]}</a>`;
};

const pill = kind => `<span class="ev ${kinds[kind][1]}">${kinds[kind][0]}</span>`;

const ruleTags = ids => ids.map(id => `<p class="fix-rule-tag"><a href="#plan/rules">Rule ${rule[id].n}</a> ${rule[id].text}.</p>`).join('');

function row(stage, entry) {
  const [verdict, tone] = verdicts[entry.verdict];
  // Each cell's content sits in one div, so the phone layout (a grid of label and value) stays two columns.
  return `<tr id="fix-${stage}-${entry.id}">
    <th scope="row">${entry.see}</th>
    <td data-label="Likely cause"><div>${entry.cause}</div></td>
    <td data-label="What to do"><div>${entry.todo}${entry.rules ? ruleTags(entry.rules) : ''} <a class="fix-step" href="#plan/${entry.step}">Plan step: ${steps[entry.step]}</a></div></td>
    <td data-label="Keep it?"><div><span class="fx-verdict ${tone}">${verdict}</span>${entry.note ? `<small class="fx-note">${entry.note}</small>` : ''}</div></td>
    <td data-label="Evidence"><div><span class="fx-kinds">${entry.kinds.map(pill).join('')}</span>${entry.keys.length ? `<span class="fx-refs">${entry.keys.map(short).join(' · ')}</span>` : ''}</div></td>
  </tr>`;
}

function stageSection([stage, title], index) {
  const { intro, rows } = stages[stage];
  const keys = [...new Set(rows.flatMap(entry => entry.keys))];
  return `<section class="lab-section fix-stage">
    ${sectionHeading('fix-' + stage, `0${index + 1} / ${title.toUpperCase()}`, title, intro)}
    <div class="table-wrap" tabindex="0" role="region" aria-label="${title}: problems and what to do">
      <table class="oyster-table oyster-table-wide stack-table fix-table"><caption>${title}: what you see and what to do</caption>
        <thead><tr><th scope="col">What you see</th><th scope="col">Likely cause</th><th scope="col">What to do</th><th scope="col">Keep it?</th><th scope="col">Evidence</th></tr></thead>
        <tbody>${rows.map(entry => row(stage, entry)).join('')}</tbody>
      </table></div>
    ${sourcesLine(...keys)}
  </section>`;
}

export function fixPage() {
  const first = rule.suspect;
  return docLayout(toc('fix', 'Problem stages', fixStages), `
  <section class="fix-first" aria-labelledby="fix-first-title">
    <p class="fix-first-label">Rule ${first.n} · before anything else</p>
    <h2 id="fix-first-title">${first.text}</h2>
    <p>${first.why}</p>
  </section>
  <dl class="fix-legend">
    ${Object.values(kinds).map(([name, tone, meaning]) => `<div><dt><span class="ev ${tone}">${name}</span></dt><dd>${meaning}</dd></div>`).join('')}
  </dl>
  <p class="help fix-legend-note">Each row links back to its step in <a href="#plan">the plan</a>. Log what happened on the batch in the <a href="#grows">grow planner</a> or the <a href="#bank-log">Bank log</a>, so the next fix starts from records rather than memory.</p>
  ${fixStages.map(stageSection).join('')}`);
}

// Row anchors, for the plan and the check script: [stage, row id, what you see].
export const fixRows = Object.entries(stages).flatMap(([stage, { rows }]) => rows.map(entry => [stage, entry.id, entry.see]));
