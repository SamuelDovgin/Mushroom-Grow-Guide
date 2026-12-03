// The hydration plan and the measured soak worksheet share the mass balance in calc.js.
import { grainHydration, grainWeightGain } from './calc.js';
import { link } from './tools.js';

const ryeGain = Number(grainWeightGain(2100, 3631).toFixed(4));
const grains = {
  rye: ['Rye berries', ryeGain, 'Fungaia’s weighed rye batch. The video describes an overnight soak before correcting by weight.', 'fungaiaGrain'],
  oats: ['Whole oats', 80, 'Trial target. One grower recorded an 80.8% mass gain after 14 hours.', 'grainSoakTest'],
  wheat: ['Wheat berries', 73, 'Trial target. One grower measured 54.0% at 14 hours and 63.1% at 24 hours.', 'grainSoakTest'],
  millet: ['White millet', 60, 'Trial target. UF/IFAS describes about 12 hours of soaking for oyster spawn and cautions that longer soaking can lead to fermentation.', 'ufSpawn'],
  sorghum: ['Sorghum / milo', 65, 'Trial target. UF/IFAS lists sorghum as a spawn grain. Establish the soak time and target with your lot.', 'ufSpawn'],
  popcorn: ['Popcorn', 70, 'Trial target. If weighing a soak alone gives too little gain, compare a heated preparation on the same lot.'],
  custom: ['Other grain or blend', 73, 'Start with a measured reference batch from your own grain and replace the example target.']
};

const methods = {
  topup: ['Soak + measured water top-up', 'Keep the grain submerged as it expands. Drain consistently, then weigh the whole batch. Split the drained grain evenly before adding the measured water per jar.'],
  soak: ['Soak only, drain', 'Keep the grain submerged as it expands, then drain and weigh. Use the result to compare this soak with your target.'],
  simmer: ['Soak + simmer', 'After soaking and simmering, drain and let surface water evaporate before weighing. Record both soak and heating time.'],
  boil: ['Boil only', 'After heating, drain and let surface water evaporate before weighing. Record heating time and check for split kernels and clumping.'],
  direct: ['No soak, no boil (experimental)', 'The water figure is a planned addition to the starting grain. Check a pilot for pooled water and uneven hydration. Penn State’s direct-mix recipe uses an autoclave and its own flask formulation.']
};

const hours = [4, 8, 12, 16, 20, 24];
const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const fmt = number => decimal.format(number);
const mass = number => number > 0 && number < 0.05 ? 'less than 0.1 g' : fmt(number) + ' g';
const options = choices => Object.entries(choices).map(([value, [label]]) => `<option value="${value}">${label}</option>`).join('');
const copyControls = (id, label) => `<div class="form-actions grain-copy">
  <button class="small-button" type="button" data-grain-copy disabled>${label}</button>
  <span class="help" role="status" data-copy-status></span>
  <label class="field grain-copy-fallback" hidden>Copy this text manually
    <textarea rows="5" id="${id}" readonly></textarea>
  </label></div>`;

