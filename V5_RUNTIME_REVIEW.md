# V5 clean runtime review

Review entry point is `bovo11/rd/app_v5.html`. Baseline is `81c04255eb599d3c793cdaa6adab001f025cb445`. This is a review build. Do not release before testing WKWebView and the actual native purchase flow.

## Runtime boundaries

- The shell owns navigation, music, and the existing store, cloud and save bridges. It fetches V5 screen fragments under `bovo11/rd/screens/`. The previous tab stays visible while a destination is prepared. A navigation token rejects stale callbacks. Teardown cancels pending fetches, frames and timers, disconnects observers, unsubscribes listeners, removes media sources and discards the outgoing root or game frame. Only source text and shared services persist. There is no speculative level or victory load.
- `v5/levels.js` contains the 500 records from the campaign. `v5/engine.js` carries board state, swaps, cascades, objectives, inventory, turns, scoring and saves. `v5/board.js` supplies the V5 board rules and presentation hooks. The impact and Jewel renderers serve gameplay. The separate BoboFX renderer is used by the victory finale. The classic presentation stack is absent.
- `v5/hud.js` builds the actual counter and booster layers once. `v5/popups.js` owns modal actions. `v5/victory.js` requests the victory4 plate and its dependencies at win, including the celebration atlas and sky renderer. Only a failed load or 2.5 second timeout requests the matching star-count fallback. The two reward labels use existing tight WebPs in place of large transparent PNGs. Check the small encoding differences on device. The Home button uses the pixel-identical 956 × 315 Map crop, retaining the 956 × 318 hit area.
- `v5/rambo.js` uses the original media, geometry and 600 × 900 canvas. Ready pauses playback after the first frame. Clear, background and pagehide release resources. Recovery waits for disappointment to finish and selects an idle element actually positioned at frame 26. The initial idle pair and at most one additional loaded clip were observed. The handoff to recovery releases a spare first.
- `v5/audio.js` queues gameplay cues on Play, aborts pending gameplay sound fetches on exit and releases the associated buffers. The shell keeps shared cues and current music. `v5/economy.js` preserves the economy functions and schedules the next heart change instead of polling. Shop offer countdowns still update while visible. The source test guards both copies of shared data and economy rules against drift.

## Measurements

One paired local run per build, Chromium 156.0.8078.79 headless with SwiftShader on Linux, 390 × 844 CSS pixels at DPR 2, fresh context for each build. Measured elapsed milliseconds from Playwright mouse input until the route was active plus two animation frames. Boot starts at navigation. Game return uses the shell API. The second visit uses the same context. Both runs waited 3.2 seconds at level 1 Ready before collecting stats. The rapid sequence issued 12 shell requests at 50 ms intervals across Map, Toys, Shop and Friends, then returned Home.

| Action in ms | Baseline | Candidate |
|---|---:|---:|
| Boot | 964 | 1049 |
| Map first / repeat | 670 / 161 | 273 / 100 |
| Back to Home first / repeat | 182 / 213 | 116 / 197 |
| Play first / repeat | 1649 / 909 | 492 / 298 |
| Game to Home first / repeat | 526 / 1411 | 419 / 437 |

| Metric | Baseline | Candidate |
|---|---:|---:|
| External game scripts in source / at Ready | 31 / 34 | 17 / 17 |
| Game resource entries first / repeat | 315 / 310 | 48 / 48 |
| Encoded body bytes first / repeat | 52,764,553 / 48,539,377 | 8,897,798 / 8,730,496 |
| Unique loaded DOM image URLs at Ready | 126 | 24 |
| Estimated RGBA bytes for those images | 133,225,540 | 29,926,072 |
| Renderer RSS KiB before Play | 572,660 | 536,772 |
| Renderer RSS KiB first / repeat Play | 1,102,540 / 1,139,728 | 635,360 / 745,868 |
| Renderer RSS KiB after rapid tabs | 1,253,032 | 1,151,360 |
| Ready documents / nodes / JS listeners | 2 / 854 / 168 | 2 / 340 / 92 |
| Final Home documents / nodes / JS listeners | 1 / 286 / 83 | 1 / 270 / 82 |
| Final Home JS heap used / backing storage bytes | 2,165,476 / 89,644,174 | 2,045,540 / 52,179,288 |

Both ended with Home only, zero iframes, no page exceptions or shell JS errors. Candidate Home counts matched its pre-Play counts. Cold boot was slower in this sample. Renderer RSS after rapid navigation remained well above initial Home, even though DOM counts recovered. Investigate sustained memory pressure on device.

Resource Timing counts game-frame entries, including cached responses. Encoded body sizes exclude shell audio and are not wire traffic. The image estimate uses natural width × height × 4 once per loaded DOM image URL. It excludes CSS, detached images, textures, video, canvas and allocator overhead. Actual decoded memory is unknown. RSS sums renderer processes before garbage collection and may double-count shared pages. DOM and JS figures use CDP after garbage collection. These measurements are neither iPhone memory figures nor performance guarantees.

## Reproduction and coverage

Serve this repository at localhost with `python3 -m http.server 3000 --bind 127.0.0.1`. Use Node with Playwright 1.62.1 and /usr/bin/chromium. Browser scripts accept BASE with a trailing slash. To repeat the baseline comparison point the candidate benchmark at a separately served copy of the baseline commit.

- `node verify_v5_source.cjs` checks campaign parity, shapes, goals, assets, economy parity, imports and single function owners.
- `node verify_v5_rambo_lifecycle.cjs` runs the mock lifecycle. `node verify_v5_media.cjs` runs real Chromium MP4 playback, idle cycles, loss, extra moves, recovery, victory, freeze/resume, page events and failed surprise. Observed idle cuts included A29 to A0, B114 to A0, A25 to disappointment, recovery107 to A26 and A5 to victory. Cut coordinates do not prove perceptual seamlessness on iOS.
- `node verify_v5_browser.cjs` measures the table above. `node verify_v5_game.cjs` visits all six menus, checks legal openings without existing matches on 500 levels, and makes a legal swap on 2, 37, 122, 250, 419 and 500. It then forces goal completion and score thresholds for 1/2/3 stars, checks 5/7/10 bones, duplicate win and triple Continue, progress after reload, pause, retry, extra moves, loss, boosters, purchase, quit, stubbed IAP messages and a classic swap. `node masters/production_v3/verify_logic.cjs` passed 73 checks.
- `node verify_v5_compact.cjs` at 375 × 667 DPR 2 won level 1 in four moves with seeded randomness and fast animations. It checked goal labels, booster placement, restart and quit on the six levels above, resetting hearts between cases in an isolated context.
- `node verify_v5_effects.cjs` exercises normal-speed swaps and injected specials, combined effects, bonus, failed Map retry, delayed Ready and missing victory star fallback.

The historical scripts require missing files including /home/claude/v5work/simv5.js and /tmp/campaign_v5_pre13.js. No full campaign playthrough or balance certification was performed. Verify native purchase, cancellation, restore, cloud saves, background/foreground, audio, visual timing, safe areas and prolonged tab and level cycling on real iPhone hardware before release.
