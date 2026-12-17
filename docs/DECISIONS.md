# Decisions

A short log of decisions made while building. Newest milestone first.

## Loop cycle 5, review 17 (UX pass), 17 December 2026

- **Helpers show idle helpers,** as the owner asked ("idle workers"). The line used to
  count buildings without a helper, which read as idle people. With no free helper and an
  idle building it says "need homes"; before any home, "need a hut".
- **An empty food or wood store people use faster than it fills shows what is missing a
  minute,** "−164.4/min" in amber, in place of the rate. The title card keeps its numberless
  warning (screen rule 2); tapped, the panel says how much more would end it and what makes
  it.
- **A scout setting out is said in a message,** since the card closes to show the walk.
- Findings left for later are in the backlog under UX, so section 4b item 3 (scarcity) and
  the ladder past 2 h 10 min come with evidence.

## Loop cycle 4, planting trees (Build), 17 December 2026

- **Evolve:** the land could only be taken away (clearing), never shaped back. Planting lets
  the player put forest where they want a woodcutter, at the cost of food and of building
  room while it grows. It is the first of the land-shaping items in section 4b.
- **Growth is worked out from the time planted**, not ticked, so time away grows trees with
  no extra code, and a planted cell counts as forest only when fully grown.
- **Food pays for it,** the one store every world has from the start, so it is a choice
  against feeding people and plans.
- **Plant trees sits under the building cards,** so on a 720 px desktop every card stays in
  view (the wide-screen test), and on a phone it still shows without scrolling.
- **Browser tests run on port 4319 and never reuse a server** (commit 6ede115): another
  project's preview on 4173 was tested in place of this game.

## Loop cycle 3, trails (Explore), 17 December 2026

- **Evolve:** the game lacked a reason to explore in a direction; the mist was the same all
  round. Trails give a choice of where to send the next scout.
- **Trails end at sights only**, which give nothing but something to see, so following one is
  for the place and its name.
- **The way is marked on the edge, not at the sight.** A faint sight drawn beyond the edge
  would float in the sky, as the owner saw before (`SIGHT_GLIMPSE`).
- **Found in the UX review:** a phone's tile card, with "Still to learn" open, grew past the
  top of the screen. It now stops at 60% and scrolls (commit 902fd3c). The find's Details now
  say that old places can point the way.

## What things are for, and a UX review every cycle, 17 December 2026

The owner, during cycle 3: "i basicalyu finished the game? i leqarned everythig whic hdidnt
open anything for me? now i am just looking and seeing howi gahter resource idle". Then:
"Currently i just watch for resources to gather. I add building to just speed up
gathering." `docs/PLAYTEST.md` agrees: strategy 2 of 5, "building anything is always right".
The owner asked for this to come before more content.

- **`docs/LOOP.md` changed as the owner wrote it.** Section 3: every cycle has three parts,
  evolve, build and review the UX. Evolve starts with two lines on what the game lacks most
  and what new choice the addition gives. The UX review answers Find, What, Why, Next, Fit
  and Look with screenshots, phone at 390 px first, and fails block shipping.
- **Section 4: what things are for.** Resources are a means. A building counts only if it
  opens something new; one addition in five at most may be a producer or a store. Old
  buildings get purposes beyond their rate, things worth saving up for open something, and
  the town's state shows as what people have and wish for, never as a penalty.
- **Section 4b: always something to do.** Three things to do now and one real choice at
  minutes 5, 20, 60 and 180. Built first, in order: shaping the land by touch, exploring the
  player steers, scarce land, helpers and research, short things to do.
- **Reviews every fifth cycle, not eighth**, starting with a full UX pass by taps on a new
  and a late world, read by a fresh subagent that sees only the screenshots, with tap counts
  and the top three findings fixed.
- **The owner's past complaints are test cases**: stock not found, more to build not
  visible, details hidden, upgrade effect unknown, no food with no reason given.
- **Trails (cycle 3) still ship**: they were built before this message, and they are a first
  step of exploring the player steers. They get the new UX review first.
- **The research complaint** goes in the backlog under UX: a study that opens only known
  buildings says so, and there is always a next study.

## Loop cycle 2, the market (Build), 17 December 2026

- **A trade always loses.** 20 for 10, 13 or 15 by level, so no loop of trades makes stock
  out of nothing. The numbers are in `TRADE` in `balance.ts`.
- **A trade that would overflow is refused, not clipped**, so nothing is thrown away.
- **The market is learned from two storehouses**, the point where one store is usually full
  and another short. It is not part of any lean.
- **A tap on the map no longer sends a click on to the page.** Found while looking at the
  market's card: the click that a phone sends after a tap landed on the sheet that had just
  opened under the finger, closing its Details. The map cancels it for touch (commit
  4fa0181).

## Loop cycle 1, bricks (Evolve), 17 December 2026

- **Materials are a list.** Every material from here on is one entry in `RESOURCES`. Tests
  build full stocks from `noResources()` so a new material needs no test edits. Knowledge
  stays a pool, as decided for schools.
- **The bar at 390 px:** a grid five cells wide, so materials fill second and later rows,
  and only once known. On a wide screen every cell sits in one row. LOOP.md section 8 asked
  for this to be decided and logged.
