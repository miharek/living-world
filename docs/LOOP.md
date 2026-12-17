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

Every cycle has three parts: evolve, build, review the UX.

1. Read this file, the last five log lines, and any new message from the owner.
2. **Evolve.** Pick one addition. Take the first open item in section 4b while any
   is open, otherwise one from the lane served least recently (section 5), from the
   backlog (section 7) or a better idea that fits section 2. Before building, say
   in two lines what the game lacks most right now and what new choice this
   addition gives the player.
3. **Build.** Write a plan of five lines or fewer, and the tests that will prove
   it. Build the smallest version a player would notice. Tests first.
4. Run `npm run shots`. Look at the images that show the new thing, phone and
   desktop, day and night. Fix what looks wrong.
5. **Review the UX** before shipping, on a phone at 390 px first, then desktop.
   For the new thing and every screen it touched, answer with screenshots:
   - Find: can a player who was not told find it, and in how many taps?
   - What: before they act, does the screen say what will happen?
   - Why: when something waits or cannot happen, does the screen say why,
     right there?
   - Next: is it clear what to do next?
   - Fit: no cut-off or overlapping text, touch targets at least 44 px, nothing
     covering what is being placed.
   - Look: same card style, spacing, icons and type sizes as the rest. Nothing
     looks like a debug panel.

   Fix what fails before the cycle counts as shipped.

6. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e` and
   `npm run build`, and show the result of each.
7. Commit, push to main, and check the deploy went through. Say how you
   checked.
8. Update `SPEC.md` and `docs/DECISIONS.md`. Add one line to the log
   (section 11). Print the count:
   `grep -c '^- \[shipped\]' docs/LOOP.md`

Every fifth cycle is a review, not an addition (section 6).

The owner's past complaints are test cases for every review. They could not
find their stock. They could not tell there was more to build. Details were
hidden. They did not know what an upgrade does. They did not know why no food
was made. The owner should never have to ask where something is, what it does
or why something is happening.

## 4. What counts as an addition

The owner, 17 December 2026: "Currently i just watch for resources to gather. I
add building to just speed up gathering." `docs/PLAYTEST.md` says the same:
strategy 2 of 5, "building anything is always right". This section and 4b come
before more content.

An addition gives the player one of these:

- a new thing to build,
- a new place or thing to find,
- a new step for the world to grow into,
- a new way the world lives.

What things are for:

- Resources are a means. They buy new abilities, new places and a better town,
  not mainly more resources.
- A new building counts as an addition only if it lets the player do something
  they could not do before, reach somewhere new, or change how the world looks
  or lives. A building whose main effect is a faster rate does not count.
- At most one addition in five may be a producer or a store.
- Give the buildings already in the game a purpose beyond their rate, one at a
  time. For example: a dock lets a scout cross water, a quarry opens the rock
  for a mine, a lantern lets work go on at night nearby.
- Add things worth saving up for that open something: a bridge, a ship to an
  island, a mine into the island, an observatory, later a rocket.
- Show the state of the town in a way that is not a counter: what the people
  have and what they wish for, such as a home near work, a place to meet, light
  at night. Meeting a wish changes how they live and who arrives. A wish is
  never a penalty.

Each addition must:

- Be reached through play: learned from what the player built, made or found.
- Have its own look in the world, clear at phone size, by day and by night.
- Say in plain words what it does. Details stay open. An upgrade says what
  changes.
- Come with tests. A change to the saved state adds a migration and a sample.
- Work in old saves: a world that already meets the condition gets it.

These do not count and get no log line: a change that is only a number, a
balance tweak, a refactor, a rename, a document. Do them when needed.

## 4b. Always something to do

- At any moment there are at least three things the player can do now without
  waiting, and one real choice where picking one thing gives up another. Check
  at minutes 5, 20, 60 and 180 of a new world in every review.
- Build these first, in order. Each is split into cycles as small as section 3
  needs:
  1. Shaping the land by touch: plant trees that grow, dig a channel that
     carries water, level or raise ground, lay a path.
  2. Exploring the player steers: they pick the way at a fork, and each find
     asks a choice with different results.
  3. Scarce land, helpers and research, so different plans end clearly
     different.
  4. Short things to do: a helper's request, a traveller's offer, getting ready
     for a season. The player may ignore any of them.
- Nothing may destroy the player's work or force them to act.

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

Every fifth cycle, add nothing. Instead:

1. A full UX pass, on a phone at 390 px, by taps only, through the real UI.
   - Play as a new player: start, first build, a plan that waits, a scout, a
     find, the journal, an upgrade, research, the ledger, coming back after time
     away. Screenshot each step.
   - Do the same on a late world with everything unlocked, to check the bar and
     the build row are not crowded.
   - Give only the screenshots to a fresh subagent that has not seen the code.
     Ask what each screen is, what it would tap next and what it does not
     understand.
   - Count taps for the ten most common actions. Anything over three is a
     finding.
   - Fix the top three findings, with before and after screenshots. Put the
     rest in the backlog under UX.
2. Check section 4b at minutes 5, 20, 60 and 180 of a new world: three things to
   do now without waiting, and one real choice.
3. Answer the five review questions at the top of `docs/PLAYTEST.md`, with a
   screenshot or a number for each.
4. Run the scripted player over a long game. It must meet something new at
   least every twenty minutes for as far as the ladder now reaches. Where it
   does not, that gap is the next thing to fill.
5. Check the quality bars in `SPEC.md` section 20: frame time, draw calls,
   size of the JavaScript.

Log a review as `- [review]` with what was found and fixed.

## 7. Backlog

A starting list, not an order; section 4b comes first. Keep it current: remove
what ships, add what reviews and the owner bring up. Split anything too large for
one cycle.

UX:

- No real choice after minute 5: stock is plentiful, so doing one thing never
  rules out another (review 5). Section 4b item 3.
- Nothing new after 2 h 10 min in the scripted game: the last insight is pottery
  (review 5). The ladder needs rungs past it.
- 49 helpers idle while the town is 164 food a minute short (review 5): nothing
  points idle helpers at what is missing.
- The first storehouse plan takes the last stone, and "A quarry cuts it" does not
  say a quarry needs rock beside it (review 5).
- On a phone, one known material alone on a second row of the bar (review 5).
- Names come unintroduced: "Tess" on the mist card, "Ilse" in the journal
  (review 5).
- The away report says food was eaten but has no food line in the stores, and
  "stores full after 1 h 24 min" reads as time lost with nothing to do about it
  (review 5).
- On a new hut, Upgrade is the dark main button, spending all the wood seconds
  into the game (review 5).
- The mist at the edge does not look tappable at the start (review 5).
- A study that would open only buildings already known says so before it is
  picked. The Research tab always shows a next study (the owner, 17 December
  2026: "i learned everything which didnt open anything for me").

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
- Trails that lead on: a sight at a trail's end that points farther still.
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
- [shipped] 2026-12-17 · Explore · follow trails from ruins, cairns and standing stones to a named sight, marked by an amber ring at the edge of the mist · 1728cf7
- [shipped] 2026-12-17 · Build · plant trees on grass that grow into forest in a day, for a woodcutter to work · 1288264
- [review] 2026-12-17 · review 17: fresh reader of 15 phone screenshots; fixed the starving town's missing rate and next step, idle helpers in the bar, a message when a scout sets out, clipped panel tabs; no real choice after minute 5 and nothing new after 2 h 10 min went to the UX backlog · b54b619
