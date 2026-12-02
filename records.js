// Records hub and backup. Everything the site saves is one object in this browser's storage;
// the backup file is a copy of it that can be restored exactly.
import { localDate, displayDate, grams, withDefaults } from './journal.js';
import { harvestTotals, daysBetween } from './calc.js';
import { routeData, siteMap, navLabel } from './site.js';
import { nextBankCheck } from './bank-log.js';

export const backupFileName = (day = localDate()) => `mushroom-lab-backup-${day}.json`;

// The file's contents: the whole saved state plus when it was written.
export function backupJson(state, now = new Date()) {
  return JSON.stringify({ app: 'mushroom-lab', format: 1, exportedAt: now.toISOString(), state }, null, 2) + '\n';
}

// Parse a backup file. Returns [state, exportedAt] or throws with a reason a person can act on.
export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file isn’t a backup from this site: it isn’t valid JSON.'); }
  const saved = data?.app === 'mushroom-lab' ? data.state : data;
  if (saved?.version !== 1 || !Array.isArray(saved.grows)) throw new Error('That file isn’t a backup from this site: it has no journal in it.');
  if (saved.bank !== undefined && !Array.isArray(saved.bank)) throw new Error('The bank log in that file is damaged.');
  return [withDefaults(saved), data?.exportedAt ?? ''];
}

export const backupAge = (state, today = localDate()) => state.backupAt ? daysBetween(state.backupAt, today) : null;
export const hasRecords = state => state.grows.length > 0 || state.bank.length > 0 || Boolean(state.plan.arrival) || (state.trials ?? []).length > 0;

export function backupNotice(state) {
  const age = backupAge(state);
  if (!hasRecords(state)) return '';
  if (age === null) return 'You have records but no backup file yet.';
  if (age > 30) return `Your last backup file is ${age} days old.`;
  return '';
}

export function recordsPage(state) {
  const totals = harvestTotals(state.grows);
  const vials = state.bank.filter(entry => entry.type === 'water').reduce((sum, entry) => sum + Math.max(0, entry.left), 0);
  const routes = siteMap.find(([group]) => group === 'Records')[1].filter(route => route !== 'records');
  const notice = backupNotice(state);
  const buckets = state.grows.filter(grow => grow.method === 'Oyster bucket');
  const running = buckets.filter(grow => grow.stage !== 'Finished' && grow.stage !== 'Lost').length;
  const last = state.grows.flatMap(grow => grow.harvests ?? []).sort((a, b) => b.date.localeCompare(a.date))[0];
  const picked = buckets.filter(grow => grow.harvests?.length);
  const perBucket = picked.length ? grams(Math.round(harvestTotals(picked).grams / picked.length)) : '—';
  const check = nextBankCheck(state);
  return `<dl class="metrics records-metrics">
      <div><dt>Batches logged</dt><dd>${state.grows.length}</dd></div>
      <div><dt>Harvested</dt><dd>${grams(totals.grams)}</dd></div>
      <div><dt>Vault vials left</dt><dd>${state.bank.length ? vials : '—'}</dd></div>
      <div><dt>Last backup</dt><dd>${state.backupAt ? displayDate(state.backupAt) : 'Never'}</dd></div>
      ${state.grows.length || state.bank.length ? `
      <div><dt>Buckets running</dt><dd>${running}</dd></div>
      <div><dt>Last harvest</dt><dd>${last ? `${grams(last.weight)}, ${displayDate(last.date)}` : '—'}</dd></div>
      <div><dt>Harvest per bucket</dt><dd>${perBucket}</dd></div>
      <div><dt>Next vault check</dt><dd>${check ? displayDate(check) : '—'}</dd></div>` : ''}
    </dl>
    <ul class="hub-grid">${routes.map(route => `<li><a class="hub-card" href="#${route}"><strong>${navLabel(route)}</strong><span>${routeData[route][1]}</span></a></li>`).join('')}</ul>
    <section class="lab-section" id="records-backup" aria-labelledby="backup-title">
      <header class="lab-section-heading"><p class="eyebrow">BACKUP</p><h2 id="backup-title">Keep your records beyond this browser</h2>
        <p>Your journal, bank log, run sheet, trials, shopping list and reading progress are saved only in this browser. Clearing it, or switching phones, erases them. A backup file is a complete copy you can restore here or on another device.</p></header>
      ${notice ? `<p class="callout warn" data-backup-notice><strong>${notice}</strong> Save one now and keep it somewhere that is backed up, such as cloud storage or email to yourself.</p>` : ''}
      <div class="two">
        <section class="panel"><h3>Save a backup file</h3><p>Downloads <code>${backupFileName()}</code>. Saving one about once a month is plenty.</p>
          <div class="form-actions"><button class="button" type="button" data-backup-save>Save a backup file</button></div></section>
        <section class="panel"><h3>Restore from a file</h3><p>Replaces everything saved in this browser with the file’s contents. You will be asked to confirm.</p>
          <label class="file-pick">Choose a backup file <input type="file" accept="application/json,.json" data-backup-load></label></section>
      </div>
    </section>`;
}