- **Two leans reach bricks:** water (3 docks: clay at the shore) and stone (a mason's yard).
  Growth worlds and anyone else can study pottery. The kiln is not added to any lean, so
  the ages and their 30% bonus are unchanged.
- **"Still to learn" names the first way and the study, not every way.** Shortcut: with
  three or more ways, the text would need a list; done when a building has a third
  insight.
- **The long hall's raise stays on the four basics**, as before.

## The growing loop, 17 December 2026

The owner wrote `docs/LOOP.md` and set the goal: "Grow Living World in a loop by following
docs/LOOP.md. Done when docs/LOOP.md holds 40 log lines that start with "- [shipped]", the
latest cycle's typecheck, lint, test, e2e and build all pass, and that work is pushed to main
and deployed." They asked me to move it to `docs/`, replace the Pace section of `CLAUDE.md`
with a pointer to it, and log the decision here.

- `CLAUDE.md` no longer says to stop after each step for a phone test. Each cycle ends
  deployed, and the owner's messages come first.
- Schools and research shipped before the loop, so they get no log line. The school is
  struck from the backlog, and `docs/EVOLVE.md` points to `docs/LOOP.md`.
- The owner said: "Never weaken a test, break a saved world or break a hard rule to get a
  cycle through." Three dropped cycles in a row end the loop with a report.

## Schools and research (EVOLVE E2), 17 December 2026

The owner: "i want universities, research, underground, space exploration", and "not just
another idle game, strategic, infinite, evolving, upgrading". `docs/EVOLVE.md` holds the plan.

- **Knowledge is a pool, not a fifth resource.** A resource would need a cap, a pile, a cell
  in a bar that already fills a phone, and edits in about 50 places. Knowledge never spoils
  and has one use, so a pool with no cap is simpler and loses nothing.
- **Studies are insights you pay for.** They sit in the insight table with a `study` condition,
  so unlocking, placement boosts and the scouting radius needed no new code.
- **Strategy comes from scarcity and placement.** Knowledge is slow, so the order of studies
  is a real choice. Two studies reward where things stand: crop rotation (a farm beside a
  farm) and forestry (a woodcutter near a sawmill). Several open buildings sooner than
  waiting for their insight. "Beside" no longer counts the building itself, which mattered
  first for crop rotation.
- **Letters fires at 8 buildings, not 3 huts.** With 3 huts, the balance bot on seeds 4, 6 and
  8 built stone houses instead, never had a third hut, and never got schools. A player who
  likes stone houses would have been stuck the same way.
- **Studies are a longer arc.** They are tested with the third hour, not the 2-hour arc:
  first study within 30 minutes, all nine within 4 hours.
- **Faint sights only in the mist band.** The owner's night screenshot showed trees floating
  in the sky. They were sights glimpsed up to 5 cells past the explored edge, where no land
  is drawn. Now only cells in the mist band itself are glimpsed.
- **CLAUDE.md's pace rule is unchanged.** The owner asked to keep improving without waiting;
  auto mode blocked my edit to the rule, so the owner decides whether to change it.

## Upgrades and what is still to learn, 17 December 2026

The owner, after R4: "i have 8 building.. like no upgrading nothing i want stuff so i build
explore, evovle". New rules were frozen until R4 was done; it is.

- **Upgrades reuse the landmark raise**: one action, one level field, already saved. Any
  building but a lantern and the landmarks grows twice, with a name for each level.
- **An upgrade needs its helpers once more**, so it is not free output: it saves land and
  asks for homes, which huts give by upgrading too. A landmark's helpers stay the same, so no
  raised landmark in a saved world goes idle.
- **An upgrade costs 3 and then 9 times the building's price**, steeper than a landmark's
  doubling, because it adds the whole effect again and building another of a kind costs only
  15% more.
- **Locked buildings are shown, under "Still to learn" in the build row**, with what they do,
  how they are learned and how far along that is ("Learned after 2000 wood made. 1240 so
  far."). This reverses the earlier rule that the player never sees a list of what exists:
  the owner could not tell there was more to build.
- **One test changed meaning**: "is only for landmarks" now checks that a lantern stays as
  it is, because only landmarks could be raised before.

## R4, a living world, 17 December 2026

- **Drawing numbers for R4 live in `src/render/life.ts`, not `balance.ts`**, as colours and
  light do: they move nothing the rules compute.
- **Helpers walk the scouts' way**: four ways over land, found once when buildings change.
  Near a harbour that can cross water, as scouts do.
- **A load's rhythm starts when the worker arrives**, so nobody is seen mid-trip the moment
  they reach work; the last trip of the day is skipped if it would end after they set out
  home.
- **People, loads, animals and crops are drawn as one mesh rebuilt each frame.** Each as its
  own instanced mesh took the drawing budget to 45 calls against 40. Rebuilding at most
  about 200 small shapes a frame is cheap. Stock piles no longer cast shadows, as finds
  already didn't: 4 calls for shadows too small to see.
- **An empty instanced mesh is hidden before each frame**: three.js counts a draw call for
  it otherwise.
- **The farm model is bare soil**; its rows are drawn apart so they can grow.
- **A tap goes to a person only when it is nearer them than the tile's middle**, so a tap
  on a building still opens the building, even with someone at its door.
- **Reduced motion keeps walking** (REWORK R4): the frame loop runs while someone walks,
  but the water, sway, smoke, weather and cloud shadows stand still or are hidden.
- **Workers no longer vanish when the lights come on**: they walk home at dusk instead.
- **Weather is drawing only and by day**: rain on half of spring's days, snow on most of
  winter's, from 8:00 to 17:00, as 500 falling points.

## R3, scouts and finds, 17 December 2026

- **An empty store that plans take from says "into plans" in the resource bar.** The owner
  asked why they made no food: a plan taking food as it came in kept the store at 0 while
  the bar showed it being made.

- **Explore keeps its action name**: `{ type: 'explore' }` now sends a scout. Saves never
  hold actions, so nothing old changes meaning.
- **Explorations are counted as trips that reached their place** (`explored` in the save),
  not reveal operations: a walk adds one operation for each cell that showed new land. A
  version 4 save counts every reveal after the first, as before.
- **Paths go four ways, found at departure** within 8 cells around the start and the
  place. Diagonal steps would cut corners of lakes. A trip keeps its way if land is
  cleared or a harbour built while it walks.
- **The second trip of a scout sets out at the next step after the first is home.** In play
  that is half a second; while away up to 30 seconds. The land revealed comes out the same;
  a test checks it against half-second steps.
- **Plans leave the supplies a waiting trip needs.** Otherwise a lighthouse plan, which
  takes supplies a little at a time, would keep every scout home.
- **A camp taken down hands its waiting trips to the nearest scout left**; trips under way
  walk home to where the camp was.
- **Sights follow the rules in REWORK's table, with three changes.** Rock and water almost
  never touch (sand lies between), so the waterfall grove lies on grass or forest below
  rock. A lookout rock is a rock cell with rock all around, standing for "highest nearby".
  An old bridge is a water cell with land on two opposite sides.
- **Sights lie on 7% of the cells that hold no find**, measured so that about four in ten
  places within 40 cells over 20 seeds are sights (the step asks for one in three).
- **All sights are drawn as two merged meshes**, clear and faint, so eight new kinds cost two
  draw calls: the first try, one mesh a kind, broke the 40-call budget with 46.
- **A glimpse through the mist stands a quarter tile up**, drawn like a plan's ghost.
- **The scout who lives at a place is named from the seed and that cell**, so a camp's scout
  keeps one name. Helpers at work get names in R4.
- **The find's sheet says "Look closer"**; what it gives and the lasting bonus moved under
  Details (screen rule 4). The find kind's old name ("Old ruins") gave way to the place's
  own.
- **Save version 5** adds `trips`, `explored` and `journal`.

## R2, numbers into the world, 17 December 2026

- **The owner's "finish the game" was taken as a go-ahead to build R2 to R4 without a phone
  test between steps.** R5 still waits for its own go-ahead, as REWORK says.
- **A plan takes stock after every move and every step of time.** In play that is twice a
  second. While away, time runs in 30-second steps when plans wait (`PLAN_STEP_SECONDS`),
  so a plan finishes in the same order as in play; with no plans, time away runs exactly as
  before. Eight hours away with a plan that can never finish costs about 90 ms on load.
- **Each resource goes to the first plan that still needs it**, so a farm behind a hut that
  waits for wood can take stone meanwhile.
- **Food and wood trickle into plans only while more is made than used.** Otherwise a plan
  takes them only all at once, when the store holds all it still needs, as paying did. A
  first rule (never take them while more is used than made) left a camp plan waiting
  forever beside 1,000 stored food; the test that names idle buildings caught it.
- **A plan holds its cell and protects the forest or rock it was placed beside**, and a
  landmark's plan counts as its one, so no plan can become a building in a place the rules
  would refuse. Otherwise a plan is no building: no helpers, output, storage or insights.
- **A plan's cost counts the plans of its kind ahead of it.** Plans of one kind finish in
  order, so the price shown when it was placed is the price it waits for.
- **Raising, clearing rock and exploring still pay at once.** Short of stock, the button
  waits and says when it will be ready. Explore waits for scouts in R3; raise and clear
  were small enough to leave.
- **The sim's short-stock reason reads "Waiting for wood"**; the UI shows when it will be
  ready instead. A test reads every source file for "not enough".
- **Toasts carry no numbers** (screen rule 2): an insight toast keeps what it unlocks and
  drops its percentage, season news says "faster" without the 25%, the food warning says
  "running low", and the title card says "work is slower" without the share. The numbers
  stay in the world panel, the sheets' Details and the away report.
- **Refusals are in the normal text colour.** The amber stays for a store falling in the
  away report and for "Out of food" on the title card: those are news, not costs.
- **The ledger is a tab of the world panel**, with helpers and the plans in line. A storage
  building's sheet opens it, and so does a Stores button beside the title card: four icons
  and a word, no numbers. The owner could not find their stock after the update with only
  the title card's tab and the storehouse's sheet leading there.
- **The owner brought the resource bar back the same day**, over screen rule 2: "I liked my
  HUD better before, where I could see everything: storage, speed per minute and idle
  workers." First the Stores button got the four amounts; that was not enough. The bar is
  as before R2, with each resource's icon, and tapping it opens the ledger. It has no
  label of its own, so a screen reader reads the amounts. Nothing else on the main screen
  is a number. CLAUDE.md's rule 2 says so; REWORK.md is the owner's brief and is left as
  written.
- **Piles show each resource's share of its cap, in five sizes** (none, then 1, 3, 5 and 6
  pieces), at every store and producer of that resource; all piles of a resource are the
  same size. Buildings on the water keep none.
- **Every building got a `does` sentence** in its rules, said first on its sheet.
- **The test build gains a read-only `peek` hook**, so browser tests check the world's
  state without a resource bar. The ledger has its own checks.
- **The intro's last line now says "the mist at the edge"**, left over from R1.
- **Save version 4** adds `plans`; a version 3 save gets none.

## R1, the land, 17 December 2026

- **Height follows the class, not raw elevation.** Each cell's height comes from its class
  at its centre (sea bed, beach, rolling grass and forest, rising rock), blended with its
  neighbours, with the elevation noise rolling it within the class. Heights straight from
  elevation would leave cleared rock on a peak; this way the drawing always agrees with the
  rules, and cleared rock lies flat.
- **The edge** is where revealed and hidden cells blend half and half, read at a point
  shifted by two waves. Adding the waves to the blend moved the edge a tenth of a cell and
  left straight tile edges; shifting where it is read moves it the full amount.
- **"No straight tile edge" is measured**, over 33 islands: no stretch along a cell border
  longer than 0.51 of a cell (the test allows 0.6), and no straight run anywhere longer
  than 0.72 (0.8). A smooth curve is briefly straight where it turns from one bend to the
  next, so the bar cannot be zero.
- **One mesh each for ground, sides and water, built in 8 by 8 chunks.** Draw calls are
  what a phone pays for, so the chunks are joined; each chunk is kept while the cells that
  shape it stay the same. A full build of 2,000 cells takes about 145 ms here; adding a
  building rebuilds in about 15 ms. A test checks a rebuild from kept chunks matches a
  fresh one.
- **Rock is faceted and darker**, with crags that only push up where rock is most of the
  blend, so it reads as rising stone and stays above the grass beside it.
- **Moving water draws up to 30 frames a second** while the page shows, never with
  reduced motion; everything else still draws on demand. Shadows are drawn again only when
  something changes, not for each water frame. Tests with time stopped stop the water too.
- **The sun turns with the view**, so every eighth is lit alike. A sun fixed in the world
  would be truer but leave some views dim.
- **No hint dots on valid cells in R1.** The build row lists every building for the tapped
  cell, so it is unclear which building dots would be for, and phones have no hover.
  They are left for R2, with plans.
- **Trees are lighter**: an 8 by 6 crown and open trunks, whose ends hide in the crown and
  the ground. There are three or four trees to a forest cell instead of two or three, and
  the scene stays inside the budget.
- **Budget at 2,000 cells and 100 buildings:** 32 draw calls and 470,251 triangles, before
  38 and 458,596; the bars are 40 and 600,000. Frame time in the test browser, which draws
  in software and so only compares: 136 ms, before 122 to 126 ms. Not measured on a phone.
- **The touch target test measures on level mist.** It guarded the camera's scale with
  two cells at the start, which now sit on a slope; the scale is the same, the rise
  between them is not.

## Direction change, 17 December 2026

The owner looked at the game after M9 and said it is not the game they had in mind: it is a
numbers game, the land is square tiles, there is nothing to discover, and building is
picking from a menu. `docs/REWORK.md` sets the new direction.

- **Play is, in order:** wandering and discovering, building freely, watching it live,
  growing an economy. The economy stays, in fourth place on the screen.
- **Five screen rules** are now in CLAUDE.md, each in force from the step that brings it.
- **Freeze:** no new numeric rules, resources, caps or bonuses until R1 to R4 are done.
  The balance work of Reviews 15 and 16 stops here; its open items stay in the playtest
  log as notes, not tasks.
- **Pace:** R1 to R4 in order, each deployed, with a stop after each for the owner to try
  it on a phone. No unattended feature work past the current step. R5 waits for a
  go-ahead.
- **Reviews** answer the five questions of `docs/REWORK.md` section 9 first.
- **What stays:** the seed, the terrain rules and every saved world, the cell grid inside
  the rules, and every hard rule. `docs/REWORK.md` is kept as the owner wrote it, so it is
  left out of Prettier like SPEC.md and CLAUDE.md.

## Fresh new-player playtest fixes, 17 December 2026

A new agent played seed 5 from the intro to about 40 minutes, a winter and 3 hours away.

- **"Search · +30 stone, +8 supplies":** with no sign it read like the explore cost.
- **Winter is announced:** the autumn and winter news say everyone eats from the store.
  The food warning now comes when food will run out within 3 minutes, once a season,
  instead of at 15 food (half a minute before), and in winter it points to the
  smokehouse.
- **Insight news says what it does,** from the effect, so a new building is never a
  silent unlock.
- **Gathering is a secondary button.** It is a small extra; the big dark button had made
  it look like the main thing to do.
- **The away report heads food with what was made less what was eaten,** and says how
  many winters came. It had headlined +4,436 food and then said 4,434 were eaten.
- **A world with buildings opens on them,** not on the start tile.
- **A toast when the age changes.**
- **Pops stay readable** for most of their life, then fade.
- **A cost the stores can never hold is named first among what is short.** The stone tower
  said "Not enough wood" when 700 stone could never fit in a store of 350.
- **Not changed:** sawmill output against woodcutters, the 3% find bonus and the flat
  explore cost near the start. They are balance calls to make after more play, not
  from one seed.
- **The intro says how to look around:** "Drag to look around, and pinch to zoom" (on a
  computer, the mouse wheel). The playtest found nothing hinted at it.
- **The lighthouse is bigger:** a third wider and taller, so it stands above the houses
  as a landmark should. Its lamp's night light moved up with it.
- **Depth review fixes** (Review 13). A designer agent played 4-hour games with greedy and
  calm players and found the economy ran away:
  - **The find bonus levels off at +100%.** It added 3% per find with no limit: 945 finds
    made wood 5 times and supplies 20 times faster, and every other number drowned. Each
    find now adds a little less, `1 − 0.97^n`. Rates in an existing world with many finds
    drop; nothing stored is lost.
  - **Finds wait while a store they fill is full.** This reverses the earlier "finds fill
    the store past its cap". That rule let stores reach 4 times their cap, which made
    storage, time away and winter meaningless. Gathering already worked this way.
  - **Winter eating is three times, not half as much again**, and **preserving comes after
    6 nights**, in the first autumn, not two minutes into the first winter. Measured on the
    bot's towns left alone for 3 hours after an hour of play: at 1.5 the food store never
    fell below two thirds; at 3 without a smokehouse one town ran out; at 3 with the
    smokehouse learned in autumn and built, every town came through with 20% to 60% left.
    Running out still only slows work, never below half.
  - **The age gives its lean's buildings 20% more**, and a new lean must lead by 3, not 1,
    to change it. The age was decoration: water led every run and changed nothing. Now
    specialising pays and switching is a commitment. Landmarks count toward the lean but
    are left out of the text, since there is only one of each.
  - **The away report says when the stores filled**, estimated from the rates at leaving:
    "full about 37 min after you left". Idle scored 2/5 because an hour away gave the same
    as eight. The cap stays the reason to come back; now the report shows what more
    storage would have kept, so building it before leaving is a choice the player can see.
  - **Two late insights reward building one kind beside another**: fish racks (12 nights,
    smokehouses beside a fishing dock make 50% more) and timber yards (30 buildings,
    sawmills within 2 of a woodcutter make 25% more). All earlier insights came by minute
    71; these come at about minute 93 and later, so placement keeps mattering. A boost can
    now name a building nearby as well as a terrain; any standing building counts, resting
    or not. New ids only, so saves are unchanged. Both fall within the bot's two hours.
  - **Review 14 (a second depth review):**
    - **A find can always be searched**; a full store leaves its part behind, and the
      sheet says so first. Waiting kept a player who explores without spending at home
      from ever searching standing stones (all four stores must have room), so star paths
      never fired in that play style on 6 seeds.
    - **Each resource has its own cap, and food keeps apart.** Granaries (400) and
      smokehouses (150) hold food; storehouses (200) and the tower (500) hold the rest.
      One shared cap held 1,650 food and nobody was ever hungry. Measured on 8 seeds: a
      town left for 3 hours after 60 minutes of play now goes hungry for 4 to 23 minutes on
      7 of 8 (was 0), while the planning bot never does. No save change: caps are derived.
    - **Each producer keeps 4 hours of its own output** (not food). Stores emptied at
      minute 120 now hold about 9k after 1 hour, 18k after 2 and 23.5k (full) after 4; before,
      3.6k after 1 hour and the same 3.75k after 2, 4 or 8. A store was full 65 to 77% of the
      time, from 88 to 93%. Tried 2 hours too: it filled at about 2.5.
    - **Landmarks can be raised**, each level twice the cost of the last and adding its
      first level's effect once more (no new kinds of effect). Late stores overflowed with
      nothing to spend on. With the bot raising once all three stand, a non-food store is
      full 6 to 51% of the time after minute 120, from 51 to 79%. Saved as an optional
      `level`, as `resting` is, so no migration. Removing refunds half the building cost
      only; the sheet shows the refund first.
    - **A far site: the clear spring**, 25+ tiles out on grass (3 to 19 within 45 tiles,
      9.7 on average, on 40 sampled worlds). Once searched, a farm on that tile makes twice as much. The review
      found nothing far out worth building on; this gives an outpost a reason. Checked
      after common finds and the stones with its own salt, so no existing find moves.
      Not a new effect kind for insights: a find property, in `siteBoost`.
    - **Review 15 (third depth review): exploring 3, building 3, idle 3, strategy 2,
      survival 2.** It found that one long `advance` missed a boost found at dawn: fish
      racks counted only from the end of the step. Reproduced (113 against 141 food over
      10 minutes) and fixed by splitting at each dawn and settling after each part.
    - **Finds stop growing 40 tiles out** (4.5 times at most). A straight-out explorer
      reached 700+ tiles by minute 30, where a ruin gave 2,178 stone for a 364-supply
      exploration; finds made over 80% of its stone and it raised every landmark to level
      4 or 5 by minute 30. Past 40 the explore cost keeps rising, which bounds it.
    - **Storage sets the time away.** Producers keep 2 hours of their own output, not 4,
      and each storehouse adds 30 minutes of every producer's output (the tower 2 hours a
      level) on top of its own amount. The review found 4 and 8 hours away gave exactly
      the same, and a storehouse's flat 200 was 4% of a minute-30 wood cap. Measured on
      the bot's minute-120 towns, stores emptied: wood fills in 2.2 to 3.1 hours, 3.8 to
      5.3 with 6 more storehouses, 5.3 to 7.5 with 12. The 4-hour line above is replaced.
    - **A well-fed winter makes the next spring 25% faster.** A winter the food never ran
      out in gives every producer 25% more for the whole next spring. Hunger only slowed
      work for a few minutes, which nobody noticed; now a winter has something visible to
      win or miss. Saved as an optional `hungryWinter` year, so no save version change;
      an older save counts as never hungry. The scripted player earns 14 of 16 springs.
    - **The age is a plan: homes do not count, the bonus is 30%, and each age has its own
      winter.** The review found greedy towns stuck in the Age of Reeds because stilt
      houses counted 2, while their bottleneck was stone. Reeds keep docks and harbours
      at full catch in winter, Orchards keep farms at half rather than a quarter, Chisels
      let people eat a third less. An older save's age may change on load once its homes
      stop counting; ids and the save format are unchanged.
    - **Each landmark level above the first boosts the whole island**: tower +10% stone,
      lighthouse +10% supplies, long hall +5% of everything. With storage now set by time,
      the scripted player's wood, stone or supplies store is full 0 to 2% of the time
      after minute 120 (it was 6 to 51%); it reaches lighthouse 3 or 4, long hall 2 and
      tower 2 or 3 by minute 240.
    - **Two third-hour buildings: the mason's yard and the orchard.** The last insight came
      at minute 95 on every seed. Stonecutters (5,000 stone made) unlocks the mason's
      yard, 12 stone a minute near rock; grafting (5,500 food made) unlocks the orchard,
      6 food and 3 wood near forest, 50% more in autumn and a quarter in winter. Neither
      goes on rock or forest itself: the map draws boulders and trees without knowing
      about buildings. New ids `mason`, `orchard`, `stonecutters`, `grafting`.
    - **Far sites are a table, with two farther out:** a seam of good stone (40+ tiles,
      beside rock, for a mason's yard) and a sheltered cove (60+, sand beside water, for
      a fishing dock), each twice as much. With finds capped at 40 tiles, going farther
      needed its own reason. Each site lies only where its building can stand; sites are
      checked in order after everything else, so the spring keeps its salt and every
      existing find stays (springs measure the same 3 to 19 within 45 as before). New
      find ids `seam`, `cove`.
