# Good Boy Bobo V5 — Option B Production Artwork and Assembly Inventory

Test branch `campaign-v5`. Checkpoint before any change: remote branch `campaign-v5-polishB-checkpoint` at commit `f9a246c` (788/788 rules tests, 500/500 opening boards; includes the Dec 25 cleanup pass, the win-screen fix and the single-Rambo pop-up layering). **Nothing was replaced, generated or published for this inventory.** The 36 Option B references were compared against the live branch. All three packages carry the same `START_HERE_CLAUDE.md`.

Status key: **REUSE** = reusable as-is · **ART** = needs production artwork · **CODE** = code/layout only, existing art · **DECIDE** = needs a decision first.

---

## 1. Summary

- **Main pages already match their proofs.** Home, Shop, Toy Box, Friends and Settings are the same approved artwork and layout as the proofs (compare sheets). The only gaps are layout items: the Settings empty band, SE side strips, Friends on SE and the Map tab bar. No new page art is needed except **Inbox**, which does not exist.
- **The gameplay HUD, doghouse, Rambo, boosters, badges and toys match the master reference.** The real gameplay gaps are the **mechanic markers** (Pack 02), the **chapter banner panel** and the **transient effects** (Pack 03). Most of these need production artwork, because the current pieces are reused or code-drawn.
- **About 30 transparent assets are needed** for gameplay markers, the banner and effects (section 4), plus an Inbox set once its layout and behaviour are decided.
- **Safe now without new art:** gate-badge placement, key-marker corner placement, dispenser and launcher repositioning, delivery exit and lane layering, chapter names in house lettering, Friends SE fit, and board-trim checks (section 5, Batch 1).

## 2. Main pages and navigation

| Item | Current component / path | Proof | Status | Notes |
|---|---|---|---|---|
| Home | `bovo11/rd/home_v3.html` (layered Home V2) | 02 | REUSE | Same composition, logo, crew, Play button and bars as the proof. The top-right gift opens the existing Daily Gift (`daily.js`), not an inbox. Home motion (waiting plus tippy-taps) is a separate open item. |
| Map | `bovo11/rd/map_v3.html`; plateaus `map3/plateaus50` (01r–03r remakes installed); 7 skies `map3/backgrounds/0x_Map_<Weather>_Tall.webp` + `bglocked/` | 03–06 | REUSE / DECIDE | All 50 plateaus and the 7 weather skies exist. Chapter names are in the BoboBubble house font; verify against the painted title atlas. **Existing background behaviour:** each chapter has a fixed sky from a schedule table in `map_v3.html` (`SCHED`, e.g. Ch 4 Rain, Ch 14 Fall, Ch 16 Night, Ch 17 Snow, most others Day/Dawn/Sunset), drawn from the 7 `bglocked/Map_<Sky>_Locked.webp` images. The policy is unapproved, so this needs a separate decision. Classic-level gameplay uses a different rule: a 7-step cycle per 10 levels. The Map has **no bottom tab bar** (back arrow only, as in the proof); confirm. |
| Shop | `bovo11/rd/shop_v3.html` + `store.js` catalog | 07 | REUSE | The proof shows "Starter Pack $1.99"; the real catalog item is "Starter Bundle $4.99". Live catalog values are kept; the mockup offers are not implemented. Pricing and App Store mapping are still a business decision. |
| Toy Box | `bovo11/rd/toys_v3.html` | 08 | REUSE / CHECK | No edge artifact visible at 0/9 collected (side cards show locked silhouettes). Needs a recheck with collected toys in the side cards. Collection expansion beyond 9 is preserved. |
| Friends | `bovo11/rd/friends_v3.html` | 09 | REUSE | Send still shows "coming soon" (product decision). SE: Mr. Cardinal's row is partly behind the tab bar (CODE: fit). |
| Settings | `bovo11/rd/settings_v3.html` | 10 | REUSE / CODE | Same art. Ours leaves an empty dark-blue band between the panel and the tab bar on the tall phone; the proof fills it with the room. That fill needs a decision, or a taller background (ART). |
| Inbox | none: no page, route, art or handoff design existed before this package | 11 | ART + DECIDE | See 4.9 for the asset request. Proposed route: `bovo11/rd/inbox_v3.html`, opened from the top bar or a Home button (needs a decision). Message content, rewards and claim behaviour are not invented and need a product decision. |
| Shared top bar | `bovo11/rd/bars.js` / `bars.css` | all | REUSE | Pixel-measured: identical, 0 px offset, on all 6 pages at both sizes. The proofs leave notch space above the bar; browser captures have no safe-area inset, so verify on device in the phone preview. |
| Shared tab bar | tab set used by the pages | all | REUSE | Identical on 5 pages; Map has none. |
| SE layout | all pages | — | DECIDE / ART | On SE (375×667) the page art is narrower than the screen and blurred strips fill the sides. Removing them needs wider background art per page, or an approved crop rule. |