export function grainTools() {
  return `<section class="panel grow-calculator grain-calculator" id="calc-grain">
    <h2>Grain spawn hydration</h2>
    <p>Weigh grain before rinsing and again after draining to track how much water it gained. Use the calculator to plan a small blue oyster or lion’s mane trial and divide it evenly among jars.</p>
    <nav class="chips" aria-label="Grain spawn tools">
      <a class="chip" href="#calculators/grain-curve">Soak curve worksheet</a>
      <a class="chip" href="#calculators/grain-pressure">Instant Pot Pro guide</a>
    </nav>
    <form data-tool="grain-hydration" data-grain="rye">
      <div class="fields">
        <label>Grain <select name="grain" aria-describedby="grain-preset">${options(grains)}</select></label>
        <label>Preparation <select name="method" aria-describedby="grain-preparation">${options(methods)}</select></label>
        <label>Starting grain before rinsing (g) <input required type="number" name="start" min="0.1" max="1000000" step="any" value="250"></label>
        <label>Number of equal jars <input required type="number" name="jars" min="1" max="10000" step="1" value="1"></label>
        <label>Target gain (g water per 100 g starting grain) <input required type="number" name="gain" min="0" max="1000" step="any" value="${ryeGain}"></label>
        <label>Estimated starting moisture (%) <input required type="number" name="moisture" min="0" max="99.9" step="any" value="12" aria-describedby="grain-moisture-note"></label>
      </div>
      <p class="help" id="grain-preset"></p>
      <p class="help" id="grain-moisture-note">12% is an assumption for dry-looking grain as sold. Use a measured or supplier-reported wet-basis value if you have one.</p>
      <p class="help" id="grain-preparation"></p>
      <label class="inline"><input type="checkbox" name="gypsum"> Include gypsum at 1% of starting grain mass</label>
      <p class="help">Gypsum is optional and weighed separately. Plain grain and water simplify the first comparison.</p>
      <div class="result" data-output aria-live="polite"></div>
      <p class="help">For plain water, 1 g is approximately 1 mL.</p>
      <div class="grain-measurement" data-grain-measurement>
        <h3>After draining</h3>
        <p id="grain-drained-note" class="help">Tare the container and weigh the entire drained batch before adding gypsum or water. Use the same drain procedure for each batch.</p>
        <label class="field">Actual drained grain (g, optional) <input type="number" name="drained" min="0.1" max="10000000" step="any" aria-describedby="grain-drained-note"></label>
        <div class="result" data-grain-measured aria-live="polite"></div>
      </div>
      ${copyControls('grain-recipe-text', 'Copy recipe')}
    </form>
    <details class="grain-evidence">
      <summary>How the math works and where the targets come from</summary>
      <p>Fungaia weighed 2,100 g of starting rye and 3,631 g after soaking, heating and draining. The difference is 1,531 g, or 72.9048 g per 100 g starting rye, rounded for this calculator. The video used that weighed batch to set the target for a later soak-and-top-up batch. ${link('fungaiaGrain')}</p>
      <ul>
        <li>Target mass = starting mass + planned water gain.</li>
        <li>Estimated wet-basis moisture = (water already in starting grain + net water gain) ÷ total grain-and-water mass × 100.</li>
        <li>Top-up = target mass − drained mass, when the difference is positive. Measure water in grams, or use approximately 1 mL per gram.</li>
      </ul>
      <p>The estimate assumes negligible loss of grain solids and includes any surface water still on the kernels. It tells you nothing about how evenly water is distributed. Per-jar values assume an even split and leave vessel capacity for you to check by volume.</p>
      <p>For 250 g of rye at an assumed 12% starting moisture, trial gains of 65, 72.9048 and 80 g per 100 g give target masses of 412.5, 432.3 and 450 g and estimated moisture of 46.7%, 49.1% and 51.1%. These are comparison points for a pilot. The soak-only post measured one sample per grain, and UF/IFAS gives a millet soak time without a target weight gain. Penn State measures rye by volume in its autoclave recipe. ${['grainSoakTest', 'ufSpawn', 'psuGrainPrep'].map(link).join(' · ')}</p>
      <p>In a replicated lab study, <i>P. ostreatus</i> grew on oats, rye, wheat and barley prepared by soaking, boiling and autoclaving. It measured early growth in dishes. The study leaves soak-only targets, jar performance and lion’s mane hydration open. ${link('grainOysterStudy')}</p>
    </details>
  </section>
  <section class="panel grow-calculator grain-calculator" id="calc-grain-curve">
    <h2>Measure your own soak curve</h2>
    <p>Use separate equal-weight samples from the same lot. Keep water temperature, water-to-grain ratio and draining procedure consistent. Copy the data before leaving this page, and record the lot, temperature and drain time alongside it.</p>
    <form data-tool="grain-curve">
      <label class="field">Starting grain per sample (g) <input required type="number" name="sample" min="0.1" max="1000000" step="any" value="100"></label>
      <div class="table-wrap"><table class="oyster-table">
        <thead><tr><th scope="col">Soak time</th><th scope="col">Drained grain (g)</th><th scope="col">Mass gain</th></tr></thead>
        <tbody>${hours.map(hour => `<tr><th scope="row">${hour} hr</th>
          <td><input type="number" name="hour-${hour}" aria-label="Drained grain at ${hour} hours (g)" min="0.1" max="10000000" step="any"></td>
          <td data-gain-hour="${hour}">—</td></tr>`).join('')}</tbody>
      </table></div>
      <p class="help" data-output role="status"></p>
      <canvas width="720" height="340" class="grain-chart" data-grain-chart hidden aria-hidden="true"></canvas>
      ${copyControls('grain-curve-text', 'Copy experimental data')}
    </form>
  </section>
  <section class="panel grain-calculator" id="calc-grain-pressure">
    <h2>Instant Pot Pro 6-quart guide</h2>
    <p><strong>A three-hour High cycle is an unverified trial for grain jars.</strong> Fungaia used a 15 psi stovetop canner. The 6-quart Pro manual lists High at 10.2–11.6 psi. Swenson et al. reported indicator inactivation at 150 minutes in the 8-quart IP‑DUO80 water challenge, and Rubin et al. reported it on two runs at 150 minutes in the Ultra 60 and separately prepared diagnostic agar. Neither study measured heat penetration in grain jars. ${['ipmanual', 'ipstudy', 'ipagar'].map(link).join(' · ')}</p>
    <ul>
      <li>Check the exact model’s manual for loading, clearance and fill limits. Use a compatible rack and pressure-compatible jars with appropriately vented lids. Confirm the fit and leave room inside each jar for the grain to move when shaken.</li>
      <li>The manual lists 375 mL as the minimum thin liquid in the inner pot for ordinary pressure cooking. The water inside the jars is a separate measurement. The minimum alone gives no estimate of the reserve needed for a prolonged run.</li>
      <li>For a compatible grain trial, use full natural release. Leave the switch on Seal until the float valve drops. Once the jars have cooled fully, look through the glass for pooled water, clumps and burst kernels.</li>
      <li>Keep an unopened uninoculated control and record the jar size, load, hold time, appearance and later growth. Visible growth in the control flags a problem. A clear control has limited ability to detect contamination.</li>
    </ul>
    <p class="help"><a href="#starter-lab/pot">Bench and methods</a> · ${link('proManualIndex')}</p>
  </section>`;
}

