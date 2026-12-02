// How fast cultures wear out: the studies that measured a culture passage by passage, drawn as small charts, with the
// passage a bought grain bag likely starts at. Every number comes from a paper kept in research/source_docs. Values the
// papers state in their text are exact; values marked "read" were taken from a published figure and are approximate.
import { sourcesLine } from './ui.js';

const doc = file => `research/source_docs/${file}`;

// Oyster, Pleurotus ostreatus (Zhu et al. 2020, archive S09). One step is one agar tube transfer. Yield is the commercial
// mushroom rate summed over five flushes, % of dry substrate, measured from Figure 8F; DNA breaks are TUNEL-positive
// cells, % (text).
const oyster = { p: [1, 5, 10, 15], yield: [47.9, 42.4, 37.0, 34.2], dna: [1.56, 3.59, 7.14, 9.44] };
// Paddy straw, Volvariella volvacea, re-cloned from its own fruit body each generation (Zhao et al. 2023). Biological
// efficiency, %, read from Figure 3B (T18 and T19 from the text); mycelial growth rate, mm/h, read from Figure 1B.
const clones = {
  be: [22.2, 23.2, 23.5, 24.9, 25.2, 24.2, 23.9, 23.5, 21.1, 21.0, 18.7, 17.3, 14.8, 10.5, 9.2, 8.9, 8.8, 8.0, 7.87, 0],
  growth: [0.947, 0.952, 1.045, 1.030, 1.048, 1.023, 0.984, 0.993, 0.997, 0.981, 0.993, 0.954, 0.903, 0.917, 0.889, 0.877, 0.852, 0.815, 0.810, 0.800]
};
// Paddy straw subcultured on agar every 4 days. Yield (Feng et al. 2024): one generation is 4 months, about 30 transfers;
// change against the original as stated in the text (M1 not significantly different). Growth (Chen et al. 2019): one
// generation is 3 months, about 22 transfers; rates stated in the text for M0, M1 and M6.
const agarYield = [[0, 100], [30, 100], [60, 45.3], [90, 19.3], [120, 0], [150, 0]];
const agarGrowth = [[0, 0.0503], [22, 0.0534], [135, 0.041]];

const rel = (values, base = values[0]) => values.map(value => 100 * value / base);
const pct = value => `${Math.round(value)}%`;

