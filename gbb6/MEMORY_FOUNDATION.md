# B6-5: bounded foundation
This is a development branch only. Do not deploy to public players or change the four save/account/economy/purchase contracts.

## Resource rules
- No legacy screen implementation loads. The shell retains at most two screens, one visible and one detached. Detached screens have zero active image/video sources; retained canvas surfaces are cleared scratch buffers.
- Board images: 24 MB retained bitmap budget (previous 48 MB); at most three simultaneous image decodes. All 500 shipped levels: worst 11.4 MB; worst consecutive union 13.5 MB. Abort in-flight work when a scope or canvas is released.
- Do not silently ignore missing art or timeouts. The soak fails on resource refusals, missing assets, new runtime errors, hidden media, canvas budget violations, or too many screens.
- Reuse goal glyphs, board and tile backing surfaces; render stationary jewels without repeatedly pushing transformation state. Hints stop animating when finished. Home uses actual CSS-pixel layout instead of a large transformed design canvas.
- Only short effects are fully decoded; music streams through two bounded media slots. Home video starts only when Home stays visible.
- Production images only were right-sized again: decorative backdrops at 1.5x, pop-up cards at 2x, board canvas at up to 2.5x device pixels. Original approved masters, Rambo art, piece art, live number art, data and contracts are unchanged.

## Regression
Use the shipped B6 campaign, not a legacy campaign input:
```sh
node gbb6/tools/image_budget.mjs
node gbb6/tools/bot_all_levels.mjs 3
```
For a desktop Linux memory stress test, install Playwright/Chromium in an isolated test environment:
```sh
CYCLES=120 node gbb6/tools/memory_stress.cjs gbb6 b65
```
This exercises 240 rapid Home/gameplay transitions across a repeated mixture of chapter assets. The test uses sampled Linux process PSS (MiB), not Safari's Web Inspector metric. Built-in diagnostic soak exercises real moves and verifies game-owned resources.

## Device/release
A web browser cannot dictate all renderer/GPU cache allocations or recover itself after its process is killed. Verify the private preview on a real iPhone with the diagnostic soak, including normal Home dwell/video, all current cards, and real sound/loop transitions. Shop, including More Offers, is not implemented yet; its crash path cannot be certified until the new Shop is implemented and tested with the shared budget. The native app should recover a terminated WKWebView using its navigation delegate; the native source is not in this repository. No change to public deployment.
