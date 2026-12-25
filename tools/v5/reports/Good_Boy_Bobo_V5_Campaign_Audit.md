# Good Boy Bobo V5 — Full Campaign Difficulty Audit (after Pass 12)

Test branch `campaign-v5`, not published. Independent run: 100 no-booster games per level, **seeds 2000–2099**, original bot, all 500 levels (50,000 games, 0 errors). Bot results are a balancing indicator, not a substitute for real-player testing.

## 1–4. Totals

| Measure | Result |
|---|---|
| Levels passing mechanical validation | **500 / 500** (779/779 rules tests; every opening board has zero matches, including 2×2, and a legal first move; every objective attainable; gates, keys, fences, portals, spread, deliveries and dispensers verified) |
| Below 70% | **14** |
| 70–85% | **145** |
| Above 85% | **341** |
| Campaign mean / median | 89.4% / 91% |

## 5. Average win rate per chapter (seeds 2000–2099)

| Ch | Chapter | Levels | Average | Lowest level | Under 70% |
|---|---|---|---|---|---|
| 1 | Backyard | 1–10 | 98.7% | L8 88% | 0 |
| 2 | Neighborhood | 11–20 | 92.0% | L14 67% | 1 |
| 3 | Vet Visit | 21–30 | 91.1% | L29 67% | 2 |
| 4 | Rainy Day | 31–40 | 89.9% | L33 67% | 1 |
| 5 | Grammy's House | 41–50 | 96.5% | L43 85% | 0 |
| 6 | Dog Park | 51–60 | 84.3% | L52 70% | 0 |
| 7 | Sunny Woods | 61–70 | 87.1% | L62 72% | 0 |
| 8 | Lakeside | 71–80 | 81.4% | L71 70% | 0 |
| 9 | Picnic Park | 81–90 | 87.6% | L87 76% | 0 |
| 10 | Beach Day | 91–100 | 84.3% | L97 72% | 0 |
| 11 | The Pet Store | 101–110 | 90.4% | L107 76% | 0 |
| 12 | Obstacle Course | 111–120 | 91.6% | L120 74% | 0 |
| 13 | Muddy Paws | 121–130 | 86.9% | L126 67% | 1 |
| 14 | Autumn Leaves | 131–140 | 86.2% | L133 67% | 1 |
| 15 | Hide and Seek | 141–150 | 91.3% | L141 71% | 0 |
| 16 | Cozy Night | 151–160 | 83.9% | L151 74% | 0 |
| 17 | Snow Day | 161–170 | 84.4% | L164 69% | 1 |
| 18 | Christmas Lights | 171–180 | 90.1% | L171 72% | 0 |
| 19 | Rambo's Birthday | 181–190 | 89.7% | L183 68% | 1 |
| 20 | Rambo's Favorite Day | 191–200 | 90.5% | L193 71% | 0 |
| 21 | Paint Day | 201–210 | 91.0% | L202 80% | 0 |
| 22 | Trash Day | 211–220 | 82.0% | L216 71% | 0 |
| 23 | Bath Time | 221–230 | 82.6% | L226 58% | 1 |
| 24 | Car Ride | 231–240 | 85.7% | L231 73% | 0 |
| 25 | Farmers Market | 241–250 | 91.7% | L247 78% | 0 |
| 26 | Camping Trip | 251–260 | 89.8% | L252 76% | 0 |
| 27 | Fireworks Night | 261–270 | 87.1% | L267 74% | 0 |
| 28 | Spring Garden | 271–280 | 89.6% | L276 68% | 1 |
| 29 | County Fair | 281–290 | 86.1% | L285 61% | 1 |
| 30 | Home Sweet Home | 291–300 | 93.7% | L292 78% | 0 |
| 31 | The Tattoo Shop | 301–310 | 87.4% | L303 76% | 0 |
| 32 | The Cat Next Door | 311–320 | 88.6% | L312 68% | 1 |
| 33 | Laundry Day | 321–330 | 87.3% | L323 74% | 0 |
| 34 | The Swimming Hole | 331–340 | 92.9% | L333 82% | 0 |
| 35 | Dinner Time | 341–350 | 92.5% | L344 75% | 0 |
| 36 | Sweet Tooth | 351–360 | 87.2% | L353 71% | 0 |
| 37 | The Mailman | 361–370 | 88.9% | L366 74% | 0 |
| 38 | Puppy School | 371–380 | 91.6% | L377 77% | 0 |
| 39 | Firefly Night | 381–390 | 89.1% | L388 72% | 0 |
| 40 | Moving Day | 391–400 | 89.7% | L396 74% | 0 |
| 41 | Puppy Love | 401–410 | 94.8% | L404 87% | 0 |
| 42 | Thunderstorm Night | 411–420 | 87.6% | L415 70% | 0 |
| 43 | Farm Visit | 421–430 | 90.9% | L421 80% | 0 |
| 44 | Ice Cream Truck | 431–440 | 91.9% | L432 77% | 0 |
| 45 | Rambo's Hero Day | 441–450 | 91.2% | L441 69% | 1 |
| 46 | Movie Night | 451–460 | 92.2% | L454 70% | 0 |
| 47 | Car Wash | 461–470 | 89.1% | L467 73% | 0 |
| 48 | Mountain Hike | 471–480 | 95.2% | L471 78% | 0 |
| 49 | Dog Show | 481–490 | 92.4% | L484 57% | 1 |
| 50 | Rambo's 500 Party | 491–500 | 92.3% | L498 76% | 0 |

