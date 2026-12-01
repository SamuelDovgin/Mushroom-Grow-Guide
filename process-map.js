import { sourcesLine, sectionHeading, toc, docLayout } from './ui.js';

// Every stage of the home setup: where its steps live and how much research stands behind them.
// A label summarizes the whole stage; the research archive's coverage audit rates each card separately.
const labels = {
  supported: ['Supported', 'Studies test this stage’s method and key numbers directly.'],
  partly: ['Partly supported', 'Studies cover part of the stage; a setting or step is still untested.'],
  guidance: ['Guidance', 'Supplier, extension or experienced-grower instructions, not a controlled test.'],
  product: ['Product record', 'Prices and specifications from listings.'],
  practical: ['Practical choice', 'A planning or record-keeping tool.']
};

// [title, what you do, link, link text, label, evidence, limits, source keys]
const phases = [
  ['bench', '01 / SET UP THE BENCH', 'Buy, build and sterilize once', 'About a week from an empty table to clean plates, broth and vials.', [
    ['Buy the supplies', 'Order the beginner bench, the ‘Harbor Blue’ syringe and the first grow supplies from one priced list.', 'starter-lab/buy', 'What to buy', 'product',
      'Prices come from the shopping list, checked November 30 and December 1, 2026.',
      'Prices and stock change; check them again at checkout.', []],
    ['Build and clean the still-air box', 'Melt two arm holes in a clear tote, then clean it with a mild cleanser and 70% isopropyl alcohol.', 'starter-lab/box', 'Still-air box · 8 steps', 'guidance',
      'The build and working technique follow Fungi Academy and North Spore. What 70% alcohol does and doesn’t kill comes from the CDC.',
      'No study compares a homemade tote with a bought box for contamination.', ['sabBuild', 'sabUse', 'cdcAlcohol']],
    ['Run the Instant Pot', 'Agar, broth jars, water vials and foil-wrapped tools in one load: 500 mL of water, Pressure Cook on High for 150 minutes, natural release.', 'starter-lab/pot', 'Instant Pot · 6 steps', 'partly',
      'Two studies found 150 minutes killed heat-resistant spore indicators in an Instant Pot DUO80 (2018) and an Ultra 60 (2025). Neither vented the pot before it pressurized; both ran a normal cycle.',
      'The Pro, mushroom media and your jars haven’t been tested, so every run keeps a control plate and vial.', ['ipstudy', 'ipagar', 'nchfpVent']],
    ['Pour agar plates', 'Two pint jars of malt extract agar, poured once comfortable to hold, then three days closed on the counter.', 'starter-lab/agar', 'Agar plates · 6 steps', 'guidance',
      'Pouring and storage follow North Spore. In the 2025 study, agar cooked 150 minutes in an Instant Pot grew test bacteria much like autoclaved agar.',
      'Mushroom agar from the Pro hasn’t been tested; the three-day check catches a failed batch.', ['labskills', 'ipagar']],
    ['Make liquid culture broth', 'Two 16 oz jars of malt broth, each under half full with a filtered lid, cooked with the agar and watched three days for clouding.', 'starter-lab/broth', 'Liquid culture broth · 8 steps', 'partly',
      'In 2018, 15 minutes sterilized 1.5 L of nutrient broth, so the 150-minute cycle leaves a wide margin. The recipe and growth times follow North Spore.',
      'Filtered-lid jars in the Pro haven’t been tested, and no study compares broth recipes.', ['ipstudy', 'labskills', 'liquidKit']],
    ['Prepare water vials', 'Fill 2 mL screw-cap vials two-thirds with distilled water, cook them with the caps loose and tighten them in the box.', 'starter-lab/vials', 'Water vials · 4 steps', 'guidance',
      'The USDA collection stored decay fungi in water in screw-cap cryovials. The fill and cook steps follow a grower’s published method.',
      'The low-cost vials list no autoclave rating, so run one test vial first.', ['burdsall', 'kishWater']]
  ]],
  ['bank', '02 / KEEP THE STRAIN', 'Turn one syringe into a bank', 'Copy the culture while it is young, store it several ways and draw fresh cultures from the copies.', [
    ['Start from the syringe', 'Put a drop of the Harbor Blue syringe on two or three bought agar plates and inject the first Jar A.', 'culture-bank/build', 'Culture bank · step 1', 'guidance',
      'Plating a culture before copying it is standard practice in North Spore’s lab guide. A plate shows contamination that broth hides.',
      'Your first homemade plates are untested, so use bought ones for the syringe.', ['labskills']],
    ['Clean up and bank the strain', 'Move the cleanest edge to a fresh plate, then cut it into water vials and slants in one session.', 'culture-bank/build', 'Culture bank · steps 2–5', 'supported',
      'Mushroom cultures stored as agar plugs in sterile water at 5 °C: 57 of 69 revived after 20 years, and all three oyster isolates in the 30-year check were alive.',
      'Those were lab collections at a steady 5 °C with only three oyster isolates, and nobody tested fruiting afterward, so revive one vial a year.', ['richter2008', 'richter2016']],
    ['Revive a vial into fresh liquid culture', 'Plate one stored plug, start a new Jar A from its clean edge, then Jar B from Jar A.', 'culture-bank/revive', 'Revival · 5 steps', 'partly',
      'The storage studies revive plugs on agar, the same way these steps do.',
      'Dropping a plug straight into broth is an untested shortcut.', ['kishWater', 'richter2008']]
  ]],
  ['grow', '03 / GROW AND REPEAT', 'Grain, block, harvest, repeat', 'About four to seven weeks from injecting grain to the first harvest, then back to the bank for the next round.', [
    ['Colonize grain spawn', 'Inject 3–5 mL into a bought sterile grain bag and keep it at 65–75 °F until fully white.', 'grow-methods/plan', 'Grow plan · steps 1–2', 'guidance',
      'Bought sterile grain avoids sterilizing dense grain in the Pro. A 2017 study found green mold infects heat-stressed oyster mycelium more easily, hence the cool range.',
      'Colonization time varies with strain and temperature.', ['greenMoldHeat']],
    ['Pack the bucket', 'Hydrate plain hardwood pellets with boiling water, cool them overnight, and layer them with grain spawn into a drilled 5-gallon bucket.', 'grow-methods/plan', 'Grow plan · steps 3–5', 'partly',
      'Plain oak pellets fruited blue oyster in a 20-bag farm trial, and perforated buckets matched plastic bags for yield in another.',
      'The boiling-water step and pellets in a bucket haven’t been tested in a controlled study.', ['pelletTrial', 'bucketBags', 'bucket']],
    ['Fruit and harvest', 'Keep a loose clear bag over the bucket, mist under it twice a day once pins show, and pick as the caps flatten, for about four weeks.', 'grow-methods/fruiting', 'Fruiting setup · 5 steps', 'partly',
      'Oyster fruiting temperatures, 85–97% humidity, light and low CO₂ are documented. Buckets matched bags for yield with less contamination, and UW–Madison Extension picks from one fill for about four weeks.',
      'No trial has tested this pellet-bucket route as a whole; your harvest log is the test.', ['pleurotusFactors', 'co2Shape', 'bucketBags', 'bucket']],
    ['Record and repeat', 'Log batches and harvests, track bank vials and follow the yearly schedule.', 'culture-bank/schedule', 'Bank schedule', 'practical',
      'Planning tools built from the steps above.',
      'Your own records show how these timings work in your room.', []]
  ]]
];

