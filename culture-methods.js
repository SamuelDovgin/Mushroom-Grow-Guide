import { link } from './tools.js';
import { sourcesLine } from './ui.js';

// Role labels for each storage method: [label, CSS custom properties for the pill]
export const roles = {
  archive: ['Long-term archive', '--swatch-bg:var(--forest);--swatch-ink:#fff'],
  master: ['Master copy', '--swatch-bg:#cfe0c4;--swatch-ink:var(--forest)'],
  working: ['Working culture', '--swatch-bg:var(--sage);--swatch-ink:var(--green)'],
  production: ['Production only', '--swatch-bg:#ece7da;--swatch-ink:#5b5141'],
  insurance: ['Emergency backup', '--swatch-bg:var(--clay);--swatch-ink:var(--clay-ink)'],
  lab: ['Not practical at home', '--swatch-bg:#e9e9e4;--swatch-ink:#55574f']
};

const facts = rows => '<dl>' + rows.map(([term, detail]) => `<dt>${term}</dt><dd>${detail}</dd>`).join('') + '</dl>';

// life: [low, high] planning window in months. documented: [months, label] for the longest reported survival.
export const methods = [
  {
    id: 'water', name: 'Sterile water vials', aka: 'Castellani method · water storage', role: 'archive',
    life: [12, 36], documented: [240, '20 years in cold storage (lab study)'], lifeLabel: '1–3 yr',
    needs: 'Screw-cap vials, distilled water, one clean plate', effort: 'Low',
    summary: 'Small agar plugs cut from a clean, actively growing plate sit in sterile distilled water. Growth nearly stops, nothing dries out, and each vial is a separate restart.',
    body: facts([
      ['How it works', 'Submerged in plain water, the mycelium has almost nothing to grow on and cannot dry out. Mycologists have used the method since Castellani described it in 1939, and culture collections use it for wood-decay mushrooms like oysters.'],
      ['Home method', '<ol><li>Fill small screw-cap vials about two-thirds with distilled water and sterilize them like broth, caps slightly loose. Tighten after cooling.</li><li>From a clean plate that is still expanding, cut 5–6 mm squares from the outer third of the colony with a sterile scalpel.</li><li>Drop 3–5 plugs into each vial, so one vial can supply more than one restart.</li><li>Cap tightly, wrap the seam with sealing film and label.</li><li>Store upright in a closed box in the dark at a steady room temperature, or in the fridge for cold-tolerant strains.</li></ol>'],
      ['How long', 'Plan a yearly viability check and a re-bank within about three years. Studies have revived many wood-decay mushrooms after far longer, but survival varies by strain, so the plan stays conservative.'],
      ['Revive it', 'Lift one plug with a sterile needle, let the water drain, and set it on fresh agar. Use two plugs on separate plates for the first revival of a new bank.'],
      ['Watch for', 'Cloudy water, film or colored specks mean contamination: discard that vial closed. Use plain distilled water — never bacteriostatic water, which contains benzyl alcohol. Check the water level each year.'],
      ['Species notes', 'Keep pink oyster and other warm-weather strains at room temperature, not in the fridge.']
    ]),
    sources: ['castellani', 'richter1989', 'burdsall', 'homolkaReview']
  },
  {
    id: 'slant', name: 'Agar slants in the fridge', aka: 'Stock slants · culture tubes', role: 'master',
    life: [6, 12], documented: [24, 'About 2 years for some cold-tolerant strains'], lifeLabel: '6–12 mo',
    needs: 'Pre-poured slants, still-air box, fridge', effort: 'Low',
    summary: 'A tube of agar set at an angle gives a long growing surface behind a small opening, so it dries slowly. Cold slows growth to a crawl.',
    body: facts([
      ['How it works', 'The slant’s small opening and screw cap limit drying and airborne contamination. Refrigeration slows the mycelium so it does not exhaust the agar.'],
      ['Home method', '<ol><li>Buy pre-poured sterile slants for the first bank so your master copies do not depend on an untested pressure cycle.</li><li>In a still-air box, set a small wedge from the clean plate on the agar surface.</li><li>Let it grow at room temperature until it covers most of the surface, usually one to two weeks.</li><li>Tighten the cap, wrap the seam with sealing film, and refrigerate upright in a closed box.</li></ol>'],
      ['How long', 'North Spore plans up to about a year in the fridge, with a check around six months. Renew slants from a water vial or a fresh plate before they dry.'],
      ['Revive it', 'Scrape a small piece onto a fresh plate and reseal the tube. One slant can supply several restarts, but every opening is a contamination risk.'],
      ['Watch for', 'Shrinking or cracked agar, condensation pooling at the cap, and contamination along the cap threads.'],
      ['Species notes', 'Do not refrigerate pink oyster or almond agaricus cultures. Store them at room temperature and renew more often.']
    ]),
    sources: ['labskills', 'agarstorage', 'storage']
  },
  {
    id: 'oil', name: 'Slants under mineral oil', aka: 'Oil overlay · paraffin oil method', role: 'archive',
    life: [12, 36], documented: [240, 'Decades for some fungi (culture collections)'], lifeLabel: '1–3 yr',
    needs: 'Colonized slant, sterile light mineral oil', effort: 'Moderate',
    summary: 'A colonized slant is covered with sterile mineral oil. The oil stops drying and slows the culture by limiting air.',
    body: facts([
      ['How it works', 'A layer of oil seals the agar surface, so the slant cannot dry and the mycelium gets less oxygen. It is one of the oldest culture-collection methods.'],
      ['Home method', '<ol><li>Start with a slant the mycelium has fully covered.</li><li>Sterilize USP light mineral oil with dry heat in a small heat-proof bottle, or buy it sterile. Steam does not reliably sterilize oil.</li><li>In a still-air box, pour enough oil to cover the top of the agar by about 1 cm.</li><li>Store the tube upright at room temperature or in the fridge, depending on the strain.</li></ol>'],
      ['How long', 'Plan a yearly check and a renewal within about three years. Culture collections report much longer survival for many fungi.'],
      ['Revive it', 'Lift a piece of mycelium with a hooked needle, drain the oil against the tube wall, and set it on agar. The first plate can be slow and oily; transfer again from its clean edge.'],
      ['Watch for', 'Any agar left above the oil can dry out. The tubes must stay upright, and the oil is messy in a still-air box.']
    ]),
    sources: ['buell', 'homolkaReview']
  },
  {
    id: 'frozen', name: 'Frozen glycerol vials', aka: 'Cryopreservation · glycerol stocks', role: 'archive',
    life: [60, 120], documented: [360, 'Decades at −80 °C or in liquid nitrogen'], lifeLabel: '5–10 yr at −80 °C',
    needs: '−80 °C freezer or liquid nitrogen, cryovials, glycerol', effort: 'High',
    summary: 'Plugs or mycelium in 10% glycerol are frozen slowly. At −80 °C or colder the culture is effectively paused. A household freezer is warmer and less reliable.',
    body: facts([
      ['How it works', 'Glycerol limits ice damage inside the cells. At −80 °C and below, metabolism effectively stops, so the culture stays at the same generation for years.'],
      ['Home method', '<ol><li>Mix 10% glycerol in distilled water, sterilize it in small vials, and let it cool.</li><li>Add 3–5 plugs from the clean plate to each cryovial of glycerol. Let them soak for 30–60 minutes.</li><li>Cool slowly: put the vials in an insulated box inside the freezer so they drop about a degree a minute.</li><li>Store at the back of the coldest freezer you have, away from the door.</li></ol>'],
      ['Home freezers', 'A kitchen freezer runs near −18 °C, and frost-free models warm up during defrost cycles. Treat frozen vials there as an experiment: revive one at three months and one at a year before counting on them. A manual-defrost chest freezer is steadier.'],
      ['Revive it', 'Thaw quickly in your hand or lukewarm water and plate the plugs right away. Never refreeze a thawed vial.'],
      ['Watch for', 'Power cuts, door-side temperature swings and labels that rub off. Use a cryo-rated marker or a pencil label under tape.']
    ]),
    sources: ['homolkaReview', 'homolkaPerlite']
  },
  {
    id: 'lc', name: 'Liquid culture', aka: 'LC jars · LC syringes', role: 'working',
    life: [2, 4], documented: [12, 'About a year for some refrigerated jars (grower reports)'], lifeLabel: '2–4 mo',
    needs: 'Sterile broth, filtered injection-port lid', effort: 'Low',
    summary: 'Fast and convenient for inoculating grain, but hard to check for bacteria and short-lived. Refill it from the bank instead of from itself.',
    body: facts([
      ['Its job', 'The working tier. Jar A starts from a revived bank vial, Jar B starts from Jar A, and grain starts from Jar B.'],
      ['How long', 'North Spore’s kit asks you to use refrigerated, fully colonized cold-tolerant culture within four months.'],
      ['Why it is not an archive', 'Bacteria and yeast can grow alongside the mycelium without obvious signs, and every liquid-to-liquid transfer adds a generation. A small test grain jar or a drop on agar catches most problems before a big batch.'],
      ['More', '<a href="#lab/liquid-only">Two-jar liquid culture method</a>']
    ]),
    sources: ['liquidKit', 'labskills', 'lcReddit']
  },
  {
    id: 'grain', name: 'Colonized grain or sawdust spawn', aka: 'Grain spawn · sawdust spawn · plug spawn', role: 'production',
    life: [1, 3], documented: [6, 'Several months for some refrigerated sawdust and plug spawn'], lifeLabel: '1–3 mo',
    needs: 'Fridge space', effort: 'Low',
    summary: 'Made to be used up in fruiting blocks. Refrigerated spawn keeps for weeks to a few months, then starts to decline.',
    body: facts([
      ['Its job', 'Production. Grain spawn feeds fruiting blocks; it does not go back into the culture supply.'],
      ['How long', 'Cold-tolerant colonized grain usually keeps one to three months in the fridge. Use it sooner for the most vigorous blocks.'],
      ['Emergency use', 'If every stored copy failed, a few kernels from a clean, fully colonized jar placed on agar can restart a plate.']
    ]),
    sources: ['oysterStorage', 'spawnmaster']
  },
  {
    id: 'plates', name: 'Serial transfers on plates', aka: 'Subculturing · plate to plate', role: 'working',
    life: [1, 3], documented: null, lifeLabel: '1–3 mo per transfer',
    needs: 'A steady supply of plates', effort: 'High',
    summary: 'Moving a culture to a fresh plate every month or two keeps it alive, but each move adds a generation. Fine for cleaning up a culture, poor as storage.',
    body: facts([
      ['Its job', 'Clean-up and revival. Use a plate to prove a culture is clean, then bank it or grow it out.'],
      ['Why not as storage', 'Repeated subculturing is linked to strain degeneration in cultivated mushrooms: slower growth, sectoring and weaker fruiting. Every transfer is also another chance for contamination.'],
      ['How long', 'A sealed plate usually keeps one to three months in the fridge, depending on the strain and how well it is sealed.']
    ]),
    sources: ['psu', 'degeneration', 'labskills']
  },
  {
    id: 'spores', name: 'Spore prints and spore syringes', aka: 'Genetic insurance · not a clone', role: 'insurance',
    life: [12, 24], documented: [60, 'Several years for dry, dark, cool prints'], lifeLabel: '1–2 yr',
    needs: 'Foil or paper, a sealed bag', effort: 'Very low',
    summary: 'Cheap and long-lived, but each spore is a new genetic combination. Germinated spores give you a relative of your strain, not the strain itself.',
    body: facts([
      ['How to take one', 'Set a mature, clean cap gills-down on foil overnight under a cup. Fold the foil, seal it in a bag with a desiccant pack and store it dark and cool.'],
      ['The catch', 'A spore print restarts the species and family line, not the exact purchased strain. You would germinate spores on agar, fruit the result and select a good culture again.'],
      ['Its job', 'Insurance if every living copy is lost. Take one from an especially good flush now and then; it costs almost nothing.']
    ]),
    sources: ['mother', 'stages']
  },
  {
    id: 'clone', name: 'Tissue clone from a mushroom', aka: 'Cloning a fruit body', role: 'insurance',
    life: null, documented: null, lifeLabel: 'While you have fresh mushrooms',
    needs: 'Fresh, clean mushroom, agar plate', effort: 'Low',
    summary: 'A piece of clean inner tissue from a fresh mushroom grows on agar into the same strain as the block it came from. A free emergency restart.',
    body: facts([
      ['How to do it', 'Tear a young, firm mushroom open in a still-air box and lift a small piece from the inside of the stem base with a sterile scalpel onto agar. Do two or three plates.'],
      ['The catch', 'The clone carries the block’s generation history, so it sits further from the syringe than your bank. Use it to restart a failed bank or to select an unusually good performer.'],
      ['Its job', 'Insurance whenever a block is fruiting.']
    ]),
    sources: ['stages', 'mother']
  },
  {
    id: 'labonly', name: 'Freeze-drying, silica gel and soil', aka: 'Methods for spore-forming molds', role: 'lab',
    life: null, documented: null, lifeLabel: 'Not recommended for oyster mycelium',
    needs: 'Lab equipment', effort: 'High',
    summary: 'These work well for fungi that make tough dry spores. Mushroom mycelium generally survives them poorly, and freeze-drying needs lab equipment.',
    body: facts([
      ['Why skip them', 'Freeze-drying, silica gel and soil storage rely on dry, resistant spores. Non-sporulating mushroom mycelium rarely survives drying, so culture collections keep oysters and other wood-decay species in water, under oil or frozen instead.']
    ]),
    sources: ['homolkaReview']
  }
];

