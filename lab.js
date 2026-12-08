// Cultivation Lab: the bench side of the route on one page. Each session in the still-air box in order,
// with its day, its printable card and the plan step behind it, then a pointer to the repeating lab work
// and the pages that explain each method. Restored on 2 December 2026 as the hub for the lab pages.
import { R, sessions, schedule } from './route.js';
import { dayNumber } from './calc.js';
import { sectionHeading } from './ui.js';

// What happens in each session, in a line. Numbers come from route.js.
const sessionLine = {
  pot: 'Broth jars, vault vials and any plates you pour, sterilized in the Instant Pot with a control in every run.',
  clone: `${R.clone.pieces} pieces from inside a young mushroom on each of ${R.clone.plates} bought plates.`,
  cleanup: 'The cleanest growing edge moved to a fresh plate, away from anything that came in on the tissue.',
  bank: `The clean-up plate cut into ${R.bank.vials} vault vials and ${R.bank.slants} backup slants in one sitting, plus a square for Jar A.`,
  grain: `Rye in quart jars, sterilized at 15 psi in your canner, then ${R.syringeDay.grainMl} mL of Jar B into each jar through its port.`,
  pack: `Fully white grain spawn mixed into pellets held hot and then cooled, in a drilled ${R.bucketPlan.gallons}-gallon bucket.`
};

// [route#anchor, title, what it covers]
const methods = [
  ['still-air-box', 'Build a covered still-air box', 'Build or buy, the study behind the design, the parts, the sizes and the routine.'],
  ['starter-lab/pot', 'The Instant Pot cycle', 'Water, setting, time and release for the Pro, and why every run carries a control.'],
  ['starter-lab/agar-plan', 'Where agar is needed', 'Every plate and slant the route uses, step by step and year by year.'],
  ['starter-lab/broth', 'Liquid culture broth', 'Jar A and Jar B: the recipe, the lids and how long each keeps.'],
  ['starter-lab/vials', 'Vault vials', 'Which vials to buy for water storage, and how they are filled.'],
  ['culture-bank', 'How a culture bank works', 'Why a vault of identical copies keeps a strain productive for years.'],
  ['bank-log', 'Bank log', 'The vault you made, what is left, and when each check or re-bank is due.'],
  ['recipes', 'Recipes', 'The route’s own recipes in one place, and the published ones it draws on.'],
  ['calculators/grain', 'Grain spawn hydration', 'Size a batch for a bucket’s spawn, plan jar portions, weigh drained grain, and record your own soak curve.'],
  ['fix/plate', 'Plate problems', 'Mold, wet spots, no growth, and what to do about each.']
];

export function labPage() {
  const rows = sessions.map(([id, title]) => {
    // A session's own task when it has one (the pot run), else the first task that uses its card.
    const task = schedule.find(entry => entry.id === id) ?? schedule.find(entry => entry.card === id);
    return { id, title, day: dayNumber(task.id), step: task.step };
  });
  return `<section class="panel lab-intro">
    <p>Everything you do at the bench happens in a few short sittings at the still-air box. Here they are in order, each with the day it falls on, its one-page bench card and the plan step it belongs to. Day 1 is the day the kit arrives.</p>
    <p class="chips"><a class="chip" href="#cards">All bench cards</a><a class="chip" href="#starter-lab">Bench and methods</a><a class="chip" href="#plan/rules">The eight rules</a></p>
  </section>

  <section class="block" id="lab-sessions">
    ${sectionHeading('lab-order', '01 / IN ORDER', 'Your lab sessions', 'The first time through. The run sheet moves them if a step runs late.')}
    <ol class="lab-sessions">${rows.map(({ id, title, day, step }) => `<li><span class="when">Day ${day}</span><div><h3>${title}</h3><p>${sessionLine[id]}</p><p class="chips"><a class="chip" href="#cards/${id}">Bench card</a><a class="chip" href="#plan/${step}">In the plan</a></p></div></li>`).join('')}</ol>
  </section>

  <section class="block" id="lab-loops">
    ${sectionHeading('lab-repeat', '02 / AFTER THAT', 'The lab work that repeats', 'Small sessions that keep the working culture young and the vault proven.')}
    <p>After the first bucket, four small jobs come round again, from a fresh Jar B every ${R.working.jarBMonths} months to a re-bank every ${R.bank.renewYears} years. <a href="#today">Your run sheet</a> dates each one, and the plan has the how: <a href="#plan/line">Keep a working line</a> and <a href="#plan/long">For years</a>.</p>
  </section>

  <section class="block" id="lab-methods">
    ${sectionHeading('lab-how', '03 / THE METHODS', 'How each piece works', 'The detail behind the sessions, with the evidence for each.')}
    <ul class="hub-grid">${methods.map(([href, title, text]) => `<li><a class="hub-card" href="#${href}"><strong>${title}</strong><span>${text}</span></a></li>`).join('')}</ul>
  </section>`;
}
