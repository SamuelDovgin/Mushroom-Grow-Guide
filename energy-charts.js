// Chart builders for the substrate energy explorer (#substrate-energy). Pure: model results in, HTML and SVG strings
// out, no DOM, so the check script can render the page in Node. SVG plots take a width in pixels: the page string draws
// them at 640, and the page script redraws each one at the width it gets on screen, so chart text stays at its true size
// on a phone. Bars that are one whole (the ledger, the source bars) and the pressure grid are HTML.
//
// Every chart is a <figure>: a title, a one-line subtitle, a legend when it has two or more series, the plot (role="img"
// with a summarizing label), a tooltip for hover and keyboard focus, and a "Show as a table" twin. Colors are classes
// (en-k-*) whose values live in style.css with the palette notes.
import { escape } from './journal.js';

const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const asGiven = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
export const num = value => whole.format(Math.round(value) || 0);
export const pct = share => `${num(100 * share)}%`;
// Reported values print as the study gave them; modeled ones print whole.
export const reported = value => asGiven.format(value);
const f = value => Math.round(value * 10) / 10;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const textWidth = (text, size = 11) => String(text).length * size * 0.56;

export const lockNames = { open: 'Open food', easy: 'Easy fiber', locked: 'Locked fiber', lignin: 'Lignin' };
export const lockHelp = {
  open: 'sugars, starch, protein and fat: food any microbe can take',
  easy: 'cellulose and hemicellulose that molds and bacteria digest too',
  locked: 'cellulose and hemicellulose shielded by lignin',
  lignin: 'the wood’s glue; the model counts it as never reached'
};
export const fateNames = { harvest: 'In the mushrooms you pick', mycelium: 'Used by the mycelium', unreached: 'Carbohydrate never reached', lignin: 'Lignin' };

