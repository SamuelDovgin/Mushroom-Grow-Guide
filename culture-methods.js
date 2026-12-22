import { sourcesLine } from './ui.js';
import { R, agarUse, schedule as routeSchedule } from './route.js';

// Role labels for each storage method: [label, CSS custom properties for the pill]
export const roles = {
  archive: ['Long-term archive', '--swatch-bg:var(--forest);--swatch-ink:#fff'],
  backup: ['Backup copy', '--swatch-bg:#cfe0c4;--swatch-ink:var(--forest)'],
  trial: ['Experimental', '--swatch-bg:var(--amber-bg);--swatch-ink:var(--amber-ink)'],
  working: ['Working culture', '--swatch-bg:var(--sage);--swatch-ink:var(--green)'],
  production: ['Production only', '--swatch-bg:#ece7da;--swatch-ink:#5b5141'],
  insurance: ['Emergency backup', '--swatch-bg:var(--clay);--swatch-ink:var(--clay-ink)'],
  weak: ['Weak for mushrooms', '--swatch-bg:#e9e9e4;--swatch-ink:#55574f'],
  lab: ['Not for mushrooms', '--swatch-bg:#e9e9e4;--swatch-ink:#55574f']
};

const facts = rows => '<dl>' + rows.map(([term, detail]) => `<dt>${term}</dt><dd>${detail}</dd>`).join('') + '</dl>';