## 6. Hardest remaining levels (all levels under 72%)

Seed-1000 column = the latest saved 1000-series run on the current configuration (200 runs for pass-adjusted levels, 100 for first-import results). "n/a" = the configuration changed in Pass 2, which has no saved run.

| Level | Moves | Seeds 2000 | Seeds 1000 | Average left in losses | Most-left cells [row,col] |
|---|---|---|---|---|---|
| L484 | 35 | 57% | 63.5% | toy_chest 0.0/1, paw_rosette 0.0/9, ice 1.4/19 | ice[6,7]x15 ice[5,7]x11 ice[0,0]x6 ice[0,7]x5 |
| L226 | 23 | 58% | 70% | ice 1.0/7, cushion 0.6/12 | ice[0,0]x23 ice[2,0]x18 cush[3,0]x17 cush[3,1]x3 |
| L285 | 31 | 61% | 72.5% | paw_rosette 0.1/4, party_balloons 0.0/4, mud 1.6/11 | mud[6,5]x22 mud[6,7]x15 mud[4,5]x11 mud[5,5]x6 |
| L14 | 29 | 67% | n/a | sealed_envelope 2.9/3, hydrant 0.1/3, cushion 0.2/3 | cush[7,1]x5 cush[7,3]x3 |
| L29 | 26 | 67% | n/a | ice 1.5/16, cushion 0.0/3 | ice[7,7]x26 ice[6,0]x10 ice[7,6]x6 ice[6,7]x3 |
| L33 | 24 | 67% | 72% | rain_boot 0.1/9, ice 1.4/10, cushion 0.4/2 | ice[7,0]x11 ice[7,1]x11 cush[7,5]x9 ice[5,2]x8 |
| L126 | 21 | 67% | 79% | mud_patch 0.0/1, soap_foam 0.0/3, mud 1.2/9 | mud[1,6]x10 mud[2,7]x7 mud[1,7]x7 mud[2,6]x5 |
| L133 | 38 | 67% | 74% | buried_ball 0.1/1, autumn_leaves 1.2/9, ice 0.5/12 | ice[0,1]x6 ice[1,2]x4 ice[3,4]x2 ice[6,7]x2 |
| L183 | 32 | 68% | 70% | cookie_jar 0.0/1, birthday_cupcake 0.0/8, ice 1.4/14 | ice[1,0]x12 ice[5,6]x8 ice[7,6]x8 ice[6,6]x4 |
| L276 | 30 | 68% | 70% | piece 0.0/11, ice 1.3/12, crate 0.0/6 | ice[4,0]x17 ice[5,7]x9 ice[4,7]x6 ice[6,6]x4 |
| L312 | 21 | 68% | 76% | bandana_hide 0.0/1, green_ring 0.7/4, cat_face 0.5/4 | ice[7,0]x24 ice[6,1]x16 ice[4,3]x9 ice[3,3]x9 |
| L25 | 19 | 69% | 68% | toy_chest 0.0/1, grooming_brush 0.8/3, piece 0.5/10 | mud[6,0]x31 mud[6,2]x24 mud[7,1]x24 mud[6,1]x21 |
| L164 | 32 | 69% | 70% | winter_mitten 0.1/7, green_ring 0.8/1, ice 0.6/13 | ice[3,0]x5 ice[4,5]x4 ice[6,0]x4 ice[4,4]x2 |
| L441 | 36 | 69% | 68% | rambo_bandana 0.0/8, ice 1.4/18, cushion 0.0/2 | ice[6,0]x10 ice[3,7]x6 ice[6,7]x5 ice[4,7]x5 |
| L52 | 22 | 70% | 70% | mud 1.3/10, crate 0.1/5 | mud[2,6]x16 mud[6,2]x13 mud[2,4]x4 mud[3,5]x2 |
| L71 | 25 | 70% | 74.5% | fishing_bobber 0.1/3, ice 1.3/14, crate 0.0/2 | ice[2,6]x18 ice[2,7]x14 ice[2,0]x2 ice[3,5]x2 |
| L167 | 31 | 70% | 75.5% | toy_chest 0.0/1, snowman_face 0.0/5, mud 1.6/11 | mud[7,6]x21 mud[5,7]x16 mud[5,6]x7 crate[0,1]x2 |
| L225 | 32 | 70% | 71.5% | bath_towel 0.0/3, soap_foam 0.0/3, ice 1.4/16 | ice[5,0]x18 ice[6,6]x7 ice[4,6]x3 ice[6,1]x3 |
| L227 | 31 | 70% | 72.5% | foam_bath 0.0/1, rubber_duck 0.0/6, ice 1.3/17 | ice[6,7]x14 ice[5,7]x9 ice[7,1]x9 ice[6,6]x2 |
| L415 | 23 | 70% | 74% | mud_patch 0.1/1, camping_lantern 0.2/4, cocoa_mug 1.0/3 | mud[0,0]x22 mud[7,7]x18 mud[7,6]x5 mud[5,4]x4 |
| L454 | 33 | 70% | 62% | concession_case 0.2/1, cinema_drink 0.0/7, mud 1.0/9 | mud[6,7]x27 crate[0,7]x18 crate[0,6]x12 crate[3,7]x10 |
| L55 | 20 | 71% | 77% | toy_chest 0.0/1, rambo_bandana 0.0/3, mud 1.1/13 | mud[7,7]x26 mud[1,0]x3 mud[0,1]x1 mud[5,4]x1 |
| L59 | 20 | 71% | 81% | piece 0.0/12, mud 1.2/11, cushion 0.6/5 | mud[7,6]x19 cush[7,0]x11 mud[7,1]x5 mud[7,2]x4 |
| L75 | 20 | 71% | 80% | lake_rowboat 0.0/1, green_ring 0.0/4, mud 1.5/10 | mud[6,1]x12 mud[7,1]x11 mud[7,2]x7 mud[6,2]x6 |
| L129 | 29 | 71% | 73.5% | rain_boot 0.0/4, mud 1.2/16, cushion 0.0/4 | mud[0,5]x11 mud[1,7]x8 mud[0,1]x6 mud[0,2]x4 |
| L141 | 33 | 71% | 76% | bandana_hide 0.0/1, acorn 0.0/8, ice 1.4/19 | ice[1,0]x10 ice[6,3]x7 ice[7,1]x5 ice[5,0]x5 |
| L190 | 28 | 71% | 84% | birthday_cupcake 1.2/9, celebration_gift 0.1/1, piece 0.0/16 | ice[4,5]x15 ice[7,2]x11 ice[6,0]x8 ice[3,6]x6 |
| L193 | 29 | 71% | 71.5% | doghouse 0.0/1, rambo_bandana 0.3/5, mud 0.9/7 | mud[7,0]x22 cush[6,6]x10 mud[5,5]x3 cush[4,6]x1 |
| L216 | 32 | 71% | 79% | recyclable_can 0.0/4, crumpled_paper 0.1/3, ice 1.1/8 | ice[2,4]x17 ice[6,0]x6 ice[4,2]x4 ice[4,5]x2 |
| L353 | 29 | 71% | 72% | cookie_jar 0.0/1, gummy 0.2/7, ice 1.1/15 | ice[3,0]x16 ice[3,7]x6 ice[3,6]x4 ice[2,1]x3 |

