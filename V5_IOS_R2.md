# V5 ios-r2 device follow-up

Review branch only, based on a481eef. The baseline below is Antonio’s WKWebView report. No new iPhone run is available.

## Device baseline and retest criteria

At 440 × 956 @3, the deployed preview showed 58–60 fps and 1–11 ms to the next animation frame despite slow navigation. Compare actual transitions on that same phone, including the time to use the controls and see the complete scene. Reject missed taps, a stalled Shop or a partial scene. Check frame spikes against the observed 75–155 ms range. Desktop times cannot establish a pass.

| Action | First device sequence | Repeat device observations |
|---|---:|---:|
| Home | 965 ms | 47–181 ms |
| Toy Box | 2383 ms | 77–394 ms |
| Shop | abandoned around 2 s | 128–1311 ms |
| Friends | 1296 ms | 450 and 483 ms |
| Map | 1663 ms | 1230 ms |
| Play 38 | 2578 ms | — |
| Foreground or relaunch Home | 2566 ms | — |

The phone reported only the destination after handoff, with no recorded failed requests. Its intro count of zero DOM videos is consistent with Rambo's detached video sources feeding a WebGL canvas. The new log records the first decoded Rambo frame, decoder count, cover state, uncover and fallback. The two idle clips prime only when the frame is revealed. The real playback test follows idle, disappointment, recovery and victory and checks a missing reaction and a three-element ceiling.

The previous private entry ran the public page's heartbeat before redirecting. It could overwrite the last background state right before the second boot. The private redirect now runs before that logger. V5 records navigation type, previous lifecycle event and age. A one-second heartbeat age alone cannot establish the cause of a process restart. No native host source was found here. Check WKNavigationDelegate process termination events and the device's jetsam logs if it recurs. Leave storage intact.

## Same-host Chromium comparison

Run `BASE=http://127.0.0.1:3114/ node verify_v5_phone.cjs` against each separately served revision. The deployed copy is f11a19c, which contains 97cf45f plus the preview entry and logging changes. Same localhost HTTP server with one-hour cache, no server compression, fresh context per revision, Chromium 156 with SwiftShader, 440 × 956, DPR 3, touch, CPU 4× slowdown, 40 ms latency, 1.5 MB/s down. The test writes 37 completed levels only in isolated browser storage. It starts 900 ms after the initial Home cover leaves. First and second pass use the same context, including normal Home-scoped cache fills.

Values are first / repeat in ms except the last two columns (KiB). “Usable” waits for panel removal, decodes visible DOM images in the test harness, waits for fonts and two animation frames, then hit-tests the central action. “Capture” includes CDP screenshot capture and transfer. It is an upper observation of compositor output. Feedback measures the first animation frame opportunity after input. Worst task covers long tasks starting between pointerdown and the check, so queued input can be late even when this reports zero. Transfer totals are Resource Timing entries completed by the check that started after input, plus frame resources. They omit earlier prefetch, in-flight work and later media. These are single sequences with substantial variance.

| Screen | Deployed usable | a481eef usable | ios-r2 usable | r2 capture | r2 feedback | r2 worst task | Deployed KiB | r2 KiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Toy Box | 7440/462 | 5092/299 | 1260/248 | 1308/280 | 40/32 | 60/0 | 8178/0 | 1019/0 |
| Shop | 6177/632 | 5413/527 | 1609/246 | 1687/274 | 15/14 | 130/0 | 8280/0 | 1179/0 |
| Friends | 2237/400 | 2329/183 | 816/550 | 889/579 | 16/20 | 0/382 | 3029/0 | 701/0 |
| Home | 702/468 | 651/106 | 179/130 | 263/160 | 13/17 | 0/0 | 0/0 | 0/0 |
| Map | 2915/463 | 2644/393 | 697/254 | 784/328 | 31/14 | 0/0 | 3198/0 | 662/0 |
| Back | 259/513 | 164/192 | 152/151 | 178/179 | 44/66 | 0/0 | 0/0 | 0/0 |
| Play 38 | 6844/882 | 4186/2734 | 1253/614 | 1323/683 | 53/23 | 88/58 | 5330/0 | 1151/0 |

Home and Back in each pass are returns from Friends and Map. Play starts from Home. A separate `DIRECT=1` run tapped Play as soon as the initial Home cover cleared and reached usable Ready in 1959/580 ms, with 165/189 ms worst tasks. There is still a cold transfer cost. The common path can reuse campaign, Ready, board, arch and goals responses. No background game document is opened.

