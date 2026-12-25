# Good Boy Bobo V5 — Final Balancing Cleanup and Visual Review Preparation

Test branch `campaign-v5`, not published. No artwork redesigned or generated. Live player progress and the production release untouched.

## A. Targeted balancing cleanup

All six adjustments applied. Every source state was verified first; zero discrepancies. The other 494 levels are byte-identical to before.

| Level | Moves | Change applied | Seeds 1000–1199 | Seeds 2000–2199 |
|---|---|---|---|---|
| L25 | 22 | Mud [6,0] HP2→1; non-objective mud [6,2] [7,1] [6,1] removed; toys, gate and goals kept | 76.5% | 81% |
| L226 | 26 | Ice [0,0] [2,0] removed, ice 7→5; cushion [3,0] worn; 12 cushions kept | 97.5% | 97.5% |
| L285 | 33 | Mud [6,5] [6,7] removed, mud 11→9; objects and portal kept (7 transfers per game) | 84.5% | 78% |
| L441 | 36 | Ice [6,7] [4,7] removed, ice 18→16 | 77.5% | 74% |
| L454 | 35 | Mud [6,7] removed, mud 9→8; regions, portal and objects kept | 92% | 91.5% |
| L484 | 36 | Ice [6,7] [5,7] [1,7] [2,7] removed, ice 19→15; toy chest and 9 rosettes kept | 84% | 85% |

200 no-booster games per level per seed group, original bot. All six are now at 70% or higher in both groups.

### L14 envelope diagnosis (level not modified)

200 games each, seeds 1000–1199. A move counts as lane-clearing if it clears a cell below the lowest envelope.

| Bot | Win | Envelopes delivered per game (0/1/2/3) | Moves with a lane-clearing option | Bot picked it | Gaps under an envelope |
|---|---|---|---|---|---|
| Original | 77% | 42 / 0 / 0 / 158 | 2318 of 4742 (49%) | 882 (38%) | 0 |
| Delivery-aware | 85% | 20 / 0 / 0 / 180 | 410 of 3694 (11%) | 303 (74%) | 0 |

**Finding: geometry first, then bot choice. Refill behaviour is not a factor.**
- **Refill is fine.** No envelope was ever left resting above an empty cell, so they always fall when space opens.
- **All-or-nothing.** The three envelopes are stacked in column 6 ([1,6] [2,6] [3,6]) and chain out of the exit [7,6] together as soon as the lowest one arrives. That is why losses show 2.9 of 3 left: in a loss, none have been delivered.
- **Where it stalls:** every loss ends with the stack at rows 4/5/6 (needs [7,6] cleared) or 3/4/5 (needs [6,6] cleared).
  - Once the stack is that low, no vertical match fits under it in column 6.
  - Row 6 has only one horizontal window through the lane, [6,5]–[6,7], because [6,2]–[6,4] are inactive.
  - Row 7 has two windows, [7,4]–[7,6] and [7,5]–[7,7], because [7,3] is a cushion.
  - So the last two steps need exact 3-matches in a 3–4 cell space, or a blast.
- **Bot choice adds to it.** The original bot takes the lane move only 38% of the time it is available; the delivery-aware bot takes it 74%.

## B. Technical fixes

1. **Win-screen null-canvas error: fixed.**
   - Cause: in the win sequence's streak trails (`rm_win.js`), when two or more leftover-move streaks start in the same frame, each starts its own drawing loop. When the trails finish, the first loop clears the canvas and the second then draws on a null canvas: `Cannot read properties of null (reading 'clearRect')`.
   - Reproduced in the browser before the fix (3 streaks in one frame gave 2 errors), and 0 errors after.
   - Fix: only one loop can be scheduled, and the loop exits safely if the canvas is gone. Visuals and timing are unchanged.
2. **Ready double-Rambo: fixed without altering artwork.**
   - Six pop-ups have Rambo painted into the approved picture: Ready, Level Clear (all 4), Out of Moves, No Lives, So Close and Need More Bones.
   - While one of those is open, the doghouse Rambo fades out (0.18 s) and returns when it closes. Paused and Get a Booster, which have no Rambo, are unchanged.
   - Fix is in `game3_pops.js` (cache version bumped).
