# Playtest log

Reviews of the game as a player sees it, every half hour while work goes on. Each review
plays the build at phone size, lists what got in the way, and tracks what was done.

## Questions every review answers first

Since the direction change of 17 December 2026 (`docs/REWORK.md` section 9), each review
answers these five questions first, with a screenshot or a number for each:

1. In ten minutes of play, how much of the time was the player looking at numbers or
   cards, and how much at the world?
2. Did the game refuse anything or show a cost as a problem?
3. What did the player discover that was a place or a story, not an amount?
4. What moved on screen without input?
5. What did the player make that looks different from what another player would make?

Balance findings come after these, and do not lead to new numeric rules while the freeze
in `docs/REWORK.md` section 2 holds.

## Review 1, 16 December 2026, 22:00 (local build, M4 in progress)

Played the opening on a 390 px phone: gathered wood, built a hut and a woodcutter, waited,
explored the edge.

| Finding                                                                          | Status                                                               |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| The sheet covers the tile it was opened for when that tile is low on the screen. | Done: the view pans gently so the tapped tile shows above the sheet. |
| Gathering gives no feedback beyond a small number changing at the top.           | Done: a "+2 wood" pops up from the tile.                             |
| "+0/min" under every resource at the start is noise.                             | Done: a rate shows only when something is made.                      |
| A first-time player gets no guidance.                                            | Done: a three-line intro on the first visit.                         |
| Tapping the title card flashes a blue box on phones.                             | Done.                                                                |
| The intro's button showed a heavy focus ring on open.                            | Done: focus goes to the dialog.                                      |
| Night is one flat blue: no lights at homes, the dock or lanterns.                | Next, in M5.                                                         |
| Idle buildings look the same as working ones.                                    | Next, in M5.                                                         |

## Review 2, 16 December 2026 (M5 and M6)

| Finding                                                                         | Status                                                           |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Nothing pushes back: the world only grows, so there is little to plan for.      | Done in M6: seasons and food upkeep. Autumn is for storing food. |
| A big world (2,000 tiles) drew 716,000 triangles, mostly round trees.           | Done: 449,000, with a test guarding the budget.                  |
| Reloading right after a move could, rarely, lose it.                            | Done: every move is saved at once.                               |
| Winter trees looked grey rather than snowy.                                     | Done: brighter crowns.                                           |
| On a phone the island sits low, with empty sky above it, when no sheet is open. | Open.                                                            |
| Farm fields stay green in winter.                                               | Open, small.                                                     |
| Exploring only finds more of the same land.                                     | Done in M7: finds, worth more farther out.                       |
| A tapped tile at the screen's side stayed half off screen.                      | Done: the view pans sideways too.                                |

## Review 3, 16 December 2026 (winter tuning)

| Finding                                                                        | Status                                                                          |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Winter cost a grown colony nothing: food still rose in winter at 0.5 a person. | Done: 0.75 a person; a grown colony now uses about 300 of 750 food each winter. |
| A new player with a hut and no food building runs dry with no hint why.        | Done: a one-time nudge when food is low and falling.                            |

## Review 4, 16 December 2026 (new player, phone)

Played a fresh world (seed 5) from the intro: tapped the start tile, gathered, built a hut.

| Finding                                                                                                                                                                                             | Status                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Food turns red at −1.5/min right after the first hut: clear early feedback.                                                                                                                         | Good as is.                                                                                     |
| Spring blossom and the waterfalls on edge water read well at phone size.                                                                                                                            | Good as is.                                                                                     |
| At default zoom a tile is about 55 × 28 px on a phone, under the 44 px touch-target rule in height. The start island fills about 70% of the width, so zooming in by default would clip its corners. | Open: consider a slightly closer default on phones once the start area grows. Pinch zoom works. |

## Review 5, 16 December 2026 (late game)

| Finding                                                                               | Status                                              |
| ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| After about 30 minutes everything is built and there is nothing left to learn.        | Done in M8: four more insights and three buildings. |
| With full stores, finds could not be searched, so late in the game they were useless. | Done: finds fill the store past its cap.            |
| Four-digit amounts ran together in the resource bar on a phone.                       | Done: 1.2k.                                         |

## Review 6, 16 December 2026 (phone checks)