// One small chart: x from 0 to xMax, y as % of the starting culture from 0 to 120. series: [[points], kind, label].
// valueLabels: print each point of the first series as its change from the start, for the charts that have few points.
function chart({ id, title, sub, xMax, xTicks, xLabel, series, band, marks = [], yMax = 120, yTicks = [0, 50, 100], unit = '%', valueLabels = false }) {
  const W = 320, H = 190, L = 34, Rm = 10, T = 12, B = 34;
  const x = v => L + (W - L - Rm) * v / xMax, y = v => T + (H - T - B) * (1 - v / yMax);
  const path = points => points.map(([px, py], i) => `${i ? 'L' : 'M'}${x(px).toFixed(1)},${y(py).toFixed(1)}`).join(' ');
  const label = series.map(([points, , name]) => `${name}: ${points.map(([px, py]) => `${px} → ${Math.round(py)}${unit}`).join(', ')}`).join('. ');
  return `<figure class="wear-panel" aria-labelledby="${id}-t">
    <figcaption id="${id}-t"><strong>${title}</strong><span>${sub}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}. ${label}.">
      ${band ? `<rect class="wear-band" x="${x(band[0]).toFixed(1)}" y="${T}" width="${(x(band[1]) - x(band[0])).toFixed(1)}" height="${H - T - B}"/><text class="wear-band-t" x="${((x(band[0]) + x(band[1])) / 2).toFixed(1)}" y="${T + 11}" text-anchor="middle">${band[2]}</text>` : ''}
      ${yTicks.map(v => `<line class="wear-gridline" x1="${L}" x2="${W - Rm}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="wear-tick" x="${L - 5}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end">${v}${unit}</text>`).join('')}
      ${xTicks.map(v => `<text class="wear-tick" x="${x(v).toFixed(1)}" y="${H - B + 14}" text-anchor="middle">${v}</text>`).join('')}
      <text class="wear-axis" x="${((L + W - Rm) / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">${xLabel}</text>
      ${marks.map(([mx, text]) => `<line class="wear-mark" x1="${x(mx).toFixed(1)}" x2="${x(mx).toFixed(1)}" y1="${T}" y2="${H - B}"/><text class="wear-mark-t" x="${(x(mx) - 3).toFixed(1)}" y="${H - B - 6}" text-anchor="end">${text}</text>`).join('')}
      ${series.map(([points, kind]) => `<path class="wear-line wear-${kind}" d="${path(points)}"/>${points.map(([px, py]) => `<circle class="wear-dot wear-${kind}" cx="${x(px).toFixed(1)}" cy="${y(py).toFixed(1)}" r="2.6"/>`).join('')}`).join('')}
      ${valueLabels ? series[0][0].slice(1).map(([px, py]) => `<text class="wear-val" x="${x(px).toFixed(1)}" y="${(y(py) - 7).toFixed(1)}" text-anchor="middle">${Math.round(py - 100)}%</text>`).join('') : ''}
    </svg>
  </figure>`;
}

function bars({ id, title, sub, labels, values, yMax, unit }) {
  const W = 320, H = 190, L = 34, Rm = 10, T = 12, B = 34;
  const step = (W - L - Rm) / labels.length, y = v => T + (H - T - B) * (1 - v / yMax);
  return `<figure class="wear-panel" aria-labelledby="${id}-t">
    <figcaption id="${id}-t"><strong>${title}</strong><span>${sub}</span></figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}. ${labels.map((label, i) => `${label}: ${values[i]}${unit}`).join(', ')}.">
      ${[0, yMax / 2, yMax].map(v => `<line class="wear-gridline" x1="${L}" x2="${W - Rm}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="wear-tick" x="${L - 5}" y="${(y(v) + 3.5).toFixed(1)}" text-anchor="end">${v}${unit}</text>`).join('')}
      ${values.map((v, i) => `<rect class="wear-bar" x="${(L + step * i + step * 0.22).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(step * 0.56).toFixed(1)}" height="${(y(0) - y(v)).toFixed(1)}"/><text class="wear-val" x="${(L + step * (i + 0.5)).toFixed(1)}" y="${(y(v) - 4).toFixed(1)}" text-anchor="middle">${v}${unit}</text><text class="wear-tick" x="${(L + step * (i + 0.5)).toFixed(1)}" y="${H - B + 14}" text-anchor="middle">${labels[i]}</text>`).join('')}
      <text class="wear-axis" x="${((L + W - Rm) / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle">Passage, one agar transfer each</text>
    </svg>
  </figure>`;
}

// Where the plan keeps working cultures: the vault is cut at P2, a restart runs P3 (plate) to P6 (grain), and each
// re-bank adds two, so the working line sits between P3 and about P8 for as long as you keep it.
const routeBand = [3, 6];
const pdf = (file, text) => `<a href="${doc(file)}">${text}</a>`;

export function degenerationSection() {
  const oysterYield = rel(oyster.yield);
  const cloneYield = rel(clones.be), cloneGrowth = rel(clones.growth);
  const agarGrowthRel = agarGrowth.map(([t, v]) => [t, 100 * v / agarGrowth[0][1]]);
  return `<div class="wear" id="bank-wearout">
    <h3>How fast cultures wear out</h3>
    <p>A handful of studies have followed one culture passage by passage, measuring its harvest and how fast it grows. Each chart puts the starting culture at 100%. A “passage” means something different in each study, so compare the shapes, not the numbers across charts.</p>
    <div class="wear-grid">
      ${chart({ id: 'wear-oyster', title: 'Oyster: harvest by agar transfer', sub: 'Zhu et al. 2020 · one transfer per step · total of five flushes', xMax: 20, xTicks: [0, 5, 10, 15, 20], xLabel: 'Passage (P)',
        series: [[oyster.p.map((p, i) => [p, oysterYield[i]]), 'yield', 'Harvest']], band: [...routeBand, 'your working line'], marks: [[20, 'a jar-to-jar chain, year 5']], valueLabels: true })}
      ${bars({ id: 'wear-dna', title: 'Oyster: cells with DNA breaks', sub: 'Zhu et al. 2020 · TUNEL assay, same cultures', labels: oyster.p.map(p => 'P' + p), values: oyster.dna, yMax: 10, unit: '%' })}
      ${chart({ id: 'wear-clone', title: 'Paddy straw: re-cloned from its own mushroom', sub: 'Zhao et al. 2023 · one grow-out and clone per step · read from figures', xMax: 19, xTicks: [0, 4, 8, 12, 16, 19], xLabel: 'Clone generation',
        series: [[clones.be.map((v, i) => [i, cloneYield[i]]), 'yield', 'Harvest'], [clones.growth.map((v, i) => [i, cloneGrowth[i]]), 'growth', 'Growth speed']] })}
      ${chart({ id: 'wear-agar', title: 'Paddy straw: an agar transfer every 4 days', sub: 'Feng et al. 2024 (harvest) · Chen et al. 2019 (growth)', xMax: 150, xTicks: [0, 30, 60, 90, 120, 150], xLabel: 'About how many transfers',
        series: [[agarYield, 'yield', 'Harvest'], [agarGrowthRel, 'growth', 'Growth speed']] })}
    </div>
    <p class="wear-key"><span class="wear-key-yield">Harvest</span><span class="wear-key-growth">Growth speed on agar</span><span class="wear-key-band">Where the plan keeps your working line (P${routeBand[0]}–P${routeBand[1]})</span></p>

    <div class="table-wrap" tabindex="0" role="region" aria-label="What each study found, passage by passage">
      <table class="oyster-table oyster-table-wide stack-table wear-table"><caption>What each study found</caption>
        <thead><tr><th scope="col">Study</th><th scope="col">One step is</th><th scope="col">Harvest</th><th scope="col">Growth speed</th><th scope="col">Read it</th></tr></thead>
        <tbody>
          <tr><th scope="row">Oyster<small>Zhu et al. 2020</small></th><td data-label="One step is">One agar tube transfer</td><td data-label="Harvest">${oyster.p.slice(1).map((p, i) => `P${p}: ${pct(oysterYield[i + 1] - 100)}`).join(' · ')} (from P1). Cells with DNA breaks rose from ${oyster.dna[0]}% to ${oyster.dna[3]}%.</td><td data-label="Growth speed">Not measured</td><td data-label="Read it">${pdf('S09.pdf', 'PDF')} · ${pdf('S09.xml.gz', 'XML text')}</td></tr>
          <tr><th scope="row">Paddy straw<small>Zhao et al. 2023</small></th><td data-label="One step is">A grow-out and a new tissue clone</td><td data-label="Harvest">Up about ${pct(Math.max(...cloneYield) - 100)} by the 4th clone, ${pct(cloneYield[12] - 100)} at the 12th, ${pct(cloneYield[18] - 100)} at the 18th, no mushrooms at the 19th</td><td data-label="Growth speed">${pct(cloneGrowth[12] - 100)} at the 12th, ${pct(cloneGrowth[19] - 100)} at the 19th</td><td data-label="Read it">${pdf('PMC10397519.pdf', 'PDF')} · ${pdf('PMC10397519.xml.gz', 'XML text')}</td></tr>
          <tr><th scope="row">Paddy straw<small>Feng et al. 2024 · Chen et al. 2019</small></th><td data-label="One step is">About 30 transfers, 4 months at one every 4 days</td><td data-label="Harvest">No change after about 30, −55% after 60, −81% after 90, no mushrooms after 120</td><td data-label="Growth speed">+6% after about 22, then −18% after about 135</td><td data-label="Read it">${pdf('PMC11766388.pdf', 'PDF')} · ${pdf('PMC6733957.pdf', 'PDF')}</td></tr>
          <tr><th scope="row">Cordyceps<small>Yin et al. 2017 · Sung et al. 2006</small></th><td data-label="One step is">One generation or subculture</td><td data-label="Harvest">Smaller at the 4th generation, none at the 5th; stable to the 2nd–6th subculture, then a sharp fall</td><td data-label="Growth speed">Not the measure</td><td data-label="Read it">${pdf('PMC5657973.pdf', 'PDF')} · ${pdf('S33.pdf', 'PDF')}</td></tr>
          <tr><th scope="row">Enoki and button<small>Wang et al. 2025 · Lu et al. 2026</small></th><td data-label="One step is">Repeated subculture</td><td data-label="Harvest">Fruited poorly, or not at all</td><td data-label="Growth speed">Normal on agar</td><td data-label="Read it">Enoki: not open access · ${pdf('PMC13321679.pdf', 'button PDF')}</td></tr>
        </tbody>
      </table>
    </div>

    <div class="wear-cards">
      <div class="callout"><p><strong>What it means for your plan.</strong> In the oyster study the harvest was about 11% lower by P5, 23% by P10 and 29% by P15, while DNA breaks rose about sixfold. The vault holds every working culture at P${routeBand[0]}–P${routeBand[1]}, plus two at each re-bank, for as long as you keep the strain. A chain of jars each started from the last would reach about P20 in five years, past the end of that study.</p></div>
      <div class="callout"><p><strong>Growth speed is a late warning.</strong> In the re-cloned paddy straw, the harvest had fallen by a third while growth on agar had dropped only about 5%. Enoki and button mushroom lines grew normally on agar and still fruited poorly. Judge a culture by its harvest, not its plate.</p></div>
      <div class="callout"><p><strong>Re-cloning isn’t a reset.</strong> Cloning a strong mushroom helped for the first few rounds, probably by picking the best fruit body, but each grow-out and clone still added wear, and yield fell from about the 8th. Restart from the vault rather than cloning each harvest.</p></div>
      <div class="callout"><p><strong>Species and strains differ.</strong> Paddy straw mushroom and Cordyceps wear out fastest; the oyster line held up far longer. No study gives one passage limit that fits every strain, and oyster degeneration is linked to oxidative stress that differs by genotype.</p></div>
    </div>

    <div class="wear-bought">
      <h4>Where a bought grain bag starts</h4>
      <p>Sellers don’t print a passage number on spawn, so this is an estimate from how spawn is made. Stamets counts the first plate from a mushroom as P1 and keeps strains young by storing master cultures cold and working from them. A grain bag is usually a few steps from that stored culture:</p>
      <ol class="wear-chain">
        <li><b>P?</b><span>The seller’s stored master culture</span></li>
        <li><b>+1</b><span>Revived onto agar</span></li>
        <li><b>+1</b><span>A grain master, or mother spawn</span></li>
        <li><b>+1–2</b><span>Grain-to-grain expansion into the bags they sell</span></li>
      </ol>
      <p>So a bag is probably about three or four transfers past the seller’s master. If that master is young, as Fungi Perfecti describes, the bag sits around P4–P7 from the original isolate, inside the range where the oyster study saw a modest drop. If the seller keeps a strain going by transfer alone, it could be far higher, and you can’t tell from outside. Banking from a bag adds two more: kernels to agar, then a clean-up plate. Your kit clone has the same unknown start. Either way, what you control is how few you add, and the vault keeps that number small.</p>
    </div>
    ${sourcesLine('degeneration', 'volvaTissue2023', 'degenerationStraw', 'volvaSubculture2019', 'cordycepsYin2017', 'cordycepsSung2006', 'degenerationWang', 'agaricusDegen2026', 'degenerationReview', 'stametsP', 'ufSpawn')}
    <p class="help">Every paper above is kept in the guide’s <a href="https://github.com/SamuelDovgin/Mushroom-Grow-Guide/blob/main/research/source_docs/README.md#strain-degeneration-by-passage">research archive</a> as an open-access PDF or text, except the enoki study, which isn’t open access.</p>
    ${practiceSection()}
  </div>`;
}

// How experienced home growers and small labs keep a strain young, from their own published practice. These are
// guides and supplier policies, not trials; each line says who does it.
const routine = [
  ['Bank first, while the culture is young', 'Clean up the isolate on agar, pick a uniform plate, and store many sealed copies before anything else: slants, water vials, or liquid nitrogen in a lab. Penn State’s mushroom lab has stored its cultures in liquid nitrogen since the early 1980s; Fungi Perfecti keeps master cultures under deep refrigeration so most of its strains are “genetically just a few weeks old.”', ['pennStateCultures', 'stametsP']],
  ['Work forward, never back', 'A mother culture on agar or a slant feeds working cultures, and working cultures feed production. Nothing from production goes back into the bank. La Mycosphère’s rule: work from a mother culture, make working cultures for production, and label every generation G0, G1, G2.', ['laMycosphereLc']],
  ['Keep each chain short', 'Vendors who state their numbers work close to the plate: Liquid Fungi makes every liquid culture jar straight from a living plate, so all of it is G2. Fungi Perfecti sells only first- or second-generation grain masters and describes two rounds of grain-to-grain expansion, ten bags each. La Mycosphère warns that jar-to-jar liquid culture risks drift and lost vigor, and grain-to-grain risks drift, senescence and hidden contaminants.', ['liquidFungiFaq', 'fpGrainSpawn', 'laMycosphereLc']],
  ['Refresh on a schedule, not when it fails', 'Liquid Fungi rotates its mother cultures every three months; UF/IFAS re-plates stored mother cultures every 6–12 months; Penn State moves a new culture to fresh agar within one to two weeks, and transfers agar cultures kept out of the fridge at least every 60 days.', ['liquidFungiFaq', 'ufSpawn', 'pennStateCultures']],
  ['Transfer the right piece', 'Take from the growing edge in small pieces, never from the original plug in the middle, and never from a sector that looks or grows differently. North Spore suggests switching between agar recipes now and then to slow senescence.', ['pennStateCultures', 'labskills']],
  ['Judge by the harvest and keep a log', 'Penn State: “no method is available to determine the ultimate productivity of a culture on agar.” So the crop is the test: log each line’s transfer count and every harvest, and grow a new isolate beside the current line before switching.', ['pennStateCultures', 'degeneration']]
];

// [what, the usual limit, who says so]
const limits = [
  ['Liquid culture', 'Made from a plate each time, not jar to jar: G1–G2', 'Liquid Fungi; La Mycosphère gives no number but says to limit generations'],
  ['Grain spawn', 'One grain master, then one or two grain-to-grain rounds', 'Fungi Perfecti'],
  ['Mother culture on agar', 'Refreshed every 3–12 months, or kept frozen', 'Liquid Fungi; UF/IFAS; Penn State'],
  ['Working cultures', 'Restarted from the bank rather than copied forward', 'Penn State; La Mycosphère; this guide’s vault']
];

function practiceSection() {
  return `<div class="wear-practice" id="bank-practice">
    <h4>How experienced home growers handle it</h4>
    <p>Advanced hobbyists and small labs mostly don’t wait for a culture to fail. They keep a young, sealed bank, work forward from it, keep every chain short, and restart from the bank on a schedule. Here is that routine as university labs and culture sellers publish it, with who does each step.</p>
    <ol class="practice-steps">${routine.map(([title, text, keys]) => `<li><strong>${title}</strong><p>${text}</p>${sourcesLine(...keys)}</li>`).join('')}</ol>
    <div class="table-wrap" tabindex="0" role="region" aria-label="The usual limits">
      <table class="oyster-table stack-table wear-table"><caption>The usual limits, and who says so</caption>
        <thead><tr><th scope="col">Stage</th><th scope="col">Usual limit</th><th scope="col">Who says so</th></tr></thead>
        <tbody>${limits.map(([what, limit, who]) => `<tr><th scope="row">${what}</th><td data-label="Usual limit">${limit}</td><td data-label="Who says so">${who}</td></tr>`).join('')}</tbody>
      </table></div>
    <div class="wear-bought">
      <h4>So when do they buy a fresh culture?</h4>
      <p>No guide or study gives one passage number for it, and the strains differ too much for one to hold. Growers with a bank rarely need to rebuy: they restart from it, and re-bank from a revived vial before it runs low. They buy a fresh culture, or start again from a new clone or spores, when one of these happens:</p>
      <ul class="practice-buy">
        <li><strong>The bank is gone or fails its check:</strong> vials that won’t revive, or contamination in the stored copies.</li>
        <li><strong>A freshly revived vial underperforms</strong> its own logged baseline. One slow bucket can be the room; two in a row from a new vial point at the culture.</li>
        <li><strong>Sectoring, odd colors or contamination keep coming back</strong> after clean-up transfers.</li>
        <li><strong>A better strain appears:</strong> they run it side by side against the current line and switch only if it wins.</li>
      </ul>
      <p><strong>A threshold from the data, for your plan.</strong> In the oyster line the harvest was about 11% lower by P5, 23% by P10 and 29% by P15. Keep working cultures at P${routeBand[0]}–P${routeBand[1]} from the vault, re-bank from a vault vial when the schedule says, and treat a revived vial whose buckets come in a quarter or more below your first buckets, two runs in a row, as the signal to buy a fresh named culture. That quarter is this guide’s suggestion, matching the P10 loss above, not a published standard.</p>
    </div>
    <p class="help">These practice guides and supplier pages are summarized in the <a href="https://github.com/SamuelDovgin/Mushroom-Grow-Guide/blob/main/research/source_docs/README.md#s109">research archive</a> (S109–S112) but linked rather than copied: unlike the open-access papers above, their licenses don’t allow a copy.</p>
  </div>`;
}

export const degenerationData = { oyster, clones, agarYield, agarGrowth };
