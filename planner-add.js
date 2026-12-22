// The grow planner's Add sheet: a picture for each kind of thing you keep, then a short form for the one you pick, filled
// in for the route's next step (addDefaults in planner-moves.js), so that usually you check the date and tap Add. A
// field that only matters for one answer above it hides with CSS (.gp-if-…, see style.css), and planner-moves.js reads
// only the ones that count. planner-app.js puts this in the sheet; addToBoard saves it.
import { R } from './route.js';
import { bucketMix } from './calc.js';
import { escape, grams, growForm, localDate, numberInput } from './journal.js';
import { entryTubes } from './bank-log.js';
import { bankName, findSource, isBankEntry, isClosed, isCulture, kindOf, sameStrain, sourceName, stageLabel, strainOrParent } from './planner-model.js';
import { bankArt, otherArt, stepArt } from './planner-art.js';
import { addDefaults, nextBagName } from './planner-moves.js';
import { hasValue } from './planner-words.js';

// What you can add, in the order the culture moves through them: [key, name, a line under it, picture, the form's title].
export const addKinds = [
  ['dishes', 'Petri dishes', 'Clone, transfer or restart', () => stepArt('plates', 'colonizing', { role: 'clone' }), 'Add petri dishes'],
  ['vault', 'Vault', 'Vials and slants you banked', () => bankArt({ type: 'water' }), 'Bank a vault'],
  ['broth', 'Liquid culture', 'Jar A, Jar B', () => stepArt('lc', 'ready'), 'Add a broth jar'],
  ['grain', 'Grain spawn', 'Jars or bags', () => stepArt('grain', 'colonizing'), 'Add grain spawn'],
  ['block', 'Bucket or bag', 'Wood mixed with spawn', () => stepArt('oyster', 'colonizing'), 'Add a bucket or bag'],
  ['kit', 'Kit', 'Ready to fruit', () => stepArt('kit', 'waiting'), 'Add a kit'],
  ['other', 'Something else', 'Every field, by hand', otherArt, 'Add something else']
];
export const isAddKind = what => addKinds.some(([key]) => key === what);

const picker = () => `<ul class="gp-pick">${addKinds.map(([key, name, line, art]) => `<li><a href="#grows/add-${key}"><span class="gp-pic sg-tokens" aria-hidden="true">${art()}</span><strong>${name}</strong><small>${line}</small></a></li>`).join('')}</ul>`;

