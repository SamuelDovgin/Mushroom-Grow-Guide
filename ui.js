import { link } from './tools.js';
import { sources } from './content.js';

// Shared building blocks for the long guide pages (Lab, Culture bank, oyster guide, My setup).

// Keys cited but not defined; the check script fails if any appear.
export const missingSources = new Set();

export function sourcesLine(...keys) {
  for (const key of keys) if (!Object.hasOwn(sources, key)) missingSources.add(key);
  const known = keys.filter(key => Object.hasOwn(sources, key));
  return known.length ? '<p class="lab-sources">Sources · ' + known.map(link).join(' · ') + '</p>' : '';
}

// Collapsed by default: the eyebrow, heading and one-line answer stay visible; the body opens on demand.
export const card = (eyebrow, heading, answer, body, keys = [], { id = '', open = false } = {}) => `<details class="lab-card"${id ? ` id="${id}"` : ''}${open ? ' open' : ''}>
    <summary>${eyebrow ? `<span class="lab-eyebrow">${eyebrow}</span>` : ''}<span class="lab-card-heading">${heading}</span>${answer ? `<span class="lab-answer">${answer}</span>` : ''}<span class="lab-open" aria-hidden="true">Show details</span></summary>
    <div class="lab-detail">${body}${sourcesLine(...keys)}</div>
  </details>`;

export const sectionHeading = (id, number, label, description = '') => `<header class="lab-section-heading" id="${id}">${number ? `<p class="eyebrow">${number}</p>` : ''}<h2>${label}</h2>${description ? `<p>${description}</p>` : ''}</header>`;

export const toc = (route, label, items) => `<nav class="toc" aria-label="${label}">
    <p class="toc-title">On this page</p>
    <ol class="toc-list">${items.map(([anchor, text]) => `<li><a href="#${route}/${anchor}">${text}</a></li>`).join('')}</ol>
  </nav>`;

export const docLayout = (tocHtml, body) => `<div class="doc-layout">${tocHtml}<div class="doc-body">${body}</div></div>`;

export function table(caption, columns, rows, wide = false) {
  return `<div class="table-wrap oyster-table-wrap" ${wide ? `tabindex="0" role="region" aria-label="${caption}"` : ''}>
    <table class="oyster-table ${wide ? 'oyster-table-wide' : ''}"><caption>${caption}</caption>
      <thead><tr>${columns.map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}
