# Playtest log

Reviews of the game as a player sees it, every half hour while work goes on. Each review
plays the build at phone size, lists what got in the way, and tracks what was done.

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
