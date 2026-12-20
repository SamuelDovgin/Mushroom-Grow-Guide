// Reopening the site where it was left: the page, and the section you were reading. The place is kept in the browser's
// local storage, which outlives a tab or a home-screen app that the phone closed. No DOM access here, so the tests can
// import it in Node.
import { parseHash } from './site.js';

export const lastKey = 'mushroom-lab-last';

const finite = value => Number.isFinite(value) ? value : 0;

// A saved place, cleaned: the page (its hash), how far down it was scrolled, which cards were open and how many there
// were, and the section that was under the header with how far below its top the screen began. A save that is missing,
// damaged or names a page the site no longer has gives null, so a bad save opens the home page and never breaks it.
export function parsePlace(text) {
  let saved;
  try {
    saved = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof saved?.hash !== 'string' || !/^(#[\w./%-]*)?$/.test(saved.hash)) return null;
  const page = saved.hash.slice(1);
  if (page && page !== 'home' && parseHash(page)[0] === 'home') return null;
  return {
    hash: saved.hash,
    x: Math.max(0, finite(saved.x)),
    y: Math.max(0, finite(saved.y)),
    openDetails: Array.isArray(saved.openDetails) ? saved.openDetails.filter(fold => typeof fold === 'string' || Number.isInteger(fold)) : [],
    folds: Number.isInteger(saved.folds) ? saved.folds : null,
    section: typeof saved.section === 'string' ? saved.section : '',
    into: finite(saved.into)
  };
}
