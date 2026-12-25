# Good Boy Bobo — Consolidated Visual-Polish Register

Test branch `campaign-v5`, all 500 V5 levels implemented. Nothing published. **No visual changes have been made for this register.** It records what exists now so the premium visual phase can be planned and approved.

Status key:
- **Approved:** signed off by Antonio and locked. Change only with a new approval.
- **Provisional:** works mechanically but is temporary, reused from another purpose, or drawn/tinted in code. It needs permanent art or an approved treatment.
- **Not built:** listed in the polish scope, but no screen or asset exists in the project yet.

---

## 1. Main pages and header/navigation components

| Item | Current asset / component | Representative screens | Known visual issues | Status |
|---|---|---|---|---|
| Home | `bovo11/rd/home_v3.html` (production handoff V1, layered Home V2) | Home (preview) | The Home animation still needs a redo: the earlier loop looked soft, the waving pose was rejected, and the planned motion (waiting, then tippy-taps) is not produced yet. | Layout approved; animation provisional |
| Map | `bovo11/rd/map_v3.html`, 50 chapter plateaus | Map (preview) | The remade chapter 1–3 plateaus are already installed (`map3/plateaus50/01r–03r.webp`, masters in `masters/plateaus/`, Dec 21). The background-switching rule is undecided, and the crew must stay identical across backgrounds. Chapter names must use the 3D Bobo lettering. The Map has no bottom tab bar (back arrow instead). | Plateaus approved; background rule provisional |
| Shop | `bovo11/rd/shop_v3.html` (Shop Production V2) | Shop (preview) | Pricing and product mapping deferred, so some tiles' contents are placeholders. | Art approved; content provisional |
| Toy Box | `bovo11/rd/toys_v3.html` | Toy Box (preview) | The side-card toys' edges need fixing. The collection must keep growing past the first 9 toys. | Approved with open fix |
| Friends | `bovo11/rd/friends_v3.html` | Friends (preview) | Send/life-sharing behaviour undecided, so the related buttons are a functional placeholder. | Art approved; function provisional |
| Settings | `bovo11/rd/settings_v3.html` | Settings (preview) | No known visual issue logged. | Approved |
| Inbox | — | — | No Inbox page or Inbox art exists in the project, and none of the design handoffs in the workspace contains an Inbox design (searched file names and text). | Not built; no design received |
| Top bar (hearts / bones / gear joined by a plaid strap) | `bovo11/rd/bars.js`, `bars.css` | All tabbed pages | Must sit in exactly the same spot and look identical on every page; re-verify on each page at both phone sizes. | Approved |
| Bottom tab bar | Tab set in `index.html` (home, map, toys, friends, shop) | All tabbed pages | Same rule: identical look and position on every page. | Approved |
| Logo | `masters/GoodBoyBobo_Logo_1774x887_v3.png` | Home, splash | None logged. | Approved |

## 2. Gameplay HUD and goal panels

| Item | Current asset / component | Representative screens | Known visual issues | Status |
|---|---|---|---|---|
| Doghouse header (RAMBO bone sign, Rambo in the door) | Gameplay V2 layers; `campaign_v5.js` HUD install | Every level | The planned flowing Rambo animation comes later, after the full build. | Approved and locked |
| Goals panel (left) | Live counts in the painted lettering; goal icons from the V5 sprite set | Every level (e.g. L356, L500) | Three-goal stacks are tight with two-digit counts; check the widest case (e.g. L500 "10"). | Approved and locked |
| Moves panel (right) and pause | Painted panel and live number | Every level | None logged. | Approved and locked |
| Board frame and colour | Flat board; 25 palettes (5 per weather); thin border | Every level | The trim should follow cut-out board shapes (e.g. L496, L500 notch), and the board must stand out from the background. Both are on the earlier revisit list. | Approved (style); trim on cut-outs provisional |
| Gameplay backgrounds | `a/bg15/*.webp`, one per chapter via `V5CH` (50 chapters) | L1–500 | Calmer backdrop variants per weather were in progress. | Provisional for the new chapters 31–50 until reviewed |

## 3. Booster buttons and live count badges

| Item | Current asset / component | Representative screens | Known visual issues | Status |
|---|---|---|---|---|
| Paw Tap, Free Swap, Bomb, Shuffle buttons | Adaptive booster layers (painted) | Every level | None logged. | Approved and locked |
| Count badges | Live numbers capped per the approved rule (number or plus sign) | Every level | None logged. | Approved and locked |

## 4. Main toys and story-object artwork

