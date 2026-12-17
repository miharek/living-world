# Living World: direction change

17 December 2026. Written against commit `4547337` (milestones M0 to M9).

This brief changes what the game feels like. It does not throw away what is
built. Read it together with `SPEC.md`. Where the two disagree, this brief wins,
and `SPEC.md` is updated to match as each step lands.

## 1. Why

The game today is a tile economy. The screen shows a grid of square tiles, a bar
of counters with caps and rates, cards with costs and percentages, and finds
that read as "+61 food". The owner looked at it and said it is not the game he
had in mind. Asked what is off, he chose all four:

- It is a numbers game.
- The land is square tiles.
- There is nothing to discover.
- Building is picking from a menu.

Asked what ten minutes of play should be, he chose all four:

1. Wandering and discovering.
2. Building freely.
3. Watching it live.
4. Growing an economy.

The economy stays, but it moves to fourth place on the screen. The first three
are what the player should see and do most of the time.

## 2. What stays and what changes

Stays:

- The seed, the terrain rules and every existing world. No saved world changes
  shape.
- The cell grid, inside the rules. Buildings, finds and neighbour rules keep
  using integer cells.
- Buildings, helpers, seasons, insights, ages, landmarks, saving, tests, PWA.
- All hard rules in `SPEC.md` section 2 and all rules in `CLAUDE.md`.

Changes:

- The grid disappears from view. The land is drawn as smooth terrain.
- Counters leave the main screen. Stock is shown in the world.
- The game never refuses a build for cost. The player places a plan and it
  completes as materials arrive.
- Exploring becomes sending a scout who walks into fog and finds places.
- Finds become places with names and a line of story, not prizes.
- The world moves on its own: helpers walk and carry, animals wander.
- Later, the player builds with pieces, not only whole buildings.

Frozen until steps R1 to R4 are done, unless the owner asks:

- No new resources, caps, percentage bonuses, multipliers or balance rules.
- No new buildings or insights whose only effect is a number.

## 3. Screen rules

These apply from the step that introduces them, and to everything after.

1. No straight tile edges on land, coast or frontier at any zoom.
2. No numbers on the main screen while nothing is selected, except the day in
   the title card.
3. No message that says the player cannot afford something. No red text for
   costs.
4. Every find has a name and a sentence before it has a number.
5. Something moves on screen without input within any five seconds of daytime.

## 4. Step R1: the land

Goal: the same worlds, drawn as land instead of a board.

Height and colour:

- Sample the existing elevation and moisture noise at 4 points per cell side and
  build the terrain as a smooth mesh, in chunks.
- Height comes from elevation: sea bed below the water line, a low beach around
  it, gentle rolling ground for grass and forest, and rock rising to peaks. Keep
  hills low enough that nothing hides a building behind it at the default view.
- Colour blends continuously from elevation and moisture, so grass fades into
  forest floor, sand and rock. No per-cell colour steps.
- The terrain type of a cell is still decided at its centre by today's rule.
  The drawing may differ from it slightly at borders. That is accepted.

Water:

- One water surface at sea level, cut to the island. A pale edge where it is
  shallow. Gentle movement. The waterfalls at the island's edge stay.

Trees, rocks and props:

- Scatter trees inside forest cells at jittered positions and sizes, a few
  leaning past the cell border. Keep the triangle budget and its test.
- Rock cells rise into the terrain. Keep a few loose boulders and peaks as
  props where the height is greatest.

The island:

- The edge follows the revealed land as a smooth, slightly irregular outline,
  not a staircase. Keep the grass lip, soil, stone and the rough underside.
- The frontier is a soft bank of mist around the edge. No outlined tiles.
  Tapping mist selects the nearest frontier cell.

Buildings on the land:

- A building stands at its cell's centre, on a small flattened pad blended into
  the ground, turned by a quarter turn chosen from the seed plus a few degrees.
- Selection is a soft ring on the ground, not a square frame.
- While a build card is open, faint dots may mark valid cells nearby. They fade
  when the sheet closes.

Camera:

- Add rotation: two-finger twist on touch, Q and E on a keyboard, snapping to
  eighths of a turn on release.

Done when:

- The same seed and save show the same world layout as before.
- Screenshots at phone and desktop size show curved coasts and rolling ground,
  with no straight tile edge on land, coast or frontier.
- The quality bars in `SPEC.md` section 20 still hold at 2,000 revealed cells.
- Picking still selects the right cell on sloped ground. A test covers it.

## 5. Step R2: numbers into the world

Goal: the player looks at the world, not at a spreadsheet.

Stock in the world:

- Remove the resource bar.
- Draw stock where it is kept: log stacks, stone blocks, baskets and crates at
  storehouses, granaries and producers, in five sizes from empty to full.
- A ledger tab in the world panel lists amounts, caps and rates as today. It
  opens from the title card or from any storage building.
- The title card keeps the world name, day, season and age.

Plans instead of refusals:

- `build` no longer fails for cost. It places a plan on the cell: a scaffold
  with the building's outline.
- Each step of the simulation moves stock into plans in the order they were
  placed. A plan becomes the building when its cost is met. An action "do this
  first" moves a plan to the front. Cancelling returns what was delivered.
- A plan counts as no building for every rule until it is finished. It does
  hold its cell.
- Plans complete while the player is away, in the same order.
- Placement rules stay and are stated calmly, in the normal text colour, such
  as "A fishing dock needs water beside it".
- A build card shows the cost as small icons. If the stock is short it says
  when it would be ready at current rates, such as "Ready in about 3 minutes".
- The scripted test player and the save format follow. Add a save version with
  a migration and a sample of the old one.

Fewer numbers in sheets:

- A building's sheet leads with one plain sentence of what it does and who
  works there. Rates and bonuses move under a "Details" control, closed by
  default.
- The away report tells what happened as events first: plans finished, finds
  made, seasons turned. Amounts come second.

Done when:

- With nothing selected, the only number on screen is the day.
- No string in the game says "not enough" or shows a cost in red.
- A plan placed with too little stock completes on its own once stock arrives,
  in play and while away. Tests cover both, and the order.

## 6. Step R3: scouts and finds

Goal: exploring is watching someone walk into the unknown and come back with a
story.

Scouts:

- Tapping mist offers "Send a scout". The scout leaves from the nearest
  explorer camp, or from the start cell when there is none, walks to the place
  over land, and walks back.
- One scout per explorer camp, and one for the start cell while no camp stands.
  Each holds a queue of up to three trips.
- The scout reveals land within the current explore radius of where they stand
  as they walk, so the mist rolls back along their path.
- Paths run over land cells. Water blocks a scout. Once a harbour stands,
  scouts may cross water within 6 cells of it. If the place cannot be reached,
  the scout goes to the nearest point that can.
- Provisions use the existing supplies cost, taken at departure. If supplies
  are short the trip waits in the queue, like a plan.
- Walking speed is one number in `balance.ts`, about one cell a second.
- Trips advance while the player is away.

Helper names:

- Every helper gets a name from the seed. Scouts are named in toasts and in the
  away report: "Mira found old ruins east of the river."

Finds as places:

- When a scout uncovers a find, a toast names it and who found it.
- Each find gets a name and one sentence, built from word lists and the place
  it lies, such as "The Heron Stones. Seven stones in a ring, older than the
  forest around them."
- The search action stays, shown as "Look closer". The sheet leads with the
  story. What it gives sits under "Details".
- A journal tab in the world panel lists every find: name, sentence, day found,
  finder, and a button that moves the view there.

Sights, new finds that give no resources:

| Sight | Where | What the player sees |
| --- | --- | --- |
| Great tree | forest, 10 or more cells out | One tree three times the size of the others |
| Waterfall grove | rock beside water | A fall into a pool, with mist |
| Deer meadow | grass ringed by forest | A small herd that grazes and scatters when a helper passes |
| Heron shallows | sand beside water | Herons standing in the water, flying off at dusk |
| Old bridge | a narrow water crossing | Stone piers of a broken bridge |
| Lookout rock | the highest rock nearby | A flat rock with a view; reveals 2 cells farther when a scout reaches it |
| Hot spring | rock, 20 or more cells out | A steaming pool, lit faintly at night |
| Cave mouth | rock, 30 or more cells out | A dark opening. The journal says it goes deeper. Nothing more yet |

- Sights are placed by the seed on cells that hold no other find, checked after
  all existing finds so that no saved find changes kind.
- A sight more than 15 cells out shows as a faint shape in the mist from a
  distance, so there is something to walk towards.

Done when:

- A new player can send a scout within the first five minutes and watch the
  mist roll back.
- The journal fills with named places, and at least one in three finds is a
  sight.
- Trips, queues and reveals are covered by tests, including time away.

## 7. Step R4: a living world

Goal: the world is worth watching when the player does nothing.

All of this is drawing only. It follows from the state and the clock, is never
saved, and never changes what the simulation computes.

- Helpers walk. At dawn they leave home for work. By day they work at their
  site and carry what they make to the nearest store, at a pace that matches
  the building's rate. At dusk they walk home.
- Worn paths appear on the ground between buildings that helpers walk between.
  This is ground colour, not a structure.
- Tapping a helper shows a card: name, home, job, and what they are doing.
- Animals: deer in meadows, birds that flock and leave in winter, fish that
  jump, a fox at dusk.
- Small motion everywhere: trees sway, smoke rises from homes, cloud shadows
  drift across the land, crops grow through the season.
- Weather follows the season as drawing only: spring rain, winter snow.
- The reduced-motion setting turns off sway, weather and cloud shadows and
  keeps the walking.
- At most 150 moving things drawn at once.

Done when:

- A minute of video of an untouched town shows people walking, carrying and
  going home at dusk.
- Frame rate holds on the reference phone.

## 8. Step R5: building with pieces

Do not start this step without the owner's go-ahead. It has two parts.

R5a, free pieces:

- Paths, fences, bridges, piers, gardens, planted trees, lamp posts, wells and
  benches, placed at any position and angle on land, with optional snapping.
- Pieces are plans like buildings: placed freely, completed as materials
  arrive.
- A few do something small and visible: bridges let scouts cross, lamps light
  the night, paths are where helpers prefer to walk.

R5b, the player's own buildings:

- Floors, walls, doors, windows and roofs on a half-cell module, assembled into
  rooms.
- A fitting gives a room its job: a bed makes a home, a chopping block near
  forest makes a woodcutter, a drying rack near water makes a fishery.
- Any structure can be saved as a blueprint and placed again as one plan.
- Today's buildings become the starting blueprints, so nothing is lost.

Write a short design note and get it agreed before building R5b.

## 9. How to review from now on

The playtest log has measured balance. From now on each review answers these
five questions first, with a screenshot or a number for each:

1. In ten minutes of play, how much of the time was the player looking at
   numbers or cards, and how much at the world?
2. Did the game refuse anything or show a cost as a problem?
3. What did the player discover that was a place or a story, not an amount?
4. What moved on screen without input?
5. What did the player make that looks different from what another player
   would make?

Balance findings come after these, and do not lead to new numeric rules while
the freeze in section 2 holds.

## 10. Order and pace

- Build R1, R2, R3, R4 in that order. Each ends deployed.
- Stop after each step and wait for the owner to try it on a phone.
- Do not run unattended feature work past the current step.