| Finding                                                    | Status                                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tiles about 55 by 32 px on a 390 px phone are hard to tap. | Done: 78 by 45 px, meeting the 44 px rule; a test guards it.                                            |
| Safari never tested.                                       | Done in WebKit: 15 of 16 browser tests pass; the pinch can't run there. Real iOS still open.            |
| Frame rate never measured.                                 | Done on a laptop GPU at phone resolution: 60 fps, also with a 4 times slower CPU. Phone GPU still open. |

## Review 7, 16 December 2026 (late game, second look)

| Finding                                                                       | Status                              |
| ----------------------------------------------------------------------------- | ----------------------------------- |
| After an hour every store is full and nothing is worth buying.                | Done in M9: three landmarks.        |
| Helpers were only a number; the world looked empty of people.                 | Done: figures at workplaces by day. |
| A cost above the cap said "Not enough stone", so a player could wait forever. | Done: "Needs room for 700 stone".   |

## Review 8, 17 December 2026 (fresh playtest by an agent, phone)

An agent that had not seen earlier reviews played seed 42 at 390 px: about 15 minutes, a
night, two returns after 1 and 2 hours, and a find.

| Finding                                                                                    | Status                                                                 |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Buildings built idle with no warning; the bar showed helpers 4/4 as if all was well.       | Done.                                                                  |
| 20 gather taps gave 40 wood in 2 s; clearing 4 forests gave 80 wood past the cap.          | Done: one gather per tile a day; clearing gives 10 wood up to the cap. |
| After the opening, every card said "Not enough wood" for about 8 minutes.                  | Done: 60 starting wood.                                                |
| Supplies run out after two explores, and nothing points to the explorer camp.              | Done.                                                                  |
| The start island is cropped on a phone; new land appears off screen.                       | Done: the view follows new land. Cropping is the price of 44 px tiles. |
| The frontier is nearly invisible by day.                                                   | Done.                                                                  |
| The build row is in a fixed order; on sand the dock is fourth and off screen.              | Done.                                                                  |
| The away report doesn't say when a store filled up.                                        | Done.                                                                  |
| The world panel opens over the tile sheet, and a tap outside doesn't close it.             | Done.                                                                  |
| The age changes with every single building early on.                                       | Done.                                                                  |
| Season toast touches the title card; night pops are hard to read; over-cap amounts in red. | Done.                                                                  |

## Review 9, 17 December 2026 (fresh playtest of the middle and late game)

A new agent with no earlier reviews played the bot's worlds at 30, 60 and 120 minutes on a
390 px phone, and ran 8 game years outside the browser.

| Finding                                                                                | Status                                                                                                     |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| After 30 to 60 minutes there is nothing to spend on; everything sits at the cap.       | Done: each building of a kind costs 15% more than the last.                                                |
| Hours away are worthless: the report never says the wood and stone stores were full.   | Done: it names every store full now.                                                                       |
| Winter is no threat: food never fell below 726.                                        | Done: everyone eats 1.5 times as much in winter; a full store now drops 120 to 260.                        |
| Building a town is punished: homes without jobs ate the food.                          | Done: helpers without work feed themselves outside winter.                                                 |
| Build cards don't say what homes, storage and landmarks do.                            | Done: "Home for 2", "+200 to every store", "Landmark".                                                     |
| No direction after the last insight; great works doesn't name the landmarks.           | Done: a hint about the landmark still to build, then the far land; the news names all three.               |
| Landmarks feel flat; the long hall looks like a woodcutter.                            | Done: a new long hall model, and a toast when any landmark is built.                                       |
| Exploring and finds stop mattering against big stores.                                 | Done: each find makes what it gives 3% faster, for good.                                                   |
| The build row keeps built landmarks and offers gathering into a full store.            | Done: built landmarks leave the row; gathering is disabled with the reason.                                |
| Clearing gives nothing silently at the cap, and lowers output beside it unannounced.   | Done: the sheet says both before you clear.                                                                |
| Broken: see-through panes and cliff strips stand in the water by an explored corridor. | Done: the frontier's mist no longer draws over land; its outline still shows, so those tiles can be found. |
| Broken: the one-hour report said food filled up when it had fallen.                    | Done: "full" means full now.                                                                               |
| At the smallest zoom a tile is 22 px tall.                                             | Open: zooming out is the player's choice; the default is 45 px.                                            |

## Review 10, 17 December 2026 (fresh new-player playtest, seed 5)

