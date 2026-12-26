# Good Boy Bobo V5 — Option B Batch 3 (effects and chapter intro): test-branch report

- Branch: `campaign-v5` (test only, nothing published).
- Batch 2 checkpoint: `campaign-v5-optionB-batch2-final` at 0048adc. At that commit: 788/788 rules, 500/500 opening boards identical, and 172 level/size geometry pairs unchanged.

## Batch 2 re-verification (before Batch 3)

- **Delivery:** the L356 SE delivery was recorded. The cake payload leaves through exit [7,4] and the cake goal drops 3 → 2 exactly once.
- **Exit markers:** the compact markers are now always fully visible. On SE they are sized to the gap above the boosters, and interior exits (L334) are drawn above the toys on the shared edge.
- **Device counters:** the navy device counters update live in play (0/3 → 1/3 → 2/3 → release).
- **Observation, no change made:** on L356 the cookie-jar goal can tick to 0 while its plaque still shows fuel left. The same happens on the pre-Batch-2 build, so it is existing goal logic.

## Reuse comparison

- The installed `fx2/` effects match the archived originals: match_*, confetti_*, crate_break, dirt_break_*, sparkle_*, goal_fly_trail (the same art, trimmed and webp). They are kept unchanged, with no stacking.
- Three effects are different designs from the Option B art:
  - `line_horizontal/line_vertical` vs `fx_streak_row`;
  - `bomb_blast` vs `fx_bomb_shockwave`;
  - `sparkle_star` vs `fx_gate_unlock_glint`.

  The Option B art is wired to those events. `window.GBB_FX_LEGACY = true` restores the old visuals, and the before/after clips use that switch.
- The goal-fly fallback trails (cyan, gold) are not installed, because the existing goal fly works. The streamers are not used.

## What was installed (each effect fires once per real engine event, never in FAST mode, and adds no waits)

| Effect | Event and anchor |
|---|---|
| Chapter intro panel | 3-slice (caps 180/360 of height, centre stretched only); one height per phone; Batch 1 BoboBubble lettering on top; all 50 chapters fit on both sizes |
| Level Clear! lettering | The engine's own `comboText('LEVEL CLEAR!')` at the start of `win()` (previously suppressed); about 1.3 s over the board top; results card and its title unchanged |
| Ice crack | Real ice HP drop (overlay HP compared with the previous value), centred on that cell, 1.3 cell |
| Row/column streak | `beam(cell,dir)` from real row/column specials; left and right halves stretched from the origin to the ends; shown only over active runs of that line; 0.79 cell thick |
| Bomb shockwave | `ring(cell,≥150)` from real bomb / bomb booster; ring diameter equals the 5-cell blast extent |
| Gate glint | `regionOpen(R)`, once per gate, at the final rendered padlock |
| Mud splash | Confirmed nuisance spread cell only; under the toy, clipped to the cell |
| Launcher trail | The projectile now leaves the rendered device mouth (0.64, 0.30 of the device canvas); a short trail rides behind it along the real path |
| Dispenser release | Real emission (`spawnFor`); apex at the rendered outlet (0.50, 0.82), behind the device and toy |
| Portal pulses | The engine marks a pair "used" when it really moves a toy; that pair's sending and receiving hatches pulse (teal = pair 1, purple = pair 2) |

## Results

- **Rules:** 788/788.
- **Opening boards:** 500/500 pass, and all 500 are identical to before Batch 2.
- **Level data:** levels JSON unchanged.
- **Geometry:** see the final section of the reply.
- **Live event counts in recorded play:** streaks, bomb rings, glints (1 per unlocked gate, 0 in legacy), mud splashes (3 for 3 spreads), launcher shots, dispenser releases, portal pulses, and Level Clear (1 per win, 0 in legacy).
