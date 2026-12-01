import { link, spawnCalculator, substrateCalculator } from './tools.js';

const sections = [
  ['cycle', 'From culture to harvest'], ['spawn', 'Expand grain spawn'], ['storage', 'Keep a culture library'],
  ['varieties', 'Choose an oyster'], ['substrates', 'Compare substrates'], ['recipes', 'Scale a substrate recipe'],
  ['setup', 'Equipment and Instant Pot'], ['trial', 'Plan the first harvest']
];

const refs = (...keys) => `<p class="help">${keys.map(link).join(' · ')}</p>`;

function table(caption, columns, rows, wide = false) {
  return `<div class="oyster-table-wrap" ${wide ? `tabindex="0" role="region" aria-label="${caption}"` : ''}>
    <table class="oyster-table ${wide ? 'oyster-table-wide' : ''}"><caption>${caption}</caption>
      <thead><tr>${columns.map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

const oysterVarieties = [
  ['Blue', 'Very easy', '55–70°F', 'Mild and savory, with tender caps. A vigorous first strain for a cool room.'],
  ['Pearl', 'Very easy', '55–75°F', 'Mild, silky caps that work in many dishes.'],
  ['Phoenix', 'Very easy', '65–80°F', 'A good option for a warmer household growing space.'],
  ['Pink', 'Easy', '70–85°F', 'Fast, stronger-tasting and slightly chewy. Short shelf life and cold-sensitive cultures.'],
  ['Golden', 'Easy', '65–80°F', 'Mild and nutty, with fragile clusters and a short shelf life.'],
  ['King', 'Moderate', '50–65°F', 'Thick, meaty stems that can be sliced and seared like scallops. More demanding fruiting conditions.']
];

const suitability = ['Skip for first grow', 'Try with a protocol', 'Good starting point'];
const substrateMatches = [
  ['Blue oyster', 2, 1, 2, 2], ['Pearl oyster', 2, 1, 2, 2], ['Pink oyster', 2, 1, 2, 2],
  ['Golden oyster', 2, 1, 2, 2], ['Phoenix oyster', 2, 1, 2, 2], ['King oyster', 1, 0, 2, 2],
  ['Lion’s mane', 0, 0, 2, 2], ['Shiitake', 0, 0, 2, 1], ['Chestnut', 0, 0, 2, 1],
  ['Pioppino', 1, 0, 2, 1], ['Wine cap', 2, 0, 2, 0], ['Enoki', 1, 0, 2, 1]
];

export function oysterGuide() {
  return `<div class="lab-intro">
    <h2>Start with blue oyster and hardwood pellets</h2>
    <p>One syringe of an identified culinary strain can supply many grows. Start with two liquid culture jars for routine production, or save two early agar slants for longer-term preservation.</p>
    <p>Use untreated hardwood pellets for the first block and save your fresh microgreen coir for a comparison. Your 6-quart Instant Pot Pro can be useful for small media trials. Purchased sterile grain and culture media simplify the first grow.</p>
    <p class="lab-note"><a href="#lab/current-setup">My current setup</a> · <a href="#lab/target-setup">My target grow setup</a></p>
    <nav class="lab-nav" aria-label="Blue oyster guide topics">${sections.map(([id, label]) => `<a href="#oyster-guide/${id}">${label}</a>`).join('')}</nav>
  </div>

  <section class="panel oyster-section" id="oyster-cycle">
    <h2>From culture to harvest</h2>
    <ol class="oyster-steps">
      <li><strong>Liquid culture.</strong> Start with a syringe of already-growing mycelium from a selected blue oyster strain.</li>
      <li><strong>Grain spawn.</strong> Introduce the mycelium into hydrated, sterile grain and let it colonize.</li>
      <li><strong>Bulk substrate.</strong> Use fully colonized grain to inoculate prepared hardwood or straw. Grain expands the mycelium, and the bulk substrate feeds the fruiting block.</li>
      <li><strong>Fruiting.</strong> Give the colonized block fresh air, enough humidity and indirect light, following your strain’s instructions.</li>
      <li><strong>Harvest.</strong> Pick mature clusters, weigh them and allow for additional flushes.</li>
    </ol>
    <p>Liquid culture is a submerged fungal culture. It contains water, dissolved nutrients such as malt extract, dextrose or corn syrup, and live threads of mycelium. Use it to start agar plates, sterile grain or a working broth jar. A commercial culture of a named strain gives you a known starting line. Growing from spores can produce genetically variable offspring.</p>
    ${table('What each culture format contains', ['Format', 'Contents'], [
      ['Spore syringe', 'Reproductive spores suspended in water'], ['Liquid culture syringe', 'Growing mycelium in nutrient broth'],
      ['Agar culture', 'Mycelium on solid nutrient gel'], ['Grain spawn', 'Grain colonized by mycelium'],
      ['Fruiting block', 'Mycelium growing through a bulk substrate']
    ])}
    ${refs('stages', 'mother', 'labskills')}
  </section>

  <section class="oyster-section" id="oyster-spawn">
    ${spawnCalculator()}
    <div class="lab-snapshot"><p><strong>Grain-to-grain transfer.</strong> Use a clean, fully colonized parent jar to inoculate fresh sterile grain. If it starts five jars, you can use four for fruiting blocks and reserve one for the next transfer. Expanding every jar produces 125 jars in the third generation on paper. Keeping one parent each time instead produces five per round and sets aside twelve for fruiting over three rounds.</p>
    <p>Repeated transfers can carry forward hidden contamination or yield cultures with reduced vigor. Keep track of passages and restart production from a clean working copy of your master culture.</p>
    ${refs('mother', 'psu')}</div>
  </section>

  <section class="panel oyster-section" id="oyster-storage">
    <h2>Keep a culture library</h2>
    <p>For regular grows, you can maintain the strain in two liquid culture jars and check the working jar on a small batch of grain before scaling up. <a href="#lab/liquid-only">Read the two-jar liquid culture method</a>.</p>
    <p>Keep two separately labeled agar slants as your master and backup. Make a working plate from the master, then use the plate directly on sterile grain or start a working liquid culture jar for syringe inoculation. Use colonized grain for production and record strain, supplier, date and passage on each container.</p>
    ${table('Approximate storage planning', ['Format', 'Check or use within'], [
      ['Colonized grain', '1–3 months refrigerated for cold-tolerant strains'],
      ['Liquid culture', '1–3 months is a planning window. Follow the product’s storage directions.'],
      ['Working agar plate', '1–3 months refrigerated, depending on condition'],
      ['Agar slant', '6–12 months refrigerated for suitable species. Check viability around month six.'],
      ['Professional cryopreservation', 'Potentially many years with a suitable protocol']
    ])}
    <p>Storage life varies with strain, medium and temperature. Pink oyster is cold-sensitive. Check its supplier’s instructions before storing it. Verify that a fresh culture grows before retiring the older master.</p>
    <p><a href="#lab/library">Read the Cultivation Lab’s agar storage method</a></p>
    ${refs('labskills', 'oysterStorage', 'psu')}
  </section>

  <section class="panel oyster-section" id="oyster-varieties">
    <h2>Choose an oyster for your room</h2>
    <p>Start with blue oyster if you have a cool, ventilated spot. For a warmer room, look at phoenix oyster. Once you have a reliable setup, try lion’s mane and king oyster for their different textures.</p>
    ${table('Oyster varieties and approximate fruiting temperatures', ['Oyster', 'Difficulty', 'Fruiting', 'What to expect'], oysterVarieties, true)}
    <p>These are rough planning ranges. Check the fruiting temperature of the specific strain before buying.</p>
    <p><a href="#mushroom-tiers">Compare more culinary species</a></p>
    ${refs('tierOysters', 'ncat')}
  </section>

  <section class="panel oyster-section" id="oyster-substrates">
    <h2>Compare coir, straw and hardwood</h2>
    <p>Coir holds water and supports microgreen roots while the seeds supply food for early growth. Mushroom mycelium feeds on the substrate itself. A 2024 oyster trial comparing five agricultural wastes found sawdust and sugarcane trash had the highest biological efficiency among the materials tested. Use fresh, unused coir without old roots, fertilizer or added microbial inoculants if you test it.</p>
    ${table('Practical differences for oyster blocks', ['Characteristic', 'Coconut coir', 'Straw', 'Hardwood pellets'], [
      ['Material', 'Coconut husk fiber or pith', 'Dried cereal stalks', 'Compressed sawdust'],
      ['Storage', 'Compact and dry', 'Bulkier', 'Compact and dry'],
      ['Preparation', 'Hydrates easily', 'Often needs chopping and draining', 'Easy to weigh and hydrate'],
      ['Water retention', 'Excellent', 'Good', 'Very good'],
      ['Oyster yield potential', 'Variable', 'High', 'High'],
      ['Other gourmet species', 'Limited', 'Limited', 'Many options'],
      ['Mess', 'Low', 'Higher', 'Low']
    ], true)}
    <p>Hardwood pellets break down into sawdust when hydrated and are easy to portion into small bags. Choose untreated 100% hardwood with no fragrances, accelerants, binders or other additives.</p>
    ${table('Substrate suitability for a first grow', ['Mushroom', 'Straw', 'Coir', 'Hardwood', 'Master’s Mix'],
      substrateMatches.map(([label, ...ratings]) => [label, ...ratings.map(rating => suitability[rating])]), true)}
    <p>Hardwood can mean sawdust, pellets, logs or chips, depending on the species. Some hardwood recipes need supplementation. Wine caps are usually grown in outdoor wood-chip or straw beds. Coir ratings for oysters refer to an experimental blend with hardwood. Use a species-specific recipe when moving beyond oyster blocks.</p>
    ${refs('substrate', 'coirStudy', 'strawhtml', 'tierOutdoor', 'tierSheets', 'ncat')}
  </section>

  <section class="oyster-section" id="oyster-recipes">
    ${substrateCalculator(true)}
    <div class="panel oyster-followup">
      <h2>Three small-block recipes</h2>
      <p>Each starting recipe uses 500 g total dry substrate and 750 g water (about 3⅛ US cups), giving 1,250 g of hydrated substrate before spawn at 60% target moisture.</p>
      ${table('Ingredient weights per block', ['Recipe', 'Hardwood', 'Other dry ingredient', 'Water', 'Example spawn'], [
        ['A · Hardwood baseline', '500 g', 'None', '750 g', '125 g (10%)'],
        ['B · Hardwood and coir', '375 g', '125 g dry coir', '750 g', '125 g (10%)'],
        ['C · Master’s Mix', '250 g', '250 g soy hull pellets', '750 g', '63 g (5%, rounded)']
      ], true)}
      <p>Use pasteurized plain hardwood if your oyster protocol supports it. For the coir blend, check hydration and record any pooling. Soy hulls can improve production but feed competitors, too. Use purchased sterile substrate or a suitable pressure sterilization process for Master’s Mix, then inoculate aseptically.</p>
      <p>The table shows the original example spawn rates. For the side-by-side trial, use 125 g per block at this size (10% of hydrated substrate), or choose a common rate supported by your strain’s protocol.</p>
      <p><a href="#lab/masters">Read the Master’s Mix method</a></p>
      ${refs('substrate', 'masters')}
    </div>
  </section>

  <section class="panel oyster-section" id="oyster-setup">
    <h2>Equipment and Instant Pot use</h2>
    <ul class="oyster-steps">
      <li><strong>Culture library:</strong> Malt extract agar, sterile plates and two slants, labels, transfer tools and a still-air box or suitable HEPA workspace.</li>
      <li><strong>Spawn and working broth:</strong> Pint or quart jars for grain, smaller jars for liquid culture, and suitable filtered lids. Use self-healing injection ports for syringe transfers. Whole oats, wheat or rye are common grains.</li>
      <li><strong>Fruiting:</strong> Filter-patch grow bags, a scale and a humid, well-ventilated area with indirect light. A small setup can work without an automated tent. Place it away from beds and microgreens to limit moisture and airborne spores in those areas.</li>
    </ul>
    ${table('How to prepare each material', ['Material', 'Treatment', 'Instant Pot Pro 6-quart'], [
      ['Liquid culture broth or agar', 'Sterilization', 'Small-media trials only. Start with commercial sterile media for valuable cultures.'],
      ['Hydrated grain', 'Sterilization', 'Use purchased sterile grain or suitable pressure equipment.'],
      ['Plain hardwood or fresh coir', 'Pasteurization when supported by the recipe', 'Optional. Follow a suitable preparation method.'],
      ['Straw', 'Pasteurization', 'A hot water bath works for the published straw method.'],
      ['Master’s Mix', 'Sterilization', 'Use purchased sterile bags or suitable pressure equipment.']
    ])}
    <p>Two published studies used 150-minute cycles to inactivate biological indicators in the Instant Pot models and loads they tested. The results leave open how reliably the 6-quart Pro heats dense grain jars or substrate bags. Heat penetration changes with the material, container and load size. An unopened, uninoculated control can flag contamination during small-media trials. Sterilization validation requires evidence from the specific process and load.</p>
    <p class="chips"><a class="chip" href="#lab/pressure">Instant Pot Pro pressure limits</a><a class="chip" href="#lab/jars">Jar and lid choices</a><a class="chip" href="#purchase">Cultivation shopping list</a></p>
    ${refs('ipstudy', 'ipagar', 'strawhtml')}
  </section>

  <section class="panel oyster-section" id="oyster-trial">
    <h2>Plan the first harvest</h2>
    ${table('Illustrative blue oyster timeline', ['Starting material', 'Time to first harvest'], [
      ['Ready-to-fruit block', '1–2 weeks'], ['Purchased grain spawn', '2–4 weeks'],
      ['Purchased liquid culture', '4–6 weeks'], ['Stored master agar', '5–8 weeks']
    ])}
    <p>The syringe estimate assumes you start grain directly and establish a backup in parallel. Allow more time if you wait for the agar check first. Colonization and fruiting vary with the strain and growing conditions.</p>
    <p>Start with one blue oyster syringe, a backup culture and three small blocks. Use plain hardwood as the baseline, the coir blend to test what you already have, and Master’s Mix to test supplementation. Keep the strain, dry weight, target moisture, spawn rate and fruiting conditions consistent. Use the proper treatment for each blend and record it alongside the results.</p>
    <p>Track colonization time, contamination, first and second flush weights, texture and flavor. One block per recipe gives you a pilot observation. Repeat the comparison before drawing conclusions about yield.</p>
    <p><strong>Biological efficiency (%)</strong> = total fresh harvest weight ÷ initial dry substrate weight × 100. A 450 g fresh harvest from 500 g dry substrate is 90% biological efficiency. Use the same number of flushes when comparing blocks.</p>
    <p>Once you have a viable master, replenish working culture as needed and stagger grain jars and small fruiting bags for repeat harvests. Hardwood and soy hull pellets cover this setup without requiring straw.</p>
    <p class="chips"><a class="chip" href="#grows">Record a batch</a><a class="chip" href="#calculators">Calculate harvest economics and biological efficiency</a></p>
    ${refs('mother', 'stages', 'substrate', 'utah')}
  </section>`;
}
