// The Records page: your numbers, a way to each log, and the backup file's export and restore (backup.js).
import { displayDate, grams, isBucketGrow } from './journal.js';
import { harvestTotals } from './calc.js';
import { routeData, siteMap, navLabel } from './site.js';
import { nextBankCheck, checkDue } from './bank-log.js';
import { backupStatus, holdings, restorePick } from './backup.js';
import { link } from './tools.js';

export function recordsPage(state) {
  const totals = harvestTotals(state.grows);
  const vials = state.bank.filter(entry => entry.type === 'water').reduce((sum, entry) => sum + Math.max(0, entry.left), 0);
  const routes = siteMap.find(([group]) => group === 'Records')[1].filter(route => route !== 'records');
  const status = backupStatus(state), held = holdings(state);
  const buckets = state.grows.filter(isBucketGrow);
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
      <div><dt>Next vault check</dt><dd>${checkDue(check)}</dd></div>` : ''}
    </dl>
    <ul class="hub-grid">${routes.map(route => `<li><a class="hub-card" href="#${route}"><strong>${navLabel(route)}</strong><span>${routeData[route][1]}</span></a></li>`).join('')}</ul>
    <section class="lab-section" id="records-backup" aria-labelledby="backup-title">
      <header class="lab-section-heading"><p class="eyebrow">BACKUP</p><h2 id="backup-title">Keep a copy outside this browser</h2>
        <p>Everything you record is saved in one place: this browser, or this home-screen app. A backup file is a complete copy of it, with every batch and the labels you wrote, the vault, harvests, run sheet, trials, shopping list and reading progress. Restore it here or on another device and it all comes back.</p></header>
      <div class="two">
        <section class="panel"><h3>Export</h3>
          <p>${status.due ? `<span class="status-pill due">${status.title}</span>` : `<strong>${status.title}.</strong>`} ${state.backupAt ? `${status.note}. ` : ''}${held ? `The file will hold ${held}.` : 'There is nothing to export yet.'}</p>
          <p>On an iPhone, choose <strong>Save to Files</strong>, then <strong>iCloud Drive</strong>, so that the copy outlives the phone. Anywhere else it goes to your downloads.</p>
          <div class="form-actions"><button class="button" type="button" data-backup-save>Export a backup file</button></div></section>
        <section class="panel"><h3>Restore</h3>
          <p>Choose a file you exported. It replaces everything saved here. You see what each one holds before you say yes, and you can undo it right after.</p>
          <div class="form-actions">${restorePick('Choose a backup file')}<button class="button secondary" type="button" data-backup-undo hidden>Undo the last restore</button></div></section>
      </div>
      <h3>What can erase your records</h3>
      <ul class="backup-risks"><li>Deleting the home-screen icon, clearing the browser’s website data, or losing the phone.</li>
        <li>Safari itself. It deletes what a site saved once you go 7 days without tapping anything on it. An app opened from its home-screen icon is exempt, so use the icon. ${link('webkitStorage')}</li></ul>
      <p class="help">Each browser and each home-screen icon keeps its own records. If yours seem to be missing, look in the other one first. To move them, export in one and restore in the other.</p>
    </section>`;
}
