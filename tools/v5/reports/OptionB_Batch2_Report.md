# Good Boy Bobo V5 — Option B Batch 2 (gameplay marker art) — test branch report

- Branch: `campaign-v5` (test only, nothing published, main untouched).
- Baseline: e11c800, Batch 1, 788/788.
- Checkpoint branch: `campaign-v5-optionB-batch2-checkpoint`.

## What was installed

- **Asset files:** the 22 marker PNGs are installed byte-identical to the package SHA256SUMS, in `a/v5/optb2/`. The two portal pulses (Batch 3) are not wired.
- **Commits:** one commit per group: portals, delivery, gates, fill, fences, mud, then devices and keys. Follow-ups:
  - a cache-bust of `campaign_v5.js` (?v=3);
  - the rules-suite DOM fix for the navy digits;
  - the next-blast preview placement;
  - the gate badge pointer.
- **Reused live assets:**
  - `pilot_gate_count_badge` and `padlock_locked/unlocked`;
  - white painted gate digits;
  - the level fuel-toy sprite;
  - `house_key_ready` / `dog_tag_ready`;
  - the striped-toy next-blast preview;
  - the house navy digits (`bovo11/rd/shop3/numbers/navy_0-9`).

## Results (fresh runs)

- **Rules suite:** 788/788.
- **Opening boards:** 500/500 pass (no ready-made match, a legal move exists, goals load). All 500 boards are identical to before Batch 2 under the same seeds.
- **Campaign data:** levels JSON, BOUNDS, V5CH and VPAL are byte-identical to before Batch 2.
- **Geometry:** 86 levels × 2 phone sizes (172 pairs) compared before and after. There are zero differences in board rect, tile rect, board canvases, active mask, booster position, or toy rectangles.
- **Gates:** all 79 gates were checked on both sizes.
  - No badge clipping, no overlap with the top area or the booster bar, and no badge-to-badge overlap.
  - Every gate shows the rim and glass, and the old canvas glass is gone.
  - Two-gate levels: every badge is nearer its own gate.
- **Fences:** all 56 fence levels were checked on both sizes (178 edges, 266 posts per size).
  - Rails equal edges, posts equal unique vertices, and every post is centred on its vertex.
  - Nothing is off screen, and no old fence sprites remain.
- **Delivery:** on all 20 delivery levels, chevrons equal live payloads (L14 has 3). Lane cues appear on route cells only.

## Open items for review (not silently worked around)

1. **Navy "/" glyph missing.**
   - The device counter plaque (n/3, n/4) needs a navy slash. The runtime navy set has 0–9 only.
   - The plaque is installed in the repo but not shown. The existing live white counter stays.
2. **SE delivery exit tray.**
   - Under the SE board there is only 0.2 cell before the booster bar, and the tray needs 0.27.
   - So on SE the Batch 1 exit marker stays for every row-7 exit. Tall shows the tray.
   - L334 (exit [4,1]) has an active cell below the exit, so it keeps the Batch 1 marker on both sizes.
3. **Dispenser on SE.**
   - At the specified 0.64-cell canvas, the top of the dome tucks under the doghouse ledge on SE (about 4 pt; Tall is clear).
   - The next-blast preview was moved beside the dome's middle so it stays visible.
   - Launchers (0.56 cell) fit on both sizes.
4. **L327 interior dispensers.** The dispensers at [5,4] and [5,5] have active cells above them. Their minis cover the toys above, and the two counters crowd each other. No per-level exception was made.
5. **Gate badge pointer.**
   - The pointer is used only where the badge sits beside its gate with a gap (6–9 pt).
   - That applies to 10 gates on Tall and 16 on SE, for example L36, L46 and L260.
   - At the specified 0.25 cell, the tip shows the direction but does not fully reach the rim.
6. **Gate rim.** The rim reads as a thin gold line (cap 0.20 cell; the painted rail is about 13/64 of the cap). This matches the "same thin rim" reference.

## Clips (real gameplay, normal speed, Tall)

| Clip | What it shows |
|---|---|
| portals_L496 | Toys passing through both portal pairs |
| delivery_L465 | Payload chevron moving with the ring. Delivery was not completed in the 10 recorded moves |
| gate_L390 | Counter 12 → 9 → 6 → unlock; rim and glass leave together |
| fill_L347 | Plaque counts down; cookie jar completes |
| dispenser_L455 | 0/3 → 3/3, release |
| launcher_L479 | Counter progression and shot |
| key_L410 | Key collected; gate opens |
| mud_L454 | Goal mud full → partial → clear |
| spread_L081 | Nuisance spread appears; source marker |

## Final corrections (Dec 25 evening)

1. **Navy slash and device counters.**
   - `navy_slash.png` is installed byte-identical at `bovo11/rd/shop3/numbers/`.
   - Every dispenser and launcher now shows the cream plaque with a live navy n/3 or n/4. The old white counter is retired.
2. **Dispensers and launchers on SE.**
   - On layouts where the doghouse art sits above the board (SE), row-0 devices scale uniformly so their top stays at least 2 pt below the painted ledge.
   - Launchers are included because they had the same partial overlap.
   - Tall sizes are unchanged.
3. **Exit marker.** The compact Batch 1 exit marker is kept on SE bottom exits and on interior exits (L334). The tray shows wherever it fits (Tall, and L382 on both sizes).
4. **Interior devices (L327).** These now use compact indicators: device in its own cell's top-left corner, plaque top-right, next-blast preview bottom-left. They no longer cover the toys above or each other's counters.
5. **Gate badges.**
   - Side spots now use the badge's true extent and sit 0.03 cell from the gate.
   - All 79 gates on both sizes are within 2 pt of their own gate, so the pointer is no longer triggered anywhere. It stays available up to 0.30 cell.
   - The audit is clean: no clipping, no overlap with the top area or boosters, and no badge overlaps.
6. **Verified.**
   - Rules: 788/788.
   - Opening boards: 500/500, identical to before Batch 2.
   - Levels data: unchanged.
   - Clips:
     - Successful deliveries on L356 (Tall and SE), each credited exactly once.
     - Dispenser 0/3 → 1/3 → 2/3 → release → 0/3 on SE.
     - Launcher n/4.
     - L327 compact counters.
