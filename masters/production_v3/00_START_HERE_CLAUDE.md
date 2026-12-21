# GOOD BOY BOBO — Home + shared UI production V3

Owner-approved art is locked. This is the next staging package, superseding the earlier Home V2 layout kit for shared type/button data and validation. It does not change the visual design, crop layout, or game functionality.

## Import into the existing game
1. Back up the current working game; use a UI-only staging branch.
2. Read Home_Layout.json and UI_Manifest.json. All Home full-canvas layers are 1414 × 3072 and share the top-left origin, using uniform scaling and the existing safe-area system. Stack the four main layers and one selected navigation state. Do not bake numeric example values or add a second nav layer.
3. Use the separate approved painted sprites for white live numerals, yellow numbers where previously used, Play/other painted words, jewel-green reusable blank button and painted Send. The new dollar sign matches the approved digit set. Decimal is a source rectangle of the existing white colon, defined in UI_Manifest.json. Unknown currency glyphs are explicit missing-asset blockers; don't flatten them or substitute generic text silently.
4. Bind actual existing lives, bone balance, settings, play route and navigation actions to the hit regions; keep existing state/economy/purchase flows. Use current live formatted prices, not the $1.99 sample. Each Home hit region is separate, and each navigation state is provided.
5. Mirror the numeric fitting algorithm in bobo-ui.js if the app is not HTML/JS. It trims transparent margins logically, keeps glyph ratios, aligns baselines, and scales the whole group to available width. No additional art creation by Claude. The generic browser adapter is a reference implementation, not a replacement for the native game.
6. index.html is a standalone QA harness, not a production replacement app; open after unzipping. Change lives, bones, price or device size to test source glyphs and layout. Action clicks report test events only and do not purchase anything or modify live data. Normal jewel art is approved; slight press scaling and disabled opacity are proposed staging states, subject to actual game QA. Use existing animation hooks; the actual approved Home idle video/animation is not included in this package.
7. For JS visual test: install/use Playwright with a working Chromium, then run node verify_preview.cjs (optional CHROMIUM_PATH). node verify_logic.cjs is an asset/geometry/callback unit check and requires only Node. See QA reports below.
8. Run the current game on devices, compare Home to reference/Approved_Home.png, and report actual screenshots, animation, interaction and performance measurements before release.

## Files
- assets/Layers, assets/Navigation_States: original approved Home layout exports.
- assets/numbers, assets/words, assets/buttons, assets/fonts: reusable shared assets.
- UI_Manifest.json: source rectangles, canvas, hit regions, glyph definitions.
- bobo-ui.js and index.html: implementation reference and test harness.
- reference/: locked proof images, never ship as interactive runtime screens.
- qa/: asset and logic validation plus composed Home static proof (not actual game).
- verify_logic.cjs, verify_preview.cjs: repeatable logic and browser testing scripts.

## Verified in this package
- 46 PNG files decoded and checked for full-canvas geometry/alpha where appropriate; 73 layout/data-fit/callback logic checks passed.
- Static assembly visually inspected using the actual Home layer files plus approved numeric sprites.
- Browser/device tests NOT RUN: the local Chromium executable is unavailable. The actual game source and its target engine are not present in this workspace. Claude must run staged build tests in his working project. No release sign-off or zero-glitch claim until then.

## Non-negotiable
No redesigns, no art generation, no generic font, no new products or toys, no baked counters, no changes to saved game behavior. Only small fit/position corrections when needed and reported. Retain source art and old version for rollback.
