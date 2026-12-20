GOOD BOY BOBO — APPROVED POP-UP LAYERS

Six folders, sourced directly from the six 1122 x 1402 RGBA pictures in
the user's Popups Approved.zip. No character or typography redesign.

Production assets: numbered transparent PNG files only.
Use each at full common canvas size, origin (0,0), exactly one scale factor
for the whole pop-up, in the order listed in Layer_Order.json.
Draw the panel first, followed by the listed artwork. Because the source
images already contain transparency, the space outside the pop-up is
transparent; dim the actual game behind the assembled pop-up at runtime.

Live_Number_Slots.json contains pixel-coordinate placement guides for
the game's existing painted digit assets. Draw numbers at runtime.
Ready: title is Level; number is live. Moves pill retains painted Moves.
Out of Moves: +5 Moves is a fixed painted button label; price is live.
Level Clear: the fixed plus and bones word are separate; amount is live.
No Lives Left: timer and price are live.
Get a Booster: both quantity displays and price are live.
The price bone icons are independent sprites. Music and Sound rows and
their original ON switches are independent; use the previously approved
OFF artwork when switches are off. Paused and Get a Booster have no Rambo
in the approved references and no new Rambo is added.

Proofs (do not ship as sprites):
Approved_Reference.png is the unmodified approved reference.
Stacked_Preview_No_Live_Numbers.png is the actual production-layer stack
without live numbers.
Stacked_Preview_With_Sample_Numbers.png adds the original sample digits
for visual checking only. No numeric proof images are used in production.

Important: the source pop-ups are flattened images, not authored layer
files. Visible character, lettering, button and icon artwork is extracted
from these originals, but hidden card surfaces, button count/price slots
and the small frame segments behind the characters and close button are
reconstructed from neighboring colors and shading. There are small edge
and shading differences; the reassembly is not a pixel-exact reconstruction.
The previews are art composites, not a test of the live game engine.