Repeat Map and Friends had zero network transfer for the cached images. In the final repeat Friends sample the recorded response ends were within 48 ms of input but image loads did not finish until 482 ms. Another run observed a 419 ms input-to-frame outlier on repeat Map, with the route handler starting at 392 ms. Four additional warm Map checks took 285, 262, 214 and 269 ms. Delaying Home video by 600 ms in a separate experiment produced 546, 180, 202 and 244 ms. The inconsistent result did not justify delaying the approved animation.

A separate CDP trace alternated Shop and Friends five times. Four warm Friends transfers reached the usable check at 145, 107, 85 and 98 ms. The trace did include long renderer tasks of 246 and 516 ms without nested JS or layout attribution. It did not reproduce the exact 382 ms Friends spike, so its cause remains unconfirmed.

With `HOME_ONLY=1`, the same harness measured initial entry including the redirect and loading cover, then a cached reload and a Chromium freeze/resume without reloading. Deployed times were 7547, 968 and 39 ms. Candidate times were 2984, 839 and 80 ms. The freeze test measures when the scene and Play are usable, not video playback. Initial entry remains multi-second at the imposed bandwidth.

## Where the time and bytes went

* Home starts only a bounded, abortable set of low-priority byte transfers. Common game resources total about 675 KiB on disk. The browser HTTP cache owns those responses. Save Data skips the transfers. Campaign data expands only inside the requested game. The original data remains the fallback when gzip streaming or the packaged file is unavailable. Both paths were exercised.
* Ready, the level background and goal art load together. V5 defers the Rambo decoder pair until frame reveal. Gameplay bonus audio waits for gameplay instead of competing with the first tab. All animation clips, video mapping, campaign, economy, effects and purchase implementation remain in place.
* Map constructs the second sky only during a crossfade. The weather surface at this viewport is 880 × 1912 instead of 1180 × 2564 and releases its backing store on pause. The 50 islands keep the original placement and aspect fit. Shop builds the visible More Offers header separately. At this viewport two canvases were present on entry instead of 24. The eight additional offers and Restore are exercised on demand.
* Rebuild static delivery copies with `node pack_v5_phone.cjs` from the repository root (sharp 0.35.5). These are lossy WebP encodes at quality 94 or 96 with full-quality alpha. Some oversized sprites were downsampled and the HUD uses just the goals rectangle of the original atlas. The 124 packed files total 19,511,748 bytes compared with 95,008,680 bytes of source files. This is an inventory across levels, never a single launch download. All source assets remain unchanged. Output aspect ratios were checked against sources within rounding, except the explicit atlas crop. In the five first-pass JPEG captures for Toy Box, Shop, Friends, Map and Ready, the mean absolute RGB difference against the deployed build ranged from 1.06 to 2.72 on a 0–255 scale. Motion and screenshot compression affect this comparison. Review on the actual display is still needed.

## Regression and diagnostic procedure

Use a fresh isolated profile for all automation. The original nine verify_v5 tests cover campaign openings, six win/reward and restart/quit sequences, classic gameplay, delayed and failed assets, ordinary and combined effects, audio/animation lifecycle, the native bridge stub, and 12 rapid touch inputs. The final routing run returned to one Home and no game frame with the same 443 nodes, 109 listeners and two CDP documents after each of three further six-menu cycles. The separate browser test ended with 1,027,452 KiB summed Chromium renderer RSS after returning from two Plays. These figures include inert template and automation state. They cannot establish WKWebView memory use.

The added resume test covers cancellation during a suspended route, Home media source release, Map weather release, the campaign fallback, advancing video frames on level 38, freeze/reactivation and unchanged saved progress after reload. Chromium page events simulate only the web side of app suspension.

For the next private device run, confirm the ios-r2 label and use the same sequence with an existing level-38 test profile. Include Play immediately after launch, interrupted navigation and backgrounding while playing. Tap the upper-left corner five times in three seconds and Copy the diagnostic history. Compare input, route, fetch, parse, styles, mount, init, loaded, art, paint and art-ready. The art-ready event records a frame opportunity after the selected scene assets and controls are ready. The separate viewport entry checks outstanding intersecting images without forcing a decode. Frame navigation values are relative to game navigation start. Physical presentation still needs a screen recording and the native sandbox purchase/restore test. WebKit was unavailable here and the Playwright download returned HTTP 403.