// life: [low, high] home planning window in months (null = not a storage method).
// documented: [months, label] for the longest survival reported by a study or supplier.
export const methods = [
  {
    id: 'water', name: 'Sterile water vials', aka: 'Castellani method · water storage', role: 'archive',
    life: [12, 36], documented: [360, '30 years at 5 °C for 70% of decomposer isolates in one study'], lifeLabel: '1–3 yr',
    needs: 'Screw-cap vials, distilled water, one clean plate', effort: 'Low',
    summary: 'Small agar plugs cut from a clean, growing plate sit in sterile distilled water. Growth nearly stops, nothing dries out, and each vial is its own restart. The best-documented long-term method a home grower can do.',
    body: facts([
      ['How it works', 'Submerged in plain water, the mycelium has almost nothing to grow on and cannot dry out. Castellani described it for fungal pathogens; culture collections have used it for wood-decay mushrooms since at least the 1980s.'],
      ['The evidence', '<ul><li>Forest basidiomycetes kept as agar cores in sterile water at 5 °C: 82.6% of 69 isolates revived after 20 years, and 70% of the original decomposer isolates were still alive at 30 years.</li><li>Over 18 years, cold water storage preserved wood-decay ability as well as yearly slant transfers for 12 of 14 isolates.</li><li>The USDA Forest Service’s Center for Forest Mycology Research kept 151 wood-decay species this way in cryovials for up to seven years.</li><li>Survival varies by strain, which is why you bank several vials and a second method. If your yearly checks keep passing, you can stretch the ${R.bank.renewYears}-year re-bank; it is there to leave a wide margin.</li></ul>'],
      ['Home method', `<ol><li>Fill ${R.bank.vialMl} mL screw-cap cryovials with ${R.bank.vialFillMl} mL of distilled water, a little over half full: the plugs bring it to about three-quarters, below the cap. Cook them in the same ${R.pot.minutes}-minute Instant Pot load as the broth, caps loosened a quarter turn, then tighten them in the still-air box once cool. <a href="#starter-lab/vials">Vial details</a></li><li>From a clean plate that is still expanding, cut ${R.bank.plugMm} mm squares from the growing edge with a sterile scalpel.</li><li>Drop ${R.bank.plugs} plugs into each vial. The route banks ${R.bank.vials} vials and holds ${R.bank.reserve} back for re-banking; at about ${R.bank.vialsPerYear} a year that lasts past the ${R.bank.renewYears}-year re-bank.</li><li>Cap tightly and label. Screw-cap cryovials need no sealing film.</li><li>Store upright in a closed box in the dark: in the fridge for blue and pearl oyster, lion’s mane and shiitake, or at room temperature (about 15–25 °C) for warm-weather strains. In the fridge, keep the box on a shelf: the door warms each time it opens, and water can freeze against the back wall.</li></ol>`],
      ['Revive it', 'Lift one plug with a sterile needle, drain it on the vial wall and set it mycelium-side down on fresh agar.'],
      ['Watch for', 'Cloudy water, film or colored specks mean contamination: discard that vial closed. Use plain distilled water, not bacteriostatic water, which carries a benzyl alcohol preservative. Check once a year that the plugs are still under water.'],
      ['Species notes', 'Tropical wood-decay fungi in water survived far better at 15 °C than at 4 °C. Keep pink oyster vials at room temperature.']
    ]),
    sources: ['castellani1963', 'richter2008', 'richter2016', 'richter2010', 'burdsall', 'croan1999', 'kishWater', 'bacteriostatic']
  },
  {
    id: 'slant', name: 'Agar slants in the fridge', aka: 'Backup slants · culture tubes', role: 'backup',
    life: [6, 12], documented: [18, 'About 18 months (supplier guides)'], lifeLabel: '6–12 mo',
    needs: 'Pre-poured slants, still-air box, fridge', effort: 'Low',
    summary: 'A tube of agar set at an angle gives a long growing surface behind a small opening, so it dries slowly. Quick to sample and reseal, but it needs renewing about once a year.',
    body: facts([
      ['How it works', 'The small opening and screw cap limit drying and airborne contamination, and the cold slows the mycelium so it does not exhaust the agar.'],
      ['Home method', `<ol><li>Buy pre-poured sterile slants for the first bank so your backup copies do not depend on an untested pressure cycle.</li><li>In a still-air box, set a small wedge from the clean plate on the agar surface.</li><li>Let it grow at room temperature until it covers most of the surface.</li><li>Tighten the cap, wrap the seam with sealing film if you have it, and refrigerate upright in a closed box. The route makes ${R.bank.slants}.</li></ol>`],
      ['How long', `North Spore keeps slants up to a year in the fridge; Midwest Grow Kits suggests inspecting at about six months. The route makes ${R.bank.slants} fresh slants every ${R.bank.slantRefreshMonths} months from the yearly spot-check plate, before the old ones dry or shrink.`],
      ['Revive it', 'Scrape a small piece onto a fresh plate and reseal the tube. On the route a slant is the backup: restarts come from vault vials, and a slant is opened only when a vial fails or for the yearly check.'],
      ['Watch for', 'Shrinking or cracked agar, condensation pooling at the cap and growth along the cap threads. Do not freeze slants.'],
      ['Species notes', 'North Spore says pink oyster and almond agaricus cultures cannot be refrigerated. Keep them at room temperature and renew them more often.']
    ]),
    sources: ['storage', 'labskills', 'mgkSlants', 'castellaniGuide', 'agarstorage']
  },
  {
    id: 'frozen', name: 'Frozen at −80 °C or in liquid nitrogen', aka: 'Cryopreservation · glycerol stocks', role: 'archive',
    life: [60, 120], documented: [144, '12 years for oyster isolates in liquid nitrogen, growth unchanged'], lifeLabel: '5–10+ yr',
    needs: '−80 °C freezer or liquid nitrogen, cryovials, glycerol', effort: 'High',
    summary: 'What culture collections use for the deepest backup: the culture is effectively paused and stays at the same passage for a decade or more. It needs lab-grade cold.',
    body: facts([
      ['How it works', 'A cryoprotectant such as glycerol limits ice damage, and below about −80 °C metabolism effectively stops.'],
      ['The evidence', '<ul><li>Oyster: 46 <i>Pleurotus ostreatus</i> isolates survived 12 years in liquid nitrogen with growth unchanged. 10% glycerol worked best.</li><li>On perlite in cryovials, 442 basidiomycete strains all survived three years; after ten years, sequenced strains showed no genetic change.</li><li>Oyster, king oyster and shiitake kept on wheat grain at −80 °C for two to five years.</li><li>An oyster (<i>P. pulmonarius</i>) kept three years at −80 °C on sorghum grain, with no cryoprotectant at all, recovered within a day and yielded the same as cultures kept on agar.</li></ul>'],
      ['Method', '<ol><li>Put plugs from a clean plate, or colonized grain kernels, into cryovials with sterile 10% glycerol (one grain study used 15%).</li><li>Cool at about 1 °C per minute to −80 °C in a slow-freezing container. Plunging vials straight into the cold was unsuitable in testing.</li><li>Store at −80 °C or in liquid nitrogen. Thaw quickly and plate at once; never refreeze.</li></ol>'],
      ['At home', 'Few homes have a −80 °C freezer. If you have access to a lab freezer, a few vials there make an excellent third copy.']
    ]),
    sources: ['oysterCryo', 'homolkaPerlite', 'perlite10', 'freezeRate', 'grainFrozen', 'grainCryo2025', 'grainNitrogen']
  },
  {
    id: 'homefrozen', name: 'Frozen in a home freezer', aka: 'Glycerol vials at about −18 °C', role: 'trial',
    life: [3, 12], documented: [5, '75% of oyster discs alive after 5 months at −20 °C'], lifeLabel: '3–12 mo · test it',
    needs: 'Chest freezer, cryovials, glycerol', effort: 'Moderate',
    summary: 'Cheap to add as a third method, but home freezers are much warmer than lab freezers. Count on it only after your own vials revive.',
    body: facts([
      ['The evidence', '<ul><li><i>Pleurotus florida</i> discs in 10% glycerol after five months: 87.5% alive in liquid nitrogen, 75% at −20 °C and 50% at room temperature.</li><li>A USDA review notes that many fungi can be kept in standard home freezers, while only storage below about −135 °C counts as permanent.</li><li>One grower reported that a chest freezer stored cultures well while refrigerator freezers, which warm up during defrost cycles, killed them. That is an observation, not a tested result.</li></ul>'],
      ['Method', 'Use the same vials as the −80 °C method: sterile 10% glycerol, plugs from a clean plate, slow cooling in an insulated box, and the back of a manual-defrost chest freezer, away from the door.'],
      ['Prove it', 'Revive one vial at three months and another at twelve. Keep water vials and slants as your main bank either way.']
    ]),
    sources: ['homeFreezer', 'nakasone', 'kishWater', 'oysterCryo']
  },
  {
    id: 'oil', name: 'Slants under mineral oil', aka: 'Oil overlay · paraffin oil method', role: 'weak',
    life: [3, 6], documented: null, lifeLabel: 'About 6 mo',
    needs: 'Colonized slant, sterile light mineral oil', effort: 'Moderate',
    summary: 'A classic culture-collection method that does poorly with mushroom mycelium. A long-running basidiomycete collection found oil storage unsuitable for most of its cultures.',
    body: facts([
      ['How it works', 'Oil poured over a colonized slant stops drying and limits oxygen. It keeps many other fungi for decades, which is where its reputation comes from.'],
      ['For mushrooms', 'In a comparison across a basidiomycete collection, storage under oil was unsuitable for most cultures. One grower found it only stretched the transfer interval to about six months, still needing the fridge, and called it messy.'],
      ['Use instead', 'Sterile water vials do the same job better for oyster, lion’s mane and shiitake.']
    ]),
    sources: ['homolkaOil', 'kishWater', 'homolkaReview']
  },
  {
    id: 'lc', name: 'Liquid culture', aka: 'LC jars · LC syringes', role: 'working',
    life: [2, 4], documented: null, lifeLabel: `${R.working.jarAMonths} mo`,
    needs: 'Sterile broth, filtered injection-port lid', effort: 'Low',
    summary: 'Fast and convenient for grain, but short-lived and hard to check for bacteria. Refill it from the bank, never from itself.',
    body: facts([
      ['Its job', `The working line. ${R.names.jarA} starts from a revived vault vial, ${R.names.jarB} starts from Jar A, and grain starts from Jar B.`],
      ['How long', `North Spore rates purchased liquid culture syringes for up to ${R.strain.syringeFridgeMonths} months in the fridge, and colonized broth from its kit for up to ${R.broth.fridgeMonths}. Do not refrigerate pink oyster.`],
      ['Why it is not an archive', 'Bacteria and yeast can grow alongside the mycelium without obvious signs, and every liquid-to-liquid transfer adds a passage. A drop of each new Jar B on a plate catches most problems before a grain bag does.'],
      ['More', '<a href="#starter-lab/broth">Making the broth</a> · <a href="#plan/working">The working line in the plan</a>']
    ]),
    sources: ['storage', 'liquidKit', 'labskills']
  },
  {
    id: 'grain', name: 'Refrigerated spawn', aka: 'Grain · sawdust · plug spawn', role: 'production',
    life: [1, 4], documented: [6, '6 months for sawdust and plug spawn (supplier)'], lifeLabel: 'Up to 4 mo',
    needs: 'Fridge space', effort: 'Low',
    summary: 'Made to be used up in fruiting blocks. Grain spawn keeps up to about four months in the fridge; sawdust and plug spawn up to about six.',
    body: facts([
      ['Its job', 'Production. Spawn feeds fruiting blocks and does not go back into the culture supply.'],
      ['How long', 'North Spore: grain spawn up to four months refrigerated, plug and sawdust spawn up to six. Use it sooner for the most vigorous blocks.'],
      ['Emergency use', 'If every stored copy failed, a few kernels from a clean, fully colonized grain bag placed on agar can restart a plate. Frozen in glycerol at −80 °C, grain becomes a true archive (see the frozen method).']
    ]),
    sources: ['storage', 'grainFrozen']
  },
  {
    id: 'plates', name: 'Serial transfers on plates', aka: 'Subculturing · plate to plate', role: 'working',
    life: [1, 3], documented: [6, '6 months refrigerated, with a check after 4 (supplier)'], lifeLabel: '1–3 mo per plate',
    needs: 'A steady supply of plates', effort: 'High',
    summary: 'Moving a culture to a fresh plate every month or two keeps it alive, but each move adds a passage. Fine for cleaning up a culture, poor as storage.',
    body: facts([
      ['Its job', 'Clean-up and revival. Use a plate to see that a culture is clean, then bank it or grow it out.'],
      ['Why not as storage', '<ul><li>Oyster mushroom (<i>P. ostreatus</i>) subcultured from passage 1 to 15 showed rising DNA damage, from 1.56% to 9.44% of cells, and falling yields as passages increased.</li><li>Oyster lines kept by repeated subculture frequently show strain degeneration.</li><li>Paddy straw mushroom lost the ability to fruit after four to five generations of repeated subculturing.</li></ul>'],
      ['How long', 'North Spore keeps colonized plates one to three months in the fridge, up to six with a viability check.']
    ]),
    sources: ['degeneration', 'degenerationReview', 'degenerationStraw', 'labskills', 'storage']
  },
  {
    id: 'spores', name: 'Spore prints and spore syringes', aka: 'Genetic insurance · not a clone', role: 'insurance',
    life: null, documented: null, lifeLabel: 'Little reliable data',
    needs: 'Foil or paper, a sealed bag', effort: 'Very low',
    summary: 'Cheap to make, but each spore carries a new genetic combination. Germinated spores give you a relative of your strain, not the strain itself.',
    body: facts([
      ['How to take one', 'Set a mature, clean cap gills-down on foil overnight under a cup. Fold the foil, seal it in a bag with a desiccant pack and store it dark and cool.'],
      ['The catch', 'Spores must pair up to grow fruiting mycelium, so the result is a genetic reshuffle. North Spore clones tissue for its spawn because spores give less consistent results. You would germinate spores on agar, fruit the result and select a good culture again.'],
      ['How long', 'Dry prints are widely said to last years, but there is little reliable data for gourmet species. Treat prints as a last resort, not a schedule.']
    ]),
    sources: ['sporesVsSpawn']
  },
  {
    id: 'clone', name: 'Tissue clone from a mushroom', aka: 'Cloning a fruit body', role: 'insurance',
    life: null, documented: null, lifeLabel: 'While a block is fruiting',
    needs: 'Fresh, clean mushroom, agar plate', effort: 'Low',
    summary: 'A piece of clean inner tissue from a fresh mushroom grows on agar into the same strain as the block it came from. A free emergency restart.',
    body: facts([
      ['How to do it', 'Tear a young, firm mushroom open in a still-air box and lift a small piece from inside the stem base onto agar with a sterile scalpel. Do two or three plates.'],
      ['The catch', 'The clone carries the passage history of the block it came from, which you cannot see, so clone a young, healthy mushroom and bank the clone at once. Paul Stamets reports that low-passage cultures outperformed high-passage copies of the same strains.'],
      ['Its job', 'Insurance whenever a block is fruiting, and a way to select an unusually good performer.']
    ]),
    sources: ['stametsP', 'sporesVsSpawn']
  },
  {
    id: 'labonly', name: 'Freeze-drying, silica gel and soil', aka: 'Methods for spore-forming molds', role: 'lab',
    life: null, documented: null, lifeLabel: 'Skip',
    needs: 'Lab equipment', effort: 'High',
    summary: 'These work for fungi that make tough, dry spores. Most mushroom mycelium does not survive them, and freeze-drying needs lab equipment.',
    body: facts([
      ['Why skip them', 'Freeze-drying is unsuitable for the majority of basidiomycetes, and silica gel and soil storage rely on dry, resistant spores. Culture collections keep oysters and other wood-decay species in water or frozen instead.']
    ]),
    sources: ['homolkaReview', 'nakasone', 'croan1999']
  }
];

