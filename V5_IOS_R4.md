# V5 ios-r4 review

Review branch from `2caf31a3e1087eeb4dea5dceb4f3a3c91f0b416a`. No deployment. Claude should review the pushed SHA before a private device test.

## Safe-area review build

The visible label is **ios-r4**. The cache revision is `ios-r4-safe1`. Review the full branch tree since main reverted R3 in `2e6dbfb`. Taking only the last commit would omit the earlier Settings and Home work.

`verify_v5_safe_area.cjs` reproduced R3 Home at y=2 after Chromium changed the top inset from 0 to 62 without a resize. The scoped window treated itself as its parent, and the level could read iframe-local insets. The shell now observes both CSS probes and refits bars, screen art, Daily Gift and the live level on changed measurements. Direct game entry observes its own probe. No polling or startup delay.

At 440 × 956 @3 with **simulated** 62/34 insets, all six bars reached y=64. Tab hits ended at y=922 with the painted strip continuing under the indicator. Map Play stayed within bounds. Level 46 had a header at y=66 and boosters ending at y=916. Pause and all four boosters hit-tested. The board and move count survived changes to zero, compact 375 × 667 and back, followed by a legal swap. [Screenshots](review/ios-r4-safe.jpg) show Home, Toy Box, Shop, Friends, Map, Settings and two level sizes. Chromium does not draw the physical cutout.

With the throttling below and `SAFE_AREA=1 node verify_v5_r4.cjs`, the mirrored strip initially added a 246,812-byte header request. Repacking the existing bar-free header into the room lets the mirror draw from that image. Immediate Settings went from 891 to **676 ms** in single runs, still above 400 ms. Total measured transfers fell from 808,573 to 551,602 bytes. Four warm visits took 104, 97, 89 and 100 ms with zero transfer. Feedback across all five visits was 30 ms median and 71 ms max. First level 46 took 1316 ms and repeated levels 40–46 took 443 ms median and 738 ms max. No late images in 14 entries. These measurements include synthetic insets and supersede the earlier zero-inset comparison for this build.

Claude should check the exact SHA before Antonio tests cold boot, foreground, Settings, Daily Gift, Map, level controls and native purchases in WKWebView. The phone inset values and the timing of their arrival remain unverified.

## Earlier R4 evidence and limits

Antonio’s second R2 WKWebView run had 17–37 ms feedback, 297–1045 ms level readiness, 166–605 ms warm tabs and no reload or brown screen in 12 minutes. Settings took 5020 and 3483 ms. Home reported two proxy failures at line 80. Level 46 reported two late images. **No R4 iPhone result yet.** Playwright WebKit was absent and the browser download returned HTTP 403.

Chromium 156 on Linux, 440 × 956 @3, 4× CPU slowdown, 40 ms latency, 1.5 MB/s down, 0.5 MB/s up. Same local HTTP setup with one-hour caching, separate browser sessions and isolated saves. Complete means cover gone, in-view images decoded, fonts ready, two animation frames and primary control hit-tested. This is a presentation proxy. Feedback is next rAF. Milliseconds below.

| Probe | R3 | R4 |
|---|---:|---:|
| Immediate Settings from fresh boot | 1307 | 595 |
| Four warm Settings visits, median / max | 152 / 287 | 137 / 171 |
| Five warm Settings visits at 1× CPU, median / max | 107 / 197 | 74 / 120 |
| First visits, levels 40–46, median / max | 912 / 1567 | 549 / 1391 |
| Repeats, levels 40–46, median / max | 590 / 1415 | 388 / 432 |

`verify_v5_r4.cjs` uses real Settings taps and programmatic level entry, starting with 46 then 40–45. The first seven share a campaign cache. In level order 40–46, R4 first visits took 652, 549, 520, 601, 419, 495, 1391 ms. Repeats took 388, 351, 402, 316, 432, 410, 386 ms. A second R4 run recorded 616 ms immediate Settings, 90–120 ms warm at 4×, and 538/468 ms first/repeat level medians. Both runs had zero late level images.