export const buildSteps = () => `<ol class="steps">
  <li><span class="when">Day 0</span><h3>Start production and the bank from the same syringe</h3>
    <p>In a still-air box, put a drop or two from the purchased syringe on each of two or three agar plates (G1) and inject your first Jar A. Production starts now; the bank comes from the plates. Keep the syringe in the fridge until the bank passes its first check.</p></li>
  <li><span class="when">Days 4–14</span><h3>Pick the cleanest edge</h3>
    <p>Choose the plate with even, typical growth and no other colonies. Cut a small wedge from the advancing edge onto one or two fresh plates (G2). This clean-up transfer is the copy you bank.</p></li>
  <li><span class="when">Days 10–21</span><h3>Cut the bank in one session</h3>
    <p>When the G2 colony is about two-thirds across the plate and still growing, cut every container in one sitting so they are identical:</p>
    <ul><li><strong>10–15 sterile water vials</strong>, 3–5 plugs each, the main archive</li><li><strong>2–4 agar slants</strong>, the quick-access master copies</li><li><strong>Optional:</strong> oil overlay on one slant, or a few frozen glycerol vials</li></ul>
    <p>Label every container and log the batch in <a href="#culture-bank/tracker">My culture bank</a>.</p></li>
  <li><span class="when">Weeks 3–6</span><h3>Prove the bank works</h3>
    <p>After two to four weeks in storage, revive one water vial and one slant. When both grow normally and cleanly, the bank is established and you can retire the syringe.</p></li>
  <li><span class="when">Same week</span><h3>Split it between two places</h3>
    <p>Keep most containers in the main box and a few in a second box somewhere else. Pink oyster and other cold-sensitive strains stay at room temperature in both places.</p></li>
</ol>
<div class="callout"><p><strong>Not sold on agar?</strong> You need it in only two places: one or two plates when you build the bank, because a plate is the only way to see that the culture is clean before you copy it a dozen times; and, optionally, one plate per restart. To skip the restart plate, drop a water-vial plug straight into sterile broth and check the jar with a small test grain jar before a big batch.</p></div>
${sourcesLine('labskills', 'storage', 'psu')}`;

