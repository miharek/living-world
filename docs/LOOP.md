# Living World: the growing loop

17 December 2026. Written against commit `269a883` (steps R1 to R4 done, every
building can be upgraded twice). Since then, before the loop began: schools and research
(commit `85bbd65`, `SPEC.md` section 15a). `docs/EVOLVE.md` is superseded by this file; its
later steps are in the backlog below.

This file tells Claude Code how to keep growing the game without being asked
each time. It replaces the Pace section of `CLAUDE.md`. Everything else in
`CLAUDE.md`, `SPEC.md` and `docs/REWORK.md` still holds.

## 1. Why

The owner's words:

- "From basic tool to modern world, then future… constantly expanding and
  evolving."
- After R4: "i have 8 building.. like no upgrading nothing i want stuff so i
  build explore, evovle".

The game now looks and moves the way the owner wanted. What it lacks is
things: more to build, more to find, and somewhere for the world to grow to.
The owner asked for that to be made in a loop.

## 2. What the owner asked for

This is the picture to grow toward. It comes from the owner's own requests.

- A calm world to explore and build in, on phone and desktop, that keeps
  working while the player is away.
- It grows from first tools to a modern world, then to the future, and keeps
  going. There are no preset eras. What comes next follows from what this
  player did, so two worlds grow apart.
- The player builds everything. The game never builds for them.
- The world has layers: underground, surface, air, space, other worlds.
- It behaves like a real world: day and night, seasons, weather.
- Helpers are people with their own ways. No AI runs in the game.
- It looks really good: realistic but cartoonish, modern.
- Building is free, not only picking from a list.
- Numbers at a glance. The owner likes the resource bar, open details, and
  being told what an upgrade does.
- The player never pays to progress.

## 3. One cycle

1. Read this file, the last five log lines, and any new message from the owner.
2. Pick one addition from the lane served least recently (section 5). Take it
   from the backlog (section 7) or use a better idea that fits section 2.
3. Write a plan of five lines or fewer, and the tests that will prove it.
4. Build the smallest version a player would notice. Tests first.
5. Run `npm run shots`. Look at the images that show the new thing, phone and
   desktop, day and night. Fix what looks wrong.
6. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e` and
   `npm run build`, and show the result of each.
7. Commit, push to main, and check the deploy went through. Say how you
   checked.
8. Update `SPEC.md` and `docs/DECISIONS.md`. Add one line to the log
   (section 11). Print the count:
   `grep -c '^- \[shipped\]' docs/LOOP.md`

Every eighth cycle is a review, not an addition (section 6).

## 4. What counts as an addition

An addition gives the player one of these:

- a new thing to build,
- a new place or thing to find,
- a new step for the world to grow into,
- a new way the world lives.

Each addition must:

- Be reached through play: learned from what the player built, made or found.
- Have its own look in the world, clear at phone size, by day and by night.
- Say in plain words what it does. Details stay open. An upgrade says what
  changes.
- Come with tests. A change to the saved state adds a migration and a sample.
- Work in old saves: a world that already meets the condition gets it.

These do not count and get no log line: a change that is only a number, a
balance tweak, a refactor, a rename, a document. Do them when needed.

## 5. Lanes

Serve the lanes in turn, so the game grows evenly.

- **Evolve.** The next step up the ladder in section 8: a new material, craft
  or source of power, learned from play, that opens new things to build and
  changes how the town looks.
- **Build.** New buildings, new upgrade levels with their own look, and the
  free pieces from `docs/REWORK.md` step R5a.
- **Explore.** New sights and finds, new kinds of land far from home, and the
  layers: under the island, across the sea, up in the air, out to space.
- **Live.** Helpers with their own ways, animals, weather, the night sky,
  festivals.

## 6. Reviews

Every eighth cycle, add nothing. Instead:

1. Answer the five review questions at the top of `docs/PLAYTEST.md`, with a
   screenshot or a number for each.
2. Play a new world for its first thirty minutes with the scripted player and
   screenshots. The first ten minutes must still be simple and uncrowded.
3. Run the scripted player over a long game. It must meet something new at
   least every twenty minutes for as far as the ladder now reaches. Where it
   does not, that gap is the next thing to fill.
4. Check the quality bars in `SPEC.md` section 20: frame time, draw calls,
   size of the JavaScript.
5. Fix the worst thing found before the next addition.

Log a review as `- [review]` with what was found and fixed.

## 7. Backlog

A starting list, not an order. Keep it current: remove what ships, add what
reviews and the owner bring up. Split anything too large for one cycle.

Evolve:

- Pots from the kiln: stores that keep food longer, a potter's look on the kiln.
- Charcoal and ore: a smelter, metal tools, and workers who visibly carry them.
- Wind and water power: a windmill and a waterwheel that turn.
- Glass from sand: windows that glow at night, a greenhouse.
- Roads and carts: helpers haul more along a road the player lays.
- Sailing ships that cross open water to other islands.
- Steam: an engine house, rails the player lays, a small train.
- Electricity: lines, street lamps, a town that looks modern at night.
- Flight: a balloon first, then an airfield.
- Rockets: a launch site, then a second world with its own seed.
- Mining, optics and rocketry as studies in the research tab, each opening its step.
- New ages named after what was built, such as sails or furnaces. An age is
  never a gate.

Build:

- A third upgrade level for each building, with its own shape.
- Paths, fences, bridges, piers, gardens, planted trees, lamp posts, wells and
  benches, placed at any position and angle (R5a).
- Turning a building freely when placing it.
- Town buildings: a well, a workshop, a bakery, an inn. (The school shipped before the
  loop, the market in cycle 2.)
- One landmark more for each lean.
- Things made from finds: a statue, a restored ruin, a garden around a great
  tree.

Explore:

- Into the cave mouth: a scout goes in and comes back with a story and ore.
- A mine at a cave mouth, then a view under the island with caverns, crystals
  and an underground lake.
- Kinds of land far out: snow, marsh, dry land, hot ground. Each has its own
  finds and one thing that can only be built there.
- Finds that point to other finds, so a trail leads far from home.
- Other islands in the mist, reached by ship and later by balloon.
- Travellers who arrive with a story and a seed or a tool. They build nothing.
- A map of every world visited, once there is more than one.

Live:

- Each helper gets a trait from the seed: an early riser, a wanderer, a
  tinkerer. It shows in what they do and on their card.
- Now and then a helper asks for something small, such as a bench by the
  river. The player may build it or not. Nothing happens by itself.
- A gathering at each turn of the season: lanterns, people at the long hall.
- Animals the player can keep: a pasture, a dog that follows a helper.
- Boats on the water and carts on the roads once they exist.
- Storms, fog, rainbows, northern lights on winter nights.
- A night sky with stars, a moon that changes, and shooting stars.
- An observatory that names the stars and comets it finds, in the journal.

## 8. The ladder

A direction, not a list of eras. The game never shows it and never asks the
player to finish one step before the next.

1. Hand tools: wood, stone, food. The game is here.
2. Fire and craft: clay, brick, charcoal, rope, cloth, boats.
3. Metal: ore, smelting, better tools, mines.
4. Wind and water power: mills, workshops, glass, roads.
5. Steam and industry: engines, rails, factories.
6. Electricity and the modern town: light, pumps, vehicles, tall buildings.
7. Flight: balloons, airships, aircraft, islands in the sky.
8. The future: clean power, machines that help the helpers.
9. Space: rockets, orbit, other worlds, each with a new seed.

Rules for the ladder:

- Each step can be reached at least two ways, tied to the lean. A water world
  comes to ships and tide mills first, a stone world to mines and metal, a
  growth world to orchards, herds and cloth.
- A town must look different after each step, at a glance, without reading.
- "Still to learn" shows the next things within reach, not the whole ladder.
- As materials multiply, the resource bar must stay readable at 390 px wide.
  Decide how, and log the decision.
- If adding a building, material or insight needs new code branches, first
  turn that kind of thing into data, as `SPEC.md` section 23 describes.

## 9. Rules that hold

- The hard rules in `SPEC.md` section 2, the never-break rules and the screen
  rules in `CLAUDE.md`.
- What the owner decided in `docs/DECISIONS.md` is not undone by the loop.
- Nothing grows by numbers alone. A bonus comes with something to see.
- The quality bars hold. If a cycle breaks one, the next cycle repairs it
  before anything new.
- A new world starts as simply as it does today.

Not for the loop. These wait for the owner:

- Step R5b, the player's own buildings from walls, floors and roofs.
- Sound and music.
- Any server, account, shared world, or AI running in the game.
- A new runtime dependency.
- A change to the overall art style, or removing a feature.

If one of these seems needed, write two lines under "For the owner" below and
take something else.

## 10. The owner, and failure

- A message from the owner comes first. Do it next, quote it in
  `docs/DECISIONS.md`, change this file if the direction changed, and go on.
- If an addition cannot ship in one cycle, cut it smaller.
- If the checks cannot be made to pass, revert the cycle, log it as
  `- [dropped]` with the reason, and take a different item.
- After three dropped cycles in a row, stop and report.

## For the owner

Nothing yet.

## 11. Log

One line for each cycle, newest last:

`- [shipped] date · lane · what the player can now do · commit`

- [shipped] 2026-12-17 · Evolve · fire bricks in a kiln by the water and build brick houses; materials join the bar once known · 35fca15
- [shipped] 2026-12-17 · Build · trade 20 of a full store for 10 of a short one at a market, more once upgraded · 7edcf52