- **Review 16 (fourth depth review): exploring 2, building 3, idle 3, strategy 2, survival 2.** No correctness bug and no soft lock. Its first finding:
  - **Finds no longer pay for exploring.** Supplies in finds are halved (ruins 4, cairn
    8, stones 10) and do not grow with distance. Measured per explore with star paths:
    47, 76 and 87 supplies found at 15, 25 and 40 tiles against costs of 10 to 34;
    now 9.5, 10.5 and 10.1. Camps fund going far again, and a greedy explorer can no
    longer explore without end. The bot still meets every insight on time.
  - **Winter burns firewood.** Everyone living in a home burns 2 wood a minute in
    winter; when the store is empty and less is cut than burned, other work slows as
    it does in hunger, never below half, and the well-fed spring is lost. Woodcutters
    never slow for it, so a town can always warm itself back up. At 1 a minute the
    bot burned 1,200 wood a winter out of 14 to 26k left over, which changed nothing,
    so 2. The bot is still never cold: firewood costs a careless town, not a prepared
    one. The step runner now loops until neither food nor wood runs out mid-step, so
    one large step still equals many small ones (tested with both running out).
  - **The Age of Chisels burns half the firewood instead of eating a third less.** It
    had the stone bonus, the resource that limits building, and the easiest winter. Its
    people now eat as much as anyone, and its stone homes need half the firewood, a
    perk on a resource its own bonus does not help. Measured with each age forced for
    4 hours on 4 worlds with the bot's build order: Reeds 48 to 53k made, Orchards 46
    to 50k, Chisels 51 to 56k. The review's four-fold gap came from a player that built
    only its age's buildings, where stone always has a use and surplus food does not;
    that remains, and is noted in the playtest log.
  - **Terrain tiles are shared.** A tile beside n buildings that need its terrain
    counts 1/n for each, so packed producers lose part of their surroundings bonus and
    spread-out ones keep it. Only the bonus is shared, never the base output, so a
    crowded town is slower, not broken. A tile split by kind (woodcutters among
    woodcutters only) was simpler to explain but let a sawmill and woodcutter stack on
    one forest. The bot, which places greedily and never spreads out, makes 6 to 10%
    less over 4 hours and still meets every insight on time. Cost growth (1.15) is
    left alone: sharing already makes the twentieth woodcutter worth less.
  - **"Needs room for 1600 food" now says which buildings hold more**, naming only
    discovered ones. With food stored apart, a desktop check of a raised long hall
    showed the reason alone did not say where room comes from.
  - **Timber yards at 28 buildings, not 30.** With fewer full stores the bot builds fewer
    storehouses and reached 30 too late on one seed; it now comes at minutes 88 to 104.
  - **Lanterns no longer count toward great works and timber yards.** They house, work
    and store nothing, and 15 of them were the cheapest way to 25 buildings.
  - **A building's sheet names each reason it makes more**, not one lumped "162.5% more for
    where it stands". Found in a phone playtest of a late world: with side-by-side boosts
    the player could not tell which neighbour earned what.
  - **A far find teaches something**: searching a ring of standing stones (only 15+ tiles
    out; 3 to 19 within 25 tiles on 40 sampled worlds) teaches star paths, and exploring
    then reveals radius 5. Its hint comes last, after the other late insights, and points
    outward, so exploring has a destination. The balance bot's two-hour rule now leaves
    out insights that wait on a far find; a test proves star paths fires. No new save
    data: it follows from the searched tiles already saved.