export const reviveSteps = () => `<ol class="steps">
  <li><span class="when">Prepare</span><h3>Take the next container in order</h3>
    <p>Use the lowest-numbered vial so the bank empties evenly. Tap “Use one” in the tracker. Have a fresh plate and a sterile needle or forceps ready in the still-air box.</p></li>
  <li><span class="when">10 minutes</span><h3>Plate a plug</h3>
    <p>Wipe the vial with 70% alcohol, open it in the box, lift one plug, let the water drain against the vial wall, and set it on the plate. Reseal the vial and mark it opened; it is now a working vial, not part of the bank.</p></li>
  <li><span class="when">About 1–2 weeks</span><h3>Let it wake up and prove itself</h3>
    <p>Incubate at room temperature. Plugs from long storage can take longer to start. Use the plate only if the growth looks typical for the strain and no other colonies appear.</p></li>
  <li><span class="when">Same day</span><h3>Start Jar A</h3>
    <p>In the still-air box, open a jar of cooled sterile broth just long enough to drop in a small wedge from the plate’s growing edge. Label it with the strain code, generation, vial number and date.</p></li>
  <li><span class="when">1–2 weeks later</span><h3>Feed production</h3>
    <p>When Jar A has visible growth, start Jar B from it with a sterile syringe, and inoculate one small test grain jar before committing a full batch.</p></li>
</ol>
<div class="lab-card-grid">
  <div class="callout"><p><strong>Faster route.</strong> Skip the plate and drop the plug straight into the broth. You save one to two weeks, but you lose the chance to see contamination before it spreads, so the test grain jar becomes essential.</p></div>
  <div class="callout"><p><strong>From a slant or frozen vial.</strong> Scrape a small piece from a slant onto the plate and reseal the tube. Thaw a frozen vial quickly and plate every plug at once; never refreeze it.</p></div>
</div>
${sourcesLine('labskills', 'liquidKit', 'storage')}`;