function syncCopy(form, value = '') {
  const fallback = form.querySelector('textarea');
  fallback.value = value;
  fallback.closest('label').hidden = true;
  form.querySelector('[data-grain-copy]').disabled = !value;
  form.querySelector('[data-copy-status]').textContent = '';
}

export async function copyGrainTool(button) {
  const form = button.form;
  const field = form.querySelector('textarea');
  const status = form.querySelector('[data-copy-status]');
  try {
    await navigator.clipboard.writeText(field.value);
    status.textContent = 'Copied.';
  } catch {
    field.closest('label').hidden = false;
    field.focus();
    field.select();
    status.textContent = 'Use your device’s copy command to copy the selected text.';
  }
}

function measuredResult(plan, drained, method) {
  if (drained === null) return ['Enter the drained mass to compare it with your target.'];
  if (!plan.measured) return ['The drained mass is below the starting mass. Recheck the tare and look for missing grain.'];
  const { gain, moisture, drainedPerJar, balance, topUpPerJar } = plan.measured;
  const observation = `Drained grain per jar ${mass(drainedPerJar)}. Measured gain ${fmt(gain)}%. Estimated moisture now ${fmt(moisture)}%.`;
  if (!balance) return ['At the target within 0.05 g for the batch.', observation];
  if (balance < 0) return [`${mass(-balance)} above target for the batch. Add 0 g water.`, observation];
  if (method !== 'topup') return [`${mass(balance)} below target for the batch.`, observation];
  return [`Add ${mass(balance)} water total${balance === topUpPerJar ? '' : `, or ${mass(topUpPerJar)} per jar`}.`, observation];
}

function refreshHydration(form) {
  const { grain, method, start, jars, gain, moisture, gypsum, drained } = form.elements;
  if (form.dataset.grain !== grain.value) {
    gain.value = grains[grain.value][1];
    form.dataset.grain = grain.value;
  }
  const [, , presetNote, presetSource] = grains[grain.value];
  form.querySelector('#grain-preset').innerHTML = presetNote + (presetSource ? ' ' + link(presetSource) : '');
  const [methodName, prepNote] = methods[method.value];
  const direct = method.value === 'direct';
  form.querySelector('#grain-preparation').innerHTML = prepNote + (direct ? ' ' + link('psuGrainPrep') : '');
  drained.disabled = direct;
  form.querySelector('[data-grain-measurement]').hidden = direct;

  const output = form.querySelector('[data-output]');
  const measured = form.querySelector('[data-grain-measured]');
  if (![start, jars, gain, moisture].every(input => input.validity.valid)) {
    output.textContent = 'Enter a positive starting mass, a whole jar count, and values within the target and moisture ranges.';
    measured.textContent = '';
    syncCopy(form);
    return;
  }

  const drainedWeight = drained.disabled || (!drained.value && drained.validity.valid) ? null : drained.valueAsNumber;
  const plan = grainHydration({
    start: start.valueAsNumber, jars: jars.valueAsNumber, gain: gain.valueAsNumber,
    moisture: moisture.valueAsNumber, gypsum: gypsum.checked,
    drained: drained.validity.valid ? drainedWeight : null
  });
  const stats = [
    ['Target hydrated grain', mass(plan.target)],
    [direct ? 'Planned water addition' : 'Target water gain', mass(plan.added)],
    ['Estimated moisture at target', fmt(plan.moisture) + '%'],
    ['Target grain per jar', mass(plan.targetPerJar)]
  ];
  const portions = [`Starting grain per jar ${mass(plan.dryPerJar)}.`];
  if (direct) portions.push(`Planned water per jar ${mass(plan.added / jars.valueAsNumber)}.`);
  if (gypsum.checked) portions.push(`Gypsum ${mass(plan.gypsum)} total, ${mass(plan.gypsum / jars.valueAsNumber)} per jar.`);
  output.innerHTML = `<dl class="metrics">${stats.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <p>${portions.join(' ')}</p>`;

  const readingValid = direct || (drained.validity.valid && (drainedWeight === null || Boolean(plan.measured)));
  const reading = direct ? [] : drained.validity.valid
    ? measuredResult(plan, drainedWeight, method.value) : ['Enter a valid drained mass in grams.'];
  measured.innerHTML = reading.length === 2 ? `<strong>${reading[0]}</strong><p>${reading[1]}</p>` : reading[0] ?? '';
  syncCopy(form, readingValid ? [
    'Grain spawn hydration trial', grains[grain.value][0], methodName,
    `Starting grain ${mass(start.valueAsNumber)} across ${jars.value} equal jars`,
    `Target gain ${gain.value} g per 100 g · estimated starting moisture ${moisture.value}%`,
    ...stats.map(([label, value]) => `${label} — ${value}`), ...portions,
    ...(direct ? [] : [drainedWeight === null ? '' : `Measured drained batch ${mass(drainedWeight)}.`, ...reading]),
    prepNote, 'For cultivation trials. Grain sterilization in the Instant Pot Pro 6-quart has not been validated for this load.'
  ].filter(Boolean).join('\n') : '');
}