- **Buildings can rest.** Helpers went to buildings strictly in build order, so the only way
  to choose who works was to remove a building. Resting one frees its helpers for the next
  in line, and Back to work returns it to its place. A calm choice with no way to fail, for
  example resting a woodcutter whose store is full so a new quarry gets its helper. Saved as
  an optional `resting: true` on the building: absent means working, so older saves load
  unchanged and no migration is needed. A save with any other value is refused.
- **Desktop playtest fixes** (Review 12):
  - The tile sheet is a side panel from 1024 px, with cards in two columns. Stretched to
    the screen's width it covered a quarter of the screen, and a grown world's last cards
    could not be reached with a mouse.
  - The resource bar is centred on the screen, not in the space beside the title card.
  - A faint frame and a pointer cursor show the tile under the mouse; buttons have hover
    states; a disabled outline button is faded.
  - Only the main mouse button selects a tile.
  - The second click of a double click does not confirm a removal. Double-clicking a
    build card used to build it and then arm Remove, which had moved under the pointer.
  - Arrow keys or WASD look around and + or - zoom; Enter closes the intro and the away
    report. Tab gives the map focus: then the arrows move the hover frame a tile at a time,
    to the neighbour that shows most nearly in the arrow's direction, and Enter opens it.
    The frame shows only for keyboard focus, since a tap or click also focuses the map.
    When a move leaves focus on the page (the button pressed is gone), focus goes back to
    the map, framing the tile that was open.
  - Find markers are larger and glow more. They do not bob: the scene draws on demand,
    and bobbing would mean drawing every frame.
  - The away report says a store "filled up", not that what was made "was lost", and the
    intro says "click" with a mouse.
