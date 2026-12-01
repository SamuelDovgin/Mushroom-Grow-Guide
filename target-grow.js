import { sources } from './content.js';

const chapters = [
  [0, 'The production loop', 'A single starting culture supplies repeated harvests through successive expansions into liquid culture, grain and fruiting substrate.'],
  [24, 'Five stages', 'Collect spores, germinate them, select a culture, expand it, then colonize grain and bulk substrate. The first three stages establish the culture. The rest produce enough mycelium to fruit.'],
  [47, 'Collect a spore print', 'The cap drops spores onto foil over about 8–12 hours in the demo. The grower stores the dry print or suspends some spores in sterile water for a syringe.'],
  [74, 'Spores and liquid culture', 'A spore syringe contains genetically variable spores. A liquid culture syringe contains growing mycelium, usually from a selected strain.'],
  [89, 'Germinate spores on agar', 'The grower streaks spores onto agar and describes seeing growth in about two weeks. A multi-spore grow can vary in vigor and fruiting.'],
  [131, 'Grow out and clone a cluster', 'Fruit the mixed culture, select a cluster with desirable traits, and take a tissue clone for future grows.'],
  [147, 'Select growth on agar', 'Another route is to transfer a piece of the growing edge to a fresh plate. Even-looking growth is a visual check with limited ability to confirm purity or identity. Tissue cloning preserves a selected fruit’s genetics.'],
  [192, 'Expand in liquid culture', 'A piece of agar goes into prepared honey broth. A stir bar disperses the mycelium, and the grower describes about two weeks of growth. Use the sterile broth and pressure guidance in your plan for your own equipment.'],
  [218, 'Where the 9,000 tubs come from', 'The example divides 3,000 mL of expanded culture into 1,500 grain inoculations at 2 mL each, then multiplies by six through grain transfers. This is theoretical capacity. Actual output depends on losses, space and labor.'],
  [256, 'Keep an early master', 'The grower stores the culture on refrigerated agar slants and starts separate branches from it. This limits serial transfers and keeps a source available when a branch fails.'],
  [291, 'Break and shake', 'The grower shakes the jar at about 20% colonization to redistribute the colonized grain. New growth starts from multiple points. Recovery gives another opportunity to notice a stalled or suspect jar.'],
  [319, 'Read spawn appearance', 'The grower points out that some species produce pigments or droplets. Compare with the expected appearance for your strain and use recovery and growth as additional clues.'],
  [334, 'Wait for complete grain colonization', 'The grower uses fully colonized grain before mixing it into cooled bulk substrate. The video uses coir for its example. Substrate treatment depends on the material and recipe.'],
  [369, 'Build the dub tub', 'The grower mixes three volumes of hydrated coir and vermiculite to one of spawn, covers the mix with a light layer of substrate and closes the tub for colonization. A liner helps limit side pinning.'],
  [418, 'Fruit and harvest', 'A second tub serves as a humidity dome. The grower mists its walls and fans the tub three times a day, with a fruiting chamber as an alternative. A four-hour soak is used to try for a second flush in this example.'],
  [466, 'Start the next batch', 'While a tub fruits, the reserved master remains available to restart production. The video closes with links to the creator’s shop, journal and community.']
];

export function targetGrowSetup(link) {
  const chapterList = chapters.map(([seconds, title, note]) => {
    const timestamp = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    const url = `${sources.repeatGrowVideo[1]}&amp;t=${seconds}s`;
    return `<li><strong><a href="${url}">${timestamp} · ${title}</a></strong><br>${note}</li>`;
  }).join('');

  return `<section class="panel oyster-section" aria-labelledby="setup-target">
    <h2 id="setup-target">My target grow setup</h2>
    <p>Keep one blue oyster strain, ‘Harbor Blue’, in a culture bank and harvest from pellet buckets started on different dates. One bucket can fruit while the next colonizes. If a working culture fails, restart from a banked vial.</p>

    <h3>From two jars to repeat harvests</h3>
    <ol class="oyster-steps">
      <li><strong>Get the first harvest.</strong> Start with the ‘Harbor Blue’ syringe, two wide-mouth Mason jars with sterile broth, one 3 lb bag of purchased sterile grain and one drilled 5-gallon bucket of plain hardwood pellets. Use the <a href="#lab/liquid-only">two-jar method</a> and the <a href="#grow-methods/plan">bucket steps</a>. Use your 6-quart Instant Pot Pro within the <a href="#lab/pressure">documented pressure limits</a>.</li>
      <li><strong>Save the strain.</strong> Use the original syringe to start agar while it is still available. Once the plate shows expected growth with no visible contamination, bank that early culture: sterile water vials plus two labeled slants, stored as directed for the strain. Leave the bank sealed. When you need a fresh working culture, revive one vial and use it for grain directly or to start a new master jar. <a href="#culture-bank/build">Build the culture bank</a></li>
      <li><strong>Repeat the baseline.</strong> Run a small grain test for each new working culture. Pack a bucket only with fully colonized grain, and let it fruit from the holes under a loose clear bag. After two successful baseline buckets, test substrates in small bags rather than whole buckets: a fresh 75% hardwood / 25% coir bag beside a plain pellet bag, with the same strain, spawn rate and dry substrate weight. <a href="#oyster-guide/trial">Plan the substrate comparison</a></li>
      <li><strong>Stagger buckets.</strong> Start the next bucket while the previous one is fruiting. A bucket gives about four weeks of picking, so packing a new one every three to four weeks keeps a rolling supply; adjust the interval to your recorded time to first harvest and how much you cook. Each new bucket needs a fresh grain bag colonized about three weeks ahead. Write down the culture ID, grain and bucket dates, pellet weight per fill, losses and fresh grams per flush in <a href="#grows">My grows</a>.</li>
    </ol>

    <h3>Space and equipment</h3>
    <p>Use a clean tabletop and still-air box for transfers, a labeled fridge container for the blue oyster bank vials and slants, and a shelf for sealed grain bags. Give each bucket a tray and a spot at 65–75 °F with indirect light, away from the transfer area, the microgreens and where you sleep, since oyster spores are a documented allergen. Start with floor space for two buckets, one colonizing and one fruiting. Keep the clear bag on; if the room stays too dry even with misting, a humidity-controlled tent is the next step.</p>

    <h3>Where the dub tub fits</h3>
    <p>The video description names Pioppino, and the video combines footage from several earlier tutorials. The two stacked 6-quart tubs show one way to hold humidity for a crop that fruits from the top. Side-fruiting setups, a bucket with holes or a bag with cuts, suit the blue oyster baseline. If you want to grow Pioppino later, try one ready-to-fruit block to see how it pins and handles airflow before testing a dub tub. Field &amp; Forest’s Pioppini method retains humidity around young pins in the filter-patch bag before opening it for more airflow.</p>
    <p class="help">${link('stages')} · ${link('mother')} · ${link('bucket')} · ${link('sporeAllergy')} · ${link('pioppinoBlock')}</p>

    <details class="lab-card block">
      <summary><span class="lab-card-heading">Video recap with timestamps</span><span class="lab-answer">Follow the nine-minute walkthrough from spore print to staggered harvests.</span></summary>
      <div class="lab-detail">
        <p>Paraphrased from the original English auto-captions retrieved with yt-dlp and checked against selected frames. ${link('repeatGrowVideo')}</p>
        <ul class="oyster-steps">${chapterList}</ul>
      </div>
    </details>
  </section>`;
}