## 3. Gameplay presentation

| Item | Current component / path | Proof | Status | Notes |
|---|---|---|---|---|
| Doghouse HUD, goals, moves, pause, Rambo | Gameplay V2 layers (`bovo11/rd/game/`, `game3_gb2.js`), goal icons, painted digits | 01 | REUSE | Matches the master reference. |
| Boosters and count badges | `bovo11/rd/game/gb2/shared/0x_Gameplay_*.webp` | 01 | REUSE | Matches. |
| Core toys (B2) and blasts | `a/v5/{red_ball,blue_rope,green_tennis,gold_paw,purple_bone}[_row/_column_blast].webp` (512²) | 01 | REUSE | Fill 37–57% of the cell (gold paw is lowest by shape). |
| Story objects | 117 types / 175 state sprites in `a/v5/`, fitted by `fitImg` (86% of 1×1 cell, 93% of 2×2) | — | REUSE + FLAGS | See the object sheets and 3.1. No clipping (fit is bounds-based). |
| Board field and trim | V5 board: 3 approved palettes (periwinkle, blue, lavender), flat squares, edge colour; holes show chapter scenery | 01 | CODE (verify) | The trim follows the mask today. Islands, notches and holes need an audit on L365, L390, L451, L454, L496 and L500 for continuity and no joining. |
| Gameplay background (V5) | Full screen = chapter scenery `a/bg15/<file>.webp` (1290×2796), **15 files for 50 chapters** per `background_mapping.json` | 01 | DECIDE | The Option B proofs show richer, saturated scenes than our soft vector-style scenery, while the handoff says to keep the approved plain vector style where that is the source direction. Several chapter themes share an unrelated scenery file (e.g. Ch 31 Tattoo Shop uses Neighborhood; Ch 44 Ice Cream Truck uses Beach). The 5 weather looks (`gb2/Day…Winter`) are used only by the classic levels, not V5. |
| Ready pop-up | `bovo11/rd/pop3/01_Ready.webp` + live goals and moves (`game3_pops.js`) | 03 (P3) | REUSE (fixed) | The proof shows a different card layout (portrait medallion, Back to Map). The approved `pop3` layout is kept as instructed; changing it needs Antonio's approval. **Single Rambo already fixed on the test branch** (doghouse Rambo hidden while the pop-up's own Rambo shows). |

### 3.1 Story-object audit flags (no replacements invented)

- **Read small in the cell** (painted area under about a third of the cell; core toys are 37–57%): `lightning_charged` 19%, `rain_puddle_partial` 25%, `rain_puddle_full` 28%, `banana_peel_ready` 28%, `party_popper_ready` 29%, `sandcastle_sand_base` 30%, `autumn_leaves_partial` 31%, `chicken_ready` 31%. Borderline (33–39%): `rain_umbrella`, `gummy_damaged/whole`, `ice_cream_cone`, `paintbrush`, `house_key`, `carrot`, `campfire_unlit`, `soap_foam_half_popped`, `grooming_brush`.
- **States re-scale when they change** (each state is fitted separately, so the object visibly grows or shrinks): `soap_foam` (45%), `rain_puddle` (38%), `flower_pot` (26%), `postal_parcel` (25%), `mail_pile` (21%), `lake_rowboat`, `campfire`, `recycling_bin`, `swim_raft` (12–14%), `autumn_leaves` (10%). Positional shift between states: `campfire`, `sandcastle`, `apple_basket`, `flower_pot`, `autumn_leaves`. Fixing this can be CODE (fit all states of an object to one shared bounds box) without new art; it needs approval.
- **States hard to tell apart at cell size:** `car_wash_clean / dirty / soapy` (L464).
- **The six newest objects** (movie_ticket, cinema_drink, concession_case, car_wash, paw_trophy, mr_cardinal) fit correctly. Only car_wash is flagged above.

## 4. Missing production artwork — exact requests

Conventions: transparent PNG RGBA at native resolution, clean edge alpha, no baked numbers or labels; WebP derivatives only after signoff. A **cell canvas is 256×256** (1 cell, matching the existing V5 marker sprites); 512² for overlays drawn at full cell like the toys. Anchors are relative to the board cell. Numbers stay live in the painted digits.

### 4.1 Portals (Pack 02 / 01 · L365, L390, L451, L454, L480, L492, L496)

