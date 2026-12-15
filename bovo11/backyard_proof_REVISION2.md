# Backyard proof, revision 2: what changed, the evidence and the gaps (Dec 15)

**Pages**
- New page: `bovo11/backyard_proof.html`.
- Original proof, kept unchanged for comparison: `bovo11/backyard_proof_v1.html`. It uses `maptest2/gd_v1/`.
- `?dev=1` opens the control panel. The panel now also shows frame rate, frame pacing and memory, so it can be read on an iPhone.

**Scope**
- Backyard only.
- Kept unchanged: the road, the crossings, the header and menu, the cast, the 29% crest, the 1.20 roll and the 1.7× backdrop.

## What changed, item by item

**First proof (frame 05)**
- Same camera, same header and menu.
- The pine is no longer in front of the swing.
- Rambo stands beside the gold 12, and the numeral is fully visible.
- One light covers the whole bank.
- See `05_side_by_side.jpg`.

**01 Oak, swing and pine**
- The sun flare that travelled with each oak is off. The sun-glow setting defaults to 0.
- Tall pieces are placed in priority order (swing, home, pine and fence, garden, pond, corner). A tall piece may not stand in front of the swing or the doghouse on the same bank.
- The striped grass pad could not be cut out cleanly by code; the leaves and roots came away with it. It is still blended into the lawn. A clean oak and a separate swing are in the art request.

**02 Doghouse and Cardinal**
- A friend may not stand in front of, beside or just above the doghouse or the swing.
- This is checked on screen at six scroll heights.

**03 Buck and fence**
- Friends are checked against every tall piece in front of them. A fence or pine may not cover a face.
- Each friend's contact shadow is made from its own silhouette.

**04 Rambo and the paws**
- A landing solver replaces the fixed offset.
- It tries both sides of the paw, three distances and three small steps forward, at three scroll heights. It scores overlap with the gold paw, the next three paws and the screen edges.
- It picks once per level and holds that choice while scrolling. The hop uses the same solver at both ends.
- Rambo's cast shadow and paw contact shadow fade while he is in the air.

**One cast, one active section**
- There are now exactly three friend sprites in the whole map. Scrolling can never make another copy.
- They stand only in the active ten levels, always ahead of Rambo, and never on Rambo's level or the two after it.
- They never bob. Rambo is the only one who moves.
- A friend moves to its next spot only while it is off screen: after Rambo passes it, or when Rambo's room reaches it.
- Each friend tries both banks, five distances from the road and small shifts along the road. It avoids:
  - tall pieces covering its face
  - the doghouse and the swing
  - the other friends (heavily weighted)
  - Rambo's current and next two spots (heavily weighted)
  - the screen edges, scored by how much would be cut off
  - the stream crossings
- Low plants under a friend step aside.

**Notes 01. One light across the whole yard**
- One warm upper-left light sits over the scene; it blends into the colours underneath (soft-light). It covers the ground, scenery and characters together, but not the header or menu.
- No art is flipped when a group changes banks, so painted highlights always stay on the upper left.
- The cooler shade and the warm bounce at the bases are not painted per piece. They need art.

**Notes 02. Shadows on the rolling ground**
- The stretched ovals are kept only as a faint fill.
- Cast shadows are each piece's own silhouette, laid on the ground falling down-right and shortened by the slope, so the oak throws a leaf-shade ribbon across lawn and road.
- Contact shadows come from the lowest band of the same silhouette: roots, posts, paws.
- Both are cut at the hill line.

**Notes 03. Lawn, flowers and distant hills**
- About 22% of the low flower clumps are left out, seeded per section, to leave open lawn. The rest vary between 80% and 120% in size.
- Pieces near the hilltop lose a little contrast and saturation.
- The last sliver of turf fades into the far hills on both banks; the trail edge stays crisp.
- Grass tips over the plant bases need art and are in the art request.

**Notes 04. Rebuild the colliding pieces**
- Nothing was repainted in code.
- The art request zip asks ChatGPT for:
  - the oak alone
  - the swing alone
  - the pine alone
  - a fence run
  - a low flower bank
  - the doghouse without its pad
- When they arrive they slot in through `meta.json`.

**Notes 05. Bridge thickness**
- This needs the crossing art repainted. It is in the art request as a separate chat.
- Code shadows on the deck were not added, so the locked road art stays untouched.

