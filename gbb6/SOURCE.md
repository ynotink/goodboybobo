# Good Boy Bobo — clean rebuild (B6): what is in this folder

Started from an empty folder on Dec 29 2026. Nothing from V5 or the classic game is cloned, patched or loaded.
Run `node gbb6/tools/verify_source.mjs` to check this independently.

## New code (written for this project)
| file | what it does |
|---|---|
| `index.html`, `src/app.css` | the single page |
| `src/app.js` | startup, screen switching (each screen built once and kept), safe-area handling with the notch fallback |
| `src/bars.js` | the shared top bar and tab bar |
| `src/screens/home.js` | Home |
| `src/screens/level.js` | gameplay screen: HUD, input, boosters, win / out-of-moves / pause flow |
| `src/cards.js` | the approved pop-up cards with tappable buttons and live numbers |
| `src/game/rules.js` | match-3 engine (no drawing); returns an event script per move |
| `src/game/board.js` | draws the whole board on one canvas and plays the event script |
| `src/audio.js` | sound and music (approved mix levels; theme continuity; at most two songs decoded) |
| `src/glyphs.js` | painted numbers from the approved lettering art |
| `src/save.js` | reads and writes the existing save keys; shape check for old saves |
| `src/diag.js` | diagnostics log (5 taps top-left), reports unexpected reloads |
| `src/assets.js` | asset paths and decoded-image cache |
| `tools/*` | asset import, 500-level bot test, this verification |

## Contract layer (carried unchanged, byte-identical)
These four files talk to the iPhone app and hold players' money, accounts and saves. Rewriting them would risk
purchases and progress, so they are copied exactly and checked by SHA-256:
`contract/keep.js` (save backup), `contract/cloud.js` (Sign in with Apple / Facebook cloud save),
`contract/economy.js` (hearts and bones rules, from `v5/economy.js`), `contract/store.js` (App Store purchases).

## Imported assets
Approved V5 production art, sounds, music and the 500-level campaign data, copied unchanged with their original
relative paths under `assets/` (884 files). `assets.json` holds every file's SHA-256; `ASSETS.md` lists them.
`data/levels.json` is the same 500 levels as `assets/v5/campaign.bin`, unzipped.

## Player data
Same localStorage keys and formats as the live game: `gbb` (hearts, bones), `gbb_play` (stars per level, boosters,
settings flags), `gbb_settings`, `gbb_shop`, `gbb_daily`. Nothing is renamed, so progress, bones, boosters and
purchases carry over with no conversion; `save.js` only fills in missing fields and never lowers anything.
