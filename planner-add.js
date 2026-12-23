// The grow planner's Add sheet: a picture for each kind of thing you keep, then a short form for the one you pick, filled
// in for the route's next step (addDefaults in planner-moves.js), so that usually you check the date and tap Add. A
// field that only matters for one answer above it hides with CSS (.gp-if-…, see style.css), and planner-moves.js reads
// only the ones that count. planner-app.js puts this in the sheet; addToBoard saves it.
import { R } from './route.js';
import { bucketMix } from './calc.js';
import { escape, grams, growForm, localDate, numberInput, unitOptions } from './journal.js';
import { entryTubes } from './bank-log.js';
import { bankName, isBankEntry, isClosed, isCulture, kindOf, methodOf, pickedSource, sameStrain, severalOf, sourceName, stageLabel, strainOrParent, tubesOf, unitChoice, unitsOf } from './planner-model.js';
import { bankArt, otherArt, stepArt } from './planner-art.js';
import { fillButton, labelInput, labelRow } from './planner-labels.js';
import { addDefaults, nextBagName } from './planner-moves.js';
import { hasValue, unitWord } from './planner-words.js';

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
// board at all. Under a batch of several, each dish or jar by its label. kinds are the kinds of batch it can come from;
// vault adds the bank's entries; whole is for spawn, which goes in a load at a time.
function sourceField(state, v, label, kinds, { vault = false, whole = false, extra = '' } = {}) {
  const [source, n] = pickedSource(state, v.source);
  const batches = (state.grows ?? []).filter(grow => kinds.includes(kindOf(grow)) && (grow === source || (!isClosed(grow) && grow.stage !== 'Prep')));
  const entries = vault ? (state.bank ?? []).filter(entry => entry.left > 0 || entry === source) : [];
  const option = (value, text) => `<option value="${escape(value)}"${value === v.source ? ' selected' : ''}>${escape(text)}</option>`;
  const batchText = grow => [sourceName(grow), hasValue(grow.passage) ? 'P' + grow.passage : '', kindOf(grow) === 'kit' ? '' : stageLabel(grow).toLowerCase(), sameStrain(strainOrParent(grow), v.strain) ? '' : grow.species].filter(Boolean).join(' · ');
  return field(label, `<select name="source">${option('none', 'Not on the board')}
      ${batches.length ? `<optgroup label="On the board">${batches.map(grow => option(grow.id, batchText(grow)) + unitOptions(grow, v.source)).join('')}</optgroup>` : ''}
      ${entries.length ? `<optgroup label="Vault">${entries.map(entry => option(entry.id, `${bankName(entry)} · P${entry.generation} · ${entry.left} left`)).join('')}</optgroup>` : ''}
    </select>`, extra, !whole && !n && stillIn(source) > 1 ? `Know which ${unitWord(source)}? Pick it from the list.` : '');
}
// How many of a source batch's several dishes or jars are still in use.
const stillIn = source => source && !isBankEntry(source) ? severalOf(source).filter(unit => !unit.state).length : 0;
// Whether what it was made from is finished with. The grain is, once it is mixed in; a dish or a jar usually has more in
// it. Hidden when the source isn't one you use up.
const usedField = (v, text, extra = '') => `<label class="gp-check gp-if-source${extra ? ' ' + extra : ''}"><input type="checkbox" name="used"${v.used ? ' checked' : ''}> <span>${text}</span></label>`;
function goneText(source, n) {
  const word = unitWord(source);
  if (stillIn(source) < 2) return `That ${word} is used up: take it off the board`;
  return n ? `That ${word} is used up: cross it off` : `Those are all used up: take them off the board`;
}

// The containers a form is adding, by their tags, with what you have typed for each so far: [what one is called, what its
// boxes' names start with, the containers].
function adding(v) {
  const typed = (prefix, units) => units.map(unit => ({ ...unit, own: v[prefix + unit.n] ?? '' }));
  if (v.what === 'vault') return [['vial', 'ownW-', v.vials, 'W'], ['slant', 'ownS-', v.slants, 'S']].map(([word, prefix, made, letter]) => [word, prefix, typed(prefix, tubesOf({ count: made, left: made }, letter))]);
  const batch = { ...v, method: methodOf({ dishes: 'plates', broth: 'lc', grain: 'grain', block: 'oyster' }[v.what]) };
  return [[unitWord(batch), 'own-', typed('own-', unitsOf(batch))]];
}
// The boxes for what you wrote on them: one for a jar or bucket on its own, a row for each of several, and for a vault a
// fold of vials and one of slants. planner-app.js draws them again as the number you are adding changes.
export function labelFields(v) {
  const optional = '<small>optional</small>', help = 'Word for word, and that’s how it shows on the board.';
  return adding(v).filter(([, , units]) => units.length).map(([word, prefix, units]) => {
    const name = unit => `name="${prefix}${unit.n}" data-own`;
    if (units.length === 1 && v.what !== 'vault') return field(`What you wrote on it ${optional}`, labelInput({ own: units[0].own }, name(units[0]), { last: true }), '', help);
    const boxes = `<p class="help">${help} A blank one goes by its tag.</p><div class="gp-written">${units.map((unit, i) => labelRow(unit, name(unit), { last: i === units.length - 1 })).join('')}</div>${units.length > 1 ? fillButton() : ''}`;
    return v.what === 'vault' ? `<details class="gp-fold" data-fold="${prefix}"><summary>What you wrote on each ${word} ${optional}</summary>${boxes}</details>`
      : `<fieldset class="gp-labels"><legend>What you wrote on each ${word} ${optional}</legend>${boxes}</fieldset>`;
  }).join('');
}
const labelBlock = v => `<div data-labels>${labelFields(v)}</div>`;

