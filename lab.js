import { labTopics } from './content.js';
import { card as labCard, sectionHeading, toc, docLayout } from './ui.js';

const sections = [
  ['start', 'Start here'], ['jars', 'Jars and lids'], ['liquid-only', 'Two-jar liquid culture'], ['library', 'Keep the culture'],
  ['agar', 'Agar recipe'], ['liquid', 'Liquid culture from agar'], ['pressure', 'Instant Pot limits'],
  ['masters', 'Master’s Mix bags'], ['straw', 'Straw recipe'], ['shopping', 'Checklist']
];

// Beginner-first page: short summaries are always visible; the method and science
// appear only after a visitor opens a card.
export function labPage(link, routeLink) {
  const card = (eyebrow, heading, answer, body, keys = []) => labCard(eyebrow, heading, answer, body, keys);
  const topic = (i, id, number, title, short) => {
    const [, answer, details, references, extra] = labTopics[i];
    return sectionHeading('lab-' + id, number, title, short) +
      card('PUBLISHED PROTOCOLS + COMMUNITY EXPERIENCE', answer, 'Open for the complete protocol and limitations.', '<p>' + details + '</p>' + (extra ? '<p>' + routeLink(extra) + '</p>' : ''), references);
  };
  return `
  <section class="panel lab-overview" aria-label="How the lab fits together">
    <ol class="chain">
      <li><a href="#culture-bank"><strong>Culture bank</strong><span>Long-term master copies</span></a></li>
      <li><a href="#lab/liquid-only"><strong>Working culture</strong><span>Liquid culture jar or agar plate</span></a></li>
      <li><a href="#lab/jars"><strong>Grain spawn</strong><span>Sterile grain jar or bag</span></a></li>
      <li><a href="#lab/masters"><strong>Fruiting block</strong><span>Hardwood or Master’s Mix</span></a></li>
    </ol>
    <p class="lab-note"><strong>Choose your production method.</strong> Use <a href="#lab/liquid-only">two liquid culture jars</a> for syringe-to-grain grows, or use <a href="#lab/agar">working agar</a> to inoculate sterile grain directly. Either way, keep the long-term copies in the <a href="#culture-bank">culture bank</a>.</p>
    <p class="chips">${routeLink('starter-lab')}${routeLink('setup')}${routeLink('oyster-guide')}${routeLink('purchase')}</p>
  </section>
  ${docLayout(toc('lab', 'Cultivation Lab sections', sections), `
  <section class="lab-section">
    ${sectionHeading('lab-start', '01 / START HERE', 'What you are keeping', 'One purchased culture can feed years of grows if you split it early and never use up your only copy.')}
    <div class="lab-quick-grid">
      <article class="lab-quick"><strong>1</strong><h3>Buy a living culture</h3><p>Start with an identified blue or pearl oyster <strong>liquid culture syringe</strong> or agar culture, not just spores.</p></article>
      <article class="lab-quick"><strong>2</strong><h3>Clean it up once</h3><p>Transfer a drop to premade sterile agar in a still-air box. Move the cleanest growing edge to a fresh plate.</p></article>
      <article class="lab-quick"><strong>3</strong><h3>Bank it</h3><p>Cut that clean plate into sterile water vials and slants. Seal them and leave them alone. <a href="#culture-bank/build">Build the bank</a></p></article>
      <article class="lab-quick"><strong>4</strong><h3>Draw from the bank</h3><p>Revive one vial for each new working liquid culture or plate. Production never goes back into the bank.</p></article>
    </div>
    ${card('STARTER QUESTION','What am I actually saving?','The same living mycelium and genetic line, not a packet of mushroom spores.',
      '<p><strong>Mycelium</strong> is the living network of fungal threads that eventually produces mushrooms. <strong>Spores</strong> are reproductive cells and can create genetically different offspring. A <strong>liquid culture</strong> syringe usually contains an already growing culture. <strong>Agar</strong> is a solid nutrient gel on which you can see mycelium spread and isolate clean growth. <strong>Grain spawn</strong> is grain colonized by that culture; <strong>substrate</strong> (straw or supplemented hardwood) is the food in a fruiting block.</p><p>Stored copies keep a particular culture line. They do not make it immortal: viability, moisture, genetics and contamination still matter. Keep independent backups in more than one form and renew them before old ones fail.</p>',
      ['cornell','labskills','psu'])}
  </section>

  <section class="lab-section">
    ${sectionHeading('lab-jars','02 / EQUIPMENT','Which mason jars and lids do I need?','You do not need the same special lid for every jar. Select the lid based on what is inside.')}
    <div class="lab-snapshot"><strong>My purchase recommendation:</strong> Get two 16 oz (about 475 mL) <strong>wide-mouth mason jars</strong> and two premade <strong>liquid-culture lids with a self-healing injection port plus a 0.22 µm gas-exchange filter</strong>. For working agar, use pre-poured sterile plates first; later add small no-pour agar jars or slants.</div>
    <div class="lab-card-grid">
      ${card('LIQUID CULTURE','16 oz wide-mouth jar','Special lid: YES — injection port + 0.22 µm filter.',
         '<p><strong>The injection port</strong> is silicone that reseals after a sterile needle is withdrawn, so you can inoculate and sample without opening the entire jar. <strong>The filtered vent</strong> permits gas exchange while reducing airborne contamination risk. Both are useful for repeatedly using a liquid culture jar. Buy a premade lid with a gasket compatible with your jar and the vendor’s heat-treatment directions.</p><p>Fill roughly halfway with broth (e.g., 250 mL in a 475 mL jar) to leave room for swirling and growth. Do not wet the filter when shaking, withdrawing broth or heating. A filtered lid is not necessarily pressure-relieving; the lid/container must be configured as its manufacturer directs for heat treatment, never hermetically sealed.</p><p>North Spore sells 0.22 µm filter + self-healing port culture lids and complete sterile 300 mL broth kits. You do <em>not</em> need a stir plate for your first jar; gentle occasional swirling is usually enough.</p>', ['jarSupplies','liquidKit','lcReddit'])}
      ${card('WORKING AGAR','4–8 oz shallow glass jars','Special lid: optional; “no-pour” agar avoids open-air pouring.',
         '<p>Use shallow, pressure-compatible 4 oz (120 mL) or 8 oz (240 mL) jars with approximately 15–25 mL of agar each, or simply buy sterile plates. The small depth leaves an easy-to-see agar surface. Some growers use standard two-piece lids managed as vented during treatment; others use purpose-made filtered lids. Never heat a tightly sealed jar. Check that the lid and seal are compatible with your process.</p><p>For a <strong>no-pour</strong> method, mix and dispense agar into the small jars <em>before</em> treating them; the gel sets in those same containers as they cool. You then open a jar briefly in a still-air box for a transfer rather than pouring hot media. It is easy to reuse jars but bulkier and has less usable surface than Petri dishes. Use a control jar that remains unopened to check for unexpected growth.</p>', ['noPourReddit','labskills'])}
      ${card('MASTER CULTURE','Sterile screw-cap agar slants','Special lid: NO injection port; use a suitable ventable screw-cap tube.',
         '<p>Slants are solid agar set at an angle in a culture tube. This gives a longer, more compact culture-storage surface and reduces drying compared with large shallow jars. The tube cap must be prepared and vented according to the supplier’s heat-treatment protocol, then closed appropriately for storage. Standard mason jars can serve as short-term backup agar cultures, but dedicated slants are more space-efficient for long-term retention.</p><p>For simplicity, buy <strong>pre-poured sterile slants</strong> for your first original culture. You avoid making master-stock survival depend on the Instant Pot experiment. Slants are one of several <a href="#culture-bank/methods">culture bank storage methods</a>.</p>', ['labskills','agarstorage'])}
      ${card('GRAIN SPAWN','16–32 oz wide-mouth jar','Special lid: filtered gas exchange; injection port only if using a syringe.',
         '<p>Grain takes up more space than agar and actively growing mycelium needs fresh gas exchange. Use an appropriately filtered grain-spawn lid. If you inoculate using liquid culture, a self-healing port is convenient; when inoculating with an agar wedge, you open the jar in a properly controlled clean workspace instead. Avoid unfiltered holes.</p><p>A nutrient-rich grain jar is <strong>more demanding to sterilize</strong> than a small amount of agar. The 15 PSI pressure-canner process in the published protocol is not equivalent to the original Pro’s High setting. Use purchased sterile grain for your first cycles.</p>', ['utah','spawnmaster','jarSupplies'])}
    </div>
  </section>

  <section class="lab-section">
    ${sectionHeading('lab-liquid-only','03 / PRODUCTION','Grow oyster mushrooms with liquid culture only','Start with one syringe of an identified blue oyster strain and two 16 oz wide-mouth Mason jars. Use the master jar for replenishment and the working jar for inoculating grain.')}
    <div class="lab-snapshot">
      <p><strong>Culture supply:</strong> Purchased syringe → Jar A (master liquid culture) → fresh Jar B (working liquid culture). Start each later Jar A from a revived <a href="#culture-bank/revive">culture bank vial</a> rather than from an old Jar A, so liquid-to-liquid transfers never pile up. Confirm the new jar grows before retiring the previous one.</p>
      <p><strong>Mushroom production:</strong> Jar B → sterile grain → hydrated, prepared hardwood → harvest. Keep grain and fruiting substrate out of the culture supply. You can repeat the cycle without grain-to-grain transfers.</p>
    </div>
    <div class="lab-recipe-grid">
      <article class="lab-recipe-overview"><p class="lab-eyebrow">JAR A</p><h3>Master liquid culture</h3><p>Use 200 mL distilled water and 6 g light malt extract. Start the first one from the purchased syringe and later ones from a culture bank vial. Refrigerate established blue oyster culture if the strain supplier recommends it. Draw from the injection port only when starting fresh broth.</p></article>
      <article class="lab-recipe-overview"><p class="lab-eyebrow">JAR B</p><h3>Working liquid culture</h3><p>Use 225 mL distilled water (just under 1 US cup) and 7 g light malt extract, which keeps a 16 oz jar under half full. Start it from Jar A. Use this jar to inoculate sterile grain and replace it as needed.</p></article>
    </div>
    <div class="lab-card-grid">
    ${card('BROTH AND TRANSFERS','Prepare the two jars','The example recipe uses 3 g light malt extract per 100 mL of water.',
      '<p>Light malt extract supplies carbohydrates and other nutrients. Broth formulas vary and some use less malt. Light corn syrup is a budget option, dextrose is consistent, and honey varies by source. Malt extract with peptone is another option. Follow a separate recipe if you switch ingredients because they differ in sugar and nutrient content.</p><ol><li>Use commercially sterile broth or prepare blank broth in a pressure-compatible jar with a filtered vent and self-healing injection port. Use a venting configuration approved for the container and equipment. Keep the filter dry and never pressure-heat a sealed jar.</li><li>Use a verified treatment process. The original 6-quart Instant Pot Pro has no validated cycle for this broth and jar load, so follow the <a href="#starter-lab/broth">150-minute broth steps</a> with a check period, or start with commercially sterile broth.</li><li>Let the broth cool completely. Follow the supplier’s clean syringe-transfer instructions and use a fresh sterile needle for each transfer. Label each jar with strain, source, date, passage and its role.</li><li>After visible mycelium develops in the working jar, inoculate a small sterile test grain jar and watch it colonize before committing the rest of your grain.</li></ol><p><a href="#lab/pressure">Read the Instant Pot Pro pressure limits</a></p>',
      ['liquidKit','jarSupplies','labskills','ipagar'])}
    ${card('QUALITY CONTROL','When would agar help?','A plate helps reveal separate colonies and lets you select clean-looking growth.',
      '<div class="table-wrap"><table class="lab-table"><thead><tr><th scope="col">Task</th><th scope="col">Liquid culture</th><th scope="col">Agar</th></tr></thead><tbody><tr><th scope="row">Expansion and grain inoculation</th><td>Scales readily and dispenses by syringe</td><td>Expands across a plate and transfers by wedge</td></tr><tr><th scope="row">Preparation and handling</th><td>Commercial sterile broth is ready to inoculate through a port</td><td>Premade plates simplify setup. Transfers expose the plate briefly.</td></tr><tr><th scope="row">Detect or separate contamination</th><td>Bacteria can grow alongside the mycelium without obvious signs</td><td>Separate colonies can be easier to spot. Clean-looking growth can be transferred to a new plate.</td></tr><tr><th scope="row">Preserve a strain</th><td>Useful for routine production and short-term backup</td><td>Slants and water vials are better suited to longer-term storage</td></tr></tbody></table></div><p>A small test grain jar can flag obvious problems. Normal colonization gives a practical check, with no guarantee of purity. If the test stalls or shows suspicious growth, hold the rest of the batch and discard suspect containers closed.</p>',
      ['labskills','psu','oysterStorage'])}
    ${card('BLUE OYSTER SCHEDULE','Inspect, replenish and test','Use this as a starting schedule and check your supplier’s storage directions.',
      '<table class="lab-table"><thead><tr><th scope="col">Activity</th><th scope="col">When</th></tr></thead><tbody><tr><th scope="row">Inspect both jars without opening</th><td>Weekly</td></tr><tr><th scope="row">Refrigerate the mature master</th><td>Once established, if appropriate for the strain</td></tr><tr><th scope="row">Refresh the working jar</th><td>Every 1–2 months or as needed</td></tr><tr><th scope="row">Replace Jar A from a culture bank vial</th><td>At about two months initially, or sooner per supplier guidance</td></tr><tr><th scope="row">Check a small test grain jar</th><td>Before each large production batch</td></tr></tbody></table><p>Storage life varies with strain, medium and handling. Check the supplier’s directions before refrigerating pink oyster. Repeated transfers can carry forward contamination or lead to slower growth. If both jars fail, revive another culture bank vial instead of buying a new culture.</p>',
      ['oysterStorage','liquidKit','psu'])}
    </div>
  </section>

  <section class="lab-section">
    ${sectionHeading('lab-library','04 / KEEP THE CULTURE','Keep the culture going for years','Long-term copies live in the culture bank. This page covers equipment and media; the bank covers storage methods, schedules and labels.')}
    <div class="lab-snapshot"><strong>Simple routine:</strong> Purchased culture → one clean agar plate → <strong>master bank</strong> of sterile water vials and slants → revive one vial when you need it → working liquid culture or plate → sterile grain. Production never feeds back into the bank. <a href="#culture-bank">Open the culture bank</a></div>
    <div class="lab-card-grid">
    ${card('CONTAMINATION CONTROL','Why agar first instead of just more liquid?','Contaminants are easier to detect and separate on a plate.',
      '<p>Clear liquid culture can still harbor hidden bacteria or yeast, and cloudiness alone does not diagnose purity. On agar, you can see separate colonies and choose healthy growth. Check a sample of each new liquid-culture batch on agar before inoculating valuable grain or fruiting substrate. Keep a closed uninoculated agar control to detect gross media handling problems; a clean control does not validate sterilization.</p><p>Do not keep expanding the same aging liquid culture into a new jar indefinitely. That amplifies both passage history and any undetected contaminants. Start fresh working liquid culture from your culture bank instead. Keep environmental contamination sources physically separate from food preparation.</p>', ['labskills','psu','lcReddit'])}
    ${card('STORAGE OPTIONS','Which storage method should hold the master?','Sterile water vials and slants for most home growers, with frozen vials as an optional extra.',
      '<p>The culture bank compares every common method — serial agar transfers, refrigerated slants, slants under mineral oil, sterile water vials, freezing with glycerol, liquid culture, grain spawn, spore prints and tissue clones — by how long each lasts, what it needs and which job it suits.</p><p><a class="chip" href="#culture-bank/methods">Compare storage methods</a> <a class="chip" href="#culture-bank/planner">Plan how long a bank lasts</a></p>', [])}
    </div>
  </section>

  <section class="lab-section">
    ${sectionHeading('lab-agar','05 / RECIPE','Make malt yeast agar with your Instant Pot Pro','Small, inexpensive agar batches are a sensible place to experiment; start valuable masters on purchased sterile media.')}
    <div class="lab-recipe-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">MYA · 250 ML BATCH</p><h3>Ingredients</h3>
        <table class="lab-table"><tr><td>Water</td><td>250 g / 250 mL (1 cup + 1 tbsp)</td></tr><tr><td>Light malt extract</td><td>5 g (0.18 oz)</td></tr><tr><td>Plain agar powder</td><td>5 g (0.18 oz)</td></tr><tr><td>Yeast</td><td>0.5 g (about 1/8 tsp; weigh for accuracy)</td></tr></table>
        <p>Yields about 10 small agar plates at 20–25 mL, or 10–15 shallow no-pour jars at 15–20 mL. Weigh ingredients instead of relying on tablespoons.</p>
      </div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">6-QUART PRO · IMPORTANT LIMIT</p><h3>Pressure settings</h3>
        <table class="lab-table"><tr><td>Program</td><td>Pressure Cook · Custom · High</td></tr><tr><td>High pressure</td><td>10.2–11.6 PSI; not 15 PSI</td></tr><tr><td>Study benchmark</td><td>150 minutes in other Instant Pot models, <em>not a validated recipe for your Pro</em></td></tr><tr><td>Keep Warm</td><td>Off</td></tr><tr><td>Release</td><td><strong>Full natural release</strong>; ~20–45+ min is a rough small-load estimate, wait for float pin</td></tr></table>
        <p>The Pro’s “Sterilize” preset is limited to 30 minutes; it is not a laboratory sterilization guarantee. Only use jars and load configurations approved for your appliance.</p>
      </div>
    </div>
    <div class="lab-card-grid">
    ${card('DETAILED RECIPE','Option A — no-pour agar in small mason jars','Make agar directly in the jar you will grow it in, with no pouring afterward.',
      '<ol><li>Measure MYA ingredients above, mix with the water and heat as directed until dispersed/dissolved.</li><li>Dispense about 15–20 mL into each clean, low-profile 4–8 oz, pressure-compatible agar jar. Do not overfill or crowd the cooker.</li><li>Use a lid/venting configuration explicitly suitable for the jars and the thermal process; never process a hermetically sealed jar. Cover filters only as their manufacturer directs, without blocking appliance steam pathways.</li><li>Place jars on the inner trivet and use the manufacturer-required pressure-cooking water outside the jars (minimum 375 mL for 6 qt, <strong>not necessarily enough for a long experimental run</strong>). Stay within all fill and water limits. No Pro-specific treatment cycle has been validated for these jars: if you cannot establish safe load and treatment parameters, use commercially sterile media or a 15 PSI pressure canner, vented for 10 minutes before the weight goes on.</li><li>After the treatment ends, use a <strong>full natural release</strong>, wait until the float valve drops, and allow jars to cool flat and undisturbed until gelled. Use a still-air box for subsequent transfer. Set aside one sealed uninoculated control.</li></ol><p>This is an experimental small-batch technique, not proof of sterility; confirm the suitability of container seals and thermal process before running it. Do not force the lid, immediately vent hot media, or put a tightly sealed liquid jar under pressure.</p>', ['labskills','noPourReddit','proofficial','ipstudy','ipagar'])}
    ${card('SIMPLER ALTERNATIVE','Option B — bought sterile plates and slants','Skip pressure treatment and pouring for your original master.',
      '<ol><li>Order a small pack of sterile nutrient agar plates and two sterile agar slants.</li><li>Transfer a small amount of the purchased oyster culture onto a starter plate inside a still-air box.</li><li>After checking for healthy growth, transfer to the two slants and one working plate using clean technique.</li><li>Use your Instant Pot later to experiment with low-cost working-media batches, once backups are secure.</li></ol><p>This is the <strong>easiest and most reliable first purchase</strong> for someone with an Instant Pot rather than a validated autoclave or 15 PSI canner.</p>', ['labskills','agarstorage'])}
    ${card('WHY THE TIME DIFFERS','Does 30–45 minutes really work?','Grower success reports exist, but are not a sterility validation.',
      '<p>Some Reddit growers use 20–45 minute cycles for agar and report low contamination. However, in independent tests involving steam-resistant <em>Geobacillus stearothermophilus</em> spore indicators, Instant Pot models needed <strong>150 minutes</strong> for inactivation in the tested conditions. The 2025 agar study achieved this on 2/2 150-minute trials; that is not a validated time for your Pro, any jar size, or your MYA formula. Extended treatment can change media quality and may use more water than a short cooking cycle.</p><p>Distinguish <em>successfully growing mushrooms</em> from a claim that a specific time/load is sterile. For important master cultures, purchased sterile media or properly validated pressure equipment is the safer choice.</p>', ['ipstudy','ipagar','ipmanual','noPourReddit'])}
    </div>
  </section>

  <section class="lab-section">
    ${sectionHeading('lab-liquid','06 / OPTIONAL EXPANSION','Make and retain liquid culture in a mason jar','This is a working supply of mycelium: useful for syringes and grain inoculation, but not your irreplaceable master.')}
    <div class="lab-recipe-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">MALT + YEAST BROTH · 250 ML</p><h3>Liquid culture ingredients</h3>
        <table class="lab-table"><tr><td>Water</td><td>250 g / 250 mL (~1 cup + 1 tbsp)</td></tr><tr><td>Light malt extract</td><td>5 g (0.18 oz)</td></tr><tr><td>Yeast</td><td>0.5 g (about 1/8 tsp; weigh)</td></tr><tr><td>Agar</td><td><strong>None</strong> — it must stay liquid</td></tr></table><p>Use a 16 oz wide-mouth jar with a proper culture lid; premade sterile broth kits are the easiest starting point.</p>
      </div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">LID + CULTURE MAINTENANCE</p><h3>What you need</h3><p><strong>0.22 µm vent filter + self-healing syringe port</strong>, compatible gasket, a sterile syringe and a clean workspace.</p><p>For a North Spore-style premade kit, mycelium commonly develops over about <strong>7–14 days</strong>. The vendor advises refrigerating fully colonized cold-tolerant culture for up to <strong>4 months</strong>, with periodic use and a fresh culture on demand.</p></div>
    </div>
    <div class="lab-card-grid">
    ${card('COMPLETE METHOD','From master agar to working liquid culture','A small amount of clean agar starts the jar; test the new broth before using it.',
      '<ol><li>Prepare the malt/yeast broth above in a suitable jar with an approved vented lid, or buy a pre-sterilized 300 mL liquid-culture kit. Never put living mycelium into the cooker.</li><li>Do not treat a sealed jar: sterilization requires a properly configured vessel and verified process. The Instant Pot Pro has no validated model-specific broth cycle; a 15 PSI canner or commercially sterile kit is preferable for high-value cultures.</li><li>Once completely cool, inoculate the jar with a small portion of a healthy working agar culture in a still-air box, or inject purchased liquid culture through a properly sanitized self-healing port as the supplier directs.</li><li>Label with strain, source, passage, inoculation date, and “working LC.” Keep under the strain’s incubation conditions. Gently swirl periodically so mycelium is distributed, keeping the air filter dry.</li><li>When visibly grown, transfer a small sample to a new agar plate and observe for unexpected organisms before committing valuable grain or substrate. Liquid appearance alone cannot prove purity.</li><li>Use the culture to inoculate sterile grain via the self-healing port, with clean hands/needle and a clean workspace. Store established, suitable cold-tolerant LC in the fridge per supplier directions; do not treat it as indefinite stock.</li></ol><p>Alternative: working agar can go <strong>directly to sterile grain</strong> via a clean transfer. You do not have to make LC at all.</p>', ['labskills','liquidKit','spawnmaster','storage'])}
    ${card('THE SCIENCE','Why does liquid culture need a special lid?','Live mycelium consumes nutrients and oxygen and releases carbon dioxide.',
      '<p>The filtered vent facilitates gas exchange, while the silicone self-healing injection port permits repeated sampling without removing the entire lid. Keep the vent above the liquid; wet filters can become ineffective and cause contamination. Avoid repeatedly opening the jar, reusing compromised ports or creating suction that draws unfiltered air through a seal.</p><p>Each transfer can introduce contamination, and LC is harder to inspect than agar. A 0.22 µm filter helps limit contamination entering through the vent.</p>', ['liquidKit','lcReddit','jarSupplies'])}
    ${card('REPLENISHMENT','How do I make more from stored culture?','Revive one culture bank vial or slant and start a fresh working jar from it.',
      '<p>Revive one vial or slant from your culture bank on a fresh sterile plate. Once it grows cleanly, use a wedge from the leading edge to inoculate a fresh broth jar or grain. Do not return an opened vial to the bank, and keep the other bank copies unopened. Before the bank runs low, re-bank from an early vial and keep source and generation records. <a href="#culture-bank/revive">Follow the revival steps</a></p><p>You can maintain the <em>same culture line</em> for years with successful storage and transfers, but you cannot guarantee perpetual viability, purity, or unchanged performance. Keep copies in more than one form rather than trusting a single liquid jar.</p>', ['labskills','psu','storage'])}
    </div>
  </section>

  <section class="lab-section">
    ${topic(0,'pressure','07 / PRESSURE','What can the Instant Pot actually treat?','The Pro is useful for small media experiments, but does not match a 15 PSI canner for dense nutrient-rich loads.')}
  </section>
  <section class="lab-section">
    ${topic(1,'masters','08 / FRUITING BLOCKS','Master’s Mix: hardwood + soy hulls','The familiar 50:50 dry-weight recipe belongs in mushroom filter-patch grow bags, not your master-culture jars.')}
  </section>
  <section class="lab-section">
    ${topic(2,'straw','09 / BEGINNER BACKUP','Simpler oyster straw recipe','Pasteurized straw and purchased spawn are a forgiving way to grow without relying on pressure sterilization.')}
  </section>

  <section class="lab-section">
    ${sectionHeading('lab-shopping','10 / CHECKLIST','What to buy and what to skip','Build a few inexpensive, repeatable jars before investing in more advanced lab equipment. For a priced, item-by-item list, see the <a href="#starter-lab/buy">beginner lab setup</a>.')}
    <div class="lab-recipe-grid">
      <article class="lab-recipe-overview"><h3>Buy first</h3><ul>
        <li>Identified culinary oyster liquid culture syringe</li><li>For the agar path: commercially sterile plates and two slants, a still-air box, sterile transfer tools and sealing film</li><li>For the liquid culture path: two 16 oz wide-mouth Mason jars, <strong>filtered injection-port lids</strong>, sterile needles and sterile broth or light malt extract for the example recipe</li><li>For the culture bank: 10–20 small screw-cap vials or tubes, distilled water and a fine-tip permanent marker</li><li>Labels and one or two purchased sterile grain bags or jars</li></ul></article>
      <article class="lab-recipe-overview"><h3>Wait until later</h3><ul><li>Magnetic stir plate and stir bars</li><li>Bulk soy hulls and many 5 lb Master’s Mix bags</li><li>Large-pressure sterilization loads in your 6 qt Pro</li><li>Expensive flow hood (a well-used still-air box is a starter option)</li><li>Large culture collection before you can bank one strain reliably</li></ul></article>
    </div>
    ${card('QUALITY CONTROL','How do I know whether a jar is ready?','Observe a clean working agar plate before expensive production.',
      '<p>Run a commercially sterile agar plate or broth as a benchmark beside your homemade media. Label dates and lot numbers. Keep one treated but uninoculated jar closed as a basic process check. Contamination can be bacterial or fungal; odors and colored patches are warning signs, but the absence of them is not proof of purity. Avoid opening suspect jars; discard appropriately. For more reliable sterility claims you need qualified validation of the exact load and process, not just mushroom growth.</p><p>Log your culture, jar lid, pressure cycle, natural-release time, inoculation date, incubation and outcome in the grow journal. Change only one preparation variable at a time.</p>', ['ipstudy','ipagar','labskills'])}
    <p class="lab-footer-links">${link('labskills')} · ${link('jarSupplies')} · ${link('liquidKit')} · ${link('ipstudy')} · ${link('ipagar')} · ${link('noPourReddit')}</p>
  </section>`)}`;
}