| Item | Current asset / component | Representative levels | Known visual issues | Status |
|---|---|---|---|---|
| Five match toys plus row/column blast versions | `a/v5/{red_ball,blue_rope,green_tennis,gold_paw,purple_bone}*.webp` | Every level | None logged. | Approved |
| Story objects (about 60 types, e.g. cookie jar, cake slice, gummy, movie ticket, car wash, Mr. Cardinal, Mr. Buck, paw trophy) | `a/v5/<object>_<state>.webp`, with bounds in `BOUNDS` | L101–500 | All 500 levels load with no missing sprite. Every object must fill its square like the toys do; this needs a size audit across all objects, especially the six new 451–500 objects: movie_ticket, cinema_drink, concession_case, car_wash, paw_trophy, mr_cardinal. | Supplied by ChatGPT; per-object sizing review provisional |
| Delivery payloads (green ring, cake slice) | Object sprite plus chevron overlay | L14, L147, L356, L382, L463, L465 | See the delivery chevron in section 6. | Approved art; marker provisional |
| Fill objects (cookie jar, apple/picnic basket, sundae station) | Stage sprites plus fill badge | L356, L421, L435 | See the fill badge in section 5. | Approved art; badge provisional |

## 5. Blockers, overlays, fences and gates

| Item | Current asset / component | Representative levels | Known visual issues | Status |
|---|---|---|---|---|
| Ice (intact, cracked) | `ice_overlay_intact` / `ice_overlay_cracked` | L414, L441, L484 | None logged. | Supplied art (verify approval) |
| Mud floor (full, partly clean) | `pilot_mud_floor_*`, `mud_patch_*` | L383, L454, L471 | None logged. | Supplied art (verify approval) |
| Spread (nuisance) mud | Same mud art | L357, L405, L467, L477 | Indistinguishable from goal mud. Nuisance mud gives no credit, so players may not understand why it doesn't count. Goal mud itself reads only as a thin brown halo around the toy, and full vs partly clean are hard to tell apart (contact sheet C). | Provisional treatment |
| Cushions (full / compressed / worn) | `pilot_cushion_*` | L351, L483, L500 | The worn state reads as a pale tile; check it stays recognisable as a cushion at SE size. | Supplied art |
| Crates (intact / damaged) | `crate_intact` / `crate_damaged` | L432, L462 | None logged. | Supplied art |
| Treat blockers | Treat-blocker sprite | L416, L444, L496 | None logged. | Supplied art |
| Tied toys | Leash overlay | L14-era levels onward | None logged. | Supplied art |
| Fences | `fence_horizontal_intact` / `fence_vertical_intact`, scaled to 1.02 of a tile along each edge | L24, L413, L452, L478 | Each edge is drawn as its own piece, so runs of fence show joins with no corner or post pieces. | Provisional |
| Locked gate area | Glass panel drawn in code (canvas) plus `padlock_locked` / `padlock_unlocked` | L390, L404, L420, L440, L500 | The glass frame is code-drawn, not painted art. | Provisional |
| Gate count badge | `pilot_gate_count_badge` with the toy icon and live number, centred on the top edge of the gate | L390, L420, L500 | **L390:** the badge covers the portal arrival hatch at [5,4]. **L500:** the badge covers the toys at [5,1]–[5,2]. Both must stay readable without hiding essential information. | Provisional |
| Fill badge | The same `pilot_gate_count_badge` reused on fill objects | L356 (cookie jar "8"), L435 | Reuses the gate badge, so fill counts look identical to gate requirements. | Provisional |

## 6. Portals, delivery markers, keys, launchers and dispensers

| Item | Current asset / component | Representative levels | Known visual issues | Status |
|---|---|---|---|---|
| Portal markers | The key-hatch sprite (`key_hatch_open`) reused on the cell edge (out = bottom edge, in = top edge), plus a small arrow from the delivery-path art, colour-shifted per pair in code | L365, L390, L451, L480, L496 | Reused art, and pair colours are made by tinting in code. In two-pair levels (L365, L496) the pairs are told apart only by tint, and the two tints look close. Hatches sit on the cell edge, so on a board's top or bottom row they stick out past the board edge (L496 [0,7], [4,5], [3,5], [5,1]). | Provisional |
| Delivery path | `delivery_path_right` rotated, at 25% opacity, along the lane | L356, L463, L465 | Low-contrast reused arrow art; drawn under the toys, so it is almost invisible at game size (contact sheet A). | Provisional |
| Delivery exit | `exit_marker_ready` | Same | Drawn under the toy on the exit cell; only a thin edge shows at game size. | Provisional |
| Delivery chevron on the payload | Chevron overlay on every payload | Same | Temporary marker. | Provisional |
| Key markers | `dog_tag_ready` by default, or the level's bound key image (e.g. house key) | L360, L399, L410, L489, L494, L498 | Small key icon drawn over the toy in its cell. | Provisional (marker treatment) |
| Dispensers | `dispenser_ready` plus a live n/3 counter and a next-blast preview at 55% opacity | L455 | Drawn as a small machine on top of the toy in its cell, with the counter over the toy. The preview opacity is a code value. | Provisional |
| Launchers | `launcher_ready` plus a live n/4 counter; the shot is animated with the green tennis-ball sprite | L479, L486, L488 | Small machine on top of the toy in its cell, counter over the toy; the projectile reuses the green tennis ball. | Provisional |
| Spread markers | **No visual drawn.** Spread origins are invisible; only the mud they place appears. | L357, L363, L378, L405, L467, L477 | Players get no warning of where mud will spread from. | Not built |

## 7. Chapter banners and environmental backgrounds