3. **Verified on tall iPhone (393×852) and iPhone SE (375×667)** with Ready, then gameplay, then Level Clear on L500: doghouse Rambo hidden, shown, hidden; zero page errors. Screenshots are in `fix_verification/`.
4. **F01–F04, F07 and the Level 10 proof video** (kickoff fix register `05_FIX_REGISTER`, specs in ANSWERS §9):
   - **F05** (board mask) and **F06** (arch/HUD composite) were completed in the V5 build.
   - **F01** flying bones, **F02** beams, **F03** match feedback, **F04** Rambo reactions and **F07** win/loss sequencing remain **open**. They have not been worked to their written timing specs; the pre-V5 effects are still in use.
   - The **Level 10 proof video** was never produced.
5. **Regression suite: 788/788 pass.** This includes the new cleanup suite (9 checks) and earlier pass suites updated to skip cells this cleanup changed. All 500 opening boards are valid.

## C. Visual review — Batch 1: Gameplay

Current, unmodified screenshots (preview-only test buttons hidden) of L14, L356, L390, L405, L452, L455, L479, L496 and L500, tall and SE: `gameplay/Tall_L###.png`, `gameplay/SE_L###.png`.

The contact sheets (`Contact_Sheet_A/B/C`) show each provisional component cropped from the live render. The middle column is actual tall-iPhone size (1 cell = 132 px) and the right column is 2× review scale:
- A: portal entrance and exit markers, delivery paths, exits and payload chevrons, gate frames and count badges.
- B: fill badge, fence segments and runs, keys, dispensers and launchers.
- C: goal mud full and partly clean, nuisance mud, and the ice, crate and cushion states.

Nuisance mud was produced by running three spread steps in the screenshot browser only; level data is unchanged.

**Observations from the sheets** (also added to the register):
- Delivery path arrows (25% opacity) and the exit marker sit under the toys and are nearly invisible at game size.
- Dispensers, launchers and key markers are small icons drawn over a toy, with counters overlapping the toy.
- Goal mud reads as a thin brown halo; full and partly-clean states are hard to tell apart; nuisance mud is identical to goal mud.
- Fences are separate pieces with no posts or corner joins.
- In two-pair levels, the two portals' tints look close; hatches overhang the board edge.

## D. Main-page readiness

Screenshots of Home, Map, Shop, Toy Box, Friends and Settings, tall and SE: `pages/`. These are the preview pages, which are what Antonio sees with preview on.

- **Inbox:** no Inbox design exists in any design handoff in the workspace (file names and text searched), and none is implemented. Nothing was received to build from.
- **Chapter 1–3 plateaus:** the remade artwork is already available and installed in the preview map (`plateaus50/01r–03r.webp`, masters saved Dec 21). No replacements needed.
- **Animated moment screens:**
  - All 8 clips in the game (`a/motion/mom/`: ready, pause, win, lose, fail, lives, boost, bones) are the original Dec 9 animations in the older soft style.
  - The 8 redrawn Home-style stills (`_newmom/`, Dec 10) exist but were never animated and are not wired in.
  - The preview uses the approved painted pop-ups (`pop3`) instead.
- **Placeholder content and function (not visual issues):**
  - Shop: products and prices come from the store catalog (`store.js`, e.g. Starter Bundle $4.99). Final pricing and App Store product mapping were deferred, so treat the catalog values as placeholders until confirmed.
  - Friends: every Send button shows "Sending lives is coming soon!". Life-sharing behaviour is still to be decided.
- **Shared bars (pixel comparison against Shop):**
  - The top bar is identical, with 0 px offset, on all six pages at both sizes.
  - The bottom tab bar is identical on Home, Shop, Toy Box, Friends and Settings; the only difference is the highlighted tab. Map has no bottom tab bar (back arrow instead); confirm that is intended.
- **SE layout notes:**
  - On every page the artwork is narrower than the SE screen, so blurred edge strips fill the sides.
  - Friends: Mr. Cardinal's row is partly behind the tab bar.

## Files in this package

- `Good_Boy_Bobo_Cleanup_and_Review_Prep_Report.md` (this file)
- `Good_Boy_Bobo_Visual_Polish_Register.md` (updated)
- `Contact_Sheet_A_Portals_Delivery_Gates.png`, `Contact_Sheet_B_Fill_Fences_Keys_Machines.png`, `Contact_Sheet_C_Mud_and_State_Variations.png`
- `gameplay/` (18 screenshots), `pages/` (12 screenshots), `fix_verification/` (6 screenshots)
