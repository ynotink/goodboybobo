# Gameplay rules implemented in `src/game/rules.js`

Taken from the approved V5 behaviour (studied, then re-implemented without the old code). 8 x 8 boards.

- **Board cells**: `x` no cell; `C`/`D` crate (V5 levels: every crate takes 2 hits, `crateDmg` cells start damaged);
  `S`/`L` treat blocker 1/2 hits; `U`/`u`/`v` cushion 3/2/1 hits; `K` delivery payload; `T` tied toy.
  Authored `grid`: `0-4` toys, `a-e` tied toys, `f-j` / `F-J` row / column blasters of a colour, `K` payload.
- **Matching**: 3+ in a row or column, or a 2x2 square. Fences block matches across them.
  Specials made: 5+ in a line = rainbow; a row and a column joined = bomb; 4 in a line = row/column blaster
  (direction follows your swipe); 2x2 = flyer. A special appears on the swapped cell when it is in the match.
- **Damage**: a match hits each matched cell and every blocker next to it (not through fences). Every object or
  blocker is hit at most once per clearing step.
- **Specials**: row/column clears the line; bomb clears a diamond of radius 2; flyer hits its cell and 4 neighbours,
  then flies to the most useful goal target; rainbow clears every toy of one colour.
  Special + special: rainbow+rainbow clears the board; rainbow+X turns every toy of the commonest colour into X;
  line+line = cross; bomb+line = 3 rows + 3 columns; bomb+bomb = radius 3; flyer+X carries X; flyer+flyer = 3 flyers.
  Tapping a special sets it off (costs a move).
- **Gravity**: toys fall within each column segment; refills enter only at the top of a segment open to the top.
  When nothing can fall, toys slide diagonally/sideways toward cells that cannot be fed from above. Any sealed
  empty cell gets a fresh toy. Portals: a vacant portal entrance takes one toy from its paired exit once per wave.
- **Objects** (1x1 or 2x2): hit by adjacent matches and blasts, change picture each hit, leave when finished.
  Fill objects instead count cleared toys of the level's fill colour (nearest unfinished one).
- **Ice / mud**: cleared by matches or blasts on that cell. Spreading mud: after a paid move that cleared no mud,
  each source adds one uncredited mud cell nearest to it (max 3 per source).
- **Locked areas**: unlock after their colour count is collected (and the key, when one is required);
  they open before the next fall.
- **Dispensers**: every 3 paid moves the next toy entering below is a row/column blaster.
  **Launchers**: every 4 paid moves fire at the nearest ice/mud, then blocker, then plain toy.
- **Delivery**: payload toys fall like toys but cannot be swapped; reaching the exit cell collects them.
- **Turn end**: launchers and spreading mud, then win if every goal is done, lose at 0 moves, shuffle if no move exists.
- **Boosters**: Paw Tap (hit one cell), Free Swap (swap any two neighbours, no move used), Bomb, Shuffle.
- **Win**: up to 10 leftover moves become line blasters and fire. Stars by score vs `moves x 420`
  (>= 100% = 3, >= 65% = 2, else 1). Win bones 5 / 7 / 10.

Checked by `node gbb6/tools/bot_all_levels.mjs 5`: a bot plays every level 5 times and verifies the board and the
renderer's picture of it after every move (2,500 games, 0 errors).
