import { sourcesLine } from './ui.js';

// Role labels for each storage method: [label, CSS custom properties for the pill]
export const roles = {
  archive: ['Long-term archive', '--swatch-bg:var(--forest);--swatch-ink:#fff'],
  master: ['Master copy', '--swatch-bg:#cfe0c4;--swatch-ink:var(--forest)'],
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
      ['The evidence', '<ul><li>Forest basidiomycetes kept as agar cores in sterile water at 5 °C: 82.6% of 69 isolates revived after 20 years, and 70% of the original decomposer isolates were still alive at 30 years.</li><li>Over 18 years, cold water storage preserved wood-decay ability as well as yearly slant transfers for 12 of 14 isolates.</li><li>The USDA Forest Service’s Center for Forest Mycology Research kept 151 wood-decay species this way in cryovials for up to seven years.</li><li>Survival varies by strain, which is why you bank several vials and a second method. If your yearly checks keep passing, you can stretch the three-year re-bank; it is there to leave a wide margin.</li></ul>'],
      ['Home method', '<ol><li>Fill small screw-cap vials or tubes about two-thirds with distilled water. Sterilize them like broth with caps slightly loose; one grower’s method is 30 minutes at 15 psi. Tighten after cooling.</li><li>From a clean plate that is still expanding, cut 5–6 mm squares from the growing edge with a sterile scalpel.</li><li>Drop 3–4 plugs into each vial. Make at least three vials per strain; ten or more gives you years of restarts.</li><li>Cap tightly, wrap the seam with sealing film and label.</li><li>Store upright in a closed box in the dark: in the fridge for blue and pearl oyster, lion’s mane and shiitake, or at room temperature (about 15–25 °C) for warm-weather strains.</li></ol>'],
      ['Revive it', 'Lift one plug with a sterile needle, drain it on the vial wall and set it mycelium-side down on fresh agar.'],
      ['Watch for', 'Cloudy water, film or colored specks mean contamination: discard that vial closed. Use plain distilled water, not bacteriostatic water, which carries a benzyl alcohol preservative. Check water levels once a year.'],
      ['Species notes', 'Tropical wood-decay fungi in water survived far better at 15 °C than at 4 °C. Keep pink oyster vials at room temperature.']
    ]),
    sources: ['richter2008', 'richter2016', 'richter2010', 'burdsall', 'croan1999', 'kishWater', 'bacteriostatic']
  },
  {
    id: 'slant', name: 'Agar slants in the fridge', aka: 'Stock slants · culture tubes', role: 'master',
    life: [6, 12], documented: [18, 'About 18 months (supplier guides)'], lifeLabel: '6–12 mo',
    needs: 'Pre-poured slants, still-air box, fridge', effort: 'Low',
    summary: 'A tube of agar set at an angle gives a long growing surface behind a small opening, so it dries slowly. Quick to sample and reseal, but it needs renewing about once a year.',
    body: facts([
      ['How it works', 'The small opening and screw cap limit drying and airborne contamination, and the cold slows the mycelium so it does not exhaust the agar.'],
      ['Home method', '<ol><li>Buy pre-poured sterile slants for the first bank so the master copies do not depend on an untested pressure cycle.</li><li>In a still-air box, set a small wedge from the clean plate on the agar surface.</li><li>Let it grow at room temperature until it covers most of the surface.</li><li>Tighten the cap, wrap the seam with sealing film and refrigerate upright in a closed box. Make at least three.</li></ol>'],
      ['How long', 'North Spore keeps slants up to a year in the fridge; Midwest Grow Kits suggests inspecting at about six months. Renew from a water vial before slants dry or shrink.'],
      ['Revive it', 'Scrape a small piece onto a fresh plate and reseal the tube. One slant can supply several restarts, but every opening is a contamination risk.'],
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
      ['The evidence', '<ul><li>Oyster: 46 <i>Pleurotus ostreatus</i> isolates survived 12 years in liquid nitrogen with growth unchanged. 10% glycerol worked best.</li><li>On perlite in cryovials, 442 basidiomycete strains all survived three years; after ten years, sequenced strains showed no genetic change.</li><li>Oyster, king oyster and shiitake kept on wheat grain at −80 °C for two to five years.</li></ul>'],
      ['Method', '<ol><li>Put plugs from a clean plate, or colonized grain kernels, into cryovials with sterile 10% glycerol (one grain study used 15%).</li><li>Cool at about 1 °C per minute to −80 °C in a slow-freezing container. Plunging vials straight into the cold was unsuitable in testing.</li><li>Store at −80 °C or in liquid nitrogen. Thaw quickly and plate at once; never refreeze.</li></ol>'],
      ['At home', 'Few homes have a −80 °C freezer. If you have access to a lab freezer, a few vials there make an excellent third copy.']
    ]),
    sources: ['oysterCryo', 'homolkaPerlite', 'perlite10', 'freezeRate', 'grainFrozen', 'grainNitrogen']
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
    life: [2, 4], documented: null, lifeLabel: '2–4 mo',
    needs: 'Sterile broth, filtered injection-port lid', effort: 'Low',
    summary: 'Fast and convenient for grain, but short-lived and hard to check for bacteria. Refill it from the bank, never from itself.',
    body: facts([
      ['Its job', 'The working tier. Jar A starts from a revived bank vial, Jar B starts from Jar A, and grain starts from Jar B.'],
      ['How long', 'North Spore rates purchased liquid culture syringes for up to two months in the fridge, and colonized broth from its kit for up to four months. Do not refrigerate pink oyster.'],
      ['Why it is not an archive', 'Bacteria and yeast can grow alongside the mycelium without obvious signs, and every liquid-to-liquid transfer adds a passage. A small test grain jar or a drop on agar catches most problems before a big batch.'],
      ['More', '<a href="#lab/liquid-only">Two-jar liquid culture method</a>']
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
      ['Emergency use', 'If every stored copy failed, a few kernels from a clean, fully colonized jar placed on agar can restart a plate. Frozen in glycerol at −80 °C, grain becomes a true archive (see the frozen method).']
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
      ['The catch', 'The clone carries the passage history of the block it came from, so it sits further from the syringe than your bank. Paul Stamets reports that low-passage cultures outperformed high-passage copies of the same strains.'],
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

export const buildSteps = () => `<ol class="steps">
  <li><span class="when">Day 0</span><h3>Start production and the bank from the same syringe</h3>
    <p>Have sterile plates, slants and water vials ready first (see the <a href="#starter-lab">beginner lab setup</a>). In a still-air box, put a drop or two from the purchased syringe (P0) on each of two or three agar plates and inject your first Jar A. Production starts now; the bank comes from the plates. Keep the syringe in the fridge until the bank passes its first check.</p></li>
  <li><span class="when">First 1–2 weeks</span><h3>Pick the cleanest edge</h3>
    <p>Choose the plate with even, typical growth and no other colonies (P1). Cut a small wedge from its advancing edge onto one or two fresh plates (P2). This clean-up transfer is the copy you bank.</p></li>
  <li><span class="when">When P2 is two-thirds grown</span><h3>Cut the whole bank in one session</h3>
    <p>While the colony is still expanding, cut every container in one sitting so they are identical:</p>
    <ul><li><strong>10–15 sterile water vials</strong> with 3–4 plugs each: the main archive</li><li><strong>3 agar slants</strong>: quick-access master copies</li><li><strong>Optional:</strong> a few 10% glycerol vials for a lab or chest freezer</li></ul>
    <p>Label every container and log the batch in <a href="#culture-bank/tracker">My culture bank</a>.</p></li>
  <li><span class="when">2–4 weeks later</span><h3>Prove the bank works</h3>
    <p>Revive one water vial and one slant. When both grow normally and cleanly, the bank is established and you can retire the syringe.</p></li>
  <li><span class="when">Same week</span><h3>Split it between two places</h3>
    <p>Keep most containers in the main box and a few somewhere else, such as a second fridge or a room-temperature drawer. Pink oyster and other warm-weather strains stay at room temperature in both places.</p></li>
</ol>
<div class="callout"><p><strong>Not sold on agar?</strong> Every well-documented long-term method starts from a clean agar culture: water-vial plugs are agar cubes, and slants are agar. You need it in two places. First, one or two plates when you build the bank, because a plate is the only way to see the culture is clean before you copy it a dozen times. Second, one plate per restart, which is how every published revival works. The one archive with published data that skips agar is colonized grain frozen in glycerol at −80 °C.</p></div>
${sourcesLine('kishWater', 'labskills', 'storage', 'grainFrozen')}`;

export const reviveSteps = () => `<ol class="steps">
  <li><span class="when">Prepare</span><h3>Take the next container in order</h3>
    <p>Use the lowest-numbered vial so the bank empties evenly, and tap “Use one” in the tracker. Set up a fresh plate and a sterile needle or forceps in the still-air box.</p></li>
  <li><span class="when">10 minutes</span><h3>Plate a plug (P3)</h3>
    <p>Wipe the vial with 70% alcohol, open it in the box, lift one plug, drain it against the vial wall and set it mycelium-side down on the plate. Reseal the vial and mark it opened: it is now a working vial, not part of the bank.</p></li>
  <li><span class="when">Watch daily</span><h3>Let it wake up and prove itself</h3>
    <p>Incubate at room temperature and look for new growth spreading from the plug. Give it up to three weeks before trying a second plug; plugs from long storage can be slow to start. Use the plate only if the growth looks typical and no other colonies appear.</p></li>
  <li><span class="when">Same day</span><h3>Start Jar A (P4)</h3>
    <p>In the still-air box, open a jar of cooled sterile broth just long enough to drop in a small wedge from the plate’s growing edge. Label it with the strain code, passage, vial number and date.</p></li>
  <li><span class="when">Once Jar A grows</span><h3>Feed production</h3>
    <p>Start Jar B (P5) from Jar A with a sterile syringe and inoculate one small test grain jar before committing a full batch.</p></li>
</ol>
<div class="lab-card-grid">
  <div class="callout warn"><p><strong>Untested shortcut.</strong> Dropping a plug straight into broth saves a week or two, but published revival methods all go to agar first, and broth hides contamination. If you try it, test the jar on a small grain jar before using it for anything else.</p></div>
  <div class="callout"><p><strong>From a slant or frozen vial.</strong> Scrape a small piece from a slant onto the plate and reseal the tube. Thaw a frozen vial quickly and plate every plug at once; never refreeze it.</p></div>
</div>
${sourcesLine('kishWater', 'richter2008', 'labskills', 'liquidKit')}`;

export const schedule = () => `<div class="table-wrap"><table class="oyster-table"><caption>Year-round routine for one strain</caption>
  <thead><tr><th scope="col">How often</th><th scope="col">What to do</th></tr></thead>
  <tbody>
    <tr><th scope="row">Every production round</th><td>Inoculate grain from the working jar (Jar B). Run a small test grain jar whenever the jar is new.</td></tr>
    <tr><th scope="row">Every 1–2 months</th><td>Start a fresh Jar B from Jar A.</td></tr>
    <tr><th scope="row">Every 2–4 months</th><td>Retire Jar A and start a new one from a revived bank container.</td></tr>
    <tr><th scope="row">Every 6 months</th><td>Look over every container without opening it: water level, cloudiness, drying slants, labels.</td></tr>
    <tr><th scope="row">Every year</th><td>Viability check: revive one container of each storage method and log the result. Replace slants.</td></tr>
    <tr><th scope="row">Every 2–3 years</th><td>Re-bank: revive the best early container, clean it up on one plate and cut a new batch. Keep a few old containers until the new batch passes its check.</td></tr>
    <tr><th scope="row">After a great flush</th><td>Optional: take a spore print and note which block performed best.</td></tr>
  </tbody></table></div>
<p class="help">Tracker entries turn amber when a check or re-bank is due. <a href="#culture-bank/tracker">Open My culture bank</a></p>`;

export const labels = () => `<p>Give every container the same four-part code, written before it leaves the still-air box:</p>
<p><span class="label-sample">BO1 · P2 · W07 · 2026-12-14</span></p>
<ul class="code-key">
  <li><code>BO1</code> strain and line: blue oyster, line 1</li>
  <li><code>P2</code> passage: transfers since the syringe</li>
  <li><code>W07</code> container type and number</li>
  <li><code>2026-12-14</code> date made</li>
</ul>
<p>Container letters: <strong>W</strong> water vial, <strong>S</strong> slant, <strong>F</strong> frozen vial, <strong>PL</strong> plate, <strong>LC</strong> liquid culture, <strong>GR</strong> grain. Paul Stamets’ P value counts transfers the same way, starting from the first tissue culture; you don’t know how many came before your syringe, so count from the syringe as P0.</p>
<div class="lab-card-grid">
  <div class="callout"><p><strong>Labels that survive alcohol.</strong> Permanent marker can wipe off with 70% alcohol. Write in pencil on a paper label under clear tape, or use a cryo-rated marker.</p></div>
  <div class="callout"><p><strong>Keep the lineage.</strong> Note the source in the tracker, for example “BO1 P2 cut from plate PL2 on 2026-12-14 ← North Spore syringe, lot 1123.”</p></div>
</div>
${sourcesLine('stametsP', 'seedLot')}`;

export const problems = () => `<div class="lab-card-grid">
  ${problem('Cloudy water, a film or colored specks in a vial', 'Contamination. Do not open it; discard it sealed. Other vials are separate containers and stay usable.')}
  ${problem('A plug shows no growth after three weeks', 'Try a second plug on a fresh plate, then a second vial. If a whole batch fails, revive from your second storage method and re-bank from whatever grows best.')}
  ${problem('Growth looks different from before', 'Slower growth, sectors, thin or fluffy patches and color changes can signal contamination, mutation or decline. Revive a second container to compare and bank from the most typical one.')}
  ${problem('Slants dried, cracked or pulled away from the glass', 'Make fresh slants from a water vial. Seal caps with film and keep tubes in a closed box.')}
  ${problem('A label is missing or unreadable', 'Treat the container as unknown. Do not use it to restart or re-bank the strain.')}
  ${problem('The freezer thawed or the power went out', 'Revive one frozen vial promptly to test the batch, and rely on water vials and slants until you know.')}
  ${problem('Every stored copy failed', 'Clone a fresh mushroom from a fruiting block or plate a few kernels from clean colonized grain. Spore prints are the last fallback before buying the strain again.')}
</div>`;

function problem(symptom, answer) {
  return `<div class="lab-recipe-overview"><h3>${symptom}</h3><p>${answer}</p></div>`;
}
