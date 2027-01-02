// The grain drawer's chronological record and its one next action.
import { R } from './route.js';
import { escape } from './journal.js';
import { countdown, grainPrepActive, grainPrepCheck, grainPrepDue, grainPrepHydration, grainPrepLabels, localMoment, momentText } from './grain-prep.js';

const fmt = n => new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(n);
const mass = n => fmt(n) + ' g';
// Under the box for the cooker's water, a size to a line, as the numbers you would type.
const potHint = [['8-quart', R.pot.big], ['6-quart', R.pot]].map(([size, pot]) => `Instant Pot ${size}: ${pot.waterMl}`).join('<br>');
const deviceNames = { canner: '15 psi pressure canner', electric: 'Electric pressure cooker (trial)', other: 'Other pressure cooker' };
const field = (label, html, help = '') => `<label class="gp-field"><span>${label}</span>${html}${help ? '<small>' + help + '</small>' : ''}</label>`;
const num = (name, label, placeholder, min, max, step = 'any', help = '') => field(label, `<input type="number" name="${name}" required min="${min}" max="${max}" step="${step}" inputmode="decimal" placeholder="${placeholder}">`, help);
const when = (label, earlier) => field(label, `<input type="datetime-local" name="at" required value="${localMoment()}" min="${localMoment(earlier)}" max="${localMoment()}">`);
export const clockSpan = due => Number.isFinite(due) ? `<span class="gp-grain-clock" data-grain-due="${due}">${countdown(due)}</span>` : '';
const stat = ([label, value]) => `<div><dt>${label}</dt><dd>${escape(String(value))}</dd></div>`;

// "47.4% moisture is inside the 45–55% used for spawn grain", from R.grainJar's range.
const placed = (check, moisture) => `${fmt(moisture)}% moisture is ${{ enough: 'inside', dry: 'under', wet: 'over' }[check]} the ${R.grainJar.moistureMin}–${R.grainJar.moistureMax}% used for spawn grain`;

// Above the form that records the pressure cook: whether the drained grain is ready for it, and what to do when it isn't.
function readyToCook(check, { moisture, balance }, count) {
  // What brings the batch up to the calculator's target: 1 g of water is about 1 mL.
  const water = `${fmt(balance)} mL of water${count > 1 ? ` in all, ${fmt(balance / count)} mL to each` : ''}`;
  const [title, todo] = {
    enough: ['Hydrated enough to cook', 'It needs no more water. Check that the surface is dry and nothing has pooled, then go on to the pressure cook.'],
    dry: ['Too dry to cook yet', `Before the lids go on, add ${water}. That brings it up to the target.`],
    wet: ['Too wet to cook yet', 'Drain it longer, or spread it out until the surface is dry. Then undo the weigh-in and record the new weight.']
  }[check];
  return `<div class="callout gp-grain-check${check === 'enough' ? '' : ' warn'}"><p><strong>${title}</strong></p><p>${placed(check, moisture)}. ${todo}</p>
    <p class="help">${check === 'enough' && balance > 0 ? `Optional: ${water} would bring it up to the target. ` : ''}<a href="#calculators/grain-range">Where the range comes from</a></p></div>`;
}