// The smallest round number (1, 1.5, 2, 2.5, 3, 4, 5, 6 or 8 times a power of ten) that is at least the value.
export function niceCeil(value) {
  if (!(value > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(step => step * power).find(step => step >= value - 1e-9);
}

/* ---------- Shared pieces ---------- */
// Tooltip lines: the value first (shown strong), then what it is.
export const tip = lines => `data-tip="${escape(lines.filter(Boolean).join('|'))}"`;

export const legend = (items, label = 'Legend') => `<ul class="en-legend" aria-label="${label}">${items.map(([cls, text, shape = 'box']) =>
  `<li><i class="en-key en-key-${shape} ${cls}" aria-hidden="true"></i>${text}</li>`).join('')}</ul>`;

export function twinTable(caption, columns, rows) {
  return `<div class="table-wrap"><table class="oyster-table en-twin-table"><caption>${caption}</caption>
    <thead><tr>${columns.map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([head, ...cells]) => `<tr><th scope="row">${head}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

export function figure({ id, key = '', title, subtitle, legendHtml = '', plot, after = '', table, className = '' }) {
  return `<figure class="en-chart${className ? ' ' + className : ''}" id="${id}"${key ? ` data-en-figure="${key}"` : ''}>
    <figcaption class="en-chart-head"><strong>${title}</strong><span>${subtitle}</span></figcaption>
    ${legendHtml}
    <div class="en-plot"${key ? ` data-en-plot="${key}"` : ''}>${plot}</div>
    <div class="en-tip" aria-hidden="true" hidden></div>
    <p class="visually-hidden" aria-live="polite" data-en-live></p>
    ${after}
    <details class="en-twin"><summary>Show as a table</summary>${table}</details>
  </figure>`;
}

const svg = (W, H, label, body, extra = '') => `<svg class="en-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escape(label)}" tabindex="0" data-en-nav${extra}>${body}</svg>`;

// A bar segment with a 4px rounded data end on the right, square at its start.
function endBar(x, y, w, h, r = 4) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${f(x)},${f(y)}h${f(w - rr)}a${rr},${rr} 0 0 1 ${f(rr)},${f(rr)}v${f(h - 2 * rr)}a${rr},${rr} 0 0 1 ${f(-rr)},${f(rr)}h${f(-(w - rr))}z`;
}

/* ---------- Pressure bands: status color, always with an icon and a label ---------- */
const bandShapes = {
  low: '<circle class="en-icon-shape" cx="8" cy="8" r="7"/><path class="en-icon-mark" d="M4.8 8.3l2.2 2.2 4.2-4.7"/>',
  moderate: '<path class="en-icon-shape" d="M8 1.2l7.2 12.9H.8z"/><path class="en-icon-mark" d="M8 5.8v3.9M8 11.9v.1"/>',
  high: '<path class="en-icon-shape" d="M8 .6l7.4 7.4L8 15.4.6 8z"/><path class="en-icon-mark" d="M8 4.6v4.1M8 11v.1"/>',
  'very-high': '<path class="en-icon-shape" d="M5 .9h6l4.1 4.1v6L11 15.1H5L.9 11V5z"/><path class="en-icon-mark" d="M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2"/>'
};
export const bandIcon = id => `<svg class="en-icon en-icon-${id}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${bandShapes[id]}</svg>`;
export const bandLabel = band => `<span class="en-status en-status-${band.id}">${bandIcon(band.id)}${band.label}</span>`;
const bandGlyph = (id, x, y, size = 12) => `<g class="en-icon en-icon-${id}" transform="translate(${f(x)},${f(y)}) scale(${size / 16})">${bandShapes[id]}</g>`;
export const bandRange = (bands, i) => i === 0 ? `under ${num(bands[0].below)}` : bands[i].below === Infinity ? `${num(bands[i - 1].below)} and over` : `${num(bands[i - 1].below)}–${num(bands[i].below)}`;

/* ---------- Same calories, different locks: stacked bars, one per ingredient ---------- */
// rows: [{ id, name, short, pools: { open, easy, locked, lignin, gross }, measured }] with pools in kcal per 100 g dry
// and measured in kcal per g (or null).
export function lockPlot(rows, { width = 640 } = {}) {
  const W = Math.max(280, Math.round(width));
  const narrow = W < 500;
  const labelW = narrow ? 78 : 136, valueW = 40, top = 6, rowH = 32, barH = 16, axisH = 38;
  const H = top + rows.length * rowH + axisH;
  const xMax = niceCeil(Math.max(...rows.map(row => Math.max(row.pools.gross, (row.measured ?? 0) * 100))) / 100) * 100;
  const x0 = labelW, x1 = W - valueW;
  const x = value => x0 + (x1 - x0) * value / xMax;
  const step = xMax <= 500 ? 100 : 200;
  const ticks = Array.from({ length: Math.floor(xMax / step) + 1 }, (_, i) => i * step);
  const bottom = top + rows.length * rowH;
  const grid = ticks.map(t => `<line class="en-gridline" x1="${f(x(t))}" x2="${f(x(t))}" y1="${top}" y2="${bottom}"/><text class="en-tick" x="${f(x(t))}" y="${bottom + 15}" text-anchor="middle">${num(t)}</text>`).join('');
  const body = rows.map((row, i) => {
    const y = top + i * rowH, by = y + (rowH - barH) / 2;
    let start = 0;
    const present = ['open', 'easy', 'locked', 'lignin'].filter(key => row.pools[key] > 0);
    const segments = present.map((key, k) => {
      const from = x(start), to = x(start + row.pools[key]);
      start += row.pools[key];
      const last = k === present.length - 1;
      const w = last ? to - from : Math.max(to - from - 2, Math.min(to - from, 0.8));
      return last ? `<path class="en-seg en-k-${key}" d="${endBar(from, by, Math.max(w, 0.8), barH)}"/>` : `<rect class="en-seg en-k-${key}" x="${f(from)}" y="${f(by)}" width="${f(w)}" height="${barH}"/>`;
    }).join('');
    const measured = row.measured ? `<line class="en-measured" x1="${f(x(row.measured * 100))}" x2="${f(x(row.measured * 100))}" y1="${f(by - 4)}" y2="${f(by + barH + 4)}"/>` : '';
    const share = key => row.pools.gross > 0 ? row.pools[key] / row.pools.gross : 0;
    const lines = [`${num(row.pools.gross)} kcal in 100 g`, row.name,
      ...['open', 'easy', 'locked', 'lignin'].map(key => `${lockNames[key]} ${num(row.pools[key])} (${pct(share(key))})`),
      row.measured ? `Feed and biomass tables: about ${num(row.measured * 100)}` : ''];
    return `<g class="en-row">
      <text class="en-label" x="${labelW - 8}" y="${f(y + rowH / 2 + 4)}" text-anchor="end">${escape(narrow ? row.short : row.name)}</text>
      ${segments}${measured}
      <text class="en-value" x="${f(x(Math.max(row.pools.gross, (row.measured ?? 0) * 100)) + 6)}" y="${f(y + rowH / 2 + 4)}">${num(row.pools.gross)}</text>
      <rect class="en-hit" x="0" y="${y}" width="${W}" height="${rowH}" ${tip(lines)}/>
    </g>`;
  }).join('');
  const axis = `<text class="en-axis-title" x="${f((x0 + x1) / 2)}" y="${H - 4}" text-anchor="middle">kcal in 100 g of dry ingredient</text>`;
  const label = 'Energy in 100 g of each dry ingredient, split into open food, easy fiber, locked fiber and lignin. ' +
    rows.map(row => `${row.name}: ${num(row.pools.gross)} kcal, ${pct(row.pools.locked / row.pools.gross)} locked fiber, ${pct(row.pools.lignin / row.pools.gross)} lignin`).join('; ') + '.';
  return svg(W, H, label, grid + body + axis);
}

export function lockFigure(rows, { width = 640 } = {}) {
  const share = (row, key) => pct(row.pools.gross > 0 ? row.pools[key] / row.pools.gross : 0);
  return figure({
    id: 'en-fig-locks', key: 'locks',
    title: 'Where each ingredient’s calories sit',
    subtitle: 'Energy in 100 g of dry ingredient, from the easiest to reach to the hardest. Modeled from composition; the dark tick is the total feed and biomass tables give.',
    legendHtml: legend([...['open', 'easy', 'locked', 'lignin'].map(key => [`en-k-${key}`, lockNames[key]]), ['en-measured-key', 'Total from tables', 'tick']], 'Lock classes'),
    plot: lockPlot(rows, { width }),
    table: twinTable('Energy in 100 g of dry ingredient, kcal', ['Ingredient', ...Object.values(lockNames), 'Total, modeled', 'Total, tables'],
      rows.map(row => [escape(row.name), ...['open', 'easy', 'locked', 'lignin'].map(key => `${num(row.pools[key])} (${share(row, key)})`), num(row.pools.gross), row.measured ? num(row.measured * 100) : '—']))
  });
}

/* ---------- Where the energy goes: one tall segmented bar ---------- */
// Shares print inside their block where they fit; the page script moves any that don't fit into the legend.
export function fateFigure(result) {
  const perKg = result.dryG > 0 ? 1000 / result.dryG : 0;
  const parts = result.fates.filter(fate => fate.kcal > 0);
  const fits = fate => fate.share >= 0.07;
  const total = result.gross * perKg;
  const label = `Where the ${num(total)} kcal in a kilogram of dry mix go: ` + parts.map(fate => `${fateNames[fate.id].toLowerCase()}, ${pct(fate.share)}`).join('; ') + '.';
  const bar = `<div class="en-tall" role="img" aria-label="${escape(label)}" tabindex="0" data-en-nav>${parts.map(fate =>
    `<span class="en-block en-k-f-${fate.id}${fits(fate) ? '' : ' is-tight'}" data-fate="${fate.id}" style="flex-grow:${fate.share.toFixed(4)}" ${tip([`${num(fate.kcal * perKg)} kcal · ${pct(fate.share)}`, fateNames[fate.id]])}><b>${pct(fate.share)}</b></span>`).join('')}</div>`;
  return figure({
    id: 'en-fig-fates',
    title: 'Where the energy goes',
    subtitle: `All ${num(total)} kcal in a kilogram of the dry mix, by what becomes of it over one crop. Modeled.`,
    legendHtml: `<ul class="en-legend" aria-label="Fates">${parts.map(fate => `<li><i class="en-key en-key-box en-k-f-${fate.id}" aria-hidden="true"></i>${fateNames[fate.id]}<span class="en-legend-share" data-en-share="${fate.id}"${fits(fate) ? ' hidden' : ''}>&nbsp;· ${pct(fate.share)}</span></li>`).join('')}</ul>`,
    plot: bar,
    table: twinTable('Where the energy goes, per kilogram of dry mix', ['Fate', 'kcal', 'Share'], parts.map(fate => [fateNames[fate.id], num(fate.kcal * perKg), pct(fate.share)]))
  });
}

/* ---------- What each ingredient brings: two thin segmented bars ---------- */
const roleWords = { base: 'base', supplement: 'supplement', grain: 'grain spawn' };
export function sourceFigure(result) {
  const perKg = result.dryG > 0 ? 1000 / result.dryG : 0;
  const amount = (part, key) => key === 'reach' ? `${num(part.reach * perKg)} kcal per kg of dry mix` : `${(part.n * perKg).toFixed(1)} g of nitrogen per kg of dry mix`;
  const row = (title, total, key) => {
    const items = result.sources.filter(part => part[key + 'Share'] > 0);
    const label = `${title} by ingredient: ` + items.map(part => `${part.name}, ${pct(part[key + 'Share'])}`).join('; ') + '.';
    return `<div class="en-source">
      <p class="en-source-head"><strong>${title}</strong><span>${total}</span></p>
      <div class="en-thin" role="img" aria-label="${escape(label)}" tabindex="0" data-en-nav>${items.map(part =>
        `<span class="en-k-${part.role}" style="flex-grow:${part[key + 'Share'].toFixed(4)}" ${tip([pct(part[key + 'Share']), `${part.name} (${roleWords[part.role]})`, amount(part, key)])}></span>`).join('')}</div>
      <ul class="en-source-list">${items.map(part => `<li><i class="en-key en-key-box en-k-${part.role}" aria-hidden="true"></i>${escape(part.name)} <b>${pct(part[key + 'Share'])}</b></li>`).join('')}</ul>
    </div>`;
  };
  return figure({
    id: 'en-fig-sources',
    title: 'What each ingredient brings',
    subtitle: 'Shares of the energy this species can reach and of the nitrogen, from the bulk and from the grain. Modeled.',
    plot: `<div class="en-sources">${row('Reachable energy', `${num(result.reachPerKg)} kcal per kg of dry mix`, 'reach')}${row('Nitrogen', `${(result.nPercent * 10).toFixed(1)} g per kg of dry mix`, 'n')}</div>`,
    table: twinTable('What each ingredient brings, per kilogram of dry mix', ['Ingredient', 'Role', 'Reachable energy', 'Nitrogen'],
      result.sources.map(part => [escape(part.name), roleWords[part.role], `${num(part.reach * perKg)} kcal (${pct(part.reachShare)})`, `${(part.n * perKg).toFixed(1)} g (${pct(part.nShare)})`]))
  });
}

/* ---------- Contamination is a race: yield against pressure ---------- */
// points: [{ key, number, name, recipe, pressure, yield, yieldLow, yieldHigh, band, current }]
export function racePlot({ points, bands, speciesName }, { width = 640 } = {}) {
  const W = Math.max(280, Math.round(width));
  const narrow = W < 500;
  const m = { l: narrow ? 52 : 56, r: 14, t: 34, b: 46 };
  const H = narrow ? 300 : 330;
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const pressures = points.map(point => Math.max(point.pressure, 1));
  const lo = Math.min(10, 10 ** Math.floor(Math.log10(Math.min(...pressures) / 1.2)));
  const hi = Math.max(10000, 10 ** Math.ceil(Math.log10(Math.max(...pressures) * 1.2)));
  const lx = value => m.l + pw * (Math.log10(clamp(value, lo, hi)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
  const yMax = niceCeil(Math.max(1000, ...points.map(point => point.current ? point.yieldHigh : point.yield)) * 1.05);
  const y = value => m.t + ph * (1 - value / yMax);
  const yStep = yMax <= 1000 ? 250 : yMax <= 2500 ? 500 : 1000;

  let edge = lo;
  const zones = bands.map((band, i) => {
    const from = edge, to = Math.min(hi, band.below);
    edge = to;
    if (to <= from) return '';
    const x0 = lx(from), x1 = lx(to), wide = x1 - x0;
    const showText = 16 + textWidth(band.label, 11) <= wide - 4;
    const cx = (x0 + x1) / 2, labelW = showText ? 16 + textWidth(band.label, 11) : 12;
    return `<rect class="en-zone en-zone-${band.id}" x="${f(x0)}" y="${m.t}" width="${f(wide)}" height="${ph}"/>
      ${bandGlyph(band.id, cx - labelW / 2, m.t - 22, 12)}${showText ? `<text class="en-zone-label" x="${f(cx - labelW / 2 + 16)}" y="${m.t - 12}">${band.label}</text>` : ''}`;
  }).join('');
  const yTicks = Array.from({ length: Math.floor(yMax / yStep) + 1 }, (_, i) => i * yStep);
  const xTicks = [10, 30, 100, 300, 1000, 3000, 10000, 30000, 100000].filter(t => t >= lo && t <= hi && (!narrow || Math.log10(t) % 1 === 0));
  const grid = yTicks.map(t => `<line class="en-gridline" x1="${m.l}" x2="${W - m.r}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="en-tick" x="${m.l - 6}" y="${f(y(t) + 4)}" text-anchor="end">${num(t)}</text>`).join('') +
    xTicks.map(t => `<line class="en-tickmark" x1="${f(lx(t))}" x2="${f(lx(t))}" y1="${m.t + ph}" y2="${m.t + ph + 4}"/><text class="en-tick" x="${f(lx(t))}" y="${m.t + ph + 16}" text-anchor="middle">${t >= 10000 ? num(t / 1000) + 'K' : num(t)}</text>`).join('');
  const axes = `<line class="en-baseline" x1="${m.l}" x2="${W - m.r}" y1="${m.t + ph}" y2="${m.t + ph}"/>
    <text class="en-axis-title" x="${f(m.l + pw / 2)}" y="${H - 6}" text-anchor="middle">Contamination pressure, a relative index (log scale)</text>
    <text class="en-axis-title" transform="translate(12,${f(m.t + ph / 2)}) rotate(-90)" text-anchor="middle">Yield, g per kg dry bulk</text>`;

  // Labels: the current recipe by name, the rest by number; each tries right, left, above and below its dot,
  // and takes the first spot that covers no other label, dot or the current recipe's whisker.
  const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const placed = points.map(point => {
    const cx = lx(point.pressure), cy = y(point.yield), r = point.current ? 7.5 : 6;
    return { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r };
  });
  for (const point of points.filter(item => item.current)) {
    placed.push({ x: lx(point.pressure) - 1.5, y: y(point.yieldHigh), w: 3, h: y(point.yieldLow) - y(point.yieldHigh) });
  }
  const free = box => box.x >= m.l && box.x + box.w <= W - m.r + 2 && box.y >= m.t && box.y + box.h <= m.t + ph &&
    !placed.some(other => overlaps(box, other));
  const order = [...points].sort((a, b) => (b.current ? 1 : 0) - (a.current ? 1 : 0));
  const labels = order.map(point => {
    const cx = lx(point.pressure), cy = y(point.yield);
    const text = point.current ? point.label : String(point.number);
    const size = point.current ? 12 : 11, w = textWidth(text, size) + 2, h = size + 2, gap = point.current ? 10 : 8;
    const options = [[cx + gap, cy - h / 2], [cx - gap - w, cy - h / 2], [cx - w / 2, cy - gap - h], [cx - w / 2, cy + gap]];
    const spot = options.map(([bx, by]) => ({ x: bx, y: by, w, h })).find(free) ?? { x: cx + gap, y: cy - h / 2, w, h };
    placed.push(spot);
    return `<text class="${point.current ? 'en-dot-label is-current' : 'en-dot-label'}" x="${f(spot.x + 1)}" y="${f(spot.y + h - 3)}">${escape(text)}</text>`;
  }).join('');

  const dots = order.slice().reverse().map(point => {
    const cx = lx(point.pressure), cy = y(point.yield);
    const whisker = point.current ? `<line class="en-whisker" x1="${f(cx)}" x2="${f(cx)}" y1="${f(y(point.yieldHigh))}" y2="${f(y(point.yieldLow))}"/>` : '';
    return `${whisker}<circle class="en-dot ${point.current ? 'is-current' : 'is-other'}" cx="${f(cx)}" cy="${f(cy)}" r="${point.current ? 6.5 : 5}"/>`;
  }).join('');
  const hits = order.map(point => `<circle class="en-hit" cx="${f(lx(point.pressure))}" cy="${f(y(point.yield))}" r="12" ${tip([
    `${num(point.yield)} g per kg · pressure ${num(point.pressure)}`, point.current ? `${point.label} (shown in the explorer)` : `${point.number}. ${point.name}`,
    point.recipe, `${point.band.label} pressure${point.current ? ` · yield about ${num(point.yieldLow)}–${num(point.yieldHigh)} g` : ''}`])}/>`).join('');
  const label = `Modeled yield against contamination pressure for ${speciesName}, one dot per recipe. ` +
    order.map(point => `${point.current ? point.label : point.name}: ${num(point.yield)} g per kg, pressure ${num(point.pressure)} (${point.band.label.toLowerCase()})`).join('; ') + '.';
  return svg(W, H, label, zones + grid + axes + dots + labels + hits);
}

export function raceFigure({ points, bands, speciesName }, { width = 640 } = {}) {
  const key = `<ol class="en-keylist" aria-label="Recipes by number">${points.filter(point => point.number).map(point =>
    `<li${point.current ? ' class="is-current"' : ''}><b>${point.number}</b>${escape(point.name)}<span>${escape(point.recipe)}</span></li>`).join('')}</ol>`;
  return figure({
    id: 'en-fig-race', key: 'race', className: 'en-race',
    title: `Yield against contamination pressure, for ${speciesName.toLowerCase()}`,
    subtitle: 'Each dot is a recipe under its usual treatment and spawn rate. The line through the explorer’s recipe spans its yield band. Modeled.',
    legendHtml: legend([['en-k-current', 'The recipe in the explorer, by name', 'dot'], ['en-k-other', 'Other recipes, by number', 'dot'],
      ...bands.map((band, i) => [`en-zone-key en-zone-${band.id}`, `${bandIcon(band.id)}${band.label} <small>${bandRange(bands, i)}</small>`])], 'Recipes and pressure bands'),
    plot: racePlot({ points, bands, speciesName }, { width }),
    after: key,
    table: twinTable(`Yield and pressure by recipe, for ${speciesName.toLowerCase()}`, ['Recipe', 'Treatment and spawn', 'Yield, g per kg dry bulk', 'Pressure', 'Days'],
      points.map(point => [`${point.number ? point.number + '. ' : ''}${escape(point.current ? point.label : point.name)}`, escape(point.recipe), `${num(point.yield)} (${num(point.yieldLow)}–${num(point.yieldHigh)})`, `${num(point.pressure)}, ${point.band.label.toLowerCase()}`, num(point.days)]))
  });
}

/* ---------- Pressure for every species and recipe ---------- */
// grid: [{ preset, recipe, cells: [{ species, pressure, band, yield, used }] }]; speciesList: [{ id, name, short }]
export function gridFigure(grid, speciesList, bands) {
  const head = `<tr><th scope="col">Recipe</th>${speciesList.map(sp => `<th scope="col">${escape(sp.short)}</th>`).join('')}</tr>`;
  const rows = grid.map(row => `<tr><th scope="row">${escape(row.preset.name)}<small>${escape(row.recipe)}</small></th>${row.cells.map((cell, i) =>
    `<td class="en-cell en-k-p${cell.band.index}" ${tip([`Pressure ${num(cell.pressure)} · ${cell.band.label.toLowerCase()}`, `${speciesList[i].name} on ${row.preset.name.toLowerCase()}`, `Yield about ${num(cell.yield)} g per kg`, cell.used ? 'Growers use this pairing' : ''])}>
      <span class="en-cell-value">${num(cell.pressure)}</span>${cell.used ? '<span class="en-used" aria-hidden="true">✓</span>' : ''}<span class="visually-hidden">, ${cell.band.label.toLowerCase()}${cell.used ? ', growers use this pairing' : ''}</span></td>`).join('')}</tr>`).join('');
  return `<figure class="en-chart en-grid-figure" id="en-fig-grid">
    <figcaption class="en-chart-head"><strong>Pressure for every species and recipe</strong><span>Darker is more pressure. A check marks a pairing growers use. Modeled; the index is relative, not a probability.</span></figcaption>
    ${legend([...bands.map((band, i) => [`en-k-p${i}`, `${band.label} <small>${bandRange(bands, i)}</small>`]), ['en-used-key', 'Growers use it', 'check']], 'Pressure steps')}
    <div class="table-wrap en-grid-wrap" tabindex="0" role="region" aria-label="Pressure for every species and recipe" data-en-nav data-en-cols="${speciesList.length}"><table class="en-grid"><caption class="visually-hidden">Contamination pressure index by recipe and species</caption><thead>${head}</thead><tbody>${rows}</tbody></table></div>
    <div class="en-tip" aria-hidden="true" hidden></div>
    <p class="visually-hidden" aria-live="polite" data-en-live></p>
    <details class="en-twin"><summary>Show as a table</summary>${twinTable('Pressure, band and yield by recipe and species', ['Recipe', ...speciesList.map(sp => escape(sp.name))],
      grid.map(row => [escape(row.preset.name), ...row.cells.map(cell => `${num(cell.pressure)}, ${cell.band.label.toLowerCase()}; ${num(cell.yield)} g per kg${cell.used ? '; growers use it' : ''}`)]))}</details>
  </figure>`;
}

/* ---------- Grain spawn: small multiples on one spawn-rate axis ---------- */
// series: [{ id, name, cls, points: [{ spawn, yield, days, grainNShare }] }]; current: the form's spawn rate.
const spawnMetrics = [
  ['yield', 'Yield per kg of dry bulk', value => `${num(value)} g`, value => num(value)],
  ['days', 'Days to colonize', value => `about ${num(value)} days`, value => num(value)],
  ['grainNShare', 'Grain’s share of the nitrogen', value => pct(value), value => pct(value)]
];
const sameCurve = (series, key) => series.every(item => item.points.every((point, i) => Math.abs(point[key] - series[0].points[i][key]) < 1e-9));
// When every substrate gives the same curve (days to colonize depend only on species and spawn), one line stands for all.
const everyLine = { name: 'Every substrate', short: 'All three', cls: 'en-k-all' };

export function spawnPlot({ series, current }, { width = 640 } = {}) {
  const W = Math.max(280, Math.round(width));
  const narrow = W < 500;
  // The right margin holds the end labels: the longest one, plus its key line.
  const endNames = [...series, everyLine].map(item => narrow ? item.short ?? item.name : item.name);
  const m = { l: 46, r: Math.ceil(Math.max(...endNames.map(name => textWidth(name, 12)))) + 26 }, panelH = 118, gapH = 46, axisH = 40, top = 22;
  const H = top + spawnMetrics.length * panelH + (spawnMetrics.length - 1) * gapH + axisH;
  const rates = series[0].points.map(point => point.spawn);
  const sMin = rates[0], sMax = rates.at(-1);
  const x = spawn => m.l + (W - m.l - m.r) * (spawn - sMin) / (sMax - sMin);
  const xTicks = [0.01, 0.1, 0.2, 0.3, 0.4, 0.5].filter(t => t >= sMin - 1e-9 && t <= sMax + 1e-9);
  let body = '';
  const panels = spawnMetrics.map(([key, title, , tick], p) => {
    const y0 = top + p * (panelH + gapH), y1 = y0 + panelH;
    const merged = sameCurve(series, key);
    const lines = merged ? [{ ...series[0], ...everyLine }] : series;
    const max = key === 'grainNShare' ? 1 : niceCeil(Math.max(...lines.flatMap(item => item.points.map(point => point[key]))) * 1.05);
    const y = value => y1 - (y1 - y0) * value / max;
    const gridHtml = [0, max / 2, max].map(t => `<line class="en-gridline" x1="${m.l}" x2="${W - m.r}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="en-tick" x="${m.l - 6}" y="${f(y(t) + 4)}" text-anchor="end">${tick(t)}</text>`).join('');
    const paths = lines.map(item => `<path class="en-line ${item.cls}" d="${item.points.map((point, i) => `${i ? 'L' : 'M'}${f(x(point.spawn))},${f(y(point[key]))}`).join('')}"/>`).join('');
    // End labels, nudged apart so they never stack on each other.
    const ends = lines.map(item => ({ item, y: y(item.points.at(-1)[key]) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 13);
    const overflow = ends.length ? ends.at(-1).y - (y1 + 4) : 0;
    if (overflow > 0) ends.forEach(end => { end.y -= overflow; });
    const endLabels = ends.map(({ item, y: ly }) => `<line class="en-line-key ${item.cls}" x1="${W - m.r + 6}" x2="${W - m.r + 16}" y1="${f(ly)}" y2="${f(ly)}"/><text class="en-end-label" x="${W - m.r + 20}" y="${f(ly + 4)}">${escape(narrow ? item.short ?? item.name : item.name)}</text>`).join('');
    const marks = current ? lines.map(item => {
      const point = item.points.reduce((best, candidate) => Math.abs(candidate.spawn - current) < Math.abs(best.spawn - current) ? candidate : best);
      return `<circle class="en-now-dot ${item.cls}" cx="${f(x(current))}" cy="${f(y(point[key]))}" r="4"/>`;
    }).join('') : '';
    body += `<text class="en-panel-title" x="${m.l}" y="${f(y0 - 8)}">${title}</text>${gridHtml}${paths}${marks}${endLabels}`;
    return { key, y0, y1 };
  });
  const bottom = panels.at(-1).y1;
  // The axis title centers on the plot but slides over when the end-label margin would push it off the left edge.
  const axisTitle = 'Spawn rate, wet grain as a share of the hydrated bulk';
  const half = Math.min(textWidth(axisTitle, 11), W - 4) / 2;
  const axisX = clamp((m.l + W - m.r) / 2, half + 2, W - half - 2);
  // "N% here" sits at the top of its line unless it would run into the first panel's title; then it takes
  // the axis row and the tick labels it covers step aside.
  const nowText = current ? `${pct(current)} here` : '';
  const nowW = textWidth(nowText, 11) + 4;
  const nowEnd = current && x(current) > W - m.r - 70;
  const nowLeft = current ? (nowEnd ? x(current) - 4 - nowW : x(current) + 4) : 0;
  const titleEnd = m.l + textWidth(spawnMetrics[0][1], 12) * 1.08 + 6;
  const nowAtAxis = current && nowLeft < titleEnd;
  const nowX = clamp(x(current), m.l + nowW / 2 - 6, W - m.r + 6 - nowW / 2);
  const covered = t => nowAtAxis && Math.abs(x(t) - nowX) < (nowW + textWidth(pct(t), 11)) / 2 + 4;
  const axis = xTicks.map(t => `<line class="en-tickmark" x1="${f(x(t))}" x2="${f(x(t))}" y1="${bottom}" y2="${bottom + 4}"/>${covered(t) ? '' : `<text class="en-tick" x="${f(x(t))}" y="${bottom + 16}" text-anchor="middle">${pct(t)}</text>`}`).join('') +
    `<line class="en-baseline" x1="${m.l}" x2="${W - m.r}" y1="${bottom}" y2="${bottom}"/><text class="en-axis-title" x="${f(axisX)}" y="${H - 6}" text-anchor="middle">${axisTitle}</text>`;
  const nowLabel = !current ? '' : nowAtAxis
    ? `<text class="en-now-label" x="${f(nowX)}" y="${bottom + 16}" text-anchor="middle">${nowText}</text>`
    : `<text class="en-now-label" x="${f(nowEnd ? x(current) - 4 : x(current) + 4)}" y="${top - 9}" text-anchor="${nowEnd ? 'end' : 'start'}">${nowText}</text>`;
  // One segment per panel, so the line never runs through the panel titles in the gaps.
  const now = current ? panels.map((panel, p) => `<line class="en-now" x1="${f(x(current))}" x2="${f(x(current))}" y1="${p === 0 && !nowAtAxis ? top - 6 : panel.y0}" y2="${p === panels.length - 1 && nowAtAxis ? bottom + 4 : panel.y1}"/>`).join('') + nowLabel : '';
  const cross = `<line class="en-cross" x1="0" x2="0" y1="${top - 6}" y2="${bottom}" visibility="hidden"/>`;
  // The crosshair reads every series at the nearest spawn rate; the page script moves it.
  const rows = rates.map((spawn, i) => [`${pct(spawn)} spawn`, ...spawnMetrics.map(([key, title, format]) => {
    const merged = sameCurve(series, key);
    return `${title}: ${merged ? format(series[0].points[i][key]) + ' on every substrate' : series.map(item => `${item.name} ${format(item.points[i][key])}`).join(' · ')}`;
  })]);
  const cross0 = { x0: f(x(sMin)), x1: f(x(sMax)), n: rates.length, rows };
  const label = `Three small charts against the spawn rate, ${pct(sMin)} to ${pct(sMax)}: yield per kg of dry bulk, days to colonize, and the grain’s share of the nitrogen, for ${series.map(item => item.name.toLowerCase()).join(', ')}. ` +
    spawnMetrics.map(([key, title, format]) => `${title} at ${pct(sMin)}: ${series.map(item => `${item.name} ${format(item.points[0][key])}`).join(', ')}; at ${pct(sMax)}: ${series.map(item => `${item.name} ${format(item.points.at(-1)[key])}`).join(', ')}`).join('. ') + '.';
  return svg(W, H, label, body + axis + now + cross, ` data-en-cross="${escape(JSON.stringify(cross0))}"`);
}

export function spawnFigure({ series, current, speciesName }, { width = 640 } = {}) {
  const at = [0.05, 0.1, 0.2, 0.3, 0.5];
  return figure({
    id: 'en-fig-spawn', key: 'spawn',
    title: `What more grain spawn does, for ${speciesName.toLowerCase()}`,
    subtitle: 'Three substrates under their usual treatment, from 1% to 50% spawn. Move along a chart to read every line. Modeled.',
    legendHtml: legend(series.map(item => [item.cls, `${escape(item.name)} <small>${escape(item.treatment)}</small>`, 'line']), 'Substrates'),
    plot: spawnPlot({ series, current }, { width }),
    table: twinTable(`Spawn rate and the model, for ${speciesName.toLowerCase()}`, ['Substrate and spawn', 'Yield, g per kg dry bulk', 'Days to colonize', 'Grain’s share of the nitrogen'],
      series.flatMap(item => at.map(spawn => {
        const point = item.points.find(candidate => Math.abs(candidate.spawn - spawn) < 1e-9);
        return point ? [`${escape(item.name)}, ${pct(spawn)}`, num(point.yield), num(point.days), pct(point.grainNShare)] : null;
      }).filter(Boolean)))
  });
}

/* ---------- Evidence for one species: reported results by substrate family, over the model's band ---------- */
// rows: [{ id, name, short, model: { be, beLow, beHigh, recipe } or null, dots: [{ be, tip, label }] }]. A family
// with no model recipe has no band, only its dots.
export function evidencePlot({ rows }, { width = 640 } = {}) {
  const W = Math.max(280, Math.round(width));
  const narrow = W < 500;
  const nameOf = row => (narrow ? row.short : row.name);
  const labelW = Math.min(Math.round(W * 0.4), Math.ceil(Math.max(...rows.map(row => textWidth(nameOf(row), 12)))) + 14);
  const right = 16, top = 6, rowH = 36, axisH = 38;
  const H = top + rows.length * rowH + axisH;
  const max = niceCeil(Math.max(100, ...rows.flatMap(row => [row.model?.beHigh ?? 0, ...row.dots.map(dot => dot.be)])) * 1.05);
  const x = value => labelW + (W - labelW - right) * clamp(value, 0, max) / max;
  const step = max <= 100 ? 25 : max <= 250 ? 50 : 100;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const bottom = top + rows.length * rowH;
  const grid = ticks.map(t => `<line class="en-gridline" x1="${f(x(t))}" x2="${f(x(t))}" y1="${top}" y2="${bottom}"/><text class="en-tick" x="${f(x(t))}" y="${bottom + 15}" text-anchor="middle">${t}%</text>`).join('');
  const body = rows.map((row, i) => {
    const cy = top + i * rowH + rowH / 2;
    const band = row.model ? `<rect class="en-model-band" x="${f(x(row.model.beLow))}" y="${f(cy - 7)}" width="${f(Math.max(x(row.model.beHigh) - x(row.model.beLow), 2))}" height="14" rx="3"/>
      <line class="en-model-mid" x1="${f(x(row.model.be))}" x2="${f(x(row.model.be))}" y1="${f(cy - 9)}" y2="${f(cy + 9)}"/>` : '';
    const placed = [];
    const dots = row.dots.map(dot => {
      const cx = x(dot.be);
      const near = placed.filter(other => Math.abs(other - cx) < 10).length;
      placed.push(cx);
      const dy = near ? (near % 2 ? -7 : 7) * Math.ceil(near / 2) : 0;
      return `<circle class="en-dot is-evidence" cx="${f(cx)}" cy="${f(cy + dy)}" r="5"/><circle class="en-hit" cx="${f(cx)}" cy="${f(cy + dy)}" r="12" ${tip(dot.tip)}/>`;
    }).join('');
    const bandHit = row.model ? `<rect class="en-hit" x="${f(x(row.model.beLow))}" y="${f(cy - 9)}" width="${f(Math.max(x(row.model.beHigh) - x(row.model.beLow), 8))}" height="18" ${tip([`Model ${num(row.model.be)}% (${num(row.model.beLow)}–${num(row.model.beHigh)}%)`, row.name, row.model.recipe])}/>` : '';
    return `<text class="en-label" x="${labelW - 8}" y="${f(cy + 4)}" text-anchor="end">${escape(nameOf(row))}</text>${band}${bandHit}${dots}`;
  }).join('');
  const axisText = narrow ? 'Biological efficiency' : 'Biological efficiency: fresh mushrooms as a share of dry substrate';
  const axis = `<text class="en-axis-title" x="${f((labelW + W - right) / 2)}" y="${H - 4}" text-anchor="middle">${axisText}</text>`;
  const count = rows.reduce((total, row) => total + row.dots.length, 0);
  const label = `Reported biological efficiency by substrate family, ${count} results, over the model’s band. ` +
    rows.map(row => `${row.name}: ${row.model ? `model ${num(row.model.beLow)} to ${num(row.model.beHigh)}%` : 'no model band'}${row.dots.length ? `, reported ${row.dots.map(dot => reported(dot.be) + '%').join(', ')}` : ', no reports'}`).join('; ') + '.';
  return svg(W, H, label, grid + body + axis);
}

export function evidenceFigure({ rows, speciesName }, { width = 640 } = {}) {
  const count = rows.reduce((total, row) => total + row.dots.length, 0);
  return figure({
    id: 'en-fig-strip', key: 'strip',
    title: `What studies and growers report for ${speciesName.toLowerCase()}`,
    subtitle: 'Each dot is one reported result; the shaded band is the model’s yield band for that substrate family, with a tick at its middle. Results counted per wet substrate are left off.',
    legendHtml: legend([['en-k-evidence', 'A reported result', 'dot'], ['en-k-model', 'The model’s band', 'band']], 'Evidence and model'),
    plot: evidencePlot({ rows }, { width }),
    after: count ? '' : `<p class="help en-empty">No results reported for this mushroom yet. The bands show the model alone.</p>`,
    table: twinTable(`Reported and modeled biological efficiency, for ${speciesName.toLowerCase()}`, ['Substrate family', 'Model, %', 'Reported, %'],
      rows.map(row => [escape(row.name), row.model ? `${num(row.model.be)} (${num(row.model.beLow)}–${num(row.model.beHigh)})` : 'No model recipe', row.dots.length ? row.dots.map(dot => `${reported(dot.be)} (${escape(dot.label)})`).join('; ') : 'None reported']))
  });
}

/* ---------- Observed against modeled ---------- */
// points: [{ modeled, observed, tip }]; empty: what to say in place of the axes when there are no points.
export function observedPlot({ points, empty = 'No results to show.' }, { width = 640 } = {}) {
  if (!points.length) return `<p class="en-empty-plot">${escape(empty)}</p>`;
  const W = Math.max(280, Math.round(Math.min(width, 640)));
  const m = { l: 50, r: 16, t: 14, b: 46 };
  const H = Math.round(Math.min(W, 420) * 0.82);
  const pw = W - m.l - m.r, ph = H - m.t - m.b;
  const max = niceCeil(Math.max(150, ...points.flatMap(point => [point.modeled, point.observed])) * 1.05);
  const x = value => m.l + pw * clamp(value, 0, max) / max, y = value => m.t + ph * (1 - clamp(value, 0, max) / max);
  const step = max <= 200 ? 50 : 100;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const grid = ticks.map(t => `<line class="en-gridline" x1="${m.l}" x2="${W - m.r}" y1="${f(y(t))}" y2="${f(y(t))}"/><text class="en-tick" x="${m.l - 6}" y="${f(y(t) + 4)}" text-anchor="end">${t}%</text><text class="en-tick" x="${f(x(t))}" y="${m.t + ph + 16}" text-anchor="middle">${t}%</text>`).join('');
  // Between reported = 0.7 × modeled and 1.3 × modeled, clipped to the plot.
  const band = `<polygon class="en-model-band" points="${f(x(0))},${f(y(0))} ${f(x(max / 1.3))},${f(y(max))} ${f(x(max))},${f(y(max))} ${f(x(max))},${f(y(max * 0.7))}"/>`;
  const diagonal = `<line class="en-ref" x1="${f(x(0))}" y1="${f(y(0))}" x2="${f(x(max))}" y2="${f(y(max))}"/>`;
  const dots = points.map(point => `<circle class="en-dot is-evidence" cx="${f(x(point.modeled))}" cy="${f(y(point.observed))}" r="5"/>`).join('') +
    points.map(point => `<circle class="en-hit" cx="${f(x(point.modeled))}" cy="${f(y(point.observed))}" r="12" ${tip(point.tip)}/>`).join('');
  const axes = `<line class="en-baseline" x1="${m.l}" x2="${W - m.r}" y1="${m.t + ph}" y2="${m.t + ph}"/>
    <text class="en-axis-title" x="${f(m.l + pw / 2)}" y="${H - 6}" text-anchor="middle">Modeled biological efficiency</text>
    <text class="en-axis-title" transform="translate(12,${f(m.t + ph / 2)}) rotate(-90)" text-anchor="middle">Reported</text>`;
  const label = `Reported against modeled biological efficiency for ${points.length} ${points.length === 1 ? 'result' : 'results'}; dots on the diagonal match the model.`;
  return svg(W, H, label, band + grid + diagonal + axes + dots);
}

export function observedFigure({ points, rows, empty = 'No results to show.' }, { width = 640 } = {}) {
  return figure({
    id: 'en-fig-observed', key: 'observed', className: 'en-observed',
    title: 'Reported against modeled',
    subtitle: 'Each dot is one result. On the diagonal the model matches; the shaded wedge is the model’s ±30% band.',
    legendHtml: points.length ? legend([['en-k-evidence', 'A reported result', 'dot'], ['en-k-model', 'Within the model’s band', 'band'], ['en-k-ref', 'Reported equals modeled', 'line']], 'Observed and modeled') : '',
    plot: observedPlot({ points, empty }, { width }),
    table: twinTable('Reported and modeled biological efficiency', ['Result', 'Reported, %', 'Modeled, %'],
      rows.length ? rows.map(row => [escape(row.label), reported(row.observed), num(row.modeled)]) : [[escape(empty), '—', '—']])
  });
}

/* ---------- Your buckets: the model beside the handbook's targets and your harvests ---------- */
// rows: [{ name, target: [low, high], model: { low, mid, high }, mine: [{ value, tip }] }], all in g per kg dry pellets.
export function bucketPlot({ rows }, { width = 640 } = {}) {
  const W = Math.max(280, Math.round(width));
  const narrow = W < 500;
  const nameOf = row => (narrow && row.short ? row.short : row.name);
  // The label column fits the longest name, so no name runs past the plot's left edge.
  const labelW = Math.min(Math.round(W * 0.4), Math.ceil(Math.max(...rows.map(row => textWidth(nameOf(row), 12)))) + 14);
  const right = 18, top = 8, rowH = 52, axisH = 38;
  const H = top + rows.length * rowH + axisH;
  const max = niceCeil(Math.max(1000, ...rows.flatMap(row => [row.target[1], row.model.high, ...row.mine.map(item => item.value)])) * 1.05);
  const x = value => labelW + (W - labelW - right) * clamp(value, 0, max) / max;
  const step = max <= 1000 ? 250 : max <= 2000 ? 500 : 1000;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const bottom = top + rows.length * rowH;
  const grid = ticks.map(t => `<line class="en-gridline" x1="${f(x(t))}" x2="${f(x(t))}" y1="${top}" y2="${bottom}"/><text class="en-tick" x="${f(x(t))}" y="${bottom + 15}" text-anchor="middle">${num(t)}</text>`).join('');
  const body = rows.map((row, i) => {
    const cy = top + i * rowH + rowH / 2;
    const target = `<rect class="en-target" x="${f(x(row.target[0]))}" y="${f(cy - 13)}" width="${f(x(row.target[1]) - x(row.target[0]))}" height="26" rx="4"/>`;
    const model = `<line class="en-model-range" x1="${f(x(row.model.low))}" x2="${f(x(row.model.high))}" y1="${f(cy)}" y2="${f(cy)}"/><circle class="en-dot is-model" cx="${f(x(row.model.mid))}" cy="${f(cy)}" r="5.5"/>`;
    const mine = row.mine.map((item, k) => {
      const cx = x(item.value), cyy = cy + (k % 2 ? -7 : 7) * Math.min(1, k);
      return `<path class="en-mine" d="M${f(cx)},${f(cyy - 6)}l6,6l-6,6l-6,-6z"/><circle class="en-hit" cx="${f(cx)}" cy="${f(cyy)}" r="12" ${tip(item.tip)}/>`;
    }).join('');
    const hits = `<rect class="en-hit" x="${f(x(row.target[0]))}" y="${f(cy - 13)}" width="${f(x(row.target[1]) - x(row.target[0]))}" height="26" ${tip([`${num(row.target[0])}–${num(row.target[1])} g per kg`, `${row.name}: the handbook’s planning target`])}/>` +
      `<circle class="en-hit" cx="${f(x(row.model.mid))}" cy="${f(cy)}" r="12" ${tip([`${num(row.model.mid)} g per kg (${num(row.model.low)}–${num(row.model.high)})`, `${row.name}: modeled`])}/>`;
    return `<text class="en-label" x="${labelW - 8}" y="${f(cy + 4)}" text-anchor="end">${escape(nameOf(row))}</text>${target}${model}${hits}${mine}`;
  }).join('');
  const axis = `<text class="en-axis-title" x="${f((labelW + W - right) / 2)}" y="${H - 4}" text-anchor="middle">Fresh mushrooms, g per kg of dry pellets</text>`;
  const label = 'The handbook buckets: planning target, modeled yield and your harvests, in grams per kilogram of dry pellets. ' +
    rows.map(row => `${row.name}: target ${num(row.target[0])} to ${num(row.target[1])}, model ${num(row.model.mid)} (${num(row.model.low)} to ${num(row.model.high)})${row.mine.length ? `, yours ${row.mine.map(item => num(item.value)).join(', ')}` : ''}`).join('; ') + '.';
  return svg(W, H, label, grid + body + axis);
}

export function bucketFigure({ rows }, { width = 640 } = {}) {
  return figure({
    id: 'en-fig-buckets', key: 'buckets',
    title: 'Your handbook buckets in the model',
    subtitle: 'Grams of fresh mushrooms per kilogram of dry pellets, over every flush. The target is the handbook’s plan for a successful bucket.',
    legendHtml: legend([['en-k-target', 'Handbook planning target', 'band'], ['en-k-modeled', 'Modeled, with its band', 'dot'], ['en-k-mine', 'Your buckets, from the grow planner', 'diamond']], 'Targets, model and your harvests'),
    plot: bucketPlot({ rows }, { width }),
    table: twinTable('Handbook buckets: target, model and your harvests, g per kg dry pellets', ['Bucket', 'Handbook target', 'Modeled', 'Yours'],
      rows.map(row => [escape(row.name), `${num(row.target[0])}–${num(row.target[1])}`, `${num(row.model.mid)} (${num(row.model.low)}–${num(row.model.high)})`, row.mine.length ? row.mine.map(item => `${num(item.value)} (${escape(item.label)})`).join('; ') : 'None weighed yet']))
  });
}
