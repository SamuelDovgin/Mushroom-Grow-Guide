import { R } from './route.js';
import { grams } from './journal.js';
import { substrateMix } from './calc.js';
import { docLayout, sectionHeading, sourcesLine, table, toc } from './ui.js';

const plan = R.bucketPlan;
const { pelletsG, waterG, oyster, lion } = plan;
const hydratedG = pelletsG + waterG;
const addedWaterPercent = 100 * waterG / hydratedG;
const spawnFor = ({ spawnPercent }) => substrateMix({
  weight: hydratedG, basis: 'hydrated', spawnPercent
}).spawn;

const sections = [
  ['recipe', 'Recipe by weight'], ['equipment', 'Set up the buckets'], ['spawn', 'Get the grain spawn ready'],
  ['pack', 'Hydrate and pack'], ['fruit', 'Colonize, fruit and harvest'], ['reuse', 'Rehydrate and reset'],
  ['log', 'Batch notes and revisions']
];
const heading = ([id, title]) => sectionHeading('bucket-plan-' + id, '', title);

export function bucketPlanPage() {
  return docLayout(toc('bucket-plan', 'Bucket plan sections', sections), `
  <section class="lab-section">
    ${heading(sections[0])}
    <p class="callout"><strong>Setup chosen for both species.</strong> One reusable, food-grade ${plan.gallons}-gallon bucket per batch, plain hardwood pellets, and a clean, loose clear bag over the lidded bucket from packing through picking. Leave the side holes untaped. Pearl oyster is the baseline grow. Lion’s mane is a first-run bucket trial, with a bought sterile supplemented bag as the fallback for bulk fruiting.</p>
    ${table('Starting amounts per bucket', ['Weigh out', R.parent.name, R.second.name], [
      ['Plain hardwood pellets, as bought', grams(pelletsG), grams(pelletsG)],
      ['Water added', grams(waterG), grams(waterG)],
      ['Hydrated wood before spawn', grams(hydratedG), grams(hydratedG)],
      ['Fully colonized grain spawn', `${grams(spawnFor(oyster))} · ${oyster.spawnPercent}%`, `${grams(spawnFor(lion))} · ${lion.spawnPercent}%`],
      ['Total before any losses', grams(hydratedG + spawnFor(oyster)), grams(hydratedG + spawnFor(lion))]
    ])}
    <p>For one bucket, ${grams(waterG)} water is ${waterG / 1000} L, about ${(waterG / 236.6).toFixed(1)} US cups. Weigh the water for repeat batches. For one bucket of each species, set out <strong>${grams(2 * pelletsG)} pellets and ${grams(2 * waterG)} water</strong>, plus the two species’ spawn weighed separately.</p>
    <p>Use ${waterG / pelletsG} g water per gram of pellets to scale the recipe. Added water accounts for ${addedWaterPercent}% of the hydrated weight. If the pellets already contain 8% moisture, the mix lands at about ${(addedWaterPercent + 100 * 0.08 * pelletsG / hydratedG).toFixed(1)}% before drainage. Spawn percentages use hydrated wood as the denominator, before spawn. If you change the batch size, weigh the hydrated mix and multiply it by ${oyster.spawnPercent}% for oyster or ${lion.spawnPercent}% for lion’s mane.</p>
  </section>

  <section class="lab-section">
    ${heading(sections[1])}
    <ol class="steps">
      <li><h3>Gather supplies</h3><p>Get food-grade buckets with snap lids, one roomy, washable clear plastic bag and drip tray per bucket, a drill and bits, a gram scale, labels, a spray bottle, and a clean, undrilled heat-safe container with a cover for hydrating pellets. Use untreated 100% hardwood pellets without additives and clean drinking water.</p></li>
      <li><h3>Mark and drill by species</h3><p>For pearl oyster, start with <strong>${oyster.holes} side holes, ${oyster.holeIn} inch wide</strong>, spaced around the wall in staggered rows. For lion’s mane, start with <strong>${lion.holes} opposite side holes, ${lion.holeIn} inches wide</strong>, roughly halfway up the planned fill. Keep every fruiting opening below the substrate surface. Add a few ${R.bucket.drainIn}-inch holes in the base for drainage. Smooth the cut edges, wash with dish soap and rinse.</p></li>
      <li><h3>Fit the clear cover</h3><p>Drape it over the whole bucket with room for clusters to grow outward. Leave a gap at the bottom or cut a few small slits. Keep that opening during colonization and increase it if the mushrooms need more fresh air. The cover holds humidity and can be washed between batches.</p></li>
    </ol>
    ${sourcesLine('bucket')}
  </section>

  <section class="lab-section">
    ${heading(sections[2])}
    <ol class="steps">
      <li><h3>Keep the cultures separate</h3><p>Fruit the Back to the Roots pearl oyster kit (${R.parent.code}), then clone and bank it. Follow the same sequence for lion’s mane (${R.second.code}) from a kit when one goes on sale. Give each species its own labeled plates, bank and working culture. <a href="#plan/clone">Clone day</a> · <a href="#plan/bank">Bank the clone</a></p></li>
      <li><h3>Start grain from a clean working culture</h3><p>Use each species’ own Jar B for sterile grain bags or prepared grain jars. Rye is the current home-grain choice. Keep the species and strain labels with the grain. You can also start the bucket with bought, fully colonized grain spawn. <a href="#plan/working">Working culture</a> · <a href="#plan/grain">Grain bag steps</a> · <a href="#calculators/grain">Grain jar hydration</a></p></li>
      <li><h3>Weigh it on packing day</h3><p>Wait for the grain to be colonized all the way through. Lion’s mane growth can be fine and faint. A suspect jar or bag stays shut and goes out of the grow area. Weigh only the amount you need for each bucket, using the table above. <a href="#fix/grain">Check grain problems</a></p></li>
    </ol>
    ${sourcesLine('ffLionGrain')}
  </section>

  <section class="lab-section">
    ${heading(sections[3])}
    <ol class="steps">
      <li><h3>Hydrate the pellets</h3><p>Put the weighed pellets in the clean, undrilled prep container on a stable, low surface. Wearing oven mitts, slowly add the weighed boiling water. Cover to hold heat and let the pellets break down and cool completely, typically overnight. This is the first-run hot-water treatment. Use plain pellets for this batch.</p></li>
      <li><h3>Check the mix and the fit</h3><p>Break up dry pockets and mix evenly. It should feel evenly damp and hold together lightly when squeezed. Drain any pooled water and record what you drained or added. Dry-fit the cooled mix before spawning if you’re unsure about the fill. If it crowds the lid after allowing for spawn, weigh how much hydrated wood fits, and use the matching spawn percentage.</p></li>
      <li><h3>Pack, close and label</h3><p>With washed hands and clean tools, distribute the spawn through the cooled sawdust in thin layers or mix it evenly. Settle the mix gently against the walls, with substrate behind every fruiting hole. Snap on the lid, label the bucket with species and packing date, set it on its tray and drape the loose cover over it.</p></li>
    </ol>
    <p>The hot-water step draws on extension guidance for chips and a supplier’s method for oyster pellet blocks. A SARE farm project fruited both species in reusable buckets with vinegar-treated pellets and a different hole pattern. In a separate farm bag trial, plain oak pellets produced about 358 g of blue oyster and 271 g of lion’s mane per bag in the first flush. Those numbers describe the farm’s bag trial. Use the first home batches to establish the yield and number of flushes for this setup.</p>
    ${sourcesLine('bucket', 'ffOysterDiy', 'reusableBucketTrial', 'pelletTrial')}
  </section>

  <section class="lab-section">
    ${heading(sections[4])}
    <ol class="steps">
      <li><h3>Let the substrate colonize</h3><p>Start around ${plan.colonizeF} °F, out of direct sun. Keep the lid on and leave the outer cover loose. Look through the holes for developing mycelium and then pins. Oyster may start showing pins in about two weeks. Track lion’s mane by its progress at the openings. If you see spreading green mold or notice a sour smell, keep the bucket closed and take it out of the grow area. <a href="#fix/colonizing">Colonization problems</a></p></li>
      <li><h3>Give pins air, humidity and indirect light</h3><p>Use ${plan.fruitF} °F as a shared starting range. Field &amp; Forest lists ${R.second.fruitF} °F and ${R.second.humidity} relative humidity for its lion’s mane blocks. The guide’s oyster humidity target is ${R.bucket.humidity}. Lift each bag and mist its inside or the bucket wall as needed, keeping water off the developing mushrooms. Check morning and evening. Open the bag farther if oysters grow long stems with tiny caps or lion’s mane branches without forming teeth. Increase humidity if the surfaces dry. Keep the buckets out of the bedroom and away from direct sun.</p></li>
      <li><h3>Harvest and weigh</h3><p>Cut oyster clusters at the wall as the cap edges start to flatten. Cut lion’s mane once distinct teeth form and the head is still firm and pale. Weigh each flush fresh, including a small first flush, and put the bucket back under its cover. <a href="#after-harvest">Store the harvest</a></p></li>
    </ol>
    ${sourcesLine('bucket', 'ffLionBlocks', 'co2Shape', 'sporeAllergy')}
  </section>

  <section class="lab-section">
    ${heading(sections[5])}
    <ol class="steps">
      <li><h3>Rest and watch for another flush</h3><p>Remove loose harvest debris and put the cover back. Keep the air humid and give the bucket time. Weighing the bucket after packing and after each flush gives you a record of weight loss, including what you harvested.</p></li>
      <li><h3>Rehydrate only if needed</h3><p>If a healthy block has dried out after a harvest, try a brief soak in fresh, cool drinking water, using a clean larger bucket as the bath. Drain the grow bucket fully before returning it to its tray. For lion’s mane, 5–10 minutes is a starting point adapted from a kit, and a fragile block may do better with misting alone. Record the soak time and any weight regained.</p></li>
      <li><h3>Clean and reuse after the last flush</h3><p>Empty spent healthy substrate into compost. Wash the bucket, lid, tray and outer bag with dish soap, rinse and air-dry. If using bleach on compatible equipment, use the product’s labeled food-contact dilution and wet contact time. Use a no-rinse routine only where the label calls for it. Keep bleach separate from vinegar and other cleaners.</p></li>
    </ol>
    ${sourcesLine('kitRehydration', 'chlorineSanitation')}
  </section>

  <section class="lab-section">
    ${heading(sections[6])}
    <p>Start an entry in <a href="#grows">My grows</a> for each bucket and select Oyster bucket or Lion’s mane bucket as its method. Record the species and culture code, pellet brand and weight, added and drained water, spawn weight, hole count and size, cover opening, packing day, temperature, first pins, and fresh grams per flush. Include any soak, contamination or loss. Keep the first recipe and record what you actually used, especially if the bucket needed a smaller fill.</p>
    <p>For the next revision, use the batch results to update the quantities or steps here. Keep the old batch entries so they can be compared against the next round. Record changes to the method in the <a href="#decision-log">Decision log</a>.</p>
    <p><strong>December 4, 2026.</strong> First plan recorded. The ${plan.gallons}-gallon buckets and washable, untaped cover are the setup for both species. The fill weights, species-specific holes, spawn rates and temperatures are starting settings. First harvest data is pending.</p>
  </section>`);
}