- **The smoke test runs in Firefox too**, the third engine. It passed on the first run and
  draws the same as Chrome. The pinch test stays Chrome-only, as in WebKit.
- **Phone guards in CSS:** no pull-to-refresh while dragging, no double-tap page zoom on
  buttons (pinch still zooms the map), and no selection loupe or callout on a long press of
  the map on iOS. Found by audit, not on a device.
- **Escape closes the tile sheet** on a computer, as it already closed dialogs, and the
  canvas is labelled for screen readers ("Your island. Tap a tile to select it.").
- **After exploring, the view moves only as far as needed** to put the new land well
  inside the screen, instead of always centring it. Centring pulled the town away even
  when the new land was already in sight. On a phone the revealed land nearly fills the
  width, so it still ends up close to the middle there.

## The late game, 17 December 2026

A second fresh playtest started from the test bot's worlds at 30, 60 and 120 minutes. It
found that after about an hour nothing was worth buying, winter never threatened anyone,
and building homes only cost food. These changes answer that.

- **Costs rise 15% for each building of a kind already standing** (`COST_GROWTH`). It is
  the usual idle-game rule: there is always a next thing to save for, and the stores'
  caps start to matter. Refunds are half of what the last one cost.
- **Helpers without work feed themselves, except in winter.** Before, every home ate, so
  a town of stone houses ran out of food for nothing. Now homes are free until winter.
- **In winter everyone eats, half as much again** (`WINTER_EAT`). In the bot's two-hour
  worlds winter now eats 30 to 33 food a minute against 21 to 25 made: a full store
  drops by 120 to 260 over the 24 minutes. Felt, survivable when prepared, and a reason
  for smokehouses, granaries and preserving. Before, food rose all winter.
- **Build cards say what every building is for,** built landmarks leave the build row,
  and gathering is disabled with the reason when its store is full.
- **Clearing says what it costs besides its price:** how much less the buildings beside
  the tile will make, and when the store it fills is already full.
- **The away report's "store is full" means full now.** It had said food filled up when
  food had fallen.
- **After the last insight the world panel points somewhere:** a landmark still to build,
  then the land farther out. The great works news names the three landmarks.
- **The frontier's mist no longer veils the island's cliffs.** Frontier tiles in front of the
  island sit over its cliffs from this camera, so their translucent panes laid glass over
  brown rock. Land now marks the stencil buffer and the mist draws only where it is not; the
  outline still draws everywhere, so those tiles can still be seen and tapped.
- **Each find searched makes what it gives 3% faster, for good** (`FIND_BOOST`). Linear
  gifts fell behind a growing economy: 46 tiles out a ruin gave five minutes of stone. A
  lasting step grows with the economy, so exploring stays worth it and supplies have a
  use forever. It is worked out from the save's `found` list, so no save migration.
