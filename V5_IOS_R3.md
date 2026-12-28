# V5 ios-r3 review

Based on deployed `a933aa7`. Private review only. No player migration, deployment, save conversion or live purchase. **Awaiting Antonio’s WKWebView and native IAP checks.**

## What changed

- Settings → Home could throw when a proxy replaced a read-only method on a frozen object. The host is now the receiver for native calls, with a separate local target for scoped lookups and wrappers. A forced frozen-property test failed on r2 and passed on r3. The original phone exception had no named stack, so the exact triggering property remains unknown.
- Chapter arrows accumulate against the requested chapter. Play stays disabled until the selected sky, island and level digits decode. The same nodes enter the scene together with the title, weather and Play target. Superseded work cannot commit. Only one adjacent pair warms in the direction of travel, at most 300 + 400 KiB of packaged files. Save Data skips warming. Leaving cancels transfers and releases temporary URLs.
- Home starts critical art earlier and removes the loader when ready. The unchanged matching poster stays until the video frame callback on supported browsers. The layer behind it uses just the exposed bottom strip. The full backdrop still supplies the loader and side fill. Settings switches use their painted crop and the floor keeps its original scale, with a full-height fallback. `pack_v5_r3.cjs` derives all delivery copies from existing art.
- Home warms a fixed list of shared response bodies at low priority, starting with campaign data and two scripts. Only Play creates a game document. Its selected backdrop starts as soon as campaign data arrives. The two rain goals share smaller images across intro and board.
- Preview logs include startup milestones, first Home video frame, chapter indices and phases, and up to four slow local art filenames per route. Times are milliseconds. Asset wait starts at observation. The post-load interval measures wall time to decode completion where requested. Resource duration can include earlier preloading. No interval logging or new save keys.

## Evidence

Antonio’s deployed r2 iPhone log at 440 × 956 @3 showed feedback 17–35 ms, route start 63–153 ms, Settings 3050 ms and viewport 3501 ms, Home returns 171–1220 ms, first Shop 2037 ms, Friends 408–914 ms, Map 183–716 ms and level 38 ready 1407 ms. There were no startup or chapter measurements. The covered Rambo frame is expected during Ready. The animated canvas uses detached video sources and resumes on dismissal.

Chromium 156, 440 × 956 @3, touch, 4× CPU slowdown, 40 ms latency, 1.5 MB/s down, 0.5 MB/s up. Both builds used the same local HTTP server configuration with one-hour cache and fresh isolated saves. `verify_v5_phone.cjs` starts at input, waits for cover removal, visible image decodes, fonts and two animation frames, then hit-tests the primary control and captures a compositor JPEG. Feedback is time to next rAF. These are browser proxies for presentation. They cannot establish iPhone acceptance.

Two independent passes per build, each with first visits and repeats. Milliseconds, median/max across two observations per cell. Home is a return. Separate immediate Play starts as soon as Home is interactive. The regular route test visits all tabs first.

| Complete viewport | r2 first | r3 first | r2 repeat | r3 repeat |
|---|---:|---:|---:|---:|
| Startup / reload | 3154/3232 | 2423/2570 | 823/824 | 505/529 |
| Toy Box | 1256/1256 | 1241/1250 | 222/234 | 316/373 |
| Shop | 1638/1692 | 1752/1780 | 210/230 | 212/224 |
| Friends | 839/864 | 858/893 | 367/540 | 436/454 |
| Settings | 2603/2604 | 865/870 | 193/193 | 155/177 |
| Home from Settings | 312/361 | 264/338 | 179/243 | 111/118 |
| Map | 712/736 | 711/758 | 213/219 | 292/292 |
| Home from Map | 143/157 | 179/215 | 167/185 | 147/172 |
| Play 38 after tabs | 1237/1253 | 1025/1051 | 611/624 | 602/697 |
| Immediate Play 38 | 1972/1976 | 1798/1803 | 608/723 | 684/938 |

Across 36 taps per build, feedback median/max went from 26/87 to 23/226 ms and complete viewport from 516/2604 to 443/1803 ms. Warm routes alone regressed from 209 to 241 ms median. The 226 ms feedback outlier was repeat Play with 203 ms before routing. Longest observed main-thread task rose from 255 to 285 ms on Friends. Its two warm runs spent time waiting for load in one and decode in the other. Shop still loaded scene art past 1.6 s. Immediate Play reached game ready at 764–820 ms, then art completed at 1625–1651 ms. Refresh measurements on device before drawing conclusions.

`verify_v5_arrow_phone.cjs` tapped chapters 5, 6, 5, 4, 3, 2, 3, 4 from chapter 4. First two decoded frames went from 864/825 to 237/152 ms. Across eight taps the median/max went from 206/864 to 146/237 ms. Including the 420 ms island entrance, median/max went from 645/1298 to 542/677 ms. Some cached reversals took longer. A separate resource check found one transfer per sky/island URL. The slow-response test forces a second tap before the first completes.

First-pass Settings transfers fell from 3596 to 1033 KiB. Home returned with cached art on both builds. Visible image dimensions summed to 11.0 → 7.0 MP on Home and 11.8 → 10.8 MP on level 38. These sums omit CSS, video and GPU memory and may count shared images twice. [Side-by-side captures, r2 above r3](review/ios-r3-comparison.jpg) preserved layout across all seven screens. Mean absolute JPEG channel differences were 0.12–1.57/255, including weather and animation differences.

A separate 390 × 844 @2 run ended at Home with one screen, zero child frames and no reported JS errors. Three six-screen loops returned identical CDP counts of 2 documents, 454 nodes and 123 listeners. The longer browser stress run’s summed renderer RSS grew from 427 to 924 MiB on r3 and 441 to 865 MiB on r2. Post-GC JS heap at the end was about 2.6 MB on r3. RSS includes shared pages and caches. The rise remains unresolved and gives no WKWebView memory estimate.

## Checks and release gate

Passed the V5 source, routing, browser, taps, game, compact, effects, media, resume, Rambo lifecycle, frozen scope, chapters and phone probes. The classic smoke test and 73 production logic checks passed. Tests covered all 500 openings, normal level 1 completion, real swaps with forced win conditions on 2/37/122/250/419/500, 1–3 stars, triple Continue, pause/retry/lose/extra moves, boosters, quit, saved progress, failed/delayed assets and reload. All 50 chapters, bounds, reversals and exit during load passed. Chromium played idle, disappointment, recovery and victory with at most three sourced videos. A missing reaction was exercised. The bridge was stubbed.

To repeat, set `BASE` to the local site root with a trailing slash. Run `node verify_v5_phone.cjs` normally, then separately with `HOME_ONLY=1` and `DIRECT=1`. Set `SHOTS` to a file prefix for captures. Run `node verify_v5_arrow_phone.cjs` with `BASELINE=1` only for r2.

Playwright WebKit was unavailable and its CDN returned HTTP 403. On the same phone, collect cold and reload startup, repeated Settings toggles → Home, Shop, Friends, Map, rapid forward/back arrows across weather changes, immediate and repeated Play 38, Ready dismissal, background/restore and six win/quit cycles. Compare feedback, viewport, chapter paint, first-frame logs and stalls against the device baseline. Check progress, video continuity, memory pressure, sandbox purchase and Restore before approval.