| File | Canvas | Content bounds / anchor | States | Reference |
|---|---|---|---|---|
| `portal_teal_entrance.png` | 256×256 | Hatch art confined to the bottom band y 196–256, x 40–216; anchor = cell bottom edge centre; must not cover the toy body | idle | P2-01 (teal, paw-shape marking) |
| `portal_teal_exit.png` | 256×256 | Top band y 0–60, x 40–216; anchor = cell top edge centre | idle | P2-01 |
| `portal_purple_entrance.png` | 256×256 | As teal entrance, with a different shape or marking (not colour alone) | idle | P2-01 |
| `portal_purple_exit.png` | 256×256 | As teal exit | idle | P2-01 |
| `portal_pulse_teal.png`, `portal_pulse_purple.png` | 256×256 | Short ring pulse centred on the hatch | effect frame | P3-09 |

Replaces: `key_hatch_open` reused as a hatch, plus code-tinted `delivery_path_right` arrows.

### 4.2 Delivery (P2-02 · L147, L356, L463, L465)

| File | Canvas | Bounds / anchor | Reference |
|---|---|---|---|
| `delivery_payload_chevron.png` | 128×128 | Small downward chevron; anchor = payload cell bottom-centre; payload only | P2-02 |
| `delivery_exit_marker.png` | 256×128 | Low-key tray or mat **outside the board** directly below the exit cell; anchor = exit cell bottom edge | P2-02 |
| `delivery_lane_marker.png` (optional) | 256×256 | Very low-key lane cue drawn **behind** toys, readable at game size | P2-02 |

Replaces: `delivery_path_right` at 25% opacity, `exit_marker_ready` under the toy, and the current chevron.

### 4.3 Gate (P2-03/04 · all 79 gates are rectangles, 2×2 to 3×6; L390, L404, L420, L440, L500)

| File | Canvas | Spec | Reference |
|---|---|---|---|
| `gate_rim_9slice.png` | 384×384 | Gold dimensional rim, rounded corners, transparent centre; 9-slice insets 64 px on each side; stretches to any rectangle | P2-03/04 |
| `gate_glass_tile.png` | 256×256 | Subtle paint-like glass sheen, tileable, about 25–35% alpha; drawn over the gated cells | P2-03/04 |
| Count badge | — | **REUSE** `pilot_gate_count_badge` + `padlock_locked/unlocked`; placement change is CODE (free space or minimal pointer) | P2-03/04 |

Replaces: the code-drawn canvas glass.

### 4.4 Fill counters (P2-05 · 44 fill levels; L154, L347, L356, L435)

