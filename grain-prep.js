// Timed grain prep is an optional substage of Prep. The saved ISO instants
// survive reloads/backups; the timers are calculated, never advanced automatically.
import { R, potWater } from './route.js';
import { grainHydration, moistureCheck, ryeGain } from './calc.js';

const HOUR = 3600000, MINUTE = 60000;
const two = n => String(n).padStart(2, '0');
export function localMoment(now = new Date()) {
  const d = new Date(now);
  return [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('-') + 'T' + two(d.getHours()) + ':' + two(d.getMinutes());
}
export const localMomentDay = value => localMoment(value).slice(0, 10);
export const momentText = value => new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export function readMoment(value, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value ?? '')) return null;
  const d = new Date(value);
  return Number.isFinite(+d) && localMoment(d) === value && +d <= +new Date(now) ? d.toISOString() : null;
}
const number = value => value === '' || value == null ? NaN : Number(value);
const between = (n, low, high) => Number.isFinite(n) && n >= low && n <= high;
const error = (field, message) => ({ error: message, field });

export const grainPrepLabels = { soaking: 'Soaking', drained: 'Drained & weighed', cooking: 'Pressure cooking', cooling: 'Cooling', cooled: 'Ready to inoculate' };
export const grainPrepActive = grow => grow.stage === 'Prep' && Object.hasOwn(grainPrepLabels, grow.grainPrep?.phase);
export const grainPrepDue = prep => prep?.phase === 'soaking' ? Date.parse(prep.soakedAt) + prep.soakHours * HOUR
  : prep?.phase === 'cooking' ? Date.parse(prep.cookStartedAt) + prep.cookMinutes * MINUTE : null;

export function countdown(due, now = Date.now()) {
  const remaining = due - +new Date(now);
  const minutes = Math.ceil(Math.abs(remaining) / MINUTE);
  const hours = Math.floor(minutes / 60), mins = minutes % 60;
  const words = [hours ? hours + 'h' : '', mins || !hours ? mins + 'm' : ''].filter(Boolean).join(' ');
  return remaining > 0 ? words + ' left' : remaining > -MINUTE ? 'Target reached' : words + ' past target';
}

export function newGrainPrep(values, now = Date.now()) {
  const soakedAt = readMoment(values.soakAt, now);
  if (!soakedAt) return error('soakAt', 'Enter the actual soak start date and time, not a future time.');
  const dryG = number(values.dryG), soakWaterMl = number(values.soakWaterMl), soakHours = number(values.soakHours);
  if (!between(dryG, 0.1, 1000000)) return error('dryG', 'Enter the measured rye weight before rinsing.');
  if (!between(soakWaterMl, 0.1, 10000000)) return error('soakWaterMl', 'Enter the excess soaking water in mL.');
  if (!between(soakHours, 1, 24)) return error('soakHours', 'Enter a planned soak time from 1 to 24 hours.');
  return { prep: { phase: 'soaking', soakedAt, dryG, soakWaterMl, soakHours, targetGain: ryeGain, startingMoisture: 12 } };
}
export const grainPrepHydration = prep => grainHydration({ start: prep.dryG, gain: prep.targetGain, moisture: prep.startingMoisture, jars: 1, drained: prep.drainedG ?? null });
// 'enough', 'dry' or 'wet' once the grain has been weighed; '' before that, or when it weighs less than it started at.
export function grainPrepCheck(prep) {
  const { measured } = grainPrepHydration(prep);
  return measured ? moistureCheck(measured.moisture) : '';
}