const pill = key => `<span class="ev ev-${key}">${labels[key][0]}</span>`;

function stage([title, what, href, linkText, label, evidence, limits, keys], number) {
  return `<li class="stage" id="process-${number}">
    <div class="stage-head"><span class="stage-num" aria-hidden="true">${number}</span><div><h3>${title}</h3><p>${what}</p></div></div>
    <p class="stage-meta">${pill(label)}<a class="chip" href="#${href}">${linkText}</a></p>
    <dl class="stage-evidence"><div><dt>Evidence</dt><dd>${evidence}</dd></div><div><dt>Limits</dt><dd>${limits}</dd></div></dl>
    ${sourcesLine(...keys)}
  </li>`;
}

export function processPage() {
  let number = 0;
  const tocItems = [['read', 'How to read this map'], ...phases.map(([id, , heading]) => [id, heading])];
  return `<section class="panel guide-intro">
    <h2>Thirteen stages, one strain, years of grows</h2>
    <p>This is the whole routine on one page: set up the bench, bank the strain, then grow. Each stage links to its step-by-step instructions and says how much research stands behind those steps.</p>
    <p class="chips"><a class="chip" href="#starter-lab">Beginner lab setup</a><a class="chip" href="#culture-bank">Culture bank</a><a class="chip" href="#grow-methods/plan">Grow plan</a></p>
  </section>
  ${docLayout(toc('process', 'Process map sections', tocItems), `
  <section class="lab-section">
    ${sectionHeading('process-read', '', 'How to read this map', 'A label summarizes a whole stage. The research archive’s coverage audit rates every card separately.')}
    <dl class="ev-legend">${Object.keys(labels).map(key => `<div><dt>${pill(key)}</dt><dd>${labels[key][1]}</dd></div>`).join('')}</dl>
  </section>
  ${phases.map(([id, eyebrow, heading, description, stages]) => `<section class="lab-section">
    ${sectionHeading('process-' + id, eyebrow, heading, description)}
    <ol class="process-list">${stages.map(entry => stage(entry, ++number)).join('')}</ol>
  </section>`).join('')}`)}`;
}
