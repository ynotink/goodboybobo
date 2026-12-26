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

---
# Victory Sequence Correction (Dec 26)

**Default V5 test build:** any `game_new.html?v5=1…` URL now always loads the full V5 presentation stack: doghouse HUD, pop3 cards and the visual reset. It no longer depends on the private "Pop preview" switch. Before this change, a phone with the switch off ran V5 levels on the old screens. The live game never uses `?v5`, so it is unaffected.

## 1. Legacy victory paths
No legacy victory path is active. In a real Level 3 win on the default build (no preview flag, no test buttons), every transient effect element was sampled every 16 ms:
- **0 samples** inside Rambo's box (x 120–260, y 80–300).
- **0** `.rmb` / `.rmw` nodes.
- **No** comet canvas, flying bones, PAWSOME card or WOOF banner.

## 2. Goal-fly trails installed (byte-identical)
- Files: `a/v5/optb3/fx_goal_fly_trail_cyan.png` (ice goals) and `fx_goal_fly_trail_gold.png` (all other goals).
- **Placement:** each trail follows the real flying goal icon from its collected cell to that goal's real icon in the doghouse plaque. The tip sits at the icon's trailing edge, and the trail rotates with the live flight direction, using the art's ~10° chord.
- **Size and timing:** about 1 cell long, 0.95 peak opacity, fading in over the first 15% of the flight and out over the last 25%.
- **Path:** the flight arcs under Rambo's face.
- **Landing:** one tiny approved `sparkle_star` appears at the landing icon's top-right edge.

## 3. Victory celebration
- The Level Clear lettering, then the approved **teal `streamer_2` and gold `streamer_3`**. These are byte-identical copies from the Batch 3 package, installed as `a/v5/optb3/streamer_2_teal.png` and `streamer_3_gold.png`. Two sit beside the top corners of the lettering and two beside the lower corners, with 4 approved gold twinkles (`fx2/confetti_twinkle`).
- Everything is gone within about 1.4 s. This matches the Option B victory reference. The earlier paw-confetti burst was removed, so effects are not stacked.

## 4. Remaining-moves bonus
- Each toy the engine turns into a blast gets a small approved gold glint (`fx_gate_unlock_glint`) in its own cell.
- The blasts then fire with the approved streak and shockwave.
- Nothing travels from Rambo or the Moves counter.

## 5. Bones
No flying bones. The earned bones are shown only on the approved pop3 Level Clear card, which counts up to the real reward. In the recorded win this was +10, and the economy was not changed.

## 6. Artwork inventory audit (Batch 3 package)
| Artwork | Status |
|---|---|
| chapter_banner_panel_blank, level_clear_lettering | Installed, wired |
| fx_bomb_shockwave, fx_gate_unlock_glint, fx_ice_crack_shards, fx_streak_row | Installed, wired. The glint is also used for the bonus cue. |
| fx_dispenser_release, fx_launcher_trail, fx_mud_splash_tan | Installed, wired |
| portal_pulse_teal / purple | Installed, wired |
| fx_goal_fly_trail_cyan / gold | **Now installed, wired** (previously left out as optional) |
| streamer_2 (teal), streamer_3 (gold) | **Now installed, wired** (previously left out as optional) |
| fx2 match_red/blue/green/yellow/purple, crate_break, dirt_break_full/half | Reused as approved, wired |
| fx2 sparkle_star | **Now wired** as the single landing glint |
| fx2 confetti_twinkle | Wired (victory twinkles) |
| match_orange | Not used. The handoff says it does not add a sixth colour. |
| line_horizontal/vertical, bomb_blast | Not used. Replaced by Option B streak/shockwave, so there is no stacking. |
| goal_fly_trail (old fx2) | Not used. Replaced by the new cyan/gold trails. |
| sparkle_glint, sparkle_cluster, confetti_paw_teal/orange, confetti_bone, confetti_heart, confetti_tennis_ball | Not used. They are not in the Option B victory reference, and the bone confetti would bring back flying bones. Available if ChatGPT wants any of them. |

## Verified after the correction
- Rules suite: **788/788**.
- Opening boards: **500/500**, identical hashes.
- Recorded real win, default build: Level Clear shown once, 10 trails, 8 celebration pieces, a bonus glint on every converted toy, the 3-star pop3 card, then Continue returns to the Home and Map flow.

---
# Batch 4: Navigation, Board Spacing and "Tap to skip" (Dec 26)

