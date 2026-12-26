# Good Boy Bobo V5 — Mandatory Visual Reset (with Batch 4 status)

Test branch `campaign-v5` only. Nothing was published or merged to `main`. No archived asset was deleted or changed, and the live game was not touched. Classic (non-V5) levels behave exactly as before.

## How the reset works
- There is one switch, `window.GBB_V5X`. It is true on every V5 level. Each legacy visual hook checks it and stays off on V5 levels.
- `window.GBB_FX_LEGACY = true` turns the old visuals back on. It is used only for the BEFORE recordings.
- Gameplay, scoring, rewards, timings, input, level data and board geometry were not changed. Sounds are kept, because only visuals were in scope.

## What is now OFF on V5 levels
| Legacy visual | Source | Status |
|---|---|---|
| Praise words, cream/khaki with green outline (`fx2/praise_*`) and painted yellow words (`bovo11/v2/ui/t_woof`, `t_pawsome`, `t_goodboy`, plus stars and burst) | game_fx3 / game_fx2 `word()`, rally_b `bigWord()`, win_fs `goodBoy()` | Off |
| "WOOF!" win banner (ribbons, stars, burst) | rally_b `woofBanner()` | Off |
| Old "Good Boy!" win moment and old win-screen preloads (win3) | win_fs | Off |
| Comet lines shot from the Moves box during the leftover-moves bonus (these crossed Rambo's face), white flashes, big flashes, shock rings | rm_win (canvas comets, `fx4/blast_flash_*`, `shock_ring_m`) | Off |
| Flying gold bones, and the goal box turning into a bones counter | rm_win (`fx4/bone_gold_*`, `sparkle_4pt`) | Off |
| "PAWSOME" results card (it was stacked under the approved pop3 card) | rally_b `g2results` | Off. Only the approved pop3 Level Clear card shows. |
| Code-drawn radial-gradient pulses and glows on specials, crates and the HUD | board_react `pulseAt` | Off |
| Code-drawn rubber bits, snap rings, flashes, twinkles, power-up spin and grow, screen shake, and toy press squash | life_board (board-feel preview) | Off. The engine's own clear plus the approved burst are used instead. The squeak sound is kept. |
| Code-drawn canvas shards, confetti and bone confetti, and the special-piece glow | game_fx | Off |
| Random glints on matches, leash snap, sparkle cluster, rainbow burst, booster impact sprites, and goal-fly glints | game_fx3 | Off. V5 allows only an allowlist. |
| Old fx2 sprite layer | game_fx2 `spr()` | Off |
| Stray bursts on story-object, ice and floor hits (they showed a random toy colour) | game_fx3 `particles` | Off. The ice crack is the Option B effect. |
| Goal-fly flights to the old goal-box row. Goal 3 landed on Rambo's cheek, and a bump copy was drawn there. | polish.js `goalHit` | Fixed. Flights land on the real goal icon in the doghouse plaque and arc below Rambo's face. The old bump copy is off. |

## Approved visuals still ON
- **Option B Batches 1–3:** markers, devices, gates, fences, mud, portals, ice crack, streak, shockwave, gate glint, mud splash, launcher trail, dispenser release, portal pulses, chapter banner, Level Clear lettering.
- **Approved reuse (Batch 3 handoff):** `fx2/match_red|blue|green|yellow|purple`, `crate_break`, `dirt_break_full|half`.
  - Toy colours now follow the handoff mapping: red ball → red, blue rope → blue, green tennis → green, gold paw → yellow, purple bone → purple.
  - Before this fix, V5 toys fell back to wrong colours, including orange. The red ball showed the leash-snap art.
- **Victory:** Level Clear lettering, then a restrained burst of 10 approved fx2 confetti pieces (teal paw, orange paw, gold twinkle) from behind the lettering, gone in about 1.2 s. After that come the leftover-moves bonus with the Option B streaks and shockwaves, then the approved pop3 Level Clear card with its live stars and bones.
- **Not changed in this pass:** gameplay HUD, doghouse Rambo and his reaction videos (approved HUD), boosters, toys and pop3 cards.

## Verified
- Rules suite: **788/788**.
- Opening boards: **500/500**, all 500 hashes identical to the pre-Batch-2 baseline.
- Geometry: **172/172** level/size pairs, identical to the baseline (board, tiles, mask, toy rects, booster row).
- Recorded runs: L3 real played win, L455 Tall win, L356 SE win.
  - Every run had zero `.rmb` / `.rmw` nodes, no PAWSOME card, exactly one pop3 card, Level Clear shown once, and no page errors.
- DOM audit of L455 (14 moves plus win): the only legacy requests left are preloads that are never displayed (mom/mom2 moment screens, fx4, fx/tw*). These are listed for cleanup.
- Goal flights tracked at 60 Hz on L455: 0 samples inside Rambo's face box. Flights end on the plaque icons at (38,183), (38,217) and (39,251).

## Recordings
Clips are normal speed, 590×1278 (1.5× the phone's logical size), 30 fps.
- after_L003_Tall_real_win / before_L003_Tall_real_win
- after_L455_Tall_win / before_L455_Tall_win
- after_L356_SE_win

## Genuinely missing assets (one list for ChatGPT)
1. **V5 special pieces:** colour bomb (rainbow ball), flyer (paper plane), bomb. V5 boards still show the old `a/g2/rainbow`, `flyer_gold` and `bomb` pieces. These are gameplay pieces, so they stay until replacements exist. The flyer's flight also uses `g2/flyer_gold`.
2. **Colour-bomb activation effect.** The old rainbow burst is off, and there is no V5 replacement.
3. **Booster use effects:** Paw Tap, Free Swap, Bomb booster, Shuffle. The old sprites are off, and the boosters still work.
4. **Leftover-moves bonus cue,** optional. This would show each remaining move turning a toy into a blast, replacing the old comet lines. Right now the toys simply change into blasts and fire.
5. **Goal-complete check badge.** The plaque ✓ is a CSS-drawn green circle with a text tick. It needs a painted badge in the approved style.
6. **"Tap to skip" label for the bonus,** optional. It currently uses the house white lettering, with the old sparkles removed.
7. **Batch 4 Inbox:** page background (same room family), "Inbox" title (or confirm the title atlas), Messages counter strip, message row card blank, envelope / gift / welcome icons, Claim and Read button blanks, empty-state panel, and the layout JSON in the `_v3` format. Message content, rewards and the claim rules need a product decision.
8. **Policy question:** confirm the toy press squash, merge slide and power-up spin should stay off, or approve them for V5.