export function advanceGrainPrep(prep, action, values, now = Date.now()) {
  const phase = { 'grain-drain': 'soaking', 'grain-cook': 'drained', 'grain-cooling': 'cooking', 'grain-cooled': 'cooling' }[action];
  if (!phase || prep?.phase !== phase) return error('at', 'That step is not next. Open this batch again.');
  const at = readMoment(values.at, now);
  const previous = { soaking: prep.soakedAt, drained: prep.drainedAt, cooking: prep.cookStartedAt, cooling: prep.cookEndedAt }[phase];
  if (!at || Date.parse(at) < Date.parse(previous)) return error('at', 'Enter the actual date and time, after the preceding step and not in the future.');
  if (phase === 'soaking') {
    const drainedG = number(values.drainedG), preparation = values.preparation;
    if (!between(drainedG, 0.1, 10000000)) return error('drainedG', 'Enter the measured drained grain weight.');
    if (!['soak', 'simmer'].includes(preparation)) return error('preparation', 'Choose how the grain was prepared.');
    return { prep: { ...prep, phase: 'drained', drainedAt: at, drainedG, preparation } };
  }
  if (phase === 'drained') {
    const cookMinutes = number(values.cookMinutes), potWaterMl = number(values.potWaterMl);
    if (!['canner', 'electric', 'other'].includes(values.device)) return error('device', 'Choose the pressure cooker used.');
    if (!between(cookMinutes, 1, 600) || !Number.isInteger(cookMinutes)) return error('cookMinutes', 'Enter the actual planned hold time in whole minutes.');
    if (!between(potWaterMl, 0.1, 100000)) return error('potWaterMl', 'Enter the water actually added to the pressure cooker’s inner pot (mL).');
    return { prep: { ...prep, phase: 'cooking', cookStartedAt: at, cookMinutes, device: values.device, potWaterMl } };
  }
  if (phase === 'cooking') {
    if (Date.parse(at) < grainPrepDue(prep)) return error('at', 'That is before the recorded hold time ends. If the run was interrupted, record it in notes rather than mark the cycle complete.');
    return { prep: { ...prep, phase: 'cooling', cookEndedAt: at } };
  }
  if (!values.coolConfirmed) return error('coolConfirmed', 'Confirm that pressure has fully released naturally and the jars have cooled to room temperature.');
  return { prep: { ...prep, phase: 'cooled', cooledAt: at, observation: String(values.observation ?? '').trim().slice(0, 300) } };
}

export function grainPrepNext(grow, now = Date.now()) {
  if (!grainPrepActive(grow)) return null;
  const prep = grow.grainPrep, due = grainPrepDue(prep);
  // Grain outside the moisture range gets that put right before the cooker.
  const fix = { dry: 'Add water, then record the pressure-cooking run', wet: 'Drain the rye longer and weigh it again' }[grainPrepCheck(prep)];
  const [task, check] = {
    soaking: ['Drain and weigh the rye', 'Check hydration and surface moisture at the end of the soak.'],
    drained: [fix ?? 'Record the pressure-cooking run', 'Check jar headspace, the equipment manual and the chosen cycle.'],
    cooking: ['Record the end of the pressure hold', 'The timer is a record only. Verify the actual run on the appliance.'],
    cooling: ['Confirm full natural release and cooling', 'Do not open under pressure or inoculate warm grain.'],
    cooled: ['Inoculate the grain', 'Use clean culture; the control stays uninoculated.']
  }[prep.phase];
  // The row at the top of the planner gives the pot's water when the grain is ready for it. Grain that is still too dry
  // doesn't get it, since its own line is about adding water to the rye.
  const note = prep.phase === 'drained' && !fix ? `The plan uses the canner. If it goes in the Instant Pot, put water under the rack: ${potWater}.` : check;
  return { phase: prep.phase, note, line: Number.isFinite(due) ? task + ' · ' + momentText(due) : task, todo: task, check, tone: due === null || due <= +new Date(now) ? 'due' : '', key: '', date: Number.isFinite(due) ? localMomentDay(due) : localMomentDay(now), when: Number.isFinite(due) ? momentText(due) : '', due };
}
export const grainPrepDefaults = () => ({ soakAt: localMoment(), soakHours: R.grainJar.soakTrialHours, soakWaterRatio: R.grainJar.soakTrialWaterRatio });