| File | Canvas | Spec |
|---|---|---|
| `fill_counter_plaque_blank.png` | 256×112 | Cream plaque, clearly distinct from the dark gate badge; left slot for the fuel icon (REUSE the level's fill-toy sprite), right slot for the live count in navy painted digits; anchor = object bottom-centre |

Replaces: the fill badge that reuses `pilot_gate_count_badge`.

### 4.5 Fences (P2-06/07 · 56 levels)

| File | Canvas | Spec |
|---|---|---|
| `fence_rail_horizontal.png` | 256×72 | Honey-wood rail, seamless when tiled end to end; centred on the shared cell edge (y = 36) |
| `fence_rail_vertical.png` | 72×256 | Same, vertical |
| `fence_post.png` | 72×72 | Post or cap placed at every rail end, corner, T and cross vertex (code composes all five cases on sheet 07) |

Replaces: `fence_horizontal_intact` and `fence_vertical_intact` (no joins).

### 4.6 Mud (P2-08 approved three-variant sheet · goal mud 217 levels, spread 26 levels)

| File | Canvas | Spec |
|---|---|---|
| `mud_goal_full.png` | 512×512 | Rich cocoa mud with paw imprint; drawn behind the toy; 2-layer state |
| `mud_goal_partial.png` | 512×512 | Same family, visibly thinner; 1-layer state |
| `mud_spread.png` | 512×512 | Desaturated tan/olive, **no paw imprint** (nuisance, no credit) |
| `mud_spread_source_marker.png` | 128×128 | Small warm corner marker; anchor = top-left corner of the existing source cell only |

Replaces: `pilot_mud_floor_full/partial` (also used for nuisance mud).

### 4.7 Dispenser, launcher, keys (P2-09–13 · dispensers 19 levels, launchers 26, keys 18)

| File | Canvas | Spec |
|---|---|---|
| `dispenser_device_mini.png` | 128×128 | Mini device, about 0.44 cell wide when drawn; sits on the **upper edge** of its cell, never over the toy; anchor = cell top edge centre |
| `launcher_device_mini.png` | 128×128 | Same rules |
| `device_counter_plaque_blank.png` | 96×48 | Compact plaque for live n/3 or n/4 (one per device; none on the toy) |
| `key_corner_accent_gold.png` | 128×128 | Subtle gold corner bracket; about 0.4 cell; anchor = cell top-right corner; holds the REUSED `house_key_ready` or `dog_tag_ready` icon |

Dispenser next-blast preview and launcher projectile: REUSE the existing striped-toy and `green_tennis` sprites; the trail is an effect (4.8).

### 4.8 Chapter banner and effects (Pack 03)

| File | Canvas | Spec | Reference |
|---|---|---|---|
| `chapter_banner_panel_blank.png` | 1600×360 | Rich blue panel, restrained gold edge; 3-slice caps 180 px left and right; no text | P3-01/02 |
| Chapter number and name | — | CODE: the painted title atlas `title/atlas.webp` / BoboBubble for all 50 names; longest is "Rambo's Birthday"/"Rambo's 500 Party" class | P3-01/02 |
| `level_clear_lettering.png` | native | Existing "Level Clear!" lettering as an isolated layer (not baked into the results card) | P3-12 |
| `fx_ice_crack_shards.png` | 256×256 | Small shard burst | P3-04 |
| `fx_streak_row.png` | 1024×128 | Focused row streak (rotated for columns); REUSE candidate `fx2/line_horizontal` — confirm whether it matches | P3-06 |
| `fx_bomb_shockwave.png` | 512×512 | Compact gold/purple radial ring; REUSE candidate `fx2/bomb_blast` — confirm | P3-07 |
| `fx_gate_unlock_glint.png` | 256×256 | Restrained gold accent; REUSE candidate `fx2/sparkle_star` — confirm | P3-08 |
| `fx_mud_splash_tan.png` | 256×256 | Small tan splash beneath the toy | P3-10 |
| `fx_launcher_trail.png` | 256×64 | Short tapered green trail | P3-11 |
| `fx_dispenser_release.png` | 256×256 | Colour-matched emergence cue | — |
| Confetti | — | REUSE `fx2/confetti_*`; match bursts REUSE `fx2/match_*`, `crate_break`, `dirt_break_*`; goal fly REUSE `fx2/goal_fly_trail` | P3-04/05/12 |

### 4.9 Inbox (P1-11) — needs layout and behaviour decisions first

Missing: Inbox page background (same room family), "Inbox" title lettering (or set from the title atlas), "Messages n" strip (live count), message row card blank, envelope, gift and welcome icons, Claim and Read button blanks (live lettering), and an empty-state panel. A layout JSON is needed in the same format as the other `_v3` pages. Exact canvases will follow ChatGPT's layout file, as with Shop and Friends.

## 5. Planned fix sequence

**Batch 1 — CODE only, existing approved art, no new sprites** (screenshots at both sizes, plus the rules suite and opening-board check):
1. **Gate badge placement:** free space or minimal pointer on L390 (clear of the hatch) and L500 (clear of the toys); check every gated level.
2. **Key marker:** move to a 0.4-cell top-right corner using the existing key art, bound to the authored cell (gold accent added when 4.7 arrives).
3. **Dispenser and launcher:** shrink to about 0.44 cell on the upper edge, one counter per device, none on the toy (existing art until 4.7).
4. **Delivery:** move the exit marker out from under the exit toy; keep the chevron payload-only.
5. **Chapter banner:** number and name in house lettering for all 50 chapters, overlay only (panel art when 4.8 arrives).
6. **Friends** on SE: fit the four rows above the tab bar.
7. **Board trim:** audit islands, holes and notches on L365, L390, L451, L454, L496 and L500.
8. **Object state fitting (needs approval):** use one shared bounds box per object so states stop re-scaling.

**Batch 2 — gameplay marker art** (after 4.1–4.7 arrive): portals, gate rim and glass, fill plaque, fences, mud set, devices, key accent. Per-mechanic screenshots on the representative levels; L496, L390, L224, L356, L463, L465, L455, L479, L405 and L452 first.

**Batch 3 — effects** (after 4.8): short real device clips for each effect; no timing or rule changes.

**Batch 4 — Inbox** (after the layout and product decisions).

**Batch 5 — backgrounds and SE edges** (after decisions): chapter scenery style, any new scenery for unmatched chapters, wider page art for SE.

Existing approvals to preserve throughout: Rambo masters, all `_v3` page art and layouts, bars, HUD, boosters, pop-up art, the 50 plateaus, the three board palettes, the 25-palette rule, B2 toys, the 500 levels and mechanics, and player progress. No production publish.

## 6. Files in this package

- `compare/` — Option B proof vs current branch, tall phone (Home, Map, Shop, Toy Box, Friends, Settings, gameplay L224 vs house-key proof, Ready).
- `screens/` — current Home, Map, Shop, Toy Box, Friends and Settings at 393×852 and 375×667, plus gameplay and Ready (L224) at both sizes. Preview-only test buttons are hidden; nothing else is changed.
- `objects/` — live sprites in real cells via the game's own `fitImg`, on the light (blue) and dark (lavender) V5 boards: core toys, blockers, all 175 story-object states including the newest six (4 pages per board).
- `backgrounds/` — all 50 chapters with their actual scenery file (V5 full-screen background), plus the 5 classic weather looks.