- **The long hall looks like a landmark:** a timber hall on a stone base with posts, a
  tall moss-green roof no other building has, horns on the ridge and a red banner. It had
  been a yellow-roofed box like the woodcutter.
- **A rare far find, the ring of standing stones,** gives far land something near land
  never has: some of every resource, so every resource gets the lasting 3%. It lies only
  15 or more tiles out and only on tiles with no other find, chosen by its own hash, so
  no find in an existing world changes kind and no bonus already earned shifts. Find props
  no longer cast shadows: a fifth kind took the big world to 42 draw calls, over its 40.
- **Building a landmark is told in a toast.** The text lives in the buildings table as
  `news`, so a new landmark needs no new code; a test checks every landmark has one.

## Where you build matters, 17 December 2026

- **Why:** the player asked for placement to be logical. It was, as a yes or no; now it is
  also a choice. A woodcutter in deep forest makes up to 75% more than one at the edge,
  and clearing forest beside it costs some of that. Clearing and placement now pull
  against each other.
- **25% for each tile beyond the first, up to three more** (`SURROUNDINGS` in balance.ts).
  It multiplies with irrigation and the season.
- **Build cards show the yield on that tile,** so spots can be compared before building.
- **The building sheet says the placement bonus and the season apart.** Combined, a dock
  with +50% in winter (half) had read "25% less in winter".
- **Test helper:** `place` prefers a tile with exactly one tile of the needed terrain, so the
  existing tests keep checking the table's base numbers; `surroundings.test.ts` covers the
  bonus.

## Fresh playtest fixes, 17 December 2026

A playtest by an agent that had not seen earlier reviews, on a phone screen. Its
findings and what became of them are in `docs/PLAYTEST.md`, Review 8.

- **Gathering rests each tile for the rest of the day.** Twenty quick taps on forest gave
  40 wood in two seconds, five minutes of a woodcutter, so the best way to play was
  tapping. Now each tile gives once a day; near the start that is about 2 wood a minute,
  against a woodcutter's 8. The day is the one in the title card, so tiles grow back at
  midnight; the sheet says "tomorrow". Stored in the save as `gathered`, added to version
  3, which had not been released yet.
- **The game starts with 60 wood, not 40.** With tapping limited, 40 wood went on the
  spec's opening (hut, woodcutter, dock) and the next eight minutes were waiting. 60 leaves
  enough for a quarry.
- **The balance bot's "never stuck" means no useful move for a whole game day.** Waiting
  for production or for tiles to grow back is part of the game now, not a soft lock. The
  bot's plan gained two quarries: its tower used to be paid for with rock taps.
- **Idle buildings are said everywhere:** a build card warns in amber "Will stand idle: no
  free helper" (still allowed), the bar shows "1 idle" under helpers, and the away report
  names what stood idle. The camp was built idle and stayed so for an hour unnoticed.
- **The away report says when a store filled up,** and that a storehouse holds more.
- **Out of supplies with no camp, the explore sheet says "An explorer camp makes
  supplies."**
- **After exploring, the sheet closes and the view glides to centre the new land.** On a
  phone it used to appear off screen or behind the sheet.
- **The build row lists what can be built now first,** then what needs more resources,
  then what can't go on this tile.
- **The frontier outline is blue-grey and a little stronger;** white vanished on the day sky.
- **Ages change less often:** a lean of 3 ends the first days, and a new lean must lead by
  1. The age had changed three times in 20 seconds of an opening.
- **Smaller fixes:** the world panel closes the tile sheet and closes on a tap outside it;
  find markers glow at night; pops have a shadow; full stores are amber, not error red; the
  season toast clears the title card. Helper figures no longer cast shadows, which keeps
  the big world within its 40 draw calls with the new marker mesh.
- **The M2 test player now gathers and waits,** and must reach ten buildings within half
  an hour of game time as well as in under 100 moves.

## Clearing land, 16 December 2026

- **Asked for by the player:** forest and rock could not be built on or removed, so there
  was no way to make room for a town. Forest and rock tiles can now be cleared to grass.
- **Forest is free to clear and gives 10 wood; rock costs 30 wood and gives 20 stone,** up
  to the cap. Forest is the easy way to make room; rock is a project. Neither can be undone,
  and the sheet says so. (First drafted at 20 wood past the cap; the fresh playtest below
  cleared four tiles for 80 wood at once, more than ten minutes of a woodcutter.)
- **Clearing never strands a building:** the last forest beside a woodcutter, or rock
  beside a quarry, cannot be cleared. Otherwise a woodcutter could keep cutting with no
  trees left.
- **Save version 3** adds `cleared`; version 2 saves load with an empty list (sample and
  test in `tests/sim/saves/v3.json` and `save.test.ts`).
- **Finds keep the world's first terrain,** so clearing a tile never makes a find appear or
  change kind.

## M9, 16 December 2026

- **Why:** after about an hour every store sat at its cap with nothing worth spending on.
  Landmarks are big, one-off projects that use that surplus and change how the world looks.
- **New ids:** insight `great-works`; buildings `lighthouse`, `long-hall`, `tower`.
- **Great works fires at 25 buildings**, about the hour mark for the balance bot. One new
  condition kind (buildings standing); an unlock effect may now name several buildings.
- **Each landmark does something useful, with no new rules:** the lighthouse makes supplies
  (for exploring farther), the long hall houses 8, the stone tower adds 500 to every cap.
  Each adds 3 to its lean, so building one can turn the age.
- **One of each per world** (`unique` in the buildings table).
- **"Needs room for 700 stone"** replaces "Not enough stone" when a cost is above the cap.
  Otherwise a player waits for stone that can never arrive.
- **The lean list in SPEC section 16 caught up** with M8: smokehouse and harbour count for
  water, the granary for growth. The code had them; the spec did not.

## Helpers you can see, 16 December 2026

- **Why:** the spec says "two helpers move in", but helpers never appeared, and a living
  world needs people in it.
- **Figures stand still** at their workplace by day and are gone at night. Walking would
  need a redraw every frame, which the battery rule forbids; standing figures change only
  when buildings, staffing or the light change.
- **Only working helpers show.** A home does not say which helpers live in it, so helpers
  without a job have nowhere to stand.

## Phone checks, 16 December 2026

- **The smoke test also runs in WebKit**, Safari's engine, so iPhone problems show up before
  release. All tests pass there except the pinch, which sends two-finger touches through a
  Chrome-only channel and is skipped in WebKit. Real iOS Safari is still untested.
- **Frame rate, measured on a real GPU:** the 2,000-tile world at night, at full phone
  resolution (1170 by 2532), draws at 60 frames a second, with shadows or without, and
  still does with the CPU slowed four times. The GPU was a laptop's (Apple M3 Pro), so a
  phone's GPU remains the one thing unmeasured; the Shadows setting is there for it.
- **Phones zoom in closer by default, so tiles meet the 44 px touch rule:** never fewer than
  55 pixels to a world unit, so a tile is 78 by 45 px at 390 px wide, up from 55 by 32. The
  start island still fits across but for its outermost tips. (A first try at 50 px a unit
  came from a wrong estimate of tile height and stayed under 44 px; a browser test now
  measures it.)

## M8, 16 December 2026

- **Why:** after about 30 minutes everything was built and nothing new could be learned.
  Four more insights give longer goals, each tied to a pillar: preserving to surviving
  winter, old stories to exploring, granaries to building up, shipwrights to going far.