## 7. Consecutive difficulty spikes

- **No two consecutive levels are both under 70%.**
- One cluster of 3 consecutive levels under 75%: **L225–L227** (Bath Time: 70 / 58 / 70), all ice-led.
- 20 sharp single-level drops of 25+ points from the previous level (an easy level followed by a hard one):
  L13→L14 (100→67), L24→L25 (98→69), L28→L29 (100→67), L36→L37 (100→75), L51→L52 (100→70), L70→L71 (97→70), L128→L129 (100→71), L140→L141 (98→71), L150→L151 (100→74), L166→L167 (100→70), L182→L183 (100→68), L189→L190 (100→71), L192→L193 (99→71), L224→L225 (96→70), L275→L276 (100→68), L284→L285 (99→61), L352→L353 (96→71), L440→L441 (99→69), L453→L454 (98→70), L483→L484 (99→57)

## 8. Consistently exceptional difficulty across both seed groups

- Under 70% in **both** seed groups: L25 (69% / 68%), L441 (69% / 68%), L484 (57% / 63.5%).
- No level is under 60% in both groups.
- L484 is the only level under 65% in both groups (57% / 63.5%): ice on the right edge, [6,7] and [5,7].
- Seed disagreement of 20+ points: none on current configurations. L32 was 42% in the old run, but that run predates its Pass 2 change; it now wins 87%.

## Notes

- L14 (67%) wins often, but in its losses the sealed envelopes are almost untouched (2.9 of 3 left). The envelope contract may be harder to trigger than intended.
- L226 (58%, previously 70%) and L285 (61%, previously 72.5%) dropped most between seed groups, so they are seed-sensitive.
- Ice on the edge columns remains the most common final bottleneck across the hardest levels.
