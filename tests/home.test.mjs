import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withDefaults } from '../journal.js';
import { homePage } from '../home.js';
import { growsPage } from '../planner.js';
import { primaryNav } from '../site.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const home = plan => homePage(withDefaults({ plan }));

test('home page: the grow planner, then the bucket handbook, lead the quick links before the guide and topics', () => {
  const page = home({});
  const shortcuts = page.match(/<nav class="home-block home-shortcuts sg-tokens"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(shortcuts);
  assert.deepEqual([...shortcuts[1].matchAll(/href="(#[^"]+)"/g)].map(([, href]) => href), [
    '#grows', '#bucket-plan', '#fruiting-chamber', '#setup/current', '#purchase/best', '#still-air-box/homz', '#starter-lab/lids', '#culture-bank/start', '#grows/add-vault', '#grows/recipe-broth', '#grows/add-broth', '#grows/add-grain', '#plan/grain', '#calculators/grain', '#substrate-energy', '#paper-archive'
  ]);
  assert.ok(shortcuts.index < page.indexOf('id="guide-title"'));
  assert.ok(page.indexOf('id="guide-title"') < page.indexOf('id="explore-title"'));
});

test('every page: the button beside Menu opens the planner, and the bar links where the script will link it', () => {
  const header = readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<header class="header">[\s\S]*?<\/header>/)[0];
  assert.match(header, /<a class="journal-link" href="#grows">Planner<\/a>\s*<button class="menu-toggle"/);
  const links = header.match(/<nav class="primary-nav"[\s\S]*?<\/nav>/)[0].matchAll(/<a href="#([^"]+)">([^<]+)<\/a>/g);
  assert.deepEqual([...links].map(([, route, label]) => [route, label]), primaryNav);
});

test('home page: the planner is a tap away from the records and the growing topics too, and its links land', async () => {
  const page = home({}), planner = growsPage(withDefaults({}));
  const links = [...new Set([...page.matchAll(/href="#grows(?:\/([^"]+))?"/g)].map(match => match[1] ?? ''))];
  assert.ok(links.includes('') && links.includes('history') && links.includes('lane-vault'), links.join(', '));
  for (const anchor of links.filter(Boolean)) assert.ok(planner.includes(`id="batch-${anchor}"`), anchor);
});

test('home page: the growing guide highlights the current stop', () => {
  const currentStop = plan => home(plan).match(/<li class="guide-stop is-here" aria-current="step">[\s\S]*?<h3><a href="(#[^"]+)">/)?.[1];
  assert.equal(currentStop({}), '#start');
  assert.equal(currentStop({ arrival: '2999-01-01' }), '#start');
  assert.equal(currentStop({ arrival: '2000-01-01' }), '#lab');
});

test('home page: shows the next task and backup prompt for a grow in progress', () => {
  const page = home({ arrival: '2000-01-01' });
  assert.match(page, /class="home-tasks"><li class="is-/);
  assert.match(page, /class="callout warn">[^<]+<a href="#records\/backup">Export a backup file/);
  assert.doesNotMatch(home({}), /class="home-tasks"|class="callout warn"/);
});

test('home page: eight illustrated topic lists with a shortcut to the Culture Bank selector', () => {
  const page = home({});
  const cards = [...page.matchAll(/<article class="topic-card">([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length, 8);
  for (const [, card] of cards) {
    assert.match(card, /<svg class="sg-icon"/);
    assert.match(card, /<ul class="topic-links"><li><a href="#/);
  }
  const bank = cards.find(([, card]) => card.includes('>Culture bank</a>'));
  assert.match(bank?.[1] ?? '', /href="#culture-bank\/start">Start from what you have/);
});

test('home page: the bucket handbook card opens the topic grid and counts your four buckets', () => {
  const grid = home({}).match(/<div class="topic-grid sg-tokens">([\s\S]*)/)?.[1] ?? '';
  const card = grid.match(/^<article class="topic-card topic-feature">([\s\S]*?)<\/article>/)?.[1];
  assert.ok(card, 'the handbook card comes first in the grid');
  assert.match(card, /<svg class="sg-icon"/);
  assert.match(card, /<h3><a href="#bucket-plan">Your bucket handbook<\/a><\/h3>/);
  assert.match(card, /0 of 4 buckets in the planner/);
  const links = [...card.matchAll(/href="#bucket-plan\/([^"]+)"/g)].map(([, anchor]) => anchor);
  assert.ok(links.includes('setup') && links.includes('recipe') && links.includes('clean'));
  assert.ok(links.includes('holes'), 'the handbook card links straight to the hole patterns');
  assert.match(card, /href="#bucket-plan\/holes">Drilling the holes</);

  const grows = [
    { id: 'a', name: 'O1 first oyster', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-12-01', harvests: [{ id: 'h', date: '2026-12-20', weight: 410 }] },
    { id: 'b', name: 'Bucket 9', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Colonizing', started: '2026-12-01', harvests: [] }
  ];
  const logged = homePage(withDefaults({ grows }));
  assert.match(logged, /1 of 4 buckets in the planner · 410 g picked/);
});

test('a page that didn’t start, from files of two versions, fetches them again once and opens again', async () => {
  const code = readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
  const site = 'https://lab.test', kept = new Map(), asked = [];
  let drawn = false, online = true, reloads = 0;
  const open = async () => {
    let loaded;
    new Function('addEventListener', 'document', 'sessionStorage', 'performance', 'location', 'fetch', code)(
      (name, run) => { assert.equal(name, 'load'); loaded = run; },
      { querySelector: () => drawn ? {} : null },
      { getItem: key => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value), removeItem: key => kept.delete(key) },
      { getEntriesByType: () => ['/app.js', '/style.css', '/assets/cap.png'].map(path => ({ name: site + path })).concat({ name: 'https://elsewhere.test/x.js' }) },
      { origin: site, reload: () => { reloads += 1; } },
      async (file, { cache }) => { asked.push([file, cache]); if (!online) throw new Error('offline'); }
    );
    loaded();
    await new Promise(done => setTimeout(done));
  };
  // Offline, there is nothing newer to fetch, and the next time it opens it tries again.
  online = false;
  await open();
  assert.deepEqual([asked.length, reloads, kept.size], [2, 0, 0]);
  online = true;
  asked.length = 0;
  await open();
  assert.deepEqual([asked, reloads], [[[site + '/app.js', 'reload'], [site + '/style.css', 'reload']], 1]);
  // Still nothing: it stops there, so it can't go round and round.
  await open();
  assert.equal(reloads, 1);
  // Once it starts, the next update gets its own try.
  drawn = true;
  await open();
  assert.deepEqual([reloads, kept.size], [1, 0]);
});
