// Every picture the board and HUD can show for a level, by name. Used by the game at runtime and by the asset
// tool at build time, so the shipped asset list is exactly what the 500 levels can draw.
export const TOK = ['red_ball', 'blue_rope', 'green_tennis', 'gold_paw', 'purple_bone'];
export const V = (n) => 'a/v5/' + n + '.webp', O = (n) => 'a/v5/optb2/' + n + '.png', C = (n) => 'a/v5/optc/' + n + '.png';
export function pieceArt(p, lv) {
  if (p.carrot) return V((lv && lv.payloadImg) || p.payload || 'exit_marker_ready');
  if (p.sp === 'row' || p.sp === 'col') return V(TOK[p.dc] + (p.sp === 'row' ? '_row_blast' : '_column_blast'));
  if (p.sp) return C({ bomb: 'bomb', rainbow: 'rainbow_ball', flyer: 'flyer' }[p.sp]);
  return V(TOK[p.t]);
}
export const blockArt = (b) => b.k === 'crate' ? V(b.hp < 2 || b.dmg ? 'crate_damaged' : 'crate_intact') : b.k === 'dirt' ? V('treat_blocker') : b.k === 'cushion' ? V('pilot_cushion_' + (b.hp >= 3 ? 'full' : b.hp === 2 ? 'compressed' : 'worn')) : null;
export const objArt = (o, stage) => V(o.tok + '_' + o.states[Math.min(stage, o.states.length - 1)]);
export const mudArt = (f) => O(f.nuis ? 'mud_spread' : f.hp >= 2 ? 'mud_goal_full' : 'mud_goal_partial');
export const goalArt = (g) => V(g.img ? g.img : g.k === 'piece' ? TOK[g.t] : g.k === 'cushion' ? 'pilot_cushion_full' : g.k === 'mud' ? 'pilot_mud_floor_full' : g.k === 'crate' ? 'crate_intact' : g.k === 'ice' ? 'ice_overlay_intact' : g.k === 'dirt' ? 'treat_blocker' : g.k === 'tied' ? 'leash_tangled' : g.k === 'obj' ? (g.tok === 'buried_ball' ? 'buried_ball_revealed' : 'toy_chest_open') : 'red_ball');
export const bgArt = (lv) => 'a/bg15/' + (lv.bg || 'Backyard_Turquoise') + '.webp';

// everything one level can draw, from its data alone (no game state needed)
export function levelArt(lv) {
  const s = new Set();
  TOK.forEach((t) => { s.add(V(t)); s.add(V(t + '_row_blast')); s.add(V(t + '_column_blast')); });
  ['bomb', 'rainbow_ball', 'flyer'].forEach((n) => s.add(C(n)));
  const rows = lv.rows.join(''), grid = (lv.grid || []).join('');
  if (/[a-e]/.test(grid) || rows.includes('T') || lv.goals.some((g) => g.k === 'tied')) s.add(V('leash_tangled'));
  if (/[CD]/.test(rows) || (lv.crateDmg || []).length) { s.add(V('crate_intact')); s.add(V('crate_damaged')); }
  if (/[SL]/.test(rows)) s.add(V('treat_blocker'));
  if (/[Uuv]/.test(rows)) ['full', 'compressed', 'worn'].forEach((x) => s.add(V('pilot_cushion_' + x)));
  if ((lv.floor || []).length) { s.add(O('mud_goal_full')); s.add(O('mud_goal_partial')); }
  if ((lv.spread || []).length) { s.add(O('mud_spread')); s.add(O('mud_spread_source_marker')); }
  if ((lv.ice || []).length) { s.add(V('ice_overlay_intact')); s.add(V('ice_overlay_cracked')); }
  if ((lv.keys || []).length) { s.add(V(lv.keyImg || 'dog_tag_ready')); s.add(O('key_corner_accent_gold')); }
  (lv.objs || []).forEach(([tok, , , , , , states]) => states.forEach((st) => s.add(V(tok + '_' + st))));
  if (rows.includes('K') || grid.includes('K')) s.add(V(lv.payloadImg || lv.payload || 'exit_marker_ready'));
  if ((lv.regions || []).length) { s.add(O('gate_glass_tile')); s.add(V('padlock_locked')); s.add(V('padlock_unlocked')); }
  if ((lv.fences || []).length) ['fence_rail_horizontal', 'fence_rail_vertical', 'fence_post'].forEach((n) => s.add(O(n)));
  if ((lv.portals || []).length) ['portal_purple_entrance', 'portal_purple_exit', 'portal_teal_entrance', 'portal_teal_exit'].forEach((n) => s.add(O(n)));
  if ((lv.dispensers || []).length) s.add(O('dispenser_device_mini'));
  if ((lv.launchers || []).length) s.add(O('launcher_device_mini'));
  if (lv.pathCells) { s.add(O('delivery_lane_marker')); s.add(O('delivery_exit_marker')); }
  lv.goals.forEach((g) => s.add(goalArt(g)));
  return [...s];
}