/* ---------- Fields ---------- */
// A row of choices as large buttons: [value, label, a line under it].
const choices = (legend, name, options, chosen, extra = '') => `<fieldset class="gp-choices${extra ? ' ' + extra : ''}"><legend>${legend}</legend><div>${options.map(([value, label, line]) => `<label><input type="radio" name="${name}" value="${escape(value)}"${String(value) === String(chosen ?? '') ? ' checked' : ''}><span>${label}${line ? `<small>${line}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
const field = (label, input, extra = '', help = '') => `<label class="gp-field${extra ? ' ' + extra : ''}"><span>${label}</span>${input}${help ? `<small>${help}</small>` : ''}</label>`;
const count = (name, value, max = 99) => `<input type="number" name="${name}" inputmode="numeric" min="0" max="${max}" step="1" value="${escape(value)}">`;
const dateField = (label, v, today, help = '') => field(label, `<input type="date" name="date" required max="${today}" value="${escape(v.date)}">`, '', help);

// The strain: the route's two cultures, or another you type.
function strainField(v) {
  const known = [R.parent.name, R.second.name].find(name => sameStrain(name, v.strain));
  return `${choices('Strain', 'strain', [[R.parent.name, R.parent.name, R.parent.code], [R.second.name, R.second.name, R.second.code], ['other', 'Other', '']], known ?? 'other', 'is-strain')}
    ${field('Which strain', `<input name="strainOther" maxlength="80" placeholder="Blue oyster" value="${known ? '' : escape(v.strain === 'other' ? v.strainOther ?? '' : v.strain)}">`, 'gp-if-other')}`;
}

// What it was made from: everything on the board it could be, the best first, grouped as board and vault, or not on the
// board at all. kinds are the kinds of batch it can come from; vault adds the bank's entries.
function sourceField(state, v, label, kinds, { vault = false, extra = '' } = {}) {
  const batches = (state.grows ?? []).filter(grow => kinds.includes(kindOf(grow)) && (grow.id === v.source || (!isClosed(grow) && grow.stage !== 'Prep')));
  const entries = vault ? (state.bank ?? []).filter(entry => entry.left > 0 || entry.id === v.source) : [];
  const option = (value, text) => `<option value="${escape(value)}"${value === v.source ? ' selected' : ''}>${escape(text)}</option>`;
  const batchText = grow => [sourceName(grow), hasValue(grow.passage) ? 'P' + grow.passage : '', kindOf(grow) === 'kit' ? '' : stageLabel(grow).toLowerCase(), sameStrain(strainOrParent(grow), v.strain) ? '' : grow.species].filter(Boolean).join(' · ');
  return field(label, `<select name="source">${option('none', 'Not on the board')}
      ${batches.length ? `<optgroup label="On the board">${batches.map(grow => option(grow.id, batchText(grow))).join('')}</optgroup>` : ''}
      ${entries.length ? `<optgroup label="Vault">${entries.map(entry => option(entry.id, `${bankName(entry)} · P${entry.generation} · ${entry.left} left`)).join('')}</optgroup>` : ''}
    </select>`, extra);
}
// Whether what it was made from is finished with. The grain is, once it is mixed in; a dish or a jar usually has more in
// it. Hidden when the source isn't one you use up.
const usedField = (v, text, extra = '') => `<label class="gp-check gp-if-source${extra ? ' ' + extra : ''}"><input type="checkbox" name="used"${v.used ? ' checked' : ''}> <span>${text}</span></label>`;

const roleLabels = { clone: ['Clone', 'From a mushroom'], cleanup: ['Clean-up', 'From a clone dish'], restart: ['Restart', 'From a vault vial'], '': ['Other', 'Any other transfer'] };

/* ---------- The forms ---------- */
const forms = {
  dishes(state, v, today) {
    const source = findSource(state, v.source), tubes = isBankEntry(source) ? entryTubes(source).filter(tube => !tube.state) : [];
    return `${choices('What are they?', 'role', Object.entries(roleLabels).map(([key, [label, line]]) => [key, label, line]), v.role)}
      <div class="gp-pair">${field('How many dishes', count('count', v.count))}${dateField('Date', v, today, 'The day you cloned or transferred')}</div>
      ${strainField(v)}
      ${sourceField(state, v, 'Made from', ['plates', 'kit', 'oyster', 'lion', 'lc'], { vault: true })}
      ${tubes.length ? field('Which tube', `<select name="tube">${tubes.map(tube => `<option value="${tube.n}"${String(v.tube) === String(tube.n) ? ' selected' : ''}>${tube.tag}</option>`).join('')}</select>`, 'gp-if-tube') : ''}
      ${source && isCulture(source) ? usedField(v, 'That dish is used up: take it off the board') : ''}`;
  },
  vault(state, v, today) {
    return `<div class="gp-pair">${field('Water vials', count('vials', v.vials, 500), '', `Labeled W01 to W${String(R.bank.vials).padStart(2, '0')}`)}${field('Backup slants', count('slants', v.slants, 500), '', 'Labeled S01, S02…')}</div>
      ${strainField(v)}
      <div class="gp-pair">${dateField('Date banked', v, today)}${field('Where they’re kept', `<input name="location" maxlength="80" placeholder="Fridge door box" value="${escape(v.location)}">`)}</div>
      ${sourceField(state, v, 'Cut from', ['plates'])}`;
  },
  broth(state, v, today) {
    return `${choices('Which jar?', 'role', [['jarA', 'Jar A', 'The parent jar'], ['jarB', 'Jar B', 'Feeds the grain'], ['', 'Other', '']], v.role)}
      ${choices('Where is it?', 'step', [['prep', 'Broth made', 'Cooling, nothing in it yet'], ['inoculated', 'Inoculated', 'Culture is in it']], v.step)}
      ${strainField(v)}
      ${dateField('The day you did that', v, today)}
      ${sourceField(state, v, 'Inoculated from', ['plates', 'lc'], { vault: true, extra: 'gp-if-inoculated' })}`;
  },
  grain(state, v, today) {
    return `${choices('What is it in?', 'vessel', [['jar', 'Jars', 'Quart jars'], ['bag', 'Bags', 'Filter-patch bags']], v.vessel)}
      ${choices('Where is it?', 'step', [['prep', 'Cooking or cooling', 'Nothing in it yet'], ['inoculated', 'Inoculated', 'Culture is in it']], v.step)}
      <div class="gp-pair">${field('How many', count('count', v.count), '', 'Not counting the control')}${field('For bucket', `<select name="bucket"><option value="">Not decided</option>${R.bucketPlan.buckets.map(id => `<option${id === v.bucket ? ' selected' : ''}>${id}</option>`).join('')}</select>`)}</div>
      ${strainField(v)}
      ${dateField('The day you did that', v, today)}
      ${sourceField(state, v, 'Inoculated from', ['lc', 'plates'], { vault: true, extra: 'gp-if-inoculated' })}
      <label class="gp-check"><input type="checkbox" name="control"${v.control ? ' checked' : ''}> <span>One more as a control, never inoculated</span></label>`;
  },
  block(state, v, today) {
    const S = R.bucketPlan, source = findSource(state, v.source);
    return `${choices('What is it in?', 'vessel', [['bucket', 'Bucket', 'A drilled pail'], ['bag', 'Bag', 'A grow bag']], v.vessel)}
      ${choices('Where is it?', 'step', [['heated', 'Pellets heated', 'Cooling, no spawn yet'], ['packed', 'Spawn mixed in', 'Colonizing']], v.step)}
      ${strainField(v)}
      <div class="gp-pair">${field('Label', `<input name="name" maxlength="80" autocomplete="off" list="gp-block-names" value="${escape(v.name)}"><datalist id="gp-block-names">${[...S.buckets, nextBagName(state)].map(id => `<option value="${escape(id)}">`).join('')}</datalist>`, '', 'O1, O2, L1, L2 or Bag 1')}${dateField('Date', v, today)}</div>
      ${field('Dry pellets (g)', numberInput('dry', v.dry, `inputmode="decimal" placeholder="${S.pelletsG}"`), '', 'Leave it blank for the handbook’s recipe')}
      <p class="gp-mix-line" data-mix-line>${mixLine(v)}</p>
      ${sourceField(state, v, 'Spawn from', ['grain', 'lc'], { extra: 'gp-if-packed' })}
      ${kindOf(source) === 'grain' ? usedField(v, 'That used up the grain', 'gp-if-packed') : ''}`;
  },
  kit(state, v, today) {
    const starts = !state.plan?.arrival;
    return `${strainField(v)}
      ${dateField('The day you opened it', v, today)}
      ${starts ? `<p class="help">A ${R.parent.name.toLowerCase()} kit also starts the clock on <a href="#today">Today’s run sheet</a>.</p>` : ''}`;
  }
};

// The mix for the dry pellets typed so far, in one line under the box.
export function mixLine({ dry, strain }) {
  const species = sameStrain(strain, R.second.name) ? R.bucketPlan.lion : R.bucketPlan.oyster;
  const mix = bucketMix({ pelletsG: Number(dry) > 0 ? Number(dry) : R.bucketPlan.pelletsG, spawnPercent: species.spawnPercent });
  return `Mix: <strong>${grams(Math.round(mix.pelletsG))}</strong> pellets, <strong>${grams(Math.round(mix.waterG))}</strong> water, <strong>${grams(Math.round(mix.spawnG))}</strong> spawn (${mix.spawnPercent}%)`;
}

// The sheet for one choice, or the pictures to choose from. values are what the form shows: the defaults for that
// choice, or what you had typed when the sheet has to be drawn again. Returns { title, kicker, art, body }: art is the
// picture beside the title.
export function addSheet(state, what = '', preset = {}, values = null) {
  const today = localDate();
  if (!isAddKind(what)) return { kicker: 'Add', title: 'What do you have?', body: picker() };
  const [, , , art, title] = addKinds.find(([key]) => key === what);
  const kicker = '<a href="#grows/add">‹ All kinds</a>';
  if (what === 'other') return { kicker, title, art: art(), body: growForm(state, undefined, { method: 'Outdoor bed or log' }) };
  const v = values ?? addDefaults(state, what, preset, today);
  return {
    kicker, title, art: art(),
    body: `<form class="gp-form" data-form="add" data-what="${what}"><input type="hidden" name="what" value="${what}">
      ${forms[what](state, v, today)}
      <div class="gp-form-end"><button class="button" type="submit">Add to the board</button></div>
    </form>`
  };
}