| Finding                                                                                   | Status                                                                              |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| "Search · 30 stone" reads like a price.                                                   | Done: "Search · +30 stone, +8 supplies".                                            |
| Winter food comes as a shock; the warning comes 30 seconds before empty.                  | Done: autumn and winter news say everyone eats; the warning comes 3 minutes before. |
| Insight toasts don't say what they unlock.                                                | Done: "New to build: stone house." and the like, also in the panel and report.      |
| Gathering looks like the main action.                                                     | Done: it is a secondary button.                                                     |
| Resources out of balance after 20 minutes; supplies have little use.                      | Open: balance call after more play.                                                 |
| The finds' 3% feels small.                                                                | Open: balance call after more play.                                                 |
| The away report headlines food made, then says nearly all was eaten; winters unmentioned. | Done: food after eating, and how many winters came.                                 |
| After a reload the town is half off screen.                                               | Done: a world with buildings opens on them.                                         |
| The age changes without a word.                                                           | Done: a toast.                                                                      |
| The lighthouse is about the size of a hut.                                                | Done: a third wider and taller.                                                     |
| Pops are hard to read on rock and at night.                                               | Done: readable for most of their life, then fade.                                   |
| The stone tower card blamed wood when 700 stone can never fit.                            | Done: an unfittable cost is named first.                                            |

## Review 11, 17 December 2026 (measured: the open balance questions)

The test bot's worlds, sampled every 5 minutes for the first hour on 10 seeds.

| Measure                              | Result                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| Share of samples with the store full | wood 66%, food 73%, stone 28%, supplies 0%                                                                              |
| Rates at 30 minutes (seeds 1 and 2)  | wood 77 to 86 a minute, stone 12 to 14, food 30 to 34, supplies 6 to 7                                                  |
| Buildings from minute 20 to 60       | flat at 23 or 24: the bot builds strictly in list order and waits for the smokehouse, which comes with the first winter |

Reading: stone is the slow resource and wood the plentiful one, as intended, but the bot
never spends spare wood (a player would, on more buildings at rising prices) and stops
exploring after 14 reveals (a player would spend supplies there). So the bot can't settle
whether sawmills, the 3% per find or early supplies need tuning. Not changed; to be decided
from real play.

## Review 12, 17 December 2026 (fresh desktop playtest, 1280 to 1920 px)

| Finding                                                                     | Status                                                                                                                                   |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Double-clicking a build card built it, then armed Remove under the pointer. | Fixed: the second click of a double click never confirms a removal. Tested.                                                              |
| Nothing reacts to hover: no tile frame, no cursor, no button states.        | Fixed: faint frame and pointer cursor over land, grabbing while dragging, hover styles.                                                  |
| Disabled outline buttons look enabled.                                      | Fixed: faded.                                                                                                                            |
| The tile sheet is a stretched phone sheet, up to 1424 px wide.              | Fixed: a 380 px side panel from 1024 px.                                                                                                 |
| A grown world's last build cards can't be reached with a mouse.             | Fixed: two columns, all showing. Tested.                                                                                                 |
| The resource bar is off-centre and shifts with the title card.              | Fixed: centred on the screen from 1024 px.                                                                                               |
| No keyboard play.                                                           | Fixed: arrows or WASD pan, + and - zoom; Tab to the map, arrows move a tile frame, Enter opens it. Tested in three engines.              |
| Enter does not close the intro or the away report.                          | Fixed. Tested.                                                                                                                           |
| Focus falls to the page after building with the keyboard.                   | Fixed: focus goes back to the map, framing the tile that was open. No ring shows after a mouse or touch build, checked in three engines. |
| Find markers are easy to miss.                                              | Fixed: larger and brighter. No bobbing, which would mean drawing every frame.                                                            |
| Eight hours away gives what 20 minutes would; "lost" is not calm.           | Wording fixed ("filled up"). The cap itself is the reason to come back or build storage, so it stays.                                    |
| The intro says "Tap" on desktop.                                            | Fixed.                                                                                                                                   |
| A right click selects a tile.                                               | Fixed. Tested.                                                                                                                           |
| The top bar's text is small on big screens.                                 | Fixed: larger from 1280 px.                                                                                                              |

## Review 13, 17 December 2026 (depth review by a designer agent, 4-hour simulated games)