const roleLabels = { clone: ['Clone', 'From a mushroom'], cleanup: ['Clean-up', 'From a clone dish'], restart: ['Restart', 'From a vault vial'], '': ['Other', 'Any other transfer'] };

/* ---------- The forms ---------- */
const forms = {
  dishes(state, v, today) {
    const [source, n] = pickedSource(state, v.source), tubes = isBankEntry(source) ? entryTubes(source).filter(tube => !tube.state) : [];
    return `${choices('What are they?', 'role', Object.entries(roleLabels).map(([key, [label, line]]) => [key, label, line]), v.role)}
      <div class="gp-pair">${field('How many dishes', count('count', v.count))}${dateField('Date', v, today, 'The day you cloned or transferred')}</div>
      ${labelBlock(v)}
      ${strainField(v)}
      ${sourceField(state, v, 'Made from', ['plates', 'kit', 'oyster', 'lion', 'lc'], { vault: true })}
      ${tubes.length ? field('Which tube', `<select name="tube">${tubes.map(tube => `<option value="${tube.n}"${String(v.tube) === String(tube.n) ? ' selected' : ''}>${escape(unitChoice(tube))}</option>`).join('')}</select>`) : ''}
      ${source && isCulture(source) ? usedField(v, goneText(source, n)) : ''}`;
  },
  vault(state, v, today) {
    return `<div class="gp-pair">${field('Water vials', count('vials', v.vials, 500), '', `Numbered W01 to W${String(R.bank.vials).padStart(2, '0')}`)}${field('Backup slants', count('slants', v.slants, 500), '', 'Numbered S01, S02…')}</div>
      ${labelBlock(v)}
      ${strainField(v)}
      <div class="gp-pair">${dateField('Date banked', v, today)}${field('Where they’re kept', `<input name="location" maxlength="80" placeholder="Fridge door box" value="${escape(v.location)}">`)}</div>
      ${sourceField(state, v, 'Cut from', ['plates'])}`;
  },
  broth(state, v, today) {
    return `${choices('Which jar?', 'role', [['jarA', 'Jar A', 'The parent jar'], ['jarB', 'Jar B', 'Feeds the grain'], ['', 'Other', '']], v.role)}
      ${choices('Where is it?', 'step', [['prep', 'Broth made', 'Cooling, nothing in it yet'], ['inoculated', 'Inoculated', 'Culture is in it']], v.step)}
      ${labelBlock(v)}
      ${strainField(v)}
      ${dateField('The day you did that', v, today)}
      ${sourceField(state, v, 'Inoculated from', ['plates', 'lc'], { vault: true, extra: 'gp-if-inoculated' })}`;
  },
  grain(state, v, today) {
    return `${choices('What is it in?', 'vessel', [['jar', 'Jars', 'Quart jars'], ['bag', 'Bags', 'Filter-patch bags']], v.vessel)}
      ${choices('Where is it?', 'step', [['prep', 'Cooking or cooling', 'Nothing in it yet'], ['inoculated', 'Inoculated', 'Culture is in it']], v.step)}
      <div class="gp-pair">${field('How many', count('count', v.count), '', 'Not counting the control')}${field('For bucket', `<select name="bucket"><option value="">Not decided</option>${R.bucketPlan.buckets.map(id => `<option${id === v.bucket ? ' selected' : ''}>${id}</option>`).join('')}</select>`)}</div>
      <label class="gp-check"><input type="checkbox" name="control"${v.control ? ' checked' : ''}> <span>One more as a control, never inoculated</span></label>
      ${labelBlock(v)}
      ${strainField(v)}
      ${dateField('The day you did that', v, today)}
      ${sourceField(state, v, 'Inoculated from', ['lc', 'plates'], { vault: true, extra: 'gp-if-inoculated' })}`;
  },
  block(state, v, today) {
    const S = R.bucketPlan, [source, n] = pickedSource(state, v.source);
    return `${choices('What is it in?', 'vessel', [['bucket', 'Bucket', 'A drilled pail'], ['bag', 'Bag', 'A grow bag']], v.vessel)}
      ${choices('Where is it?', 'step', [['heated', 'Pellets heated', 'Cooling, no spawn yet'], ['packed', 'Spawn mixed in', 'Colonizing']], v.step)}
      ${strainField(v)}
      <div class="gp-pair">${field('Name', `<input name="name" maxlength="80" autocomplete="off" list="gp-block-names" value="${escape(v.name)}"><datalist id="gp-block-names">${[...S.buckets, nextBagName(state)].map(id => `<option value="${escape(id)}">`).join('')}</datalist>`, '', 'O1, O2, L1, L2 or Bag 1')}${dateField('Date', v, today)}</div>
      ${labelBlock(v)}
      ${field('Dry pellets (g)', numberInput('dry', v.dry, `inputmode="decimal" placeholder="${S.pelletsG}"`), '', 'Leave it blank for the handbook’s recipe')}
      <p class="gp-mix-line" data-mix-line>${mixLine(v)}</p>
      ${sourceField(state, v, 'Spawn from', ['grain', 'lc'], { whole: true, extra: 'gp-if-packed' })}
      ${kindOf(source) === 'grain' ? usedField(v, `That used up the ${n ? unitWord(source) : 'grain'}`, 'gp-if-packed') : ''}`;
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
