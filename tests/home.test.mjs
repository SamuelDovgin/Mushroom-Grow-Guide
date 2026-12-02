import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withDefaults } from '../journal.js';
import { homePage } from '../home.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const home = plan => homePage(withDefaults({ plan }));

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
