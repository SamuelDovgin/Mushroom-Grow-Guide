# Improving The Mushroom Lab

An audit of the site as of 2026-12-08 (commit `be3dfb3`) and a plan for what to change. It covers where the app needs the most work, the changes that would help most, and a design for a simple grow planner with expectations and gram weights for every batch.

The audit describes the site at that commit. [Progress](#progress) lists what has been built since. No page is folded or removed. Changes to the home page, the menu and the publishing rule are proposals, marked *your call* and collected at the end.

## Progress

After the audit, on 2026-12-08 unless a date is given:

- **Your own words on every container (2026-12-23)** (win 1). Each dish, jar, vial, slant, bag and bucket has a box for what you wrote on it, in the form that adds it and in its drawer. What you type shows word for word on its picture, and beside the planner's tag (PL1, W07) in lists, messages and the bank log. "Fill in the rest" counts on from the first label, A to B or #1 to #2. A new batch can say which one dish or jar it came from.
  - **On an iPhone.** The date box no longer runs off the right side of a form. A long choice in a drop-down no longer makes the page scroll sideways, which it did on Calculators at 440 px wide. The box you're typing in stays above the keyboard.

  Checked in Safari on a simulated iPhone 17 Pro Max: none of 200 date boxes, on 42 pages and forms at 320, 375, 393 and 440 px wide, runs outside its form, and none of those pages scrolls sideways. It has not been tried on a real iPhone yet.
- **The grow planner, rebuilt (2026-12-22)** (wins 1 and 3). My grows is called Grow planner now and leads the Grow menu, at the same address and with the same saved record. The next two items describe the board it replaced, which was cards of text about 13 phone screens long.
  - **A shelf for each kind of container.** Six lanes follow the culture: Vault, Petri dishes, Liquid culture, Grain spawn, Buckets & bags, and Fruiting. Every container is drawn with the label you write on it: each dish, jar, bag and bucket, and each vault tube by its number. A dashed row in a lane is the next thing the route starts there.
  - **A tile, then a drawer.** A tile says how many days since it was cloned, inoculated or mixed, and what comes next and when. A tap opens a drawer with the one step to record, its stages in pictures, a timeline, its labels, its harvest, and its recipe in grams. Any step can be put on the day it happened, and undone the same day.
  - **＋ Add** takes anything by its picture, on the day it started, including grain in bags and a bucket already packed.
  - **Today, a calendar, recipes and history.** The page opens on what needs you now and what comes next. The recipes give the ratio and the amounts for agar, broth, grain, both buckets and the vault, for as many as you say.
  - **When to shake grain.** Each load gets a window to shake it, 7–14 days after inoculating. It is the one new number, from two growers' guides.
  - **One record.** The run sheet on Today reads the planner: a task its batches or vault show done is done there, on that day, and what follows moves to match. Undo it on the board and it is open again. A task you mark by hand keeps your date.
  - **Another day.** A page left open redraws when you come back to it on a new date.

  In a browser at phone size (375 × 812), the board with a kit and two dishes on it is about 3 screens long, and one with nine open batches and two vault entries about 5.5. Nothing scrolls sideways from 320 to 1,440 px wide. Every control is at least 44 px on a touch screen, except the calendar's days, which are about 42 px wide on a phone. A record saved by the old board opens in the new one unchanged. On your iPhone the date box ran off the side of its form, fixed above.
- **The grow planner, first version** (win 1). My grows is the planner now, at the same address. Each batch is a card that gives its stage, the day count and what to expect next, with dates. A bucket's card has a weigh-out sheet: the handbook's grams beside the grams you weigh, with the targets following the pellets you actually used. Every card lists its windows and gram targets beside what you recorded, marked early, on time or late. One tap records the next stage with today's date, and can be undone the same day. The kit and buckets O1, O2, L1 and L2 wait as cards you start with one tap; starting the kit starts the run sheet's clock, and a bucket's card comes back for its next round once the batch is finished or lost. Each harvest keeps a flush number and a note, and the add form sits below the cards. Grain jars became batches of their own in the second pass, below. Still to build: the run sheet reading its bucket rows from the batches, and the planner's outlook on the home page.
- **The stage board** (win 1, second pass). My grows is now a board like your microgreen planner's. It has six lanes: Not started, Prep, Growing, Ready, Fruiting and Vault. Each batch is one card in the lane for where it stands, and one tap moves it to the next lane.
  - **More kinds of card.** Each bucket's grain jars, Jar A and Jar B, and the clone, clean-up and restart plates have cards like the kit's and the buckets'. Each vault entry has a card with the Bank log's three buttons.
  - **Prep.** A card in Prep lists its prep as steps you tick, each with the one number it needs. The grain's card gives the rye to weigh for its bucket, and a bucket's card has its weigh-out sheet.
  - **What it was made from.** The move that makes a batch records its source, strain and P number: the clone plates from the kit, the vault and Jar A from the clean-up plates, Jar B from Jar A, grain from Jar B, and a bucket from its grain jars, which packing marks used up.
  - **Ready, and what is next.** Grain, broth and plates are marked ready with one tap, and a ready card names what it feeds next.
  - **The vault.** "Banked today" writes the vials and the backup slants to the Bank log. Each vault card shows what is left and whether a check or re-bank is due. Two months after Jar A is inoculated, the next Jar A's row comes back with a restart plate's beside it, and starting that plate logs its vial as used.
  - **Today's outlook.** A panel at the top lists every batch that is late or expected now, and every vault entry whose check has come round.
  - **Short cards.** A card's face gives what it is, what it came from, where it stands and its next move. The tables, the history and the Edit form sit in one fold, and the Edit form shows only the fields for its kind of batch.
  - **Lion's mane's own rows.** The second culture has the rows pearl oyster has: its kit, its clone and clean-up plates, its vault, Jar A and Jar B, and a restart plate when its Jar A comes due. Only the "Lion's mane kit" row shows until you start it. Then the others follow, each named with its code, such as "LM1 Jar A". A move draws only on its own culture, so pearl oyster's Jar B never takes a lion's mane Jar A or asks about one. The lion's mane kit shows no pin or harvest windows, because the only ones the route has are from the oyster kit's booklet, and starting it leaves the run sheet's clock alone. On Today its care follows the plan's lion's mane step, with a reminder to clone a young head from its first pins until its clone plates are on the board. A strain you type by hand counts as the same culture whatever its apostrophe, capitals or spacing.

  - **Pictures on the board (2026-12-09).** Every card has a picture of what the batch is at the stage you last recorded: a jar's grain turning white, a pail steaming, then growing through, then with mushrooms at its holes, a kit with small mushrooms and then a bunch at its window, a plate with its halo. Pearl oyster is drawn as caps on stems and lion's mane as a shaggy ball, and a pin is the fruit drawn small. A thin track under the picture fills step by step. Each lane heading has an icon, a vault card shows its tubes with the used ones dashed, and a card's fold opens on "Stage by stage": its stages in pictures, the current one ringed. A picture changes only when you record a move, so it is not a measurement of growth, and the fold says so. A screen reader skips the pictures, because the card's words say the same.

  In the preview at phone size, with a made-up record of 13 batches and two vault entries, a card outside Prep and Fruiting took a quarter to under half a screen, a card in Prep 0.8 to 1.3 screens and a fruiting bucket's about three quarters. The whole board ran about 13 screens. A second made-up record with both cultures on the board (13 batches, none in Prep, and four vault entries) ran about 10 screens, and the "Lion's mane kit" row adds a third of a screen to a board with nothing started. On a touch screen every button, fold and number box on the board is at least 44 px tall; the two page folds, the Add batch button and the weigh-out boxes were shorter until a later fix that day. The pictures made the board about half a screen longer: with nothing started it went from about 7 screens to about 7.5, and the second made-up record from about 10 to about 11. With every fold open nothing scrolls sideways at 320, 375, 430 or 768 px wide, and a bucket's five stage pictures share one row from 375 px up. It has not been tried on an iPhone. What it leaves out is listed under [First version, and later](#first-version-and-later).
- **Grain sized by the bucket** (commit `c826eb5`). Size a bucket and the grain calculator open on the 2-gallon recipe. The plan, the grain card and the handbook give the rye and the jars for each bucket: about 217 g dry in one quart jar for pearl oyster and about 290 g in two for lion's mane, with one more jar as the control. The calculators no longer describe the 5-gallon bucket or say "blue oyster". This closes two of the five gaps in the gram table and starts win 2: the old bucket is read 48 times now, down from 58.
- **Phone form fields** (win 5, in part). On a phone or touch screen every text field, select and textarea is 16 px, the size below which iOS Safari zooms the page on focus. On a made-up record in the preview at phone size, 256 of 260 fields were under 16 px before and none are now, and desktop sizes are the same on every page. It has not been tried on an iPhone yet. The planner has since put your batches above the add form.
- **The four small bugs.** Records counts lion's mane buckets. A kit is "Started", and My grows says grain or grain jars where it said grain bag. "Try a bonus crop" is marked optional: it is never overdue, never leads the "Next" line, and has a Skip button.

## The short version

The guide is the strong half of this site. It runs to 30 pages and about 143,000 words, prints every number from one file and gives a source for every claim.

The half where you record what you did is the weak one:

- It is five pages and about 1,600 words, roughly 1% of the site.
- It keeps two records that don't know about each other: the run sheet on Today and the batches in My grows.
- It sends most bench measurements to a free-text Notes box.
- Its date arithmetic still uses the 5-gallon bucket that the handbook replaced with 2-gallon buckets in early December.

So the site explains a grow much better than it helps you run one. A grow planner like the one in your microgreen site fixes exactly that, and it is the biggest win on the list.

## Biggest wins, ranked

| # | Change | What you get | Size | Status |
|---|---|---|---|---|
| 1 | Build the grow planner | One screen with every batch: its recipe in grams, what you weighed, what to expect and when, and one button for the next move | Large | Built, and rebuilt on December 22 as a picture of every container, by kind; the home page outlook is still your call |
| 2 | Finish the move to 2-gallon buckets | Every page, calculator and expected date agrees with the handbook | Medium | Started: the calculators and the grain |
| 3 | Keep one record, not two | Logging "packed" or "pins" once updates both the batch and the run sheet, and optional tasks can be skipped | Medium, built with 1 | Done: the run sheet reads what the planner records, the planner and the Bank log share the vault, and optional tasks can be skipped |
| 4 | Put "Where you are" first on the home page (*your call*) | Today's task on the first phone screen instead of the eleventh | Small | Waiting on your call |
| 5 | Fix the forms for a phone | No zoom on every field, your batches above the add form, wording that fits a kit | Small | Done in the preview; not yet tried on an iPhone |
| 6 | Make backups safe to restore and harder to forget | A restore that merges, no silent overwrite between two tabs, and a reminder tied to new entries instead of a 30-day clock | Medium | Partly done on December 23: Export really saves a file from an iPhone’s home-screen icon, the reminder follows changes, and a restore can be undone. Merging and the two-tab overwrite are open |
| 7 | Show one cost figure | The home page, the shopping list and the learning cards agree on what this costs | Small | Not started |
| 8 | Load only the page you opened, and work offline | A faster first load, a site that opens at the bench with no signal, and no broken state after a push | Medium | Not started |
| 9 | Turn on the guard rails | The research check runs on every commit, the tests run on every push, and one browser test covers the bench path | Small | Not started |
| 10 | Make the long pages navigable | A contents list on the Shopping list, and tables that stack on a phone | Small to medium | Not started |
| 11 | Tidy the CSS and the file layout | Cheaper changes later; nothing a reader sees | Medium, last | Not started |

Small is about an hour of work, medium is one sitting, and large is two or three.

## The grow planner

The first version was built on December 8 as My grows upgraded, and a second pass the same day made it a stage board (see [Progress](#progress)). What follows is the design it was built from. Where the build differs or stops short, a line beginning **Built:** says how, as that board stood. It was rebuilt on December 22, and [Progress](#progress) says what changed.

### What it is

One page that lists every living batch as a card: the kit, each load of grain jars, and buckets O1, O2, L1 and L2. Each card shows four things:

1. The recipe in grams, with a column for what you actually weighed.
2. What to expect: the time windows and the yield per flush.
3. Where the batch stands against those windows: early, on time or late.
4. One button for the next move, such as "Pins today" or "Picked … g".

**Built:** all four for the kit and the buckets, and cards for more than the design listed: each bucket's grain jars, Jar A and Jar B, the clone, clean-up and restart plates, and each vault entry. Grain, broth and plates have no gram targets, so their cards give dates only. The grain's card has the rye to weigh and a field for what you weighed, and the broth's grams are in its prep list. A bucket's card now starts the day its pellets are heated, because its grain has a card of its own.

### What to borrow from the microgreen planner

| Microgreen planner | Mushroom planner |
|---|---|
| Add one tray | Add one batch: pick a kind and everything else is filled in, including the next free bucket ID |
| The crop method is frozen with the tray | The recipe and the expectations are frozen with the batch, so a later handbook edit doesn't rewrite an old batch's targets |
| Stage lanes | Stage groups: Not started, Colonizing, Pinning, Fruiting, Resting, Done |
| Today's outlook | The same, three lines at most, drawn from the run sheet and the batches |
| Sowing inputs in grams | A weigh-out sheet in grams |
| Harvest weight | Harvest weight per flush, shown against that flush's target |
| Export, and import with merge | The same (win 6) |

**Built:** the one-tap start, the targets saved with the batch, the weigh-out sheet, the harvest per flush, the stage lanes and Today's outlook. There are six lanes rather than one per stage: Not started, Prep, Growing, Ready, Fruiting and Vault. A bucket that is pinning, fruiting or resting stays in Fruiting, and finished and lost batches fold away below the board. The outlook lists everything late or expected now, so it can run past three lines. It reads the batches and the vault, not the run sheet. The merging import is not built.

Leave these out of the first version: the audit trail of corrections, the calendar view, photos and weight checks. Mushroom batches are few and slow, about seven cards over three months rather than a tray every few days, so I first judged a plain list of cards to be enough. You asked for the lanes on December 8. With grain, broth, plates and the vault on it, the board holds about fifteen cards over the first run.

The planner should ask only for what your gear can measure. You have a scale and a calendar and aren't buying a hygrometer or a probe thermometer, so every weight and date is a field and the room targets are shown as text.

### A batch card

```text
O1 · Pearl oyster · 2-gallon bucket                Colonizing · day 9 of 7–21
Packed Feb 12 from grain jars G1 (PO1)

Next: first flush expected Mar 5 – Mar 19 (weeks 3–5)
[ Pins today ]   [ Picked … g ]   [ Lost ]

Weigh-out             Target      Actual
Dry pellets           1,000 g     1,004 g
Boiling water         1,500 g     1,498 g
Hydrated substrate    2,500 g     2,502 g
Grain spawn (15%)       375 g       381 g
Packed, without tare  2,875 g     2,883 g

Expect                Target      Actual
Colonized             1–3 weeks   –
First flush           350–600 g   –
Second flush          150–300 g   –
Total, 2–3 flushes    500–900 g   –
```

Type the pellets you actually used and the other targets scale with them, as the handbook's 800 g and 600 g rows already do: water is 1.5 times the pellets, and spawn is 15% or 20% of the hydrated weight.

**Built:** the same content, arranged for the board. A card's face is short: a picture of its stage, its name, what it is, what it was made from, where it stands and its next move. In Prep the face also has the prep list and, for a bucket, the weigh-out sheet. While a batch fruits, the face has the harvest form. The two tables, the history and the Edit form sit in one fold, "Details and Edit batch". The main button is the batch's next stage, with "Mark finished" (or "Used up" on ready grain, broth and plates) and a same-day undo beside it. Marking a batch lost stays in the Edit form, because it asks for the cause.

### Gram weights the planner carries

Every number below is already in [route.js](route.js) or the grain tool. The planner prints them from there and retypes none of them.

| Batch | Goes in | Comes out |
|---|---|---|
| Agar, one pour | 500 mL water, 10 g malt, 10 g agar | 20–24 plates |
| Broth, Jar A | 200 mL distilled water, 6 g light malt | Grown out in 7–14 days |
| Broth, Jar B | 225 mL distilled water, 7 g light malt | Grown out in 7–14 days; 3–5 mL doses each grain jar |
| Vault | 20 vials, each 1.2 mL water and 3 plugs | 20 stored copies |
| Grain jars for one bucket | About 217 g dry rye in one quart jar for pearl oyster, about 290 g in two jars for lion's mane, and one more jar as the control; soaked 12 hours, simmered 10–20 minutes, 90 minutes at 15 psi | 375 g or 500 g of spawn |
| Pearl oyster bucket | 1,000 g pellets, 1,500 g boiling water, 375 g spawn (15%) | 2,875 g packed; first flush 350–600 g, second 150–300 g, total 500–900 g |
| Lion's mane bucket | 1,000 g pellets, 1,500 g boiling water, 500 g spawn (20%) | 3,000 g packed; first flush 200–350 g, second 50–150 g, total 250–500 g |
| All four buckets | 4,000 g pellets, 6,000 g water, 1,750 g spawn | 1.5–2.8 kg if all four succeed |

Laying the numbers side by side showed five gaps. Two closed on December 8 (see Progress): the grain jars have gram weights, and each bucket has its rye and its jar count. Three remain:

- **Lion's mane yield.** The handbook plans on 250–500 g a bucket. The substrate energy model gives about 815 g for the same recipe (range 570–1,060 g). For pearl oyster the two agree: 500–900 g against about 780 g. The planner has to show one of them. *Your call*; I'd show the handbook's lower figure and give the model's as a second opinion.
- **The kit.** `route.js` has the kit's timings and no gram target.
- **Tare.** No page records the weight of an empty bucket and lid, which later weight checks need.

**Built:** the planner shows the handbook's 250–500 g for lion's mane. The kit's card says it has no gram target yet, so weigh every pick. Jar A's and Jar B's prep lists carry the broth's grams, and the grain's card carries the rye. The agar pour is not on the board: plates arrive the day they are cloned, transferred or plated. Tare is still unrecorded.

### Expectations the planner lists

| Batch | Stage | Expect | Where the number lives |
|---|---|---|---|
| Kit | First pins | About a week | `R.kit.pinWeek` |
| Kit | First harvest | About 10 days | `R.timing.kitHarvest` |
| Grain jars | Colonized | 2–3 weeks at 65–75 °F; shake at about a third white | `R.grain`, written for the bought bag |
| Bucket | Colonized | 1–3 weeks at 68–74 °F | `R.bucketPlan` |
| Bucket | First flush | Weeks 3–5 after packing | Handbook timeline |
| Bucket | Second flush | Weeks 5–7 | Handbook timeline |
| Bucket | Third flush | Weeks 7–9, optional | Handbook timeline |
| Bucket | Soak between flushes | 20–30 minutes for pearl oyster, 5–10 for lion's mane, only if dry | `R.bucketPlan` |

Each window shows as "day 24 of 21–35" with early, on time or late beside it.

The handbook says these are planning targets and warns against counting on a set number or timing. The planner should carry the same label. Once two buckets have finished, it shows your own numbers beside the targets.

**Built:** each window shows as its two dates, counted from the day the batch was started or packed, with "Expected now" or "Late" while nothing is recorded and early, on time or late once something is. The kit's windows are pins in 7–14 days and a first harvest in 10–21 (`R.kit.pinDays`, `R.kit.harvestDays`). The flush weeks moved from the handbook's table into `R.bucketPlan.flushWeeks`, so the handbook and the planner print the same numbers. The page carries the planning-figures label. The soak is not on the card, and your own numbers beside the targets wait for finished buckets. Grain jars, broth jars and plates have windows too, all from `route.js`: grain fully white 2–3 weeks after inoculating; a clear-broth check 3 days after the broth is made, then ready 7–14 days after inoculating; and for Jar A and Jar B, when the next one is due. The plates' dates are judged by eye, so they read "about" a date and are never marked late.

### How it stores things

Extend each record in `state.grows`. Don't add a third store.

**Built:** optional fields on a batch and two on a harvest, flatter than first sketched. A bucket:

```js
{
  // existing: id, name, species, method, stage, started, packed, pins, dry, cost, notes, harvests
  waterG: 1498, spawnG: 381, packedG: 2883,   // what you weighed; the pellets (or a grain load's rye) stay in the existing `dry`
  targets: {                                  // the handbook's numbers on the day the planner started the batch
    kind: 'oyster', pelletsG: 1000, waterG: 1500, spawnPercent: 15, grainWeeks: [2, 3], colonizeWeeks: [1, 3],
    flushWeeks: [[3, 5], [5, 7], [7, 9]], flushes: [2, 3], firstG: [350, 600], secondG: [150, 300],
    totalG: [500, 900], saved: '2026-12-08'
  },
  prepared: '2026-12-07',                     // the day prep began: here, the pellets heated
  source: '<id of its grain jars>',           // what it was made from: a batch or a bank entry
  prep: ['weigh', 'pour'],                    // the prep steps ticked
  undo: { action: 'packed', date: '2026-12-08', stage: 'Prep', packed: '', pins: '',      // the day's last move,
    before: { stage: 'Prep', packed: '', passage: null }, added: ['source'],             // what it changed,
    also: [{ id: '<its grain jars>', stage: 'Ready' }] },                                // and the grain it used up
  harvests: [{ id, date, weight, flush: 1, note: '' }]
}
```

Grain jars, a broth jar or plates add:

```js
{
  ready: '2026-12-20',   // the day you marked it ready
  role: 'jarB',          // jarA, jarB, clone, cleanup or restart
  bucket: 'O1',          // the bucket a grain load is for
  count: 1               // its quart jars, or its plates
}
```

The kind of batch is read from the existing `method`. The board added two methods (liquid culture jar and agar plates) and two stages (Prep and Ready) and renamed none, so the saved version is still 1. A record with none of the new fields renders as before, and tests cover an old record, an edit and a backup file. A batch started from the Add form has no saved targets and follows `route.js`. The link from a bucket to the jars it came from is `source`, and the three free-text lineage fields now show only on a batch saved with them. A bank entry can carry a `source` too: the plates it was cut from. The tare weight is still not recorded.

The arithmetic is in `planner-model.js`, with no DOM access, tested in Node like [calc.js](calc.js): the kind of a batch, its recipe for a pellet weight, its windows and their timing, its picks grouped by flush, where it stands today, which batches are not started, which lane a batch is in, what a move can draw from, and what a batch was made from. The page and its one-tap moves are in `planner.js`.

### One record, not two

Today's run sheet and My grows are separate records, and it shows:

- I recorded first pins on O1 in My grows, and "Pins in bucket 1" stayed open on the run sheet.
- The run sheet has rows for bucket 1 and bucket 2 only. The handbook has four buckets.
- "Try a bonus crop" was optional with no skip, and stayed "Overdue" at the head of the "Next" line once its date passed. It can be skipped now.

The fix for the first two is for the run sheet to read its bucket rows from the batches. Packing O1 in the planner ticks "Pack O1" on the run sheet.

**Built:** starting the kit from its card starts the run sheet's clock, or takes the clock's date when it is already running. Since December 22 the run sheet also reads every other task the planner can show: pins, clone day, the picks, the clean-up, banking, Jar B, the grain, and buckets 1 and 2 as the first two you pack, whichever they are. The board and the Bank log are one record: "Banked today" on the vault's row writes the two bank entries, a restart plate logs its vial as used, and a vault card's buttons are the Bank log's own.

### Where it lives

You chose on December 8 to make the planner the new face of My grows rather than a 30th page, and it was built that way. The address stays `#grows`, the data stays where it is, and old links keep working. Today stays the dated run sheet, and the handbook's "Your four buckets" table reads from the same model. Since December 22 the menu calls it "Grow planner" and lists it first under Grow.

### First version, and later

First version, with what was built on December 8:

1. `planner-model.js` and its tests. *Built.*
2. The kit and the four handbook buckets listed as "not started" cards, so there is nothing to set up. *Built. A bucket's card comes back once its batch is finished or lost.*
3. One-tap moves that stamp today's date, each with an undo. *Built. The undo lasts until the end of the day.*
4. The weigh-out sheet and the expectations on each card. *Built.*
5. Grain jars as a kind, with "spawn on hand" against "spawn the next bucket needs". *Built in the second pass: each bucket's row says where its grain stands, and packing the bucket uses its jars up. There is no running total of spawn in grams.*
6. A flush number and a note on each harvest. *Built.*
7. The planner's three-line outlook on the home page. *Built at the top of My grows, not on the home page, whose order is still your call.*

Second pass, the stage board, also on December 8:

1. Six lanes, with every batch one card that moves lane to lane. *Built.*
2. Cards for grain jars, Jar A and Jar B, and the clone, clean-up and restart plates, each with its prep list and when it is ready. *Built. The agar pour has no card.*
3. What each batch was made from, recorded by the move that makes it. *Built.*
4. The vault on the board, with banking and restarts writing the Bank log. *Built. Proving the vault is a line on each vault card and its "Check passed" button; the proof plate has no card.*
5. Rows for a second culture. *Built the same day, after the board. Lion's mane has its own rows for the kit, the plates, the jars and the vault, and each culture's moves draw only on its own batches. Its kit has no pin or harvest windows, since the route has only the oyster kit's booklet. A culture started from a syringe has no row for the syringe: it begins with a batch you add by hand, and its first plates go on the clone plates' row, whose words describe cloning from a kit, and record no source.*
6. An undo for a start. *Not built. Every later move can be undone the same day. A card started by mistake is deleted under Edit batch, and a restart plate's vial is put back in the Bank log's Edit form.*

Third pass, pictures, on December 9:

1. A picture on every card, drawn for the stage you recorded, with a track of its steps. *Built.*
2. An icon on each lane heading, the tubes on each vault card, and each fold's stages in pictures. *Built. The pictures follow the recorded stage, not the day count, so a batch looks the same on day 2 and day 12 of a stage.*

Later:

- Bucket weight checks and a soak log (grams before and after, and minutes).
- Expected against actual, per flush and per bucket, feeding the handbook's targets.
- Batch cost filled in from the shopping list's prices.
- Photos, kept in IndexedDB rather than in the `localStorage` record.
- A calendar file (`.ics`) of the expected windows, for reminders. The planner has a calendar view since December 22, on the page only.
- A printable pack-day card with the weigh-out sheet.

### Done when

- Adding O1 takes one tap and no typing. *Met.*
- Pack day takes five weights, entered on a phone without the page zooming. *Met in the preview: you type four and the sheet adds up the hydrated pellets. Not yet tried on an iPhone.*
- Every card says what is expected next and whether the batch is early, on time or late. *Met.*
- Logging a pick updates the flush total, the percentage of target and the run sheet. *Partly: the flush total and whether it is under, on or over target, and the biological efficiency. The run sheet reads the first pick, since December 22.*
- No number in the handbook's "What to record" table is sent to Notes. *Partly: the substrate, spawn and packed grams have fields. The heat step, the room's temperature and humidity, and the soak still go to Notes.*
- A backup saved before the change restores after it. *Met, with a test.*
- Every step from the clone plates to the vault has a card that says when it is ready. *Met for both cultures.*

## Where it needs the most work

In order, most work first.

### 1. Recording

The planner fixed four of these six on December 8, and part of the other two.

- My grows has no way to log quart grain jars. Its methods are "Grain bag", "Small test bag", two bucket kinds, a kit and an outdoor bed, and its first stage is "Grain bag". You make your grain in jars. *Fixed with the board: each bucket's grain jars are a batch with its own card, prep list and rye weight, and broth jars and agar plates are kinds of batch too.*
- A harvest was a date and a weight, with no flush number and no note. *Fixed.*
- The handbook's "What to record" table had nine rows. Six sent something to Notes, and three went there whole. *Partly fixed: the grams have fields on the weigh-out sheet. Five of its ten rows still send something to Notes, three of them whole: the heat step, the temperatures and humidity, and the soak. A bucket's prep list has a tick for each part of the heat step; how it went still goes to Notes.*
- A lion's mane bucket got no expected window at all. *Fixed.*
- A pearl oyster bucket got a window from the old 5-gallon model: pins two weeks after packing, then four weeks of picking. *Fixed in My grows, which prints the handbook's weeks. The run sheet still uses its own offsets: for a bucket packed on February 12 it says first harvest March 3, and the handbook says March 5–19.*
- Expectations sat in three places that didn't agree: the handbook's targets, the substrate energy model and the journal's windows. *The journal's windows are gone. The handbook and the energy model still differ on lion's mane.*

### 2. Two bucket models

The handbook moved to 2-gallon buckets (`R.bucketPlan`), and the old 5-gallon bucket (`R.bucket`) is still in use.

- Eleven modules read `R.bucket` 58 times at the audit: after-harvest, best-buys, calc, content, fix, grow-methods, home, journal, mushroom-tiers, recipes and tools. After the calculators moved on December 8 it was 48 times. With My grows on the handbook's weeks it is 45, still in the same eleven.
- Pages still say it. Why this route and Choose a species: a 5-gallon bucket with ¼-inch holes. The plan's first order lists the pre-sterilized grain bag that [my-gear.js](my-gear.js) marks as not buying. The Trials example weighs out 4,536 g. Calculators said "10 lb of pellets, 15 lb of water and one 3 lb grain bag" until December 8.
- The guard list in `route.js` watches the old sentences (10 lb of pellets, 15 lb of water) and has no entry for the 2-gallon numbers.
- [tests/route.test.mjs:44](tests/route.test.mjs) still pins the old model: one grain bag in one bucket. The bucket calculator's test moved to the handbook's grams on December 8. The check script's sample record uses 4,536 g and the names "Bucket 1" and "Bucket 2".
- 19 of the 28 dated pages were last checked against the plan on December 1 or 2, before the change.

To fix it:

- Point `staggerPlan`, the run sheet's bucket offsets and the journal's care lines at `R.bucketPlan`. `bucketMix`, the calculator defaults and the journal's windows moved on December 8.
- Rewrite the sentences that explain the old bucket as history, or remove them.
- Move the guards and the tests to the new numbers.
- Have the check flag any page whose checked date is older than the newest decision that lists it. The decision log already records which pages each decision touched.

### 3. The home page (*your call*)

- It is about 12.5 phone screens long, with 136 internal links to 28 of the other 29 pages. The December 1 roadmap measured 7 screens.
- "Where you are" and "Your numbers" start 10.5 screens down on a phone and 5.8 on a desktop.
- By section on a phone: the hero 0.8 screens, Quick links 1.4, the guide card 2.6, Pick a topic 5.6, Where you are 0.9, decisions 0.7.
- The same pages are linked over and over: Start here, Learning cards and Today six times each, The plan and the handbook five.
- The publishing rule in [AGENTS.md](AGENTS.md) adds a home link for every new resource, so the page grows with each one.

What I'd propose:

- Keep the topic cards as they are.
- Move "Where you are" to the top, as the planner's three-line outlook.
- Change the rule so a new resource is linked from its topic card or its group page, and the home page gains a link only by replacing one.
- [tests/home.test.mjs](tests/home.test.mjs) pins the current order, so it changes with the page.

### 4. Phone use

- 264 of the 267 text fields and selects rendered at 14 px, and iOS Safari zooms the page on focus for anything under 16 px. The label rule at [style.css:224](style.css) sets 0.88rem and the fields inherit it. Fixed on December 8: one rule makes every field 16 px on phones and touch screens.
- On My grows the add form had 16 fields, took about two phone screens and sat above your batches. With three batches logged, the first one started 2.7 screens down. Fixed on December 8: the form is folded away below the cards, and the first card starts on the first screen.
- 25 tables scroll sideways inside their frame on a phone: 12 on Substrate energy, 7 on Why this route, 3 in the handbook and one each on three other pages. The handbook's `stackTable`, which turns rows into cards, is the pattern to reuse.
- The Shopping list is 94 phone screens with no contents list. "Best buys" starts at screen 15, "Local pickup" at 62 and "Everything priced" at 74.
- 33 tap targets on the home page are under 24 px.

### 5. Today

With the clock running and three batches logged, Today ran 7.3 phone screens. The daily bucket care started 5.8 screens down, below twelve open task rows of 245–400 px each. What to do today should come first: care for what is fruiting, then the next dated task, then the rest folded away.

### 6. Data safety

- Everything is one `localStorage` entry in one browser, and each save rewrites all of it.
- Two open tabs overwrite each other, and the last one to save wins. No `storage` listener warns you.
- The backup is a file you export yourself. Since December 23 the button is at the top of the Grow planner, and it opens the share sheet on an iPhone, where the old one only showed the file. The reminder follows changes instead of a 30-day clock, so about a week of records at most can sit in one browser.
- Restore says what each side holds, replaces the whole record and can be undone until something else is saved. It can't merge, so two devices can't be joined.

Still to fix: merge on import by record ID, and reload a tab when another tab saves. The microgreen planner already does both.

### 7. Three cost figures

- The home page says "First order $276.62".
- The Shopping list opens on "Make it all, with a 15 psi canner: $130.03 to buy, $0.56 a bucket".
- A learning card says a round costs about $26.49, which prices the grain bag you aren't buying.

The home page should read the total of the list version you have selected, and the card should print from the list.

### 8. Loading and offline

- The first visit makes 56 requests for about 2.1 MB uncompressed. [pages.js](pages.js) imports every page module up front, so every visit loads all of them.
- [paper-archive.js](paper-archive.js) loads 441 kB of JSON on every visit, whichever page you open.
- That JSON arrives through an import attribute (`with { type: 'json' }`), which browsers have supported together only since April 2025: Chrome 123, Safari 17.2 and Firefox from late April 2025. An older browser gets a blank app, because one failed import stops every module. Fetching the file when the archive page opens removes the risk and the weight together.
- `oyster.jpg` is 364 kB.
- There is no web app manifest and no service worker, so the site doesn't open at the bench without a connection.
- GitHub Pages caches each file for about ten minutes. For that long after a push, a visitor can get a mix of old and new modules, which breaks the app. A service worker that caches one whole version at a time closes that gap.

### 9. Guard rails and housekeeping

- `scripts/hooks/pre-commit` runs the check that keeps local research material out of a commit, and it isn't installed: `core.hooksPath` is unset. `git config core.hooksPath scripts/hooks` turns it on.
- No CI. A workflow that runs `npm run check` and `npm test` on each push takes a few lines.
- No browser test. The 84 tests cover the arithmetic and the rendering. Nothing clicks through adding a batch, logging a pick, saving a backup and restoring it.
- [style.css](style.css) is 131 kB with about 1,600 rules, 16 breakpoints, 130 hex colors, 71 font sizes and 37 uses of `!important`, plus a couple of dozen classes left from retired pages.
- 55 modules sit flat in the root folder.

## Small bugs found on the way

All four were fixed on December 8.

- **Records undercounted buckets.** "Buckets running" on Records counted pearl oyster buckets only. With one pearl oyster and one lion's mane bucket running, Records said 1 and the home page said 2.
- **A kit was "Injected".** My grows labelled every start date "Injected", including a kit's, and the form asked for the "P number of the grain bag".
- **Wrong species in the grain tool.** Its intro said "blue oyster". Your culture is pearl oyster.
- **Optional tasks went overdue for good.** They had no skip (see "One record, not two").

## Still open from the December 1 roadmap

Two of its 85 checks are unticked:

- "Each bench card prints on one sheet in black and white and reads at arm's length" has not been tested.
- "Bucket one is logged as the baseline" waits for the bucket. The planner makes it one tap.

## What to keep

- `route.js` as the one source of every number, and the guard that stops a page retyping one.
- The check that renders every page and tests every link.
- A source on every claim, and "untested" where that is the truth.
- The decision log.
- No build step.
- Backup and restore that round-trip exactly, with tests.
- The home topic cards.
- Coming back to where you were after following a link.

## A suggested order

The dates come from the run sheet for a kit that arrives on December 9.

1. **This week, while the kit fruits.** The phone fields and the four small bugs are done. The planner is built too, so the kit's picks have somewhere to go and the plates, the jars and the vault have places waiting. Still to do: a first try of it on your iPhone, win 9, and the home page change if you agree to it.
2. **Before the first grain jars, about January 22.** Win 2. Win 3 is done, and grain and lion's mane have their places on the board.
3. **Before the first bucket is packed, about February 12.** Try the weigh-out sheet on a phone at the bench, and do win 8 so the page opens there without a signal.
4. **After the first bucket harvest, in March.** Expected against actual, the handbook's targets revised from your own numbers, then wins 6, 7, 10 and 11.

## Your calls

1. Where the planner lives. Decided on December 8: My grows, upgraded. It took the name Grow planner on December 22, when you asked for one.
2. Whether "Where you are" moves to the top of the home page.
3. Whether the publishing rule stops adding a home link for every new resource.
4. Which lion's mane yield the planner shows: the handbook's 250–500 g or the model's higher figure. The first version shows the handbook's.
5. Whether the menu lists the planner under Grow. It does since December 22; say so if you want it back under Records.

## How this was measured

- **Health.** `npm run check` rendered 30 pages and tested 1,508 internal links and 260 sources with no problems. `npm test` passed all 84 tests.
- **Words.** Every page rendered in Node with an empty record, tags stripped.
- **Screens.** The local preview at 375 × 812 for a phone and 1024 × 768 for a desktop; a screen is one viewport height.
- **Today and My grows.** A made-up record part-way through the route (the clock running, the kit and two buckets logged), removed afterwards.
- **Yield.** The substrate energy model run on its two bucket presets. It reports grams per kilogram of dry weight, and I multiplied by the dry weight of pellets and spawn.
- **Browser support.** [MDN on import attributes](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Statements/import/with), [web.dev on JSON imports](https://web.dev/blog/json-imports-baseline-newly-available) and [Can I use](https://caniuse.com/mdn-javascript_statements_import_import_attributes_type_json).

The ten longest pages, for win 10:

| Page | Words | Phone screens |
|---|---|---|
| Paper Archive | 29,258 | 99 |
| Shopping list | 22,950 | 94 |
| Substrate energy | 14,366 | 67 |
| The plan | 9,468 | 16 |
| Culture bank methods | 8,270 | 33 |
| Bench and methods | 7,477 | 36 |
| Choose a species | 6,853 | 17 |
| Learning cards | 6,498 | 14 |
| Why this route | 6,159 | 35 |
| Bucket handbook | 5,743 | 40 |

The five recording pages together: Today 112 words, My grows 266, Records 158, Bank log 406 and Trials 644.
