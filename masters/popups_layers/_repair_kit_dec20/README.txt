GOOD BOY BOBO — POP-UP ART REPAIR + TWO NEW POP-UPS
This is an additive repair kit for the existing six-popup layered package.
All repaired panel and button surfaces were freshly painted, not patched
from the previous flattened artwork. Use only the numbered production PNGs
as game sprites; preview files are for visual review only.

All full-position sprites: 1122 x 1402 transparent PNG, origin (0,0).
Render untrimmed assets at one shared uniform scale.
The navy digits are the exception: each is a 320 x 320 glyph cell,
300 px visible height, to be composed and scaled dynamically.

REPLACEMENT MAP (use these files instead of the indicated old layers):
01_Panels / 01_Ready_Panel.png     -> 01_Ready/01_Panel.png
01_Panels / 02_Paused_Panel.png    -> 02_Paused/01_Panel.png
01_Panels / 03_Level_Clear_Panel.png -> 03_Level_Clear/01_Panel.png
01_Panels / 04_Out_of_Moves_Panel.png -> 04_Out_of_Moves/01_Panel.png
01_Panels / 05_No_Lives_Panel.png  -> 05_No_Lives/01_Panel.png
01_Panels / 06_Get_Booster_Panel.png -> 06_Get_Booster/01_Panel.png
02_Refill_Lives / 06_Button_Refill_Lives.png -> 05_No_Lives/06_Button_Refill_Lives.png
03_Buy / 07_Button_BUY.png -> 06_Get_Booster/07_Button_BUY.png
03_Buy / 08_Price_Bone_Icon_Adjusted.png -> 06_Get_Booster/08_Price_Bone_Icon.png
04_Extra_Moves / 08_Button_Extra_Moves_Blank.png -> 04_Out_of_Moves/08_Button_Plus_5_Moves.png
05_Ready_Moves_Pill / 07_Moves_Pill.png -> 01_Ready/07_Moves_Pill.png

New dynamic pieces:
06_Moves_Word: render over the blank Extra Moves button. Add the shared
painted white plus and move count before the Moves word.
07_Navy_Numbers: use only these navy glyphs for the Ready yellow pill;
they retain the approved solid navy style. Use shared white painted numbers
in white-number slots and the yellow painted numbers for the timer.
08_Booster_Cards: replace the Paw Tap card with the matching alternate.
09_Booster_Words: replace the Paw Taps word piece with the same booster name.
Quantities remain live both in the small badge and in the Get [count] label.
10_Empty_Stars: use the corresponding empty star for each unearned star spot.
11_OFF_Switches: replace each switch at runtime with the corresponding ON/OFF art.

Optional additional repairs:
03_Extra_Continue_Fix: fresh CONTINUE button replacement, included because
the supplied issue photo also illustrated the Continue cutout.
01_Extra_Rambo_Edge_Cleanup: the same approved Rambo faces and poses, with
only detached fragments of the old card removed. Replace the corresponding
03_Rambo.png in Ready, Level Clear, and Out of Moves if desired.
These are original approved mascot silhouettes, not repainted faces.

12_So_Close and 13_Need_More_Bones: complete independent new pop-up layer
sets with ordered layer manifest and previews. These reuse the approved
Rambo poses so the character stays consistent. The -1 Life label is fixed.
Need More Bones live values stay empty in all production art.
Draw the corresponding existing game screen under the pop-up and dim it.

Placement: the six replacement panels and fixed buttons are fitted to the
same bounding boxes as the old layers. Since the pieces were painted fresh,
the internal bevels, contours, lettering spacing and shading are recreated,
not pixel-identical. The sheet assets have been resampled to the full game
canvas. The BUY price bone is supplied slightly lower so the new label
does not overlap the live price; use the updated price box in
Updated_Live_Slots.json. All other previously supplied count positions can
be used as before; check fit for large numbers in the live app.
The two new pop-up compositions are design previews pending approval.
Use actual gameplay to validate scaling, touch targets and number fitting.
Do not use preview images as sprites or baked UI.
