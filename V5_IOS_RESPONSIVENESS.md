# V5 ios-r1 responsiveness review

Based on deployed f11a19c (includes 97cf45f). Private V5 entry only. No deployment or device results.

## Measurements

Playwright touch input, Chromium 156 with SwiftShader, 390 × 844 CSS pixels, DPR 2, 4× CPU slowdown, 40 ms latency, 1.5 MB/s download. Same local HTTP server and one-hour browser cache for each revision, fresh context per build. Run `WAIT_ART=1 BASE=http://127.0.0.1:3014/ node verify_v5_taps.cjs` against each served tree. For the diagnostic control only, serve an empty diag_preview.js on f11a19c. The preview flag is enabled in test storage.

Each pair is first pass / immediate repeat in ms. Menu medians cover Toy Box, Friends, Shop, Settings, Home, Map, Back to Home. Play opens level 1 once per pass. Home is already running at the start. One sequence per revision, subject to scheduler and network variation.

| Build | Menu feedback | Menu visible | Menu art | Play feedback | Play visible | Ready art | Long tasks count | Longest ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 97cf45f | 24/32 | 1484/319 | 3551/359 | 31/31 | 3350/1789 | 6352/1839 | 6/8 | 177/286 |
| f11a19c | 30/39 | 1488/309 | 3540/327 | 50/28 | 3302/1591 | 6049/1628 | 5/4 | 151/283 |
| f11a19c without diagnostic script | 24/54 | 1473/291 | 3563/314 | 38/20 | 3376/1536 | 6193/1575 | 3/7 | 162/107 |
| ios-r1 | 20/15 | 304/93 | 2942/156 | 32/36 | 2304/546 | 2385/629 | 8/2 | 465/106 |

Feedback measures pointerdown to the next animation frame opportunity. The candidate applies the button press on pointerdown. Visible measures input to the frame following the observed screen switch, which can include a loading panel with usable tabs. Art waits for the primary images and two animation frames after switching. These are browser paint proxies. They cannot measure physical display latency or guarantee all pixels were decoded. Long tasks are observed tasks of at least 50 ms starting between input and visible, across the eight actions.

| ios-r1 | Feedback | Visible | Art |
|---|---:|---:|---:|
| Toy Box | 24/20 | 304/70 | 3762/133 |
| Friends | 20/15 | 228/114 | 3613/144 |
| Shop | 20/8 | 576/93 | 4195/156 |
| Settings | 44/19 | 317/154 | 2508/175 |
| Home | 16/14 | 211/48 | 288/489 |
| Map | 61/10 | 826/139 | 2942/171 |
| Back | 19/21 | 54/59 | 95/95 |
| Play | 32/36 | 2304/546 | 2385/629 |

## Findings and limits

Disabling diagnostics alone left most of the delay. Deployed Toy Box requested 42 explicit decodes, Shop 54. Toy Box switched at 1632 ms with primary art at 3889 ms. The candidate removes the blanket layout and decode gate. Its first Toy Box input reached fragment availability at 45 ms, parse at 55, styles at 58, mount at 60, init at 106, shell at 304 and art at 3762. Revisit reused an inert template and reached init at 51 ms. No running level or menu is cached.

The shell pauses outgoing work, allows cancellation, prioritizes controls and scene art, and delays overflow offers and game audio/FX transfers. Diagnostics now collect bounded event samples. Cold performance still varies. Cold Map had a 465 ms task before fragment processing finished and Play had a 455 ms task. Cold long-task count increased and repeat Play feedback took 8 ms longer. An earlier candidate run peaked at 126 ms cold. Attribution of the spikes needs a device trace. Shop still took 4.2 seconds to receive its principal art on this connection.

## Regression and device handoff

All nine verify_v5 scripts passed during review. Coverage includes stalled transfers and cancellation by touch, 12 rapid taps, Shop and Restore control access, delayed Ready, failed art, special and combined effects, real Chromium video reactions and cleanup, 500-level checks, repeat level flows, rewards, progress reload, stubbed purchases and classic smoke. The 375 × 667 preview test also guards against a reproduced 89 px body scroll after immediate Play.

After each of three more six-menu cycles, Home had one mounted screen and zero iframes. CDP after GC reported 2 documents, 819 nodes and 146 listeners each time. Counts include inert templates and automation handles. A heap snapshot in a separate run traced detached Shop to a DevTools handle on Restore. No growth observed over these cycles or uncaught page errors in the passing runs. Renderer RSS remained high (about 1.12 GiB summed across Chromium renderers after the broader browser test). This is desktop process memory. No iPhone memory conclusion follows.

WebKit was unavailable here (browser download HTTP 403). Before release, use the private preview on Antonio’s iPhone in WKWebView, verify the V5 ios-r1 label, repeat the table sequence cold and warm, rapidly alternate tabs, try Play immediately, retry and quit, then background and resume. Check for missed taps, flashes, delayed audio or interrupted animation. Tap the upper left five times within three seconds and Copy the timing log. Record phone model, iOS version, connection and a screen recording for comparison with the deployed build. Verify sandbox purchase and Restore on device.