| Pillar    | Score | Finding                                                                   | Status                                                                                                                                        |
| --------- | ----- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Exploring | 3/5   | Endless, but nothing new past distance 15; late game is mindless tapping. | Open: far finds that teach something. Standing stones far out now teach star paths (exploring reveals radius 5), and the hint points to them. |
| Building  | 3/5   | Placement matters; content ends by minute 71.                             | Partly: two late insights reward building one kind beside another, at about minute 93 and at 30 buildings.                                    |
| Idle      | 2/5   | Stores fill in 0 to 24 minutes; 1 hour away gives the same as 8.          | Partly: finds no longer overflow, and the away report says when the stores filled, so storage before leaving is a visible choice.             |
| Strategy  | 2/5   | Producers pay for themselves in under 2 minutes; the age has no effect.   | Partly: the find bonus levels off; the age gives its lean's buildings 20% more and takes a lead of 3 to change.                               |
| Survival  | 1/5   | Nobody was ever hungry in 7 runs.                                         | Fixed: winter eats three times as much and the smokehouse comes in autumn; an unprepared idle town now runs short.                            |

## Review 14, 17 December 2026 (fresh depth review, unanchored, 4-hour simulated games)

| Pillar    | Score | Finding                                                                                                          | Status                                                                                                                                                      |
| --------- | ----- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exploring | 2/5   | A straight-out explorer passed 17 to 26 rings of standing stones and searched none: finds waited on full stores. | Fixed: a find can always be searched. Added: clear springs 25+ tiles out, where a farm makes twice as much. Next: more kinds far out.                       |
| Building  | 3/5   | The last insight comes at minute 95; 15 lanterns were the cheapest way to 25 buildings.                          | Partly: lanterns no longer count. Next: content after hour 2.                                                                                               |
| Idle      | 2/5   | Emptied at minute 120, wood refilled in 14 to 19 minutes; 2, 4 and 8 hours away gave the same.                   | Fixed: each resource has its own cap, and producers keep 4 hours of their output; emptied stores now hold about 9k after 1 hour, 18k after 2 and fill at 4. |
| Strategy  | 2/5   | Three different plans made within 4% of each other by minute 120; a store was full in every late sample.         | Partly: landmarks can be raised, each level twice the cost; late full stores fell from 51-79% to 6-51% of the time.                                         |
| Survival  | 1/5   | One shared cap holds 1,650 food; a planned town was never hungry.                                                | Fixed: food has its own stores (granaries, smokehouses); a town left for 3 hours after an hour of play goes hungry on 7 of 8 seeds, the planning bot never. |

## Review 15, 17 December 2026 (third depth review, unanchored, 4-hour simulated games with six kinds of player)