export const schedule = () => `<div class="table-wrap"><table class="oyster-table"><caption>Year-round routine for one strain</caption>
  <thead><tr><th scope="col">How often</th><th scope="col">What to do</th></tr></thead>
  <tbody>
    <tr><th scope="row">Every production round</th><td>Inoculate grain from the working jar (Jar B). Run a small test grain jar whenever the jar is new.</td></tr>
    <tr><th scope="row">Every 1–2 months</th><td>Start a fresh Jar B from Jar A.</td></tr>
    <tr><th scope="row">Every 2–4 months</th><td>Retire Jar A and start a new one from a revived bank container.</td></tr>
    <tr><th scope="row">Every 6 months</th><td>Look over every container without opening it: water level, cloudiness, drying slants, labels. Renew refrigerated slants once a year.</td></tr>
    <tr><th scope="row">Every 12 months</th><td>Viability check: revive one container of each storage method and log the result.</td></tr>
    <tr><th scope="row">Every 2–3 years</th><td>Re-bank: revive the best early container, clean it up on one plate and cut a new batch. Keep a few old containers until the new batch passes its check.</td></tr>
    <tr><th scope="row">After a great flush</th><td>Optional: take a spore print and note which block performed best.</td></tr>
  </tbody></table></div>
<p class="help">A tracker entry turns amber when a check or re-bank is due. <a href="#culture-bank/tracker">Open My culture bank</a></p>`;

