import { targetGrowSetup } from './target-grow.js';
import { card, toc, docLayout } from './ui.js';

const sections = [['target', 'Target routine'], ['current', 'Current setup'], ['instant-pot', 'Instant Pot jar fit']];

// Personal plan for the current blue oyster setup. General methods live in the Lab and Culture bank.
export function setupPage(link) {
  return docLayout(toc('setup', 'My setup sections', sections), `
  ${targetGrowSetup(link)}

  <section class="panel oyster-section" aria-labelledby="setup-current">
    <h2 id="setup-current">My current setup</h2>
    <p>With your microbiology experience, 6-quart Instant Pot Pro and coir from microgreens, start with the ‘Harbor Blue’ syringe and one pellet bucket. Use two liquid culture jars for repeat grows and bank the strain while the syringe is fresh.</p>
    <ol class="oyster-steps">
      <li><strong>Keep one master and one working jar.</strong> Start with sterile broth in two wide-mouth Mason jars with filtered injection-port lids. Replenish the working jar from the master and use the working jar for grain.</li>
      <li><strong>Bank the strain early.</strong> Put a drop of the syringe on sterile agar, move the cleanest edge to a fresh plate, then cut it into sterile water vials and two slants. Later master jars start from a revived vial. <a href="#culture-bank/build">Build the culture bank</a></li>
      <li><strong>Spawn grain, testing new cultures first.</strong> Inject the syringe into a 3 lb sterile grain bag for the first bucket. For each new working jar after that, colonize one small test jar of purchased sterile grain before inoculating a full bag.</li>
      <li><strong>Fruit a plain pellet bucket first.</strong> Pack about 10 lb of untreated hardwood pellets, hydrated with boiling water, and the whole grain bag into the drilled bucket, then fruit it under a loose clear bag. Once that works, test the 75% hardwood / 25% fresh coir blend in small side-by-side bags and weigh both harvests. <a href="#grow-methods/plan">Bucket steps</a></li>
    </ol>
    <p>Use the Pro for small media trials within its documented limits. Agar also helps if you need to investigate recurring contamination.</p>
    <p class="chips"><a class="chip" href="#grow-methods">Beginner grow methods</a><a class="chip" href="#lab/liquid-only">Two-jar liquid culture method</a><a class="chip" href="#culture-bank">Culture bank</a><a class="chip" href="#grow-methods/plan">Bucket steps</a><a class="chip" href="#oyster-guide/recipes">Scale a recipe</a><a class="chip" href="#purchase">Cultivation shopping list</a></p>
  </section>

  <section class="oyster-section" aria-labelledby="setup-instant-pot">
    <h2 id="setup-instant-pot">Instant Pot jar fit</h2>
    <p class="muted">Before heat-processing broth in the 6-quart Pro, check that the jars sit on a stable support and the lid closes with room to spare.</p>
    <div class="lab-card-grid">
      ${card('INSTANT POT PRO','Quart jar clearance and silicone liners','If you heat-process broth, start with pint jars that fit on the supplied rack. Keep the LadayPoa mesh on hold pending confirmation.',
        '<p><strong>Firsthand report, October 27, 2025.</strong> Shroomery user Splittinghairs reported replacing the stock steam rack with two silicone liners and fitting four wide-mouth quart Mason jars. The post leaves the cooker model and capacity unspecified. The Amazon link comes directly from the post. Whether the liner is perforated or solid remains unconfirmed.</p><p><strong>Other grower comments.</strong> In February 2025, r/MushroomGrowers commenters suggested collapsible silicone liners, silicone spacers or jar rings to keep glass off the cooker bottom. These are community suggestions. Heat tolerance, stable support under filled jars and clearance around the lid and valves all matter for your 6-quart Pro.</p><p><strong>LadayPoa mesh.</strong> There is no confirmed firsthand report for the specific mesh you found for $6.39 or independent verification of how it holds up under filled jars over repeated pressure cycles. Before buying it for this use, confirm with the manufacturers that the exact mesh and load are suitable for pressure cooking in your model. If quart jars lack clearance with the supplied rack, use shorter jars for your two-jar setup.</p>',
        ['ipSiliconeReport','ipSiliconeLiner','ipSiliconeReddit','ipmanual'])}
      ${card('RACK AND LINER OPTIONS','What to measure before ordering','An 8-inch accessory is a starting point if your pot has an 8½-inch flat base. Check diameter, jar support and lid clearance on your actual setup.',
        `<h3>Compare four options</h3>
        <ul>
          <li><strong>Flat silicone liner with round perforations.</strong> If height is the constraint, look for an 8-inch liner advertised for pressure cooking. The grower’s two liners are the closest firsthand example. Their exact listing leaves the dimensions, perforation pattern, availability and filled-jar load rating unconfirmed. ${link('ipSiliconeLiner')} · <a href="https://www.amazon.com/s?k=8+inch+flat+perforated+silicone+liner+pressure+cooker">Search Amazon for similar liners</a></li>
          <li><strong>LadayPoa fine silicone mesh.</strong> The screenshot showed $6.39 for ten. This thin mesh is sold for food steaming. Its performance under filled Mason jars during pressure cooking remains unverified. <a href="https://www.amazon.com/s?k=LadayPoa+silicone+steamer+mesh">Find the LadayPoa listing on Amazon</a></li>
          <li><strong>Presto 85360 rigid perforated cooking rack.</strong> Presto lists it as nominally 8 inches in diameter. The rigid surface and openings are useful for supporting jars and allowing water through. Presto lists it for specific Presto cookers. Its height and suitability for a loaded jar setup in the Instant Pot Pro remain unconfirmed. <a href="https://www.amazon.com/s?k=Presto+85360+pressure+cooker+rack">Search Amazon for Presto 85360</a></li>
          <li><strong>Instant Pot silicone roasting rack.</strong> About 7 inches across and 1 inch tall. It is sold for cooking in Instant Pot pressure cookers. Measure carefully if your quart jars already sit close to the lid. <a href="https://www.amazon.com/s?k=Instant+Pot+official+silicone+roasting+rack+5252241">Search Amazon for the Instant Pot rack</a></li>
        </ul>
        <h3>Size guide for an 8½-inch flat base</h3>
        <table class="lab-table"><thead><tr><th scope="col">Accessory diameter</th><th scope="col">Illustrative fit for two quart jars</th></tr></thead><tbody>
          <tr><th scope="row">6 in</th><td>Likely too narrow to fully support both bases. Measure the two jars side by side.</td></tr>
          <tr><th scope="row">7 in</th><td>May support both with less room to position them.</td></tr>
          <tr><th scope="row">8 in</th><td>First size to measure against the flat base.</td></tr>
          <tr><th scope="row">9 in</th><td>Too wide to sit flat on this base. A flexible liner may curl.</td></tr>
          <tr><th scope="row">10 in or more</th><td>Too wide for this example.</td></tr>
        </tbody></table>
        <p>Measure the flat portion of the inner pot, the combined width of both jar bases, and the height of the jars with lids plus the proposed rack. The lid must close normally with the jars upright and clear of its underside and valves.</p>
        <p><strong>Order decision.</strong> Check the Presto rack first if you can confirm its height and suitability for your cooker and jar load. If it is too tall, investigate a flat 8-inch perforated liner. Confirm support for filled glass jars under pressure before ordering either. Until then, use shorter jars that fit with the supplied rack.</p>`,
        ['prestoRack','prestoRackSize','instantRoastingRack','ipmanual'])}
    </div>
  </section>`);
}
