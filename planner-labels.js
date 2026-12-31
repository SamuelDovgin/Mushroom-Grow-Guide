// What you wrote on your containers. The planner gives each one a tag (PL1, GR2, W07); your own words, typed exactly as
// they are on the dish, jar or vial, go beside it and show in its place. This has the box you type them in, a short form
// for a row of vials too tight for whole labels, and counting on from one label to the next. They are saved in `labels`
// on the batch or bank entry, by the container's number (addToBoard and applyLabel in planner-moves.js), and read back by
// unitsOf and tubesOf in planner-model.js. No DOM here.
import { R } from './route.js';
import { escape } from './journal.js';
import { codeOf, kindOf, passageFrom, pickedSource, routeStrain, sameStrain, secondCode, strainOf, tubesOf, unitsOf } from './planner-model.js';

const longest = 80;
// A label as it is saved: just as typed, without the spaces around it.
export const cleanLabel = text => String(text ?? '').trim().slice(0, longest);
// The labels in a form's boxes, by container number: the ones named <prefix>1, <prefix>2 and so on, blank ones left out.
export function labelsFrom(values, units, prefix = 'own-') {
  return Object.fromEntries(units.map(({ n }) => [n, cleanLabel(values[prefix + n])]).filter(([, text]) => text));
}

// The box for what you wrote on one container. attrs says where it is saved, with data-own to mark it (planner-app.js);
// hint is the faint text while it is empty; one whose own heading names it needs no tag. The keyboard leaves what you type
// alone, and its Return key goes on to the next box, or with `last` puts the keyboard away.
export const labelInput = ({ tag = '', own }, attrs, { hint = 'Exactly as you wrote it', last = false } = {}) => `<input ${attrs} maxlength="${longest}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${last ? 'done' : 'next'}" placeholder="${escape(hint)}" value="${escape(own)}"${tag ? ` aria-label="What you wrote on ${escape(tag)}"` : ''}>`;
// A row for one of several: its tag, then its box.
export const labelRow = (unit, attrs, options, row = '') => `<label class="gp-own"${row}><b class="gp-tag">${escape(unit.tag)}</b>${labelInput(unit, attrs, options)}</label>`;
// Fills in the boxes still blank, counting on from the one before (countOn below).
export const fillButton = (hidden = false) => `<button class="small-button" type="button" data-own-fill${hidden ? ' hidden' : ''}>Fill in the rest</button>`;

// New plate suggestions use the exact same passage/source rules as addDishes.
// PL numbers are unique within a strain, passage and date among saved labels.
export function suggestPlateLabels(state, v) {
  const [source] = pickedSource(state, v.source);
  const species = strainOf(source) || routeStrain(v.strain === 'other' ? v.strainOther : v.strain) || R.parent.name;
  const code = codeOf(state, { species, source: source?.id }) || species;
  const passage = passageFrom(source, 'plates') ?? ({ clone: 1, cleanup: 2 }[v.role] ?? null);
  const parts = String(v.date ?? '').split('-');
  const date = parts.length === 3 ? `${parts[1]}/${parts[2]}/${parts[0].slice(-2)}` : '';
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(v.transferTime ?? '') ? v.transferTime : '';
  const prefix = [code, passage === null ? '' : 'P' + passage].filter(Boolean).join(' ');
  const labels = (state.grows ?? []).flatMap(grow => Object.values(grow.labels ?? {})).map(String);
  const normalized = text => text.replaceAll('·', ' ').replace(/\s+/g, ' ').trim();
  const taken = new Set(labels.map(normalized));
  const count = unitsOf({ method: 'Agar plates', count: v.count }).length;
  const results = [];
  for (let n = 1; results.length < count; n++) {
    const tag = `PL${n}`;
    const stem = [prefix, tag, date].filter(Boolean).join(' ');
    if ([...taken].some(label => label === stem || label.startsWith(stem + ' '))) continue;
    results.push([stem, time].filter(Boolean).join(' '));
  }
  return results;
}

// A vault keeps the passage of the actual source dish. Snapshot its written plate identifier, not a guessed plate
// from a batch containing several dishes. When the source isn't on the board, use the explicitly entered passage/tag.
export function vaultIdentity(state, v) {
  const [source, n] = pickedSource(state, v.source);
  const strain = strainOf(source) || routeStrain(v.strain === 'other' ? v.strainOther : v.strain) || R.parent.name;
  const code = (source ? codeOf(state, source) : '') || (sameStrain(strain, R.parent.name) ? R.parent.code : secondCode({ strain }));
  const knownPassage = passageFrom(source, 'vault');
  const given = v.generation === '' || v.generation == null ? 2 : Number(v.generation);
  const generation = knownPassage ?? (Number.isInteger(given) && given >= 0 && given <= 99 ? given : 2);
  const plates = source && kindOf(source) === 'plates' ? unitsOf(source) : [];
  const open = plates.filter(unit => !unit.state);
  const plate = plates.find(unit => unit.n === n) ?? (plates.length === 1 ? plates[0] : open.length === 1 ? open[0] : null);
  const knownPlate = plate ? String(plate.own).match(/\bPL\d+\b/i)?.[0]?.toUpperCase() || plate.tag : '';
  const sourcePlate = knownPlate || String(v.sourcePlate ?? '').trim().slice(0, 20);
  return { strain, code, knownPassage, generation, knownPlate, sourcePlate };
}

