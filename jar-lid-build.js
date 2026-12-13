import { sourcesLine } from './ui.js';

const layout = `<figure class="box-figure">
  <svg viewBox="0 0 410 235" role="img" aria-labelledby="jar-lid-layout-title">
    <title id="jar-lid-layout-title">Top view of a wide-mouth lid. Mark two centers 1½ inches apart, ¾ inch either side of center. Each dashed outer circle shows the footprint of an 18 millimeter adhesive part.</title>
    <circle cx="205" cy="110" r="93" fill="var(--sage)" stroke="var(--forest)" stroke-width="2"/>
    <circle cx="205" cy="110" r="78" fill="var(--paper)" stroke="var(--green)" stroke-width="1.5"/>
    <path d="M126 110H284M205 42V176" stroke="var(--line-strong)" stroke-dasharray="4 4"/>
    <g fill="none" stroke="var(--green)" stroke-width="1.5" stroke-dasharray="4 4">
      <circle cx="165" cy="110" r="19"/><circle cx="245" cy="110" r="19"/>
    </g>
    <g fill="var(--forest)"><circle cx="165" cy="110" r="6.5"/><circle cx="245" cy="110" r="6.5"/></g>
    <path d="M165 94V73M245 94V73M165 80H245M146 110H73V130M264 110H337V130" fill="none" stroke="var(--green)" stroke-width="1.5"/>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="15" text-anchor="middle">
      <text x="205" y="73">1½ in</text>
      <text x="66" y="148">Filter</text><text x="342" y="148">Injection port</text>
      <text x="205" y="224">Dashed rings show the sticker footprints</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 1. Mark the top.</strong> Draw one line through the center. Put a mark ¾ in to each side. Lay the parts over the marks with their liners still on. Both adhesive rims need to sit completely flat.</p></figcaption>
</figure>`;

const cutting = `<figure class="box-figure">
  <svg viewBox="0 0 410 209" role="img" aria-labelledby="jar-lid-drill-title">
    <title id="jar-lid-drill-title">Side view. A drill bit passes square through the plastic lid, which sits on a scrap wood block fitted inside its skirt. The block and lid are secured to the table.</title>
    <g stroke="var(--forest)" stroke-width="2" stroke-linejoin="round">
      <path d="M57 156H357V168H57Z" fill="var(--sage)"/>
      <path d="M103 111H307V156H103Z" fill="#e5d6b9"/>
      <path d="M100 142V104H310V142M100 111H310" fill="none" stroke-width="3"/>
      <path d="M199 23H211V48H220V64H228V77H220V89H214V100H209V114L205 121L201 114V100H196V89H190V77H182V64H190V48H199Z" fill="var(--sage)"/>
      <path d="M111 99H90V176H115M111 94V104M115 172V180" fill="none"/>
      <path d="M228 70H262M261 104H322M266 133H322" fill="none" stroke="var(--green)"/>
    </g>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="15">
      <text x="267" y="75">Step bit</text><text x="327" y="109">Lid</text><text x="327" y="138">Scrap wood</text>
      <text x="72" y="198">Clamp clear of the cut</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 2. Back up the lid.</strong> A small flat block inside the skirt supports the top where the bit exits. Secure the lid and block to the bench. Mark the target step so you can stop as soon as it cuts through.</p></figcaption>
</figure>`;

const assembled = `<figure class="box-figure">
  <svg viewBox="0 0 410 210" role="img" aria-labelledby="jar-lid-finish-title">
    <title id="jar-lid-finish-title">Cross-section of the assembled lid. The filter and injection port sit over different holes. The original gasket stays flat on the underside at the jar rim.</title>
    <g stroke="var(--forest)" stroke-width="2">
      <path d="M30 67V111H50V81H100V67ZM124 67V81H276V67ZM300 67V81H360V111H380V67Z" fill="var(--sage)"/>
      <path d="M80 67V59Q80 54 85 54H139Q144 54 144 59V67Z" fill="var(--paper)"/>
      <path d="M256 67V54Q256 48 262 48H314Q320 48 320 54V67Z" fill="var(--green)"/>
      <path d="M53 84H75M337 84H357" stroke="var(--clay)" stroke-width="5"/>
      <path d="M57 152V102H71V152M340 152V102H354V152" fill="var(--sage)"/>
      <path d="M112 125V87m-6 7 6-7 6 7m9 16v28m-6-7 6 7 6-7M288 23V101m-5-8 5 8 5-8M350 85 325 132" fill="none" stroke="var(--green)" stroke-width="1.7"/>
    </g>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="15" text-anchor="middle">
      <text x="112" y="40">Filter</text><text x="287" y="18">Injection port</text>
      <text x="117" y="164">Air path</text><text x="305" y="149">Gasket</text>
      <text x="205" y="192">Seat the original gasket on the jar rim</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 3. Keep the roles separate.</strong> The filter covers the breathing hole. The self-healing port covers the hole for a needle. The jar’s gasket sits under the lid and stays clear of both holes.</p></figcaption>
</figure>`;