| Pillar    | Score | Finding                                                                                                                       | Status                                                                                                                                                                                     |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Exploring | 3/5   | A straight-out explorer reached 700+ tiles by minute 30; a ruin there gave 2,178 stone, and finds made over 80% of its stone. | Fixed: finds stop growing 40 tiles out; seams of good stone (40+, for a mason's yard) and sheltered coves (60+, for a fishing dock) give the far reaches their own reason.                 |
| Building  | 3/5   | The last insight comes at minute 95 on every seed; a greedy builder had 289 to 426 buildings by minute 240.                   | Partly: two third-hour discoveries, the mason's yard (stone) and the orchard (food and wood, autumn harvest), arrive between minutes 95 and 240.                                           |
| Idle      | 3/5   | 4 and 8 hours away gave the same; a storehouse's 200 was 4% of a minute-30 wood cap.                                          | Fixed: producers keep 2 hours, each storehouse 30 minutes more; wood fills in 2-3 hours, 4-5 with 6 more storehouses, 5-7.5 with 12.                                                       |
| Strategy  | 2/5   | Producers pay for themselves in 1 to 3 minutes, so building anything is always right; the age follows the homes built.        | Partly: homes no longer steer the age, its producers make 30% more, and each age meets winter its own way; each landmark level boosts the whole island (late full stores 0-2%, was 6-51%). |
| Survival  | 2/5   | A calm builder was hungry 75% of winter and lost 18 minutes of output that nobody would notice.                               | Fixed: a winter the food lasts through makes the next spring 25% faster; the bot earns 14 of 16 springs.                                                                                   |

Also fixed: one long `advance` missed a boost found at dawn (fish racks), so 10 minutes across that dawn gave 113 food in one step and 141 in small steps.

## Review 16, 17 December 2026 (fourth depth review, unanchored, greedy and scripted players, 4-hour games)

| Pillar    | Score | Finding                                                                                                                                              | Status                                                                                                                                                                                                                                 |
| --------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exploring | 2/5   | Finds paid for exploring until about 130 tiles out: a greedy explorer made 2,108 explores, all paid by finds, and maxed the find bonus by minute 60. | Fixed: supplies in finds halved and no longer grow; finds now give back about 10 of an explore's 10 to 34.                                                                                                                             |
| Building  | 3/5   | Cost growth never binds; harbours fill every water tile; orchards and mason's yards are rarely worth it.                                             | Partly fixed: terrain tiles are shared between the buildings beside them, so placement matters; orchards and mason's yards untouched.                                                                                                  |
| Idle      | 3/5   | Storage sets time away as intended (2-3 h, 4-5.5 h with 6 more storehouses), but the bot comes back to 16-27k wood with nothing to spend it on.      | Open: a use for the stockpile.                                                                                                                                                                                                         |
| Strategy  | 2/5   | The Age of Chisels out-produced Reeds 4x, since stone is the bottleneck; raising adds less than building more.                                       | Partly fixed: Chisels' easy winter is now half the firewood, not a third less food; with a mixed build the ages make within 10% of each other. A player building only one age's buildings still does best with stone, since food caps. |
| Survival  | 2/5   | A prepared town is never hungry; a town that skips food stores loses little.                                                                         | Partly fixed: winter also burns 2 wood a minute per person, and running out slows work like hunger and costs the well-fed spring.                                                                                                      |

## Review 17, 17 December 2026 (loop cycle 5: full UX pass at 390 px, fresh reader)

Played by taps on a 390 px phone as a new player (intro, first hut, a plan that waits, a
scout, the journal, the ledger), then on the scripted player's world at one hour (upgrade,
research, journal, three hours away) and at three hours. A fresh agent that had not seen the
code read the 15 screenshots cold.

**The five questions**

1. Numbers and cards against the world: 7 of the 11 new-player screens have a card or
   panel over half the phone. Every action opens one; the world shows between actions.
2. Refusals and costs as problems: nothing red, and anything can be started as a plan. A
   greyed "Plant trees" with "Ready once food comes in" still read as "can't afford" to the
   fresh reader.
3. Places and stories: the journal names six places by day 2 ("The Juniper Oak. One tree
   three times the size of the others."). Two berry places share almost the same sentence.
4. Moving without input: birds, water, deer, smoke, the scout walking out, saplings.
5. What looks like the player's own: where buildings stand, forest planted or cleared.

**Section 4b** (scripted player, seed 1): things to do now at minutes 5, 20, 60 and 180:
8, 18, 21 and 23. A real choice (doing one rules out another) only at minute 5; from
minute 20 on, stock is plentiful enough that nothing rules anything out.

**Something new every 20 minutes:** yes until 2 h 10 min (the last insight, pottery), then
nothing new for the rest of an 8-hour game.

**Taps for the ten most common actions:** gather 2, build 2, upgrade 2, send a scout 2, look
closer at a find 2, plant 2, trade 2 (the market picks the fullest and emptiest stores), see
the ledger 1, choose a study 3, show a journal place 3, remove a building 3. None over three.

**Quality bars:** 196 kB of script gzipped (bar 350 kB); the 2,000-cell world stays within 40
draw calls and 600,000 triangles (browser test). Frame time not measurable here.

| Finding (fresh reader first)                                                                 | Status                                                                                   |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| A starving town: food 0 with no rate, and nothing says what would help.                      | Fixed: "−164.4/min" under Food; the warning opens the panel, which says what makes food. |
| "Helpers 73/122" reads as amount and cap; "idle" counted buildings, not the 49 idle helpers. | Fixed: under Helpers, "49 idle"; "need a hut" before any home; "need homes" when short.  |
| After Send a scout the card closes and nothing says anything happened.                       | Fixed: "Tess sets out into the mist. It rolls back as they walk."                        |
| "Your world" cut to "Your worl" in the panel tabs at 390 px.                                 | Fixed: tabs as wide as their names, with a phone test.                                   |
| The rest                                                                                     | In the backlog under UX (docs/LOOP.md section 7).                                        |