**Notes 06. Character and marker priority**
- Done: the landing solver, friends kept out of Rambo's room, and no bob.

**Notes 07. Reusable data**
- `meta.json` now stores, per asset: the art ID, foot pivot, occupied outline (a polygon), shadow mask file, contact mask file and footprint width.
- Clearance is worked out from the outline and the foot, at the piece's largest size on screen.
- The arrangement is deterministic, so scrolling back shows the same scene.

## New placement settings (Candidate preset)
- **Unchanged from the first proof:**
  - horizon 0.29
  - roll 1.20
  - width at crest 0.10
  - depth shrink 0.30
  - side crown 0
  - background 1.7× (exposed sky 0.80, parallax 0.05)
  - haze 0.50
  - props scale 1
  - road clearance 0.02
  - spacing 1
- **Shadows and light:**
  - shadow opacity 1, softness 1, cast length 1 (0.62·cos t of the piece's height, skew 1.15 to the right)
  - shared light 0.7
  - sun glow 0 (the flare is off)
  - atmosphere 0.35
  - hill blend 0.012 of screen height
  - distance soften 1
- **Group order:** swing, home, pine and fence, garden, pond, corner.
- **Groups per section:** a third pine-and-fence group was added on the far bank. A tall piece may not stand in front of a landmark within 0.36 screen heights. Other tall pairs keep 0.16 apart.
- **Friends:** usual levels 3, 5 and 7 in the active section, moved as described above.

## Art actually replaced
- **Replaced:** none. Every picture is still from the Garden zip.
- **Code-only adjustments to those pictures:** edge halo pulled in by about 1 px, grass pad blended into the lawn, shadow and contact masks generated from the silhouettes.
- **Requested from ChatGPT** (`Bobo_Art_Request.zip`):
  - oak alone
  - swing alone
  - pine alone
  - fence run
  - low flower bank
  - doghouse without the pad
  - bridge with a lip, underside and shadows

## Evidence (cloud test browser, 393×852 at 2×, no GPU)

**Revised 05 next to the original**
- Same camera, identical header and menu.
- File: `05_side_by_side.jpg`.

**All five positions, original against revised**
- File: `all_positions_original_vs_revised.jpg`.

**Clips**
- `route_normal_speed.mp4`: rest view, two Rambo hops, then up the route and back at about 0.35 drum radius per second.
- `crest_slow_reversal.mp4`: the oak rises to the hilltop, stops, goes back and forth across it, and stops in both directions.
- `fast_fling.mp4`: a strong flick up that coasts to a stop, then a strong flick back.

**Reversal**
- Test: frame 05, then a scroll out to 4.0 and back to the same camera.
- Result: **0 pixels changed**.

**Full road cycle (levels 1–42)**
- At each level's resting view, the paw's numeral and tap area were compared with and without every other sprite hidden.
- No paw is covered.
- The largest difference was 5%, on locked paws. It is light-blend noise; the crops are identical by eye.

**Visible foliage on the shoulders**
- Measured on painted pixels, not boxes: the share of the outer 25% band, from under the header to just below the hill line, that scenery actually paints. 20 camera positions over a full cycle.

| Measure | Original | Revised |
|---|---|---|
| Mean, left | 43% | 43% |
| Mean, right | 67% | 63% |
| Worst moment for the better-covered bank | 34% | 30% |

- The thinnest stretch is around camera 1.4–1.6, where both banks drop to about 30%.
- Cause: separating the pine from the swing and keeping friends' faces clear opened that gap.
- More low connectors are needed there; that needs the new low flower bank and fence run.

**Header**
- In 07 (full UI), Buck is now clear of the header.

## Gaps

**Device results: none yet**
- Frame pacing, compositing cost, memory after repeated loops, real safe areas and touch flings on an iPhone are not measured.
- The dev panel now shows fps, 95th-percentile frame time, the count of frames over 20 ms, and heap size where available. Safari reports no heap figure.
- Antonio can open `?dev=1` on his phone and screenshot the panel after scrolling.

**Staging that still needs work**
- When scrolling, a friend low on the screen can pass behind a foreground oak canopy for a moment.
- The Cardinal can still end up near the doghouse's red roof in some sections.
- Both shoulders thin out around camera 1.4–1.6.

**Needs art**
- Cool shade and warm bounce on the pieces themselves.
- Grass tips over the bases.
- The bridge lip.
- The split pieces.