- **New ids:** insights `preserving`, `old-stories`, `granaries`, `shipwrights`; buildings
  `smokehouse`, `granary`, `harbour`. Written into saves, so they never change meaning.
- **One new condition kind**, finds searched. Effects reuse unlock and explore radius.
- **Preserving fires at dawn on day 10**, a few minutes into the first winter, so the
  smokehouse comes when it is needed. The smokehouse makes less than a dock (4, not 6) but
  winter does not slow it.
- **Finds now fill the store past its cap.** The bot, like any grown colony, kept its stores
  full and so could never search a find: finds were worthless late in the game. Now they
  always pay, and the cap still never takes back what is above it.
- **Finds are 5% of far land, up from 3.5%.** At 3.5% one world in eight had too few within
  reach for old stories in two hours of play.
- **The balance bot plays 120 minutes**: the first six insights by minute 60, all ten by 120,
  on 8 worlds. Its stuck check runs every 30 seconds of play, which keeps it at about 2
  seconds a world.
- **Big numbers are shortened in the resource bar** (1.2k), since four digits did not fit on
  a phone.

## M7, 16 December 2026

- **Why:** exploring found only more of the same land. Finds give a reason to go farther,
  since they are worth more the farther out they lie.
- **Finds come from the seed, not from a list in the save.** Only the searched tiles are
  saved (`found`), so old worlds gain finds on land they explore after updating, and the
  save stays small. Save version 2 adds `found`; the version 1 sample still loads.
- **Searching is refused when the store is full**, like gathering, so a find is never used
  up for nothing.
- **A find blocks building on its tile** until searched, so it can't be hidden under a hut.
- **No finds within 5 tiles of the start**: the start area is the same as before, and the
  first finds come with the first explorations.
- **Find ids** `ruins`, `berries`, `driftwood` and `cairn` are kept in no save, but treat them
  as stable anyway.
- **The tapped tile is kept in view sideways too**, not only above the sheet.

## M6, 16 December 2026

- **Why:** the goal for the game now includes survival and strategy. Seasons were proposed
  after M2; this builds them with food upkeep as the survival pressure.
- **Survival without failure.** Hard rule 4 forbids fail states, so running out of food never
  destroys or takes anything: other work slows, to no less than half, and recovers as soon as
  there is food. Tapping water or grass for food always works.
- **Eating is 0.75 food a minute, raised from 0.5 after a winter test.** The balance bot's
  colony (19 people, two docks, three farms) played 30 minutes, then idled six hours. At 0.5
  winter cost it nothing; at 0.75 it uses about 300 of 750 food each winter and is never
  hungry. A fishing dock now feeds eight people, so an unprepared colony feels winter.
- **A nudge, once a session,** when food is under 15 and falling: "Food is running low. A
  fishing dock or a farm makes more." A new player with a hut and no food building would
  otherwise run out in about 20 minutes without knowing why.
- **Only food buildings feel the season.** Wood, stone and supplies stay steady so the
  pressure has one clear cause: winter means less food, and autumn is for storing it.
- **Everyone housed eats**, not only those with a job. A hut is two mouths whether or not
  there is work for them.
- **Food made** (`produced.food`) counts what was stored or eaten, not what was wasted at
  the cap.
- **Trees are now a trunk and a crown**, so each crown can take a colour per instance: one
  more draw call, the same triangles. The whole land is rebuilt when the season turns.
- **Every move is saved at once**, not only every 5 seconds, so a move is kept even if the
  page closes right after it.
- **A bug caught before release:** eating with no food made left "food made" at about
  -1e-17 from rounding, and the save check then refused the whole save. The count is now
  clamped at zero, and a test advances 2,000 uneven steps and round-trips the save.
- **The season in the title card** is lower case between day and phase: "Day 10 · winter ·
  midday".

## M5, 16 December 2026

- **Night lights** are drawn, not lit: a soft warm glow at each home, stilt house, stone house,
  explorer camp and lantern, plus a pool of light on the ground. They fade in from 18:00 and
  out by 07:00. Real point lights would cost a shader change per light.
- **Waterfalls** hang from every water tile on the slab edge the camera can see.
- **Idle buildings** carry a small grey diamond above them.
- **Copy save and Load a save** move a world as one line of text (the save JSON in base64).
  Load a save also takes raw JSON. Loading and New world both ask once, inside the panel, and
  name the world that will be replaced.
- **Settings** are Shadows and Less motion, kept per device. Less motion starts from the
  system setting until the player changes it, and stops the pops and the camera glide.
- **Offline play** comes from a small hand-written service worker, not a plugin: the page is
  fetched fresh when online and taken from the cache when not; built files are cached by
  their hashed names. It never makes a request the page would not have made. Files from
  older builds stay in the cache for now.
- **The install icon** is a small island, drawn as SVG and saved as PNG at 180, 192 and 512.
- **Performance:** the simulation takes under 1 ms a tick on a 2,000-tile, 100-building
  world. Drawing was 716,000 triangles, mostly the round trees; with fewer sphere segments it
  is 449,000 in 29 draw calls and looks the same. A test keeps it under 40 calls and 600,000
  triangles. Frame rate on a real phone is unmeasured: the test browser draws in software.

## M4, 16 December 2026

- **Building ids for the locked four are `stilt-house`, `sawmill`, `stone-house` and
  `lantern`.** Insight ids are `stilts`, `saw-blades`, `masonry`, `irrigation`, `lanterns`
  and `map-making`. All are written into saves and never change meaning.
- **Insight conditions and effects are a few generic kinds**: a count of standing buildings,
  a lifetime total, nights passed or explorations; and unlock a building, boost a building
  near a terrain, or widen exploring. Adding an insight of these kinds touches only
  `sim/insights.ts` and `balance.ts` (SPEC section 15).
- **Insights and the age are brought up to date after every move and every `advance`**, in
  one `settle` step. Insights fire in table order when several come at once.
- **"Needs revealed land nearby" for the stilt house means any explored tile that is not
  water.**
- **Locked buildings are hidden from the building row**, not shown greyed out, so the player
  never sees a list of what exists.
- **A boosted building's sheet says how much more it makes**, for example "Working · 7.5 food
  a minute, 50% more than usual".
- **Terrain is remembered once computed.** Noise was most of the cost of scanning land; the
  balance bot went from 65 to under 2 seconds a world. The memo is cleared whole past
  200,000 tiles.
- **The balance bot** (`tests/sim/bot.ts`) makes one move every 2 seconds of play: it builds
  down a fixed plan, adds a home when helpers run out and a storehouse when full, explores
  up to 10 times and gathers what it lacks. On 8 seeds it finds all six insights by about
  minute 9 and is never stuck.
- **Screenshots of a grown world come from the bot.** The screenshot script plays it for 30
  minutes in Node and writes the result as a save before the page loads, through the real
  load path.
- **Insights found while away are listed in the away report**; those found while playing get
  a toast.
- **The intro shows once per device**, remembered in the device settings.
- **The world panel opens from the title card.** Its hint is the first undiscovered insight's.

## M3, 16 December 2026

- **Exploring costs by straight-line distance** from the start tile:
  `4 + 2 * floor(distance / 4)` supplies.
- **Explorations are counted as the reveals after the first**, so no separate counter is
  saved.