export const labels = () => `<p>Give every container the same four-part code, written before it leaves the still-air box:</p>
<p><span class="label-sample">BO1 · G2 · W07 · 2026-12-14</span></p>
<ul class="code-key">
  <li><code>BO1</code> strain and line: blue oyster, line 1</li>
  <li><code>G2</code> generation: transfers since the syringe</li>
  <li><code>W07</code> container type and number</li>
  <li><code>2026-12-14</code> date made</li>
</ul>
<p>Container letters: <strong>W</strong> water vial, <strong>S</strong> slant, <strong>O</strong> oil slant, <strong>F</strong> frozen vial, <strong>P</strong> plate, <strong>LC</strong> liquid culture, <strong>GR</strong> grain.</p>
<div class="lab-card-grid">
  <div class="callout"><p><strong>Labels that survive alcohol.</strong> Permanent marker wipes off with 70% alcohol. Write in pencil on a paper label under clear tape, or use a cryo-rated marker.</p></div>
  <div class="callout"><p><strong>Keep the lineage.</strong> Record the source in the tracker notes, for example “BO1 G2 cut from plate P2 on 2026-12-14 ← North Spore syringe, lot 1123.”</p></div>
</div>`;

export const problems = () => `<div class="lab-card-grid">
  ${problem('Cloudy water, a film or colored specks in a vial', 'Contamination. Do not open it; discard it sealed. Other vials are separate containers and stay usable.')}
  ${problem('A plug shows no growth after three weeks', 'Try a second plug on a fresh plate, then a second vial. If a whole batch fails, revive from your second storage method and re-bank from whatever grows best.')}
  ${problem('Growth looks different from before', 'Slower growth, sectors, thin or fluffy patches and color changes can signal contamination, mutation or decline. Revive a second container to compare and bank from the most typical one.')}
  ${problem('Slants dried, cracked or pulled away from the glass', 'Make fresh slants from a water vial. Seal caps with film and keep tubes in a closed box next time.')}
  ${problem('A label is missing or unreadable', 'Treat the container as unknown. Do not use it to restart or re-bank the strain.')}
  ${problem('The freezer thawed or the power went out', 'Revive one frozen vial promptly to test the batch, and rely on water vials and slants until you know.')}
  ${problem('Every stored copy failed', 'Clone a fresh mushroom from a fruiting block, or plate a few kernels from clean colonized grain. Spore prints are the last fallback before buying the strain again.')}
</div>`;

function problem(symptom, answer) {
  return `<div class="lab-recipe-overview"><h3>${symptom}</h3><p>${answer}</p></div>`;
}

export const bankSourcesNote = () => `<p class="lab-footer-links">${link('labskills')} · ${link('storage')}</p>`;