function drawCurve(canvas, points) {
  canvas.hidden = points.length === 0;
  if (canvas.hidden) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const colors = getComputedStyle(canvas);
  const line = colors.getPropertyValue('--line').trim();
  const forest = colors.getPropertyValue('--forest').trim();
  const peak = Math.max(...points.map(point => point.gain));
  const yStep = 10 ** Math.max(1, Math.floor(Math.log10(peak || 1)) - 1);
  const ceiling = Math.ceil(Math.max(yStep, peak) / (yStep * 4)) * yStep * 4;
  const left = 115, right = 680, top = 45, bottom = 270;
  const x = hour => left + (hour - hours[0]) / (hours.at(-1) - hours[0]) * (right - left);
  const y = gain => bottom - gain / ceiling * (bottom - top);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = '23px system-ui';
  ctx.fillStyle = forest;
  ctx.textAlign = 'left';
  ctx.fillText('Mass gain (%)', left, 28);
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i += 1) {
    const tick = ceiling * i / 4;
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, y(tick));
    ctx.lineTo(right, y(tick));
    ctx.stroke();
    ctx.fillText(compact.format(tick), left - 13, y(tick) + 8);
  }
  ctx.textAlign = 'center';
  hours.forEach(hour => ctx.fillText(String(hour), x(hour), 300));
  ctx.fillText('Soak time (hr)', (left + right) / 2, 333);

  ctx.beginPath();
  ctx.moveTo(x(points[0].hour), y(points[0].gain));
  points.slice(1).forEach(point => ctx.lineTo(x(point.hour), y(point.gain)));
  ctx.lineWidth = 4;
  ctx.strokeStyle = forest;
  ctx.stroke();
  for (const point of points) {
    ctx.beginPath();
    ctx.arc(x(point.hour), y(point.gain), 7, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function refreshCurve(form) {
  const start = form.elements.sample;
  const output = form.querySelector('[data-output]');
  const rows = hours.map(hour => {
    const input = form.elements[`hour-${hour}`];
    const present = input.value !== '' || input.validity.badInput;
    const valid = start.validity.valid && input.validity.valid && input.valueAsNumber >= start.valueAsNumber;
    const gain = valid ? grainWeightGain(start.valueAsNumber, input.valueAsNumber) : null;
    const invalid = present && !valid && start.validity.valid;
    form.querySelector(`[data-gain-hour="${hour}"]`).textContent = gain !== null ? fmt(gain) + '%' : invalid ? 'Check weight' : '—';
    return { hour, gain, invalid, weight: input.value };
  });
  const points = rows.filter(row => row.gain !== null);
  const invalid = rows.some(row => row.invalid);
  output.textContent = !start.validity.valid ? 'Enter a positive starting mass per sample.'
    : invalid ? 'Check each flagged weight. A drained sample should weigh at least as much as its starting grain.'
    : points.length ? `${points.length} of ${hours.length} time points measured. Mass gain is relative to starting grain.`
    : 'Enter drained weights to plot your measurements.';
  drawCurve(form.querySelector('[data-grain-chart]'), points);
  syncCopy(form, points.length > 0 && !invalid ? [
    'Grain soak curve', `Starting grain per sample (g)\t${start.value}`,
    'Grain / supplier / lot\t', 'Water temperature\t', 'Water-to-grain ratio\t', 'Drain time\t',
    'Soak time (hr)\tDrained grain (g)\tMass gain (%)',
    ...rows.map(({ hour, weight, gain }) => [hour, weight, gain === null ? '' : gain.toFixed(1)].join('\t'))
  ].join('\n') : '');
}

export function refreshGrainTool(form) {
  if (form.dataset.tool === 'grain-hydration') refreshHydration(form);
  else refreshCurve(form);
}
