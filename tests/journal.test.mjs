import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderGrows, withDefaults, displayDate } from '../journal.js';

const record = (page, id) => page.match(new RegExp(`<article class="record[^"]*" id="batch-${id}">[\\s\\S]*?</article>`))?.[0] ?? '';

test('a kit or an outdoor bed is started, and a bucket is still injected', () => {
  const grows = [
    { id: 'kit', name: 'Kit 1', species: 'Pearl oyster', method: 'Ready-to-fruit kit', stage: 'Fruiting', started: '2026-12-03', passage: 0, harvests: [] },
    { id: 'bed', name: 'Bed 1', species: 'Wine cap', method: 'Outdoor bed or log', stage: 'Colonizing', started: '2026-12-04', passage: 3, harvests: [] },
    { id: 'bucket', name: 'Bucket 1', species: 'Pearl oyster', method: 'Oyster bucket', stage: 'Colonizing', started: '2026-12-01', passage: 5, harvests: [] }
  ];
  const page = renderGrows(withDefaults({ version: 1, grows }));
  for (const grow of grows.slice(0, 2)) {
    const card = record(page, grow.id);
    assert.ok(card.includes(`<p>Started ${displayDate(grow.started)}</p>`), `${grow.method} shows Started`);
    assert.doesNotMatch(card, /Injected/);
    assert.ok(card.includes(`<p class="lineage">P${grow.passage}</p>`), `${grow.method} has no grain P number`);
  }
  const bucket = record(page, 'bucket');
  assert.ok(bucket.includes(`<p>Injected ${displayDate('2026-12-01')}</p>`));
  assert.ok(bucket.includes('<p class="lineage">grain at P5</p>'));
});