export function grainPrepPanel(grow) {
  const prep = grow.grainPrep;
  if (!prep || !Object.hasOwn(grainPrepLabels, prep.phase)) return '';
  const active = grainPrepActive(grow), due = grainPrepDue(prep), hydration = grainPrepHydration(prep), measured = hydration.measured;
  const rows = [
    ['Dry rye', mass(prep.dryG)],
    ['Soak water', fmt(prep.soakWaterMl) + ' mL'],
    ['Target drained', mass(hydration.target)],
    ['Target moisture', fmt(hydration.moisture) + '% est.']
  ];
  const count = Number(grow.count) || 1;
  if (count > 1) rows.push(['Target per working container', mass(hydration.target / count)]);
  if (prep.drainedG != null) {
    rows.push(['Measured drained', mass(prep.drainedG)]);
    if (measured) rows.push(['Measured water gain', mass(prep.drainedG - prep.dryG) + ' (' + fmt(measured.gain) + '%)'], ['Estimated moisture', fmt(measured.moisture) + '%'], ['Difference from target', measured.balance === 0 ? 'At target' : mass(Math.abs(measured.balance)) + (measured.balance > 0 ? ' below' : ' above')]);
  }
  if (prep.drainedG != null && count > 1) rows.push(['Drained per working container', mass(prep.drainedG / count)]);
  const events = [
    ['Soak started', prep.soakedAt],
    ['Drained & weighed', prep.drainedAt],
    ['Pressure hold started', prep.cookStartedAt],
    ['Pressure hold ended', prep.cookEndedAt],
    ['Fully cool', prep.cooledAt],
    ['Inoculated', prep.inoculatedAt]
  ].filter(([, at]) => at);
  const check = grainPrepCheck(prep), waiting = active && prep.phase === 'drained';
  const record = `<dl class="gp-grain-metrics">${rows.map(stat).join('')}</dl>
    ${prep.drainedG != null ? `<p class="help">Start to drained weigh-in: ${fmt((Date.parse(prep.drainedAt) - Date.parse(prep.soakedAt)) / 3600000)} hr (including any simmer and draining). ${prep.preparation === 'simmer' ? 'Soaked, simmered and drained.' : 'Soaked and drained, no simmer.'} ${check && !waiting ? placed(check, measured.moisture) + '. ' : ''}${measured ? 'Weight estimates assume the same grain solids and no leftover surface water.' : 'Drained weight is below starting weight; check the tare or record grain loss. Moisture cannot be estimated.'}</p>` : ''}
    ${prep.cookStartedAt ? `<p class="help">${escape(deviceNames[prep.device] ?? 'Pressure cooker')} · ${fmt(prep.cookMinutes)} min planned hold${prep.cookEndedAt ? ' · ' + fmt((Date.parse(prep.cookEndedAt) - Date.parse(prep.cookStartedAt)) / 60000) + ' min recorded' : ''} · ${fmt(prep.potWaterMl)} mL inner-pot water recorded. This does not validate the process.</p>` : ''}
    ${prep.observation ? `<p class="help">After cooling: ${escape(prep.observation)}</p>` : ''}
    <dl class="gp-dates">${events.map(([label, at]) => `<div><dt>${escape(momentText(at))}</dt><dd>${label}</dd></div>`).join('')}</dl>`;
  if (!active || prep.phase === 'cooled') return record;
  let action, title, fields;
  if (prep.phase === 'soaking') {
    action = 'grain-drain'; title = 'Record drained grain';
    fields = `<p>Rinse if needed, drain consistently and weigh the working grain without free water or additives. If you simmer, record the weight after simmering and surface drying.</p>
      ${field('Preparation completed', '<select name="preparation"><option value="soak">Soak only, drained</option><option value="simmer">Soak + simmer, drained</option></select>')}
      ${num('drainedG', 'Actual drained weight (g)', fmt(hydration.target), 0.1, 10000000)}
      ${when('Drained and weighed at', prep.soakedAt)}`;
  } else if (prep.phase === 'drained') {
    action = 'grain-cook'; title = 'Record pressure hold started';
    fields = `<p>Load compatible jars or bags according to their instructions. Check headspace, venting and the appliance manual. Record the water in the cooker separately from the excess soak water.</p>
      ${field('Equipment used', '<select name="device" required><option value="">Choose equipment</option>' + Object.entries(deviceNames).map(([key, name]) => `<option value="${key}">${name}</option>`).join('') + '</select>')}
      <div class="gp-pair">${num('cookMinutes', 'Planned hold (minutes)', 'Actual setting', 1, 600, 1)}${num('potWaterMl', 'Inner-pot water (mL)', 'Actual amount', 0.1, 100000, 'any', potHint)}</div>
      ${when('When the pressure hold began', prep.drainedAt)}
      <p class="help">The plan’s dedicated canner protocol is ${R.grainJar.cannerMinutes} min at 15 psi for quart jars. An electric pressure cooker’s grain cycle is experimental. Use the model’s manual; this timer does not establish sterilization or a safe water reserve. <a href="#calculators/grain-pressure">Pressure guide</a></p>`;
  } else if (prep.phase === 'cooking') {
    action = 'grain-cooling'; title = 'Record end of pressure hold';
    fields = `<p>Confirm the appliance actually finished the recorded hold. Allow full natural pressure release; the timer does not operate or monitor the cooker.</p>${when('Hold finished at', prep.cookStartedAt)}`;
  } else {
    action = 'grain-cooled'; title = 'Confirm fully cooled';
    fields = `<p>Wait until the cooker is fully depressurized and the grain is at room temperature. Look through the container for pooled water, clumping or damage; do not open it just to weigh.</p>
      ${when('Fully cooled at', prep.cookEndedAt)}
      <label class="gp-check"><input type="checkbox" name="coolConfirmed" required> <span>Full natural release and room-temperature grain confirmed</span></label>
      ${field('Appearance / notes (optional)', '<textarea name="observation" rows="2" maxlength="300" placeholder="Even hydration, no pooled water…"></textarea>')}`;
  }
  return `${check && waiting ? readyToCook(check, measured, count) : ''}${Number.isFinite(due) ? `<div class="gp-grain-timer"><strong>${clockSpan(due)}</strong><span>${prep.phase === 'soaking' ? 'Soak target' : 'Planned hold ends'}: ${escape(momentText(due))}</span></div>` : ''}
    <form class="gp-grain-form" data-form="grain-prep" data-id="${escape(grow.id)}" data-action="${action}">${fields}<button class="button" type="submit">${title}</button></form>
    ${record}`;
}