| Item | Current asset / component | Representative screens | Known visual issues | Status |
|---|---|---|---|---|
| Chapter banner (level start) | The existing banner element: "CHAPTER N" plus the chapter name from `V5CH`, shown for about 1.8 s | L1, L311, L441, L491 | Lettering is the existing text element, not the painted 3D Bobo lettering. There is no permanent banner artwork for chapters 31–50. | Provisional |
| Chapter backgrounds (50) | `a/bg15/<chapter>.webp` per `background_mapping.json` | All chapters | Must stay plain vector-style; review the new 31–50 set against the clean, bright, no-grain standard. | Provisional for 31–50 |
| Weather variants (Day, Rain, Night, Autumn, Winter) | Gameplay V2 weather layers | Gameplay | Calmer board backdrops per weather were in progress. | Approved (V2); backdrops provisional |

## 8. Pop-ups and win/loss screens

| Item | Current asset / component | Representative screens | Known visual issues | Status |
|---|---|---|---|---|
| Ready | `pop3/01_Ready.webp` plus live goals and moves | Every level start | **Fixed (Dec 25, test branch):** the doghouse Rambo stayed visible behind the pop-up's own Rambo on Ready, Level Clear, Out of Moves, No Lives, So Close and Need More Bones. It now steps out of view while those pop-ups are open and returns afterwards; no art changed. Verified on tall and SE. | Approved art; fixed |
| Paused (4 music/sound states) | `pop3/02–05` | Pause | None logged. | Approved |
| Level Clear (0–3 stars) | `pop3/06–09` | Win | The win-screen null-canvas error is **fixed** (streak-trail race in `rm_win.js`). | Approved art |
| Out of Moves, No Lives, Get a Booster ×4, So Close, Need More Bones | `pop3/10–17` | Loss and economy flows | None logged. | Approved |
| Animated moment screens (8) | `a/motion/mom/*_l.mp4` (Dec 9 clips: ready, pause, win, lose, fail, lives, boost, bones) | Live build | All 8 clips in the game are the original Dec 9 animations in the older soft style. The 8 redrawn Home-style stills (`_newmom/*.jpg`, Dec 10) exist but were never animated and are not wired in. The preview uses the painted pop-ups (`pop3`) instead. | Clips: old art; redrawn set: not animated |

## 9. Animations, effects and transitions

| Item | Current asset / component | Representative screens | Known visual issues | Status |
|---|---|---|---|---|
| Board pops (material-matched bursts) | `fx2/*` (match bursts, blasts, crate and dirt breaks, confetti, praise words) on the `game_life` preview page | Gameplay preview | Not live; waiting for approval. | Provisional (preview only) |
| Goal-fly trail | `fx2/goal_fly_trail.webp` | Collecting objects | Should match the coins-to-goal feel he described. | Provisional |
| Gate unlock | Padlock swaps to unlocked, then fades out (about 0.4 s) | L390, L404 | Uses a simple code fade, no painted unlock effect. | Provisional |
| Launcher shot, portal transfer, spread placement | Code motion (tennis-ball translate; no transfer or spread effect) | L479, L365, L405 | No dedicated effects. | Provisional |
| Home loop and doghouse Rambo animation | — | Home, gameplay | Planned for after the full build. | Not built |
| Animation fixes F01–F04, F07 and the Level 10 proof video | Kickoff fix register (`05_FIX_REGISTER`, specs in ANSWERS §9) | — | F05 (board mask) and F06 (arch/HUD) were done in the V5 build. F01 flying bones, F02 beams, F03 match feedback, F04 Rambo reactions and F07 win/loss sequencing have not been worked to their written specs; the pre-V5 effects are still in use. The Level 10 proof video was never produced. | Open |

## 10. Tall iPhone and iPhone SE layout checks

| Check | Tall (393×852) | SE (375×667) | Notes |
|---|---|---|---|
| Gameplay (L500 checked) | Board, HUD and boosters fit | Board, HUD and boosters fit with nothing clipped | The gate badge overlap shows at both sizes. |
| Ready and Level Clear pop-ups | Fixed: one Rambo | Fixed: one Rambo | See section 8. |
| Tabbed pages (Home, Map, Toy Box, Friends, Shop, Settings) | Top bar identical on all 6; bottom bar identical on 5 (Map has none) | Same; page art is narrower than the SE screen, so blurred strips fill the sides on every page; Friends: Mr. Cardinal's row is partly behind the tab bar | Measured by pixel comparison, 0 px offset. |
| Chapter banner | To check | To check | Name length up to "Rambo's Hero Day" / "Rambo's 500 Party". |
| Two- and three-goal panels with two-digit counts | Checked on L500 | Checked on L500 | Fine at both sizes. |

---

### Direction for the polish phase (from ChatGPT, Pass 11/12)

Premium modern 3D game look: bold, readable pieces, controlled highlights, sophisticated dimensional materials, strong visual hierarchy, cohesive art direction. No excessive shine and no cheap plastic finish. No temporary element is permanently approved just because its mechanic works, and every permanent visual change needs review and approval.