- **The state already holds `insights` and `age`**, empty for now, so M4 needs no save
  migration.
- **Save version 1 is the first format.** A sample lives in `tests/sim/saves/v1.json` and
  must always load. Unknown building types and malformed fields are refused with "This save
  could not be read"; a save from a newer game says so.
- **Saves go to IndexedDB every 5 seconds**, and when the page hides a copy is also written
  to localStorage at once, because IndexedDB may not finish while a tab closes. Loading
  takes whichever is newer.
- **An unreadable save is never overwritten silently.** It is kept under
  `living-world.unreadable`, a new world begins, and a toast says so.
- **The away report shows after at least a minute away**, on a reload and when returning to
  a tab that was hidden. It lists only resources that grew.
- **A night counts once its dawn comes**, at 05:00.
- **Every new world is random.** `?seed=` works only in the test build, where it opens a
  fresh world instead of the save.

## M2, 16 December 2026

- **Every start area has room for a woodcutter, a quarry and a fishing dock.** With only
  rock in sight, 28 of 200 worlds had no grass or sand tile next to the rock, so no quarry
  could be built and stone came only by tapping. The start search now also needs a
  buildable tile next to forest, water and rock. SPEC section 8 updated. No saves exist
  yet, so no world changes under a player.
- **Building numbers live in `balance.ts`, names and placement rules in
  `sim/buildings.ts`.** The two are joined into one table; adding a building means adding a
  row to each, with no new branches.
- **The state keeps `time` in real seconds since the world began.** Day and hour come from
  it, so the clock needs no separate fields. Nights passed can be counted from it too when
  insights need them (M4).
- **Removing refunds even past the cap.** The spec says production stops at the cap; a
  refund is not production, and nothing is ever taken away.
- **Gathering stops at the cap** with "Wood storage is full", and sand gives nothing.
- **Gathering needs an empty tile.** A tap on a building opens its sheet instead.
- **Removing asks twice:** the first tap shows what comes back, the second removes.
- **Unknown land shows "Not explored yet"** until exploring arrives in M3.
- **The debug time slider is gone; a real 8-minute day runs.** For screenshots and tests,
  `?hour=` starts the clock at an hour and `?still` stops time. In `?still` mode the page
  also exposes `act`, the same door the UI's moves go through, so the screenshot script
  can place buildings.
- **Time can't be set or stopped in the deployed game.** The `?hour=` and `?still` switches
  exist only in the test build (`VITE_TEST_HOOKS=1`), which Playwright makes and nothing
  deploys.
- **The loop runs twice a second** (SPEC section 7) and skips while the tab is hidden; on
  return the whole gap is advanced at once. The 8-hour cap on time away comes with saving
  in M3.
- **Idle buildings say "Needs a helper" in their sheet.** The grey marker in the scene is
  part of M5.
- **Lit windows wait for M5.** Night shows the buildings in the same dim blue as the land.
- **A scripted test player** (`tests/sim/player.ts`) grows from the starting resources to
  ten buildings by gathering alone, on 30 seeds, in under 100 moves. It is the start of the
  balance bot in M4.

## M1, 16 December 2026

- **"Within radius r" is a rounded disc**: `dx² + dy² <= r² + r`. It is used for reveals and
  the start checks, and will be used for exploring. Radius 3 covers 37 tiles.
- **Each noise octave hashes with its own seed**, and moisture adds a fixed salt to the seed,
  so octaves and the two fields are not correlated.
- **Terrain thresholds are tuned** in `balance.ts` to water 0.377, sand 0.40, rock 0.667 and
  forest moisture 0.538. The spec's starting values passed the 5-point test, but water and
  sand were 3 points off; the tuned values land within half a point of every target.
- **A snapshot test pins the terrain of seed 1.** Changing generation moves every saved
  world, so that test should only be updated on purpose.
- **The start search walks square rings outward**, nearest tiles first in each ring. It
  gives up after 300 rings; no seed tested comes close.
- **Each load makes a new random world until saving arrives in M3.** `?seed=` pins one; the
  tests and screenshots use seed 1.
- **Zoom 1 shows 10 tiles across the shorter side of the screen**, so the start area fits a
  phone's width. Pinch and wheel zoom about the fingers or the pointer.
- **Panning stops 2 tiles past the revealed land**, so the island cannot be lost.
- **Frontier tiles are a faint mist with a fine outline**, a little below ground level.
  Fuller tiles washed out the cliffs they stand in front of.
- **Picking intersects the tap with the ground plane** (SPEC section 18). Tapping a tall
  tree can select the tile behind it; that is expected.
- **Selection is a white frame on the tile**, and the debug card names the tile until the
  tile sheet arrives in M2.
- **Rock is guaranteed within radius 3 of the start, not 5**, so it is in sight from the
  first minute, as SPEC section 4 describes, and stone can be gathered without exploring
  first. With radius 5, 3 of 4 sampled worlds started with no rock in sight. SPEC section 8
  updated.

## Before M1, 16 December 2026: solo first, multiplayer in mind

- **0.1 stays single-player and offline.** Co-op worlds (play in one world with friends or
  coworkers through an invite link, no accounts) are added to SPEC section 23 as a later
  phase.
- **Every player move is an action object** applied with `apply(state, action)`, from M2 on.
  This also makes moves easy to test and replay. Added to SPEC section 7 and CLAUDE.md.
- **Device settings stay out of the world save** (SPEC section 19), so a shared world never
  carries one player's settings.
- **The later server stack is an open decision** (SPEC section 24): Spring Boot as planned,
  or a TypeScript server that reuses `src/sim`.
- **The repository lives on the personal account** `miharek`, and the game is published at
  https://miharek.github.io/living-world/.

## M0, 16 December 2026

- **Colours live in `src/render`, not `balance.ts`.** `balance.ts` holds game numbers (rule 6).
  The palette (`render/palette.ts`) and the lighting keyframes (`render/lighting.ts`) are art,
  not balance.
- **Sky is a CSS gradient behind a transparent canvas.** It costs no GPU work and follows the
  time of day.
- **Tiles are flat tops plus side walls only where a side shows**: the slab border, and the
  bank down to sunken water. Full boxes leaked their hidden sides as dotted seams along tile
  edges.
- **The sun's arc is turned towards the camera** (`AZIMUTH_TURN` in `lighting.ts`) so both
  visible sides of the slab get some sun at noon. Due south left one side almost black.
- **At night the one directional light becomes a dim blue moon.** It fades out for a short
  while around sunrise and sunset so its direction change does not jump.
- **The M0 slab is hand-drawn** in `sim/world.ts`. M1 replaces it with seeded generation.
- **`src/sim` purity is enforced by ESLint**: no imports from render, ui, save, Preact or
  Three.js; no `Math.random`, `Date.now`, `new Date`, timers, DOM globals or classes.
- **Relative Vite base (`./`)** so one build works at any GitHub Pages project path.
- **CI runs typecheck, lint, test and build**, as SPEC section 6 lists. The Playwright smoke
  test runs locally; it needs a browser download.
- **The M0 smoke test** covers load, a drawn canvas, the slider changing the image, no console
  errors and no requests after load. The tile sheet and hut steps come with M2.
- **vite-plugin-pwa is not installed yet.** It arrives with offline play in M5.
- **The debug time slider is always visible** in M0, since it is the only control.