export function jarLidBuild() {
  return `<p class="callout"><strong>Your setup uses two-hole, one-piece autoclavable plastic lids.</strong> Use your quart jars, filter stickers, and stick-on self-healing ports. Start with one lid. Drill the two holes, deburr, and center a sticker over each. Once the first lid passes inspection through a normal steam cycle, copy it for Jar A, Jar B, and any grain jars you plan to inoculate by syringe.</p>
    <h3>Drilling versus melting</h3>
    <p>Drilling is common in published DIY lid instructions. Growers also report melting holes in plastic, and the relative popularity of the two methods is undocumented in these sources. Use a drill for your adhesive parts. A bit gives you a repeatable diameter and leaves a flat surface once deburred. A hot tool can leave a raised bead or distorted surface under the adhesive. Metal canning inserts can be drilled or punched. Push-in ports and syringe filters use their own mounting dimensions.</p>
    ${sourcesLine('diyLidDrill', 'diyLidMelt', 'lidStepBit')}
    <ol class="steps build-steps">
      <li><h3>Match the lid, jar, and stickers</h3>
        <p>Choose a one-piece lid that fits the actual jar threads and is rated by its maker for the steam cycle you intend to use. Check the gasket or sealing ring, if supplied, and test the threads on an empty jar. Check the steam rating for the filter and the port as well. Ordinary plastic storage caps can look identical. Ball lists its leakproof storage lids as non-canning lids.</p>
        <p>Gather the lid, an adhesive filter, an adhesive port, a ruler and marker, safety glasses, a drill with a plastic-rated step bit that includes ¼ in, scrap wood, clamps, and fine sandpaper. Check the drill sizes on the part packaging first. Both common Microppose adhesive parts are 18 mm across. That’s the outside diameter of the sticker.</p>
        ${sourcesLine('ballStorageLids', 'microFilter', 'microPort')}
      </li>
      <li><h3>Lay out the two positions</h3>
        ${layout}
        <p>On a wide-mouth lid, set the centers <strong>1½ in (38 mm) apart</strong>, each ¾ in from the midpoint. This is a starting layout. Shift both marks if you need to avoid molded lettering, ribs or a recess. Check the underside for the gasket and sealing land. For a smaller lid, center both loose stickers on the intended marks and make sure each full adhesive perimeter lands on smooth flat plastic, clear of the seal and the other sticker.</p>
        <p><strong>Drill size.</strong> Use <strong>¼ in (6.35 mm)</strong> for the catalog’s 18 mm filter specified for a ¼ in opening. A second <strong>¼ in</strong> hole is the starting size for the matching flat 18 mm adhesive port, centered on its pierceable part. At that size an 18 mm sticker has almost 6 mm of radial overlap. Follow the package dimension if it specifies a different hole for either part. A press-in rubber port requires its maker’s bore size and a different fitting procedure.</p>
      </li>
      <li><h3>Drill one sample lid</h3>
        ${cutting}
        <p>Take the lid off the glass jar. Remove a removable gasket and set it aside clean. Clamp the lid face-up on a flat scrap block that supports the plastic inside its skirt. Wear safety glasses. Keep the bit square to the top and drill with light pressure at a speed suitable for plastic. With a step bit, stop once the specified step clears the underside. A standard drill bit rated for plastic also works. If it needs a pilot, start at ⅛ in and then switch to the final diameter.</p>
        <p>Remove burrs from both faces with fine sandpaper. Inspect under light. The holes should be round with no cracks, and the sticker landing should feel smooth. Wash away every chip and dry both faces. Follow the adhesive maker’s surface preparation and any wait time before steam exposure.</p>
        ${sourcesLine('drillSafety', 'lidStepBit')}
      </li>
      <li><h3>Apply the parts on the outside</h3>
        ${assembled}
        <p>Peel the filter liner and position the filter over its drilled opening. Press the adhesive rim all the way around with clean fingers. Do the same with the self-healing port, centering its pierceable face over the second opening. Keep the middle of the filter clear so air can pass through it. Refit the gasket flat in its groove. Screw the lid onto the matching jar to check fit, and mark the jar or lid skirt so you can identify which part is which at a glance.</p>
        <p>Use two-hole lids for Jar A, Jar B and any syringe-inoculated grain jars. If a grain jar will only receive a transfer under its open lid, a dedicated filter-only lid needs just the breathing hole.</p>
      </li>
      <li><h3>Check the first lid through steam before copying it</h3>
        <p>Use a single upright test jar in the intended cycle, following the cooker, jar and lid makers’ loading and venting instructions. A filter is for gas exchange during growth. Keep the jar from sealing airtight during the cycle. Use a loose foil cap if permitted to shield the filter from drips. Keep cooker vents clear and let pressure fall fully before opening.</p>
        <p>Once the jar is cool, check that the lid still threads smoothly, the gasket sits flat, and there is no warping, cracking, adhesive lift, or damp filter. A wet or lifting patch needs to be replaced and the lid tested again. The inspection checks that the assembly survived the cycle. Keep an uninoculated jar as a control when you prepare the first batch. For the next step, see <a href="#starter-lab/pot">how to load the Instant Pot</a> or <a href="#plan/grain">the pressure-canner grain route</a>.</p>
      </li>
    </ol>
    <p class="chips"><a class="chip" href="#still-air-box/build">Build the still-air box</a></p>`;
}
