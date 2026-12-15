# Backyard prototype: technical report (Dec 15)

**Pages**

- `bovo11/backyard_proof.html` is the new prototype. Add `?dev=1` to get the developer panel.
- `bovo11/roll_baseline.html` is the untouched baseline (commit a847129).
- `bovo11/roll_test.html` is unchanged. None of these pages is linked from the game.

**Scope:** the Backyard only. The four locked Backyard road sections (b1, b2, b1f, b2f) repeat for 20 sections (200 levels), with a crossing at every join. No other world was touched.

## What causes the flattening
In the old page, every upright piece got a vertical scale of `(.5 + .5·cos t)` multiplied by a "fold" (easeOut over the last 0.24 rad before the crest). The pieces were then hidden at the crest. The oak and swing are tall, so they visibly squashed to roughly 40% of their height before vanishing. This matches Oak_Sequence.jpg and Bobo_Dec15 at 11.4–12.6 s.

## What changed
1. **Upright pieces with hill occlusion**
   - Every scenery piece, friend and Rambo is a billboard pivoting on its painted foot: oakSwing at 29%/93%, pineFence at 72%/96%, everything else at bottom centre.
   - One uniform depth scale: `1 − dc·(1−cos t)/(1−cos 1.2)`, with dc = 0.30. There is no vertical-only scale anywhere.
   - Past the crest, the foot keeps moving at the drum's own rate, now downward behind the hill line. The piece is cut at the hill line with `clip-path`, so the base disappears first, then the trunk, then the top.
   - Scrolling back reverses this exactly, because it depends only on position.
   - The old behaviour is kept behind the "Old fold (baseline)" switch, for side-by-side comparison.
2. **Crest:** 29% of screen height (it was 27%).
3. **Far scenery:**
   - The strip is scaled 1.7×. 1.6× and 1.8× were both shot (see `cmp_far_scenery.jpg`).
   - Parallax follows world position (0.05).
   - Mirrored tiling makes it wrap with no seam.
   - Its bottom edge is clamped below the hill line (and below the side crown when the crown is on), so it is never exposed.
4. **Scenery placement**
   - The Garden study groups come from layout.json. Each foot was back-projected from the 512×1108 reference pose into tile-local ground positions, measured from the crossing centre. They are never pinned to the screen.
   - Groups: play area (oak, swing, sun), garden boundary (pine and fence, plus a second copy on the far bank), pond flowers, Rambo's home (doghouse and hosta), garden bed, corner flowers.
   - Each section mirrors the arrangement bank-to-bank, so tall pieces alternate sides.
   - Placement is deterministic per section, from a seed equal to the join index. The same section always looks the same.
   - Each piece keeps its painted aspect ratio. The study had stretched some of them, so the size follows the study's height.
5. **Protection**
   - A piece can only be pushed outward. Its full painted width must stay off the road for the stretch of road it overlaps on screen, and off the friends' fixed spots.
   - Each group may slide up to ±0.2 of a section along the road to the widest stretch of bank. The slide costs the amount of push plus any off-screen crop, with the doghouse weighted most so Rambo's home stays readable.
   - Side cropping is allowed for the trees.
   - Crossings, paws and Rambo stay clear.
6. **Lighting**
   - Soft elliptical contact shadows use the study's radii and falloff. They lie on the ground, foreshortened by the slope, and fade just before the crest.
   - The sun overlay rides on each oak with the bright spot on the fork, and appears only while that oak is visible. It is cut by the hill too.
   - The turf disks under the oak, doghouse, pine and garden pieces are recoloured to the lawn and feathered out. Edge fringes were pulled in by about 1 px.
   - Horizon haze and atmosphere are adjustable.
7. **Interface**
   - The real header pieces (lives, bones, settings) and the real bottom menu are drawn with the game's own painted parts.
   - They can be toggled off. There is an adjustable top mask (13.5% shown) and a safe-area preview (59 px top, 34 px bottom).
8. **Playable layer**
   - 10 levels per section, the 10th on the crossing.
   - Paws stay flat on the road.
   - Rambo moves; the friends stay at fixed spots.
   - All of them use the same occlusion as the scenery.
9. **Themes:** sky, strip, road sections, crossings, scenery groups and lighting live in separate settings, so another world can be configured without touching the Backyard.

## Developer panel (`?dev=1` only, test page only)
- **Sliders:**
  - Camera/ground: horizon, roll (curve), width at crest, depth shrink, side crown, behind-hill sink.
  - Background: scale, exposed sky, offset, parallax, haze.
  - Props: scale, road clearance, spacing, side offset, visible, old fold.
  - Lighting: shadow opacity and softness, brightness, sun glow, atmosphere.
  - Interface: header, nav, top mask, safe-area preview, coverage guides.
- **Presets:** Baseline and Candidate are built in. "Save as" adds named presets in local storage; Load, Delete and Reset are also available.
- **Comparing:**
  - "Pin view" and "Go to pin" return to an exact camera position.
  - "A/B baseline" swaps to the baseline at the same position and back.
  - "Copy JSON" copies the current settings.
- **Readout:** draw time, live and pooled sprites, shoulder coverage, camera.

## Measured (headless Chromium in the cloud: 393×852 CSS px, DPR 2, software rendering, no GPU)
- **Draw time** per frame across the 483-frame recording: median **1.9 ms**, p95 **7.2 ms**, max 14.9 ms. This covers script and canvas work only.
- **Page errors:** none in any run.
- **Shoulder coverage** across the recording:
  - Measured as the share of the outer 25% band, from below the header to just under the hill line, covered by scenery bounding boxes.
  - Minimum: left 67%, right 58%.
  - The better bank never dropped below **79%**, so both banks were never clear at once.
  - This is bounding boxes, not painted pixels, so it reads high.
- **Scenery sprites:** pooled and recycled. Only pieces within about 0.7 rad below and 0.7 rad past the crest exist on screen; the rest are returned to the pool.

## Not measured
- Real frame rate on an iPhone. The 60 FPS target is unverified until it runs on a device.
- GPU compositing cost of clip-path and mix-blend on the sun overlay.
- Memory on device.
- Real iPhone safe-area insets; the preview lines are simulated.
- Touch fling feel on glass.

## Open points for Antonio's review
- Friends sometimes stand right beside the doghouse (the cardinal especially). It reads as "home", but it can be separated.
- At the start of some sections, an oak canopy in front partly hides the doghouse behind it.
- The side crown at 0.03 is barely noticeable, because the shoulders are covered. It is kept at 0 (flat), as before.
- The stronger roll (1.35) makes the crest band shorter; 1.2 is kept.
- Not done, as instructed: no new art generated, the road is untouched, the UI is not redesigned, and nothing outside the Backyard was changed.