const bankDate = date => {
  const parts = String(date ?? '').split('-');
  return parts.length === 3 ? `${parts[1]}/${parts[2]}/${parts[0].slice(-2)}` : String(date ?? '');
};
const vialLabel = (identity, tag, date) => [identity.code || identity.strain, 'P' + identity.generation, identity.sourcePlate, tag, bankDate(date)].filter(Boolean).join(' ');

// Reserve numbers already banked for the same strain, passage and banking day, regardless of the source plate.
// Also reserve the identifiers of any manually written labels in the new form. Water and slant numbers are separate.
export function suggestVaultLabels(state, v) {
  const identity = vaultIdentity(state, v), suggestions = {};
  for (const [prefix, letter, type, count] of [['ownW-', 'W', 'water', v.vials], ['ownS-', 'S', 'slant', v.slants]]) {
    const used = new Set(), reserve = text => {
      const match = String(text ?? '').match(new RegExp('\\b' + letter + '(\\d+)\\b', 'i'));
      if (match) used.add(Number(match[1]));
    };
    for (const entry of state.bank ?? []) {
      if (entry.type !== type || !sameStrain(entry.strain, identity.strain) || Number(entry.generation) !== identity.generation || entry.banked !== v.date) continue;
      for (const tube of tubesOf(entry, letter)) reserve(tube.own || tube.tag);
    }
    const units = tubesOf({ count: Math.min(500, Number(count) || 0), left: count }, letter);
    for (const unit of units) reserve(v[prefix + unit.n]);
    let next = 1;
    for (const unit of units) {
      const key = prefix + unit.n;
      if (cleanLabel(v[key])) { suggestions[key] = cleanLabel(v[key]); continue; }
      while (used.has(next)) next++;
      suggestions[key] = vialLabel(identity, letter + String(next++).padStart(2, '0'), v.date);
    }
  }
  return suggestions;
}

// An existing vial's hint preserves its historic source snapshot. Never infer a dish from what happens to be left now.
export function vaultLabelHint(state, entry, tube) {
  const [source] = pickedSource(state, entry.source);
  const sourcePlate = entry.sourcePlate || (source && (entry.sourceUnit || unitsOf(source).length === 1)
    ? vaultIdentity(state, { source: entry.source + (entry.sourceUnit ? ':' + entry.sourceUnit : '') }).knownPlate : '');
  return vialLabel({ ...entry, sourcePlate }, tube.tag, entry.banked);
}

// The parts of a label that aren't a count: dates, however they are written, a year, a time and the P number.
const months = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const notCounts = [
  /\b\d{1,2}:\d{2}(?::\d{2})?\b/g,
  /\d{4}-\d{1,2}-\d{1,2}/g, /\d{1,2}\/\d{1,2}(?:\/\d{2,4})?/g, /\b\d{1,2}[.-]\d{1,2}[.-]\d{2,4}\b/g, /(?:^|[\s(])\d{1,2}[.-]\d{1,2}(?=$|[\s),])/g,
  new RegExp(`\\b${months}\\s*\\d{1,2}\\b(?:,?\\s*\\d{4}\\b)?`, 'gi'), new RegExp(`\\b\\d{1,2}\\s*${months}(?:\\s*\\d{2,4}\\b)?`, 'gi'), /\b(?:19|20)\d\d\b/g, /\bP\d{1,2}\b/gi
];
// The label after this one: its last number goes up by one, with its zeros kept (W07 to W08), or its last letter that
// stands alone (A to B). Dates, the P number and a culture's code stay as they are. With nothing to count, the same words
// again; after Z, nothing.
export function nextLabel(text, codes = []) {
  const skip = [...notCounts, ...[R.parent.code, R.second.code, ...codes].filter(code => /^\w+$/.test(code ?? '')).map(code => new RegExp(`\\b${code}\\b`, 'gi'))];
  const rest = skip.reduce((left, pattern) => left.replace(pattern, part => ' '.repeat(part.length)), text);
  const [found] = [...rest.matchAll(/\d+|[a-z]+/gi)].filter(([part]) => part.length === 1 || /\d/.test(part)).slice(-1);
  if (!found) return text;
  const [part] = found, end = found.index + part.length;
  if (/^z$/i.test(part)) return '';
  const next = /\d/.test(part) ? String(Number(part) + 1).padStart(part.length, '0') : String.fromCharCode(part.charCodeAt(0) + 1);
  return text.slice(0, found.index) + next + text.slice(end);
}
// A row of labels with the blank ones after the first you typed filled in, each counting on from the one before it. What
// you typed stays.
export function countOn(labels, codes = []) {
  let last = '';
  return labels.map(text => {
    if (text.trim()) last = text.trim();
    else if (last) last = nextLabel(last, codes);
    return text.trim() ? text : last;
  });
}

// What tells each of a row of vials from the next where there is no room for a whole label: your own words without the
// ones they all share, while that is a few letters long, else its tag. Among PO1 P2 #1 1/2, PO1 P2 #2 1/2 and so on, the
// first is "#1".
const room = 5;
export function shortTags(units) {
  const words = units.map(unit => unit.own.split(/\s+/).filter(Boolean)), written = words.filter(list => list.length);
  const least = Math.min(...written.map(list => list.length));
  let lead = 0, tail = 0;
  if (written.length > 1) {
    while (lead < least && written.every(list => list[lead] === written[0][lead])) lead += 1;
    while (tail < least - lead && written.every(list => list.at(-1 - tail) === written[0].at(-1 - tail))) tail += 1;
  }
  return units.map((unit, i) => {
    const own = words[i].slice(lead, words[i].length - tail).join(' ');
    return own && own.length <= room ? own : unit.tag;
  });
}
