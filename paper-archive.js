import catalog from './research/catalog.json' with { type: 'json' };
import summaries from './research/paper-archive/summaries.json' with { type: 'json' };
import { escape } from './journal.js';

const topics = {
  agar: 'Agar and media', bank: 'Culture preservation', contamination: 'Contamination', economics: 'Costs',
  food: 'Postharvest and food', fruiting: 'Fruiting conditions', genetics: 'Strains and genetics',
  liquid: 'Liquid culture and spawn', pressure: 'Heat treatment', species: 'Species', substrate: 'Substrates and yield'
};
const excludedKinds = new Set(['Extension guidance', 'Agency guidance', 'Technical guidance',
  'Manufacturer or vendor guidance', 'Vendor specification', 'Manufacturer specification', 'Vendor protocol', 'Grower or community guidance', 'Book']);
const papers = new Map(catalog.filter(paper => !excludedKinds.has(paper.kind)).map(paper => [paper.id, paper]));
for (const summary of summaries) papers.set(summary.id, { ...papers.get(summary.id), ...summary });

const searchText = value => value.toLowerCase().replaceAll('’', "'");

const sourceURL = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
  } catch {
    return '';
  }
};

function metaLink(url, label) {
  const href = sourceURL(url);
  return href ? `<a href="${escape(href)}">${escape(label)}</a>` : '';
}

function appraisal(paper) {
  if (paper.basis === 'full text') return 'Full-text appraisal';
  if (paper.basis === 'abstract' || /appraised from the abstract/i.test(paper.limits ?? '')) return 'Abstract appraisal';
  if (paper.finding) return 'Appraised source';
  return 'Reading queue';
}

function paperCard(paper) {
  const { id, title, year, authors, journal, doi, url, kind, finding, limits, design, results, implication, license } = paper;
  const status = appraisal(paper);
  const topicLabels = paper.topics.map(topic => topics[topic] ?? topic);
  const citation = [authors?.join(', '), journal, year].filter(Boolean).join(' · ');
  const searchable = searchText([id, title, citation, doi, kind, status, ...topicLabels, design, finding, implication].filter(Boolean).join(' '));
  const original = metaLink(url, 'Read original');
  const doiLink = doi ? metaLink(`https://doi.org/${doi}`, doi) : '';
  const licenseLink = license ? metaLink(license, 'Source license') : '';
  return `<details class="lab-card paper-card" id="paper-${escape(id.toLowerCase())}" data-paper
      data-topics="${escape(paper.topics.join(' '))}" data-status="${finding ? 'appraised' : 'queue'}" data-search="${escape(searchable)}">
    <summary>
      <span class="lab-eyebrow">${escape([year, kind, status].filter(Boolean).join(' · '))}</span>
      <span class="lab-card-heading">${escape(title)}</span>
      <span class="lab-answer">${escape(topicLabels.join(' · '))}</span>
      <span class="lab-open" aria-hidden="true">Show details</span>
    </summary>
    <div class="lab-detail">
      ${citation ? `<p class="help">${escape(citation)}</p>` : ''}
      ${design ? `<p><strong>Study design</strong> ${escape(design)}</p>` : ''}
      ${finding ? `<p><strong>Finding</strong> ${escape(finding)}</p>` : '<p>This paper is in the reading queue.</p>'}
      ${results?.length ? `<ul>${results.map(result => `<li>${escape(result.value)} <span class="help">(${escape(result.locator)})</span></li>`).join('')}</ul>` : ''}
      ${limits ? `<p><strong>Limits</strong> ${escape(limits)}</p>` : ''}
      ${implication ? `<p><strong>For home growing</strong> ${escape(implication)}</p>` : ''}
      <p class="paper-links">${[original, doiLink, licenseLink, `<a href="#paper-archive/${escape(id.toLowerCase())}">Record ${escape(id)}</a>`].filter(Boolean).join(' · ')}</p>
    </div>
  </details>`;
}

export function paperArchivePage() {
  const entries = [...papers.values()].sort((a, b) => Number(Boolean(b.finding)) - Number(Boolean(a.finding))
    || (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title));
  return `<p><a class="chip" href="#resources">Sources and evidence</a></p>
  <form class="panel paper-filters" data-paper-filters role="search" aria-label="Filter papers">
    <div class="paper-field"><label for="paper-query">Search papers</label><input type="search" id="paper-query" name="query" placeholder="Title, author, keyword or DOI"></div>
    <div class="paper-field"><label for="paper-topic">Topic</label><select id="paper-topic" name="topic"><option value="">All topics</option>${Object.entries(topics)
      .map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}</select></div>
    <div class="paper-field"><label for="paper-review">Review status</label><select id="paper-review" name="review"><option value="">All records</option><option value="appraised">Appraised</option><option value="queue">Reading queue</option></select></div>
    <p data-paper-count role="status">${entries.length} papers</p>
  </form>
  <div class="paper-results">${entries.map(paperCard).join('')}</div>`;
}

export function filterPapers(form) {
  const { query, topic, review } = form.elements;
  const terms = searchText(query.value.trim()).split(/\s+/).filter(Boolean);
  const papers = form.nextElementSibling.querySelectorAll('[data-paper]');
  let count = 0;
  for (const paper of papers) {
    const { topics, status, search } = paper.dataset;
    paper.hidden = (topic.value && !topics.split(' ').includes(topic.value))
      || (review.value && review.value !== status) || !terms.every(term => search.includes(term));
    if (!paper.hidden) count += 1;
  }
  form.querySelector('[data-paper-count]').textContent = count ? `${count} of ${papers.length} papers` : 'No papers match these filters.';
}