## 1. V5 navigation (no old Home/Map)
- **What was wrong:** the app shell sends players to the redesigned pages (`bovo11/rd/home_v3`, `map_v3`, `toys_v3`, `friends_v3`, `shop_v3`, `settings_v3`) only when the private preview switch is on. Without it, Continue went to the old Home (`bovo11/index.html`) and the old Map (`bovo10/index.html`).
- **V5 session flag:** a V5 test session now marks this app session only (sessionStorage `gbb_v5`). The flag is set by any `?v5` level and cleared by "Exit V5". Live builds never set it.
- **Pages and levels:** with the flag set, the shell routes every page to the approved V5 pages and every level (Play, next-level preload) to its V5 version. The background preloads go through the same routing, so the old Map and classic levels no longer load behind the scenes.
- **Shell already open:** if the session starts inside an already-open shell, the shell reopens once in V5 mode at the requested page.
- **Splash:** the old splash picture (old Home art) is hidden in a V5 session. There is no approved V5 splash yet, so it is **listed as missing**.
- **Other preview-only checks** now also count a V5 session as preview: engine cell size, picked sounds, Ready timing, and the old map skin.
- **Verified:** inside the real app shell, a real L3 win → Continue → `bovo11/rd/map_v3.html` on both phone sizes. With no V5 session, the shell still loads the classic pages exactly as before.
- **Note — progress:** the test build deliberately writes no V5 progress, to protect existing saves. The V5 map therefore shows the saved classic progress ("Level 1").
- **Note — map load:** after Continue, the shell reloads the map page because saved data changed (the +10 bones). This is existing shell behaviour. On the test server it takes about 3–5 s, during which the dimmed board shows.

## 2. Board / booster separation restored
- **Cause:** the engine picks its cell size from the preview switch. Without the switch, V5 levels used the classic cell size, 45.6 instead of 43.66. That made the Tall board 403 px tall, overlapping the boosters by 15 px.
- **Fix:** V5 levels now use the approved V5 cell size.
- **L3 Tall:** board 333–685, boosters from 714. The gap is 29 px.
- **L3 SE:** board 256–589, boosters from 597.
- These are identical to the approved Batch 2/3 checkpoints. The 86-level × 2-size geometry comparison on the default build is in the results.

## 3. "Tap to skip"
- **Tall:** centred in the free strip between the board and the boosters.
- **SE:** there is no free strip anywhere, so it is a small label just inside the board's bottom edge, after play has ended. This follows the handoff's transient-overlay rule.
- It never overlaps the booster buttons. The old sparkles stay removed.

## Missing (added)
- An approved V5 splash/loading screen.

## Correction to the Dec 26 victory report
- **The error:** the victory-correction report said board layout was unchanged on the default build. That was wrong. The comparison script was reading an older results file, so the default-build run was never actually compared.
- **What the run really showed:** compared properly, it differed from the approved geometry in 516 places. This is the board/booster overlap Antonio saw. It was caused by making `?v5` load the V5 stack without the V5 cell size.
- **Fix now verified:** the comparison script now reads the files it is given. Default build: **172/172 level/size pairs identical** to the approved baseline.
- **Earlier results stand:** the reset-era run (preview on) was re-checked with the corrected script and is also 172/172 identical.

---
# Rambo-origin effects audit (Dec 26)
- **Method:** `tools/v5/rambo_origin_audit.py` samples every new on-screen element every 16 ms in V5 (default build). It records where each one first appears and whether it ever enters Rambo's whole figure: eyes, face, mouth, paws and body, taken from his live HUD sprite (Tall 112–268 × 79–313, SE 125–241 × 63–237).
- **Coverage:** normal matches, all four boosters, row / column / bomb / colour-bomb / flyer specials, the remaining-moves bonus with the win sequence, and the out-of-moves path, on Tall and SE.
- **Origins:** nothing originates from Rambo. The old comets from the Moves box, flashes, flying bones and bone counter were already off in V5.
- **Crossings found:** collected goal items and their cyan/gold trails crossed Rambo's lower body and paws on the way up to the goal plaque.
- **Fix:** each flight now moves sideways along the item's own row to just left of Rambo, then up into the plaque, which sits to his left. The route uses his live sprite bounds.
- **Result:** 0 origins and 0 crossings, in every phase, on both sizes.
- Rambo's own HUD character animations (happy, bark, sad) are unchanged, and they are the only Rambo-anchored visuals.
