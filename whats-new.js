// What's new: everything that changed in the guide, newest first, with a link to each part where it lives
// now. When the guide changes again, add a dated group at the top. Numbers come from route.js.
import { R } from './route.js';
import { dayNumber } from './calc.js';
import { modules } from './content.js';
import { displayDate } from './journal.js';
import { sectionHeading } from './ui.js';

const cardCount = modules.reduce((sum, [, , cards]) => sum + cards.length, 0);
const restoredCards = modules.flatMap(([, , cards]) => cards).filter(card => card[5]).length;

// [date, [[title, what changed, [[label, href], …]], …]]
const changes = () => [
  ['2026-12-02', [
    ['Your route starts from your kit', `Fruit your ${R.parent.kitName} when it arrives, clone a young mushroom onto ${R.clone.plates} bought plates on clone day (day ${dayNumber('clone')}), and bank the clone in its first weeks. ${R.second.name} comes the same way, from a kit bought on sale, and fruits from sterile supplemented bags. The named syringes are now the fallback if a clone fails.`,
      [['Start here', '#start'], ['Fruit the kit', '#plan/kit'], ['Clone day', '#plan/clone'], ['Clone day card', '#cards/clone'], [R.second.name, '#plan/lion'], ['Starting from a syringe', '#plan/syringe']]],
    ['The earlier pages are back', `Start here, Find your method, Cultivation Lab, Recipes and My setup return, rewritten for the kit start, with ${restoredCards} learning cards back under their old ids, so anything you marked read still counts. ${cardCount} cards in all.`,
      [['Find your method', '#finder'], ['Cultivation Lab', '#lab'], ['Recipes', '#recipes'], ['My setup', '#setup'], ['Your first kit', '#learn/start'], ['Other ways to grow', '#learn/recipes'], ['Equipment and planning', '#learn/equipment']]],
    ['A menu in the order you use it', 'The menu is Start, Learn, Lab, Grow and Records, and every page sits in exactly one group. The home page opens on the whole guide in six stops, and old links land on the page that holds their content now.',
      [['The home page', '#home'], ['Learning cards', '#learn']]],
    ['Decisions updated, nothing deleted', 'Three decisions from December 1 are marked replaced in the decision log rather than removed. The research archive gained entries for the new steps and the restored cards, and nothing in it was deleted.',
      [['Decision log', '#decision-log'], ['Sources and evidence', '#resources']]]
  ]],
  ['2026-12-01', [
    ['One dated plan', 'Every number on the route lives in one file, so the plan, the run sheet, the bench cards and the bench pages agree. Each step is a card: what to do, what done looks like, what to do if it isn’t, and how much evidence stands behind it.',
      [['The plan', '#plan'], ['Eight rules', '#plan/rules'], ['Evidence labels', '#plan/evidence'], ['Today', '#today'], ['Bench cards', '#cards']]],
    ['Help when something goes wrong', 'Fix a problem starts from what you see, then gives the likely cause, what to do, and whether to keep it or throw it out, for every living stage of the route.',
      [['Fix a problem', '#fix'], ['Plates', '#fix/plate'], ['Bucket, fruiting', '#fix/fruiting']]],
    ['Records that keep a culture traceable', 'My grows traces every batch to the culture it came from and charts harvest by transfer count. The bank log tracks the vault, trials turn buckets into evidence, and a backup file keeps it all safe beyond this browser.',
      [['Records and backup', '#records'], ['My grows', '#grows'], ['Bank log', '#bank-log'], ['Trials', '#trials']]],
    ['Tools for growing on', 'Calculators size a bucket, space out the next ones and read cost per pound from your records. After the harvest covers picking, storing, drying and cooking, and the shopping list opens on the first order with a dated price on each item.',
      [['Calculators', '#calculators'], ['After the harvest', '#after-harvest'], ['Shopping list', '#purchase'], ['Kits', '#kits']]],
    ['Evidence behind every step', 'Sources are grouped by the step they support and labeled by kind. The research archive behind the guide gained 12 recent papers, and its coverage audit maps the pages and cards to their evidence.',
      [['Sources and evidence', '#resources'], ['Why this route', '#grow-methods'], ['Choose a species', '#mushroom-tiers'], ['Culture bank', '#culture-bank']]]
  ]]
];

export function whatsNewPage() {
  const groups = changes();
  return `<section class="panel new-intro">
    <p>For the guide in the order you’ll use it rather than the order it changed, start from the six stops on the <a href="#home">home page</a>.</p>
    <p class="chips"><a class="chip" href="#start">Start here</a><a class="chip" href="#plan">The plan</a><a class="chip" href="#decision-log">Decision log</a></p>
  </section>
  ${groups.map(([date, items], i) => `<section class="block new-group">
    ${sectionHeading(`new-${date}`, displayDate(date).toUpperCase(), i === 0 ? 'Latest changes' : 'The rebuild')}
    <div class="new-grid">${items.map(([title, text, links]) => `<article class="panel new-card"><h3>${title}</h3><p>${text}</p><p class="chips">${links.map(([label, href]) => `<a class="chip" href="${href}">${label}</a>`).join('')}</p></article>`).join('')}</div>
  </section>`).join('')}`;
}
