# Good Boy Bobo — clean rebuild (B6): what is in this folder

Started from an empty folder on Dec 29 2026. Nothing from V5 or the classic game is cloned, patched or loaded.
Run `node gbb6/tools/verify_source.mjs` to check this independently.

## New code (written for this project)
| file | what it does |
|---|---|
| `index.html`, `app.<hash>.js`, `app.<hash>.css`, `sw.js` | made by `tools/build.mjs`: the page loads one code bundle and one stylesheet named by their content hash; `sw.js` claims this folder so the old game's offline cache can't serve stale files here |
| `src/screen.js` | base for every screen: pictures/videos attached only while on screen, listeners and timers released automatically |
| `src/ui_art.js`, `src/game/art.js` | the complete list of assets B6 may use, with each one's largest on-screen size |
| `src/manifest.json` | made by `tools/build_assets.py`: asset path -> file with content hash |
| `src/soak.js` | built-in soak test (100 screen changes + levels 1-50), never writes to the player's save |
| `src/app.js` | startup, screen switching (only the screen on view is attached; at most one previous screen kept as an empty shell; older ones destroyed), safe-area handling with the notch fallback |
| `src/bars.js` | the shared top bar and tab bar |
| `src/screens/home.js` | Home |
| `src/screens/level.js` | gameplay screen: HUD, input, boosters, win / out-of-moves / pause flow |
| `src/cards.js` | the approved pop-up cards with tappable buttons and live numbers |
| `src/game/rules.js` | match-3 engine (no drawing); returns an event script per move |
| `src/game/board.js` | draws the whole board on one canvas and plays the event script |
| `src/audio.js` | sound and music (approved mix levels; theme continuity; exactly two songs decoded: theme + current chapter) |
| `src/glyphs.js` | painted numbers from the approved lettering art |
| `src/save.js` | reads and writes the existing save keys; shape check for old saves |
| `src/diag.js` | diagnostics log (5 taps top-left), reports unexpected reloads |
| `src/assets.js` | hashed asset URLs; board pictures as game-owned ImageBitmaps, held per scope and closed the moment no scope holds them, with a 48 MB cap |
| `tools/*` | asset import, 500-level bot test, this verification |

## Contract layer (carried unchanged, byte-identical)
These four files talk to the iPhone app and hold players' money, accounts and saves. Rewriting them would risk
purchases and progress, so they are copied exactly and checked by SHA-256:
`contract/keep.js` (save backup), `contract/cloud.js` (Sign in with Apple / Facebook cloud save),
`contract/economy.js` (hearts and bones rules, from `v5/economy.js`), `contract/store.js` (App Store purchases).

## Imported assets
Only what B6 can actually show or play: the screen art in `src/ui_art.js`, everything the 500 levels can draw
(`src/game/art.js`), the sounds and songs in use, and the level data. `tools/build_assets.py` rebuilds `assets/` from the
approved originals (never modified), resizing each picture to its largest on-screen size at 3x on the widest iPhone.
368 files, 58.8 MB (was 884 files, 186 MB). `assets.json` records source and output hashes; `ASSETS.md` lists them.

## Player data
Same localStorage keys and formats as the live game: `gbb` (hearts, bones), `gbb_play` (stars per level, boosters,
settings flags), `gbb_settings`, `gbb_shop`, `gbb_daily`. Nothing is renamed, so progress, bones, boosters and
purchases carry over with no conversion; `save.js` only fills in missing fields and never lowers anything.
