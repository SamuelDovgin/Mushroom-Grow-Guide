// The backup file: one copy of everything the site saves, which one button exports and another restores. The site keeps
// it all in this browser and nowhere else, so the file is what brings it back when the browser is cleared, a home-screen
// icon is deleted or a phone is lost. No DOM here: app.js hands the file to the phone or the computer and reads the one
// you pick, and the planner, Records, Today and the home page print what this says about the last one.
import { R } from './route.js';
import { daysBetween } from './calc.js';
import { displayDate, localDate, withDefaults } from './journal.js';

// Named to the minute, so that a second one the same day can't replace the first.
export const backupFileName = (now = new Date()) => `mushroom-backup-${localDate(now)}-${[now.getHours(), now.getMinutes()].map(part => String(part).padStart(2, '0')).join('')}.json`;

/* ---------- What has changed since the last one ---------- */
// How a list is sorted or shown, the note of the last backup itself, and what a batch keeps for its Undo button are no
// reason for a new one.
const aside = ['backupAt', 'backupMark', 'listVariant', 'listHideHave', 'storeStart', 'storeSort', 'undo'];
const isBlank = value => value === '' || value === null || (typeof value === 'object' && !Object.keys(value).length);
// A short fingerprint of everything else that is saved. The same records give the same one whatever order their fields
// were saved in, and a field that a later version of the site adds and leaves blank doesn't change it.
export function recordsMark(state) {
  const text = JSON.stringify(state, (key, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).filter(name => !aside.includes(name) && !isBlank(value[name])).sort().map(name => [name, value[name]])) : value);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i += 1) {
    a = Math.imul(a ^ text.charCodeAt(i), 2654435761);
    b = Math.imul(b ^ text.charCodeAt(i), 1597334677);
  }
  return [a, b].map(half => (half >>> 0).toString(36)).join('-');
}
export const changedSince = state => state.backupMark !== recordsMark(state);
// What a finished export leaves in the records: its day, and their fingerprint then.
export const backupStamp = (state, now = new Date()) => ({ backupAt: localDate(now), backupMark: recordsMark(state) });

/* ---------- The file ---------- */
// Everything saved, stamped as backed up the day it was written, so restored records know how old they are.
export function backupJson(state, now = new Date()) {
  return JSON.stringify({ app: 'mushroom-lab', format: 1, exportedAt: now.toISOString(), state: { ...state, ...backupStamp(state, now) } }, null, 2) + '\n';
}

// Reads a backup file. Returns [state, exportedAt], or throws with a reason a person can act on.
export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file isn’t a backup from this site: it isn’t valid JSON.'); }
  const saved = data?.app === 'mushroom-lab' ? data.state : data;
  if (saved?.version !== 1 || !Array.isArray(saved.grows)) throw new Error('That file isn’t a backup from this site: it has no journal in it.');
  if (saved.bank !== undefined && !Array.isArray(saved.bank)) throw new Error('The bank log in that file is damaged.');
  const state = withDefaults(saved), exportedAt = Number.isNaN(Date.parse(data.exportedAt)) ? '' : data.exportedAt;
  // A file from before the records were stamped still says when it was written.
  if (exportedAt && !state.backupMark) Object.assign(state, backupStamp(state, new Date(exportedAt)));
  return [state, exportedAt];
}

/* ---------- What it says ---------- */
const count = (n, one, many = `${one}s`) => n ? `${n} ${n === 1 ? one : many}` : '';
// What some records hold, in words: “3 batches, 18 vault vials and your run sheet”, or '' when there is nothing in them.
export function holdings(state) {
  const left = slants => state.bank.filter(entry => (entry.type === 'slant') === slants).reduce((sum, entry) => sum + Math.max(0, entry.left ?? 0), 0);
  const any = (...fields) => fields.some(field => !isBlank(state[field] ?? ''));
  const parts = [
    count(state.grows.length, 'batch', 'batches'), count(left(false), 'vault vial'), count(left(true), 'slant'),
    count(state.grows.reduce((sum, grow) => sum + (grow.harvests?.length ?? 0), 0), 'harvest'), count(state.trials.length, 'trial'),
    state.plan.arrival ? 'your run sheet' : '', any('have', 'purchaseQuantities') ? 'your shopping list' : '',
    any('shopping', 'tasks') ? 'your checklists' : '', any('read') ? 'your reading progress' : ''
  ].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0] ?? '';
}

export const hasRecords = state => state.grows.length > 0 || state.bank.length > 0 || Boolean(state.plan.arrival) || (state.trials ?? []).length > 0;
// Where the backup stands: what to call it, what goes under that, and whether it is time for a new one, which is at once
// for records that have none, and R.backupDays after the last once anything has changed.
export function backupStatus(state, today = localDate()) {
  if (!state.backupAt) return { title: 'Not backed up yet', note: 'Only on this device', due: hasRecords(state) };
  const changed = changedSince(state), day = state.backupAt === today ? 'today' : displayDate(state.backupAt);
  return { title: `Backed up ${day}`, note: changed ? 'Changed since then' : 'Nothing changed since', due: changed && hasRecords(state) && daysBetween(state.backupAt, today) >= R.backupDays };
}
// The same in a sentence, only when it is time for one.
export function backupNotice(state, today = localDate()) {
  if (!backupStatus(state, today).due) return '';
  return state.backupAt ? `You’ve added or changed things since your last backup, ${daysBetween(state.backupAt, today)} days ago.` : 'Your records are only on this device, with no backup yet.';
}
// The day the run sheet counts the next one from (calc.js): '' before the first, and null while nothing has changed
// since the last, so that it has no row then.
export const backupFrom = state => !state.backupAt ? '' : changedSince(state) ? state.backupAt : null;

// The button that picks a backup file to restore, on Records and on an empty planner.
export const restorePick = words => `<label class="button secondary file-button">${words}<input type="file" accept="application/json,.json" data-backup-load></label>`;