In the separate `verify_v5_phone.cjs` route sequence, comparing the recorded R3 run containing the 226 ms spike with R4, first entry took 2570 → 1843 ms. Across 16 taps, feedback median/max was 22/76 → 17/72 ms. Warm viewport median/max was 258/697 → 180/689 ms. Worst observed main-thread task was 214 → 195 ms. Immediate Play 38 took 1793 → 1275 ms and repeat Play 938 → 519 ms. Repeat feedback was 226 → 24 ms. A five-Play timeline trace found click tasks before feedback, including 28 ms of click dispatch on R3. R4 yields before iframe construction only when feedback is still pending. Traced feedback was 28–30 ms on R4. The original 226 ms cause remains unproven. These small samples do not establish a latency ceiling.

## Changes and reproduction

- **Settings.** Three pairs of room layers, separate floor, lettering, row arrows and language value became one opaque 1290 × 2435 WebP. Four switches, Connect, conditional version, bars and live HUD remain separate. Alternate switches, mirrored top, wide side fill and extended floor are conditional. Accessible controls and storage rules stay live. Initial anchors fell from 25 to 8, visible images from 33 to 13, summed intrinsic area from 7.45 to 4.25 MP and observed route transfers from 1.11 to 0.56 MB. No decoded room is pinned. [Captures, R3 then R4 for each screen](review/ios-r4-comparison.jpg). Full-resolution mean absolute RGB differences were 1.21/255 for Settings and 0.033/255 for level 46. Delivery copies are lossy. Cold Settings still exceeds 400 ms.
- **Home.** The R2 instrumented run recorded frozen motion method violations on Home and gift button binding. Opening Daily Gift twice threw on `GBBMotion.dim` at generated `v5-daily.js:80:56` (R2 source line 77). This matches the reported line but cannot establish Antonio’s exact action. R3 and R4 local targets passed descriptor checks. Window aliases and document lookups remain scoped, location uses the native receiver. Motion, economy, cloud and keep use local facades. Bars and Daily use empty proxy targets. Generated source names include the build and file, with Chromium lines offset by +3. Injected callback and rejection probes logged named coordinates. Two 10-second Home dwells, motion, gift close/claim and Settings returns passed.
- **Level art.** Holding the gate badge and intact ice reproduced `late=2` on R3. R4 held the previous view until both arrived, then reported zero late images. A failed badge returned to Home and retry worked. The phone files are unknown. A natural R3 level 42 run also showed two late dispenser previews. R4 stages unique opening board, machine, overlay, gate, HUD, backdrop and Ready art. Remaining viewport diagnostics include local filenames. Rambo’s matching video stays under Ready. Eleven heavy game images now use phone copies. First-pass level transfers fell from 4.11 to 2.60 MB.
- **Contention.** Removed unused Daily glyph requests. Menu text and nine fixed common responses warm serially after Home paint at low priority, with early data/script warming limited to three. A held Theme request was aborted on departure. Reversing during the existing audio fade reused its buffer. No new music cache or background game.

## Memory and tests

`verify_v5_soak.cjs` compressed the activity into seven real swaps, 49 menu transitions, seven game entries and Home returns, with two 10-second Home dwells. It ran for 52 s on R3 and 48 s on R4, without CPU/network throttling. It does not reproduce 12 minutes of device thermal or memory pressure. R4 sampled summed renderer RSS peaked at 1224 MiB versus 1313 on R3. Four seconds after return it was 1136 versus 1174 MiB. R4 Home RSS still grew from 890 to 1147 MiB. Final post-GC JS heap was 3.9 MB with two CDP documents, one live screen, zero child frames and 100 listeners. Nodes increased 323 → 347. A separate heap snapshot showed detached iframe elements held by DevTools global handles and the browser’s mouse event manager. This does not explain all RSS growth or measure iPhone memory.

Run the V5 probes with `BASE` set to the server root including trailing slash. Use `BASELINE=1` for R3 comparisons and `LEGACY=1` for the R2 Home probe. Set `SOAK_MS=720000` for paced stress. Source and browser checks covered 500 openings, 50 chapters, rapid tabs, six forced reward cycles, triple Continue, boosters, failure recovery, saves, effects, actual Chromium Rambo reactions, freeze/restore, a stubbed bridge and classic smoke. Production logic passed 73 checks.

Before approval, rerun the device sequence with cold and repeat Settings, Daily Gift, rapid arrows, Play 40–46, background/return, device memory monitoring and native sandbox purchase/Restore. Check for missed taps, partial art, late filenames and named exceptions.
