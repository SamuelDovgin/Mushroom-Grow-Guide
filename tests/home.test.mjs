import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withDefaults } from '../journal.js';
import { homePage } from '../home.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const home = plan => homePage(withDefaults({ plan }));

test('home page: the bucket handbook leads the quick links before the guide and topics', () => {
  const page = home({});
  const shortcuts = page.match(/<nav class="home-block home-shortcuts sg-tokens"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(shortcuts);
  assert.deepEqual([...shortcuts[1].matchAll(/href="(#[^"]+)"/g)].map(([, href]) => href), [
    '#bucket-plan', '#fruiting-chamber', '#setup/current', '#purchase/best', '#still-air-box/homz', '#starter-lab/lids', '#culture-bank/start', '#plan/grain', '#calculators/grain', '#substrate-energy', '#paper-archive'
  ]);
  assert.ok(shortcuts.index < page.indexOf('id="guide-title"'));
  assert.ok(page.indexOf('id="guide-title"') < page.indexOf('id="explore-title"'));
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
  assert.match(page, /class="callout warn">[^<]+<a href="#records\/backup">Save a backup file/);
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
  assert.match(card, /0 of 4 buckets in My grows/);
  const links = [...card.matchAll(/href="#bucket-plan\/([^"]+)"/g)].map(([, anchor]) => anchor);
  assert.ok(links.includes('setup') && links.includes('recipe') && links.includes('clean'));
  assert.ok(links.includes('holes'), 'the handbook card links straight to the hole patterns');
  assert.match(card, /href="#bucket-plan\/holes">Drilling the holes</);

  const grows = [
    { id: 'a', name: 'O1 first oyster', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Fruiting', started: '2026-12-01', harvests: [{ id: 'h', date: '2026-12-20', weight: 410 }] },
    { id: 'b', name: 'Bucket 9', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Colonizing', started: '2026-12-01', harvests: [] }
  ];
  const logged = homePage(withDefaults({ grows }));
  assert.match(logged, /1 of 4 buckets in My grows · 410 g picked/);
});