// Days between scheduled route steps, from route.js.
const gap = id => routeSchedule.find(task => task.id === id)?.days ?? 0;
const weeks = days => days % 7 === 0 ? `${days / 7} ${days === 7 ? 'week' : 'weeks'}` : `${days} days`;
const plates = steps => agarUse.filter(row => steps.includes(row.step)).reduce((sum, row) => sum + (row.plates ?? 0), 0);

// The honest answer for anyone who would rather skip agar. Counts come from route.js agarUse.
export const agarCallout = () => `<div class="callout"><p><strong>Not sold on agar?</strong> Every well-documented long-term method starts from a clean agar culture: vault plugs are agar cubes, and slants are agar. The route needs it in two places. First, ${plates(['clone', 'cleanup', 'prove'])} plates and ${R.bank.slants} slants to build and prove the bank, because a plate is the only way to see the culture is clean before you copy it ${R.bank.vials} times. Second, one plate per restart, which is how every published revival works. The one published archive that skips agar is colonized grain frozen at −80 °C, which needs a lab freezer. <a href="#starter-lab/agar-plan">Every plate the route uses, and the minimum-agar path</a></p></div>`;

const [labelStrain, labelPassage, labelBox, labelDate] = R.bank.label.split(' · ');
export const labels = () => `<p>Give every container the same four-part code, written before it leaves the still-air box:</p>
<p><span class="label-sample">${R.bank.label}</span></p>
<ul class="code-key">
  <li><code>${labelStrain}</code> strain and line: ${R.parent.name.toLowerCase()}, line 1</li>
  <li><code>${labelPassage}</code> passage: transfers since the mushroom you cloned</li>
  <li><code>${labelBox}</code> container type and number</li>
  <li><code>${labelDate}</code> date made</li>
</ul>
<p>Container letters: <strong>W</strong> water vial, <strong>S</strong> slant, <strong>F</strong> frozen vial, <strong>PL</strong> plate, <strong>LC</strong> liquid culture, <strong>GR</strong> grain. Paul Stamets’ P value counts transfers the same way, starting from the first tissue culture; you don’t know how many came before your syringe, so count from the syringe as P0. The same code goes on the grain bag and the batch in the <a href="#grows">grow planner</a>.</p>
<div class="lab-card-grid">
  <div class="callout"><p><strong>Labels that survive alcohol.</strong> Permanent marker can wipe off with 70% alcohol. Write in pencil on a paper label under clear tape, or use a cryo-rated marker.</p></div>
  <div class="callout"><p><strong>Keep the lineage.</strong> Note the source in the <a href="#bank-log">bank log</a>, for example “${labelStrain} ${labelPassage} cut from plate PL2 on ${labelDate} ← ${R.parent.kitName}, bought ${R.parent.bought}.”</p></div>
</div>
${sourcesLine('stametsP', 'seedLot')}`;

// The full set of failure tiles. The Fix page holds the working version; the bank page links to it.

function problem(symptom, answer) {
  return `<div class="lab-recipe-overview"><h3>${symptom}</h3><p>${answer}</p></div>`;
}
