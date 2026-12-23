// What you wrote on your containers. The planner gives each one a tag (PL1, GR2, W07); your own words, typed exactly as
// they are on the dish, jar or vial, go beside it and show in its place. This has the box you type them in, a short form
// for a row of vials too tight for whole labels, and counting on from one label to the next. They are saved in `labels`
// on the batch or bank entry, by the container's number (addToBoard and applyLabel in planner-moves.js), and read back by
// unitsOf and tubesOf in planner-model.js. No DOM here.
import { R } from './route.js';
import { escape } from './journal.js';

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

// The parts of a label that aren't a count: dates, however they are written, a year, and the P number.
const months = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const notCounts = [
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
