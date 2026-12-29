// Share the same phone copy between the board, HUD and Ready.
const v5PhoneArt = new Set(['sandwich_ready','milk_jug_ready','pilot_gate_count_badge','crate_intact','crate_damaged','pilot_cushion_full','cookie_jar_empty','birthday_cupcake_ready','food_bowl_empty','red_ball_row_blast','gold_paw_column_blast']);
function v5GoalAsset(name) {
  if (name.startsWith('v5/') && v5PhoneArt.has(name.slice(3))) return 'bovo11/rd/phone4/' + name.slice(3) + '.webp';
  if (name === 'v5/rain_umbrella_ready' || name === 'v5/rain_boot_ready') return 'bovo11/rd/phone3/game/' + name.slice(3) + '.webp';
  return name === 'v5/mud_patch_covered' ? 'bovo11/rd/phone2/game/mud_patch_covered.webp' : 'a/' + name + '.webp';
}
(function () {
  'use strict';
  const TOK = ['red_ball', 'blue_rope', 'green_tennis', 'gold_paw', 'purple_bone'];
  const PCOLP = ['#e2352f', '#2d7fe0', '#9ccc2e', '#f2b51b', '#8a55d6'];
  const A = 'a/v5/';
  function objectArt(o) {
    const name = o.tok + '_' + o.states[o.stage];
    return v5GoalAsset('v5/' + name).slice(0, -5);
  }
  // V5 chapters 1-50 from ChatGPT's chapter_index.json + background_mapping.json (actual number, name and background; no wrapping)
  const V5CH = [
    { n: 'Backyard', bg: 'Backyard_Turquoise', first: 1, last: 10 },
    { n: 'Neighborhood', bg: 'Neighborhood_Blue', first: 11, last: 20 },
    { n: 'Vet Visit', bg: 'Vet_Visit_Sea_Glass', first: 21, last: 30 },
    { n: 'Rainy Day', bg: 'Rainy_Day_Blue', first: 31, last: 40 },
    { n: "Grammy's House", bg: 'Grammys_House_Terracotta', first: 41, last: 50 },
    { n: 'Dog Park', bg: 'Dog_Park_Sage', first: 51, last: 60 },
    { n: 'Sunny Woods', bg: 'Sunny_Woods_Green', first: 61, last: 70 },
    { n: 'Lakeside', bg: 'Lakeside_Teal', first: 71, last: 80 },
    { n: 'Picnic Park', bg: 'Picnic_Peach', first: 81, last: 90 },
    { n: 'Beach Day', bg: 'Beach_Gold', first: 91, last: 100 },
    { n: 'The Pet Store', bg: 'Toy_Shop_Gold', first: 101, last: 110 },
    { n: 'Obstacle Course', bg: 'Dog_Park_Sage', first: 111, last: 120 },
    { n: 'Muddy Paws', bg: 'Rainy_Day_Blue', first: 121, last: 130 },
    { n: 'Autumn Leaves', bg: 'Autumn_Terracotta', first: 131, last: 140 },
    { n: 'Hide and Seek', bg: 'Sunny_Woods_Green', first: 141, last: 150 },
    { n: 'Cozy Night', bg: 'Nighttime_Indigo', first: 151, last: 160 },
    { n: 'Snow Day', bg: 'Winter_Ice_Blue', first: 161, last: 170 },
    { n: 'Christmas Lights', bg: 'Winter_Ice_Blue', first: 171, last: 180 },
    { n: "Rambo's Birthday", bg: 'Picnic_Peach', first: 181, last: 190 },
    { n: "Rambo's Favorite Day", bg: 'Backyard_Turquoise', first: 191, last: 200 },
    { n: 'Paint Day', bg: 'Picnic_Peach', first: 201, last: 210 },
    { n: 'Trash Day', bg: 'Neighborhood_Blue', first: 211, last: 220 },
    { n: 'Bath Time', bg: 'Bath_Time_Mint', first: 221, last: 230 },
    { n: 'Car Ride', bg: 'Neighborhood_Blue', first: 231, last: 240 },
    { n: 'Farmers Market', bg: 'Grammys_House_Terracotta', first: 241, last: 250 },
    { n: 'Camping Trip', bg: 'Sunny_Woods_Green', first: 251, last: 260 },
    { n: 'Fireworks Night', bg: 'Nighttime_Indigo', first: 261, last: 270 },
    { n: 'Spring Garden', bg: 'Backyard_Turquoise', first: 271, last: 280 },
    { n: 'County Fair', bg: 'Toy_Shop_Gold', first: 281, last: 290 },
    { n: 'Home Sweet Home', bg: 'Grammys_House_Terracotta', first: 291, last: 300 },
    { n: 'The Tattoo Shop', bg: 'Neighborhood_Blue', first: 301, last: 310 },
    { n: 'The Cat Next Door', bg: 'Neighborhood_Blue', first: 311, last: 320 },
    { n: 'Laundry Day', bg: 'Grammys_House_Terracotta', first: 321, last: 330 },
    { n: 'The Swimming Hole', bg: 'Lakeside_Teal', first: 331, last: 340 },
    { n: 'Dinner Time', bg: 'Grammys_House_Terracotta', first: 341, last: 350 },
    { n: 'Sweet Tooth', bg: 'Toy_Shop_Gold', first: 351, last: 360 },
    { n: 'The Mailman', bg: 'Neighborhood_Blue', first: 361, last: 370 },
    { n: 'Puppy School', bg: 'Dog_Park_Sage', first: 371, last: 380 },
    { n: 'Firefly Night', bg: 'Nighttime_Indigo', first: 381, last: 390 },
    { n: 'Moving Day', bg: 'Neighborhood_Blue', first: 391, last: 400 },
    { n: 'Puppy Love', bg: 'Dog_Park_Sage', first: 401, last: 410 },
    { n: 'Thunderstorm Night', bg: 'Rainy_Day_Blue', first: 411, last: 420 },
    { n: 'Farm Visit', bg: 'Sunny_Woods_Green', first: 421, last: 430 },
    { n: 'Ice Cream Truck', bg: 'Beach_Gold', first: 431, last: 440 },
    { n: "Rambo's Hero Day", bg: 'Dog_Park_Sage', first: 441, last: 450 },
    { n: 'Movie Night', bg: 'Nighttime_Indigo', first: 451, last: 460 },
    { n: 'Car Wash', bg: 'Bath_Time_Mint', first: 461, last: 470 },
    { n: 'Mountain Hike', bg: 'Sunny_Woods_Green', first: 471, last: 480 },
    { n: 'Dog Show', bg: 'Dog_Park_Sage', first: 481, last: 490 },
    { n: "Rambo's 500 Party", bg: 'Backyard_Turquoise', first: 491, last: 500 },
  ];
  const P = (window.GBPILOT = {
    v5: true,
    chapter: (ci) => {
      const c = V5CH[ci];
      return c ? { n: c.n, bg: 'a/bg15/' + c.bg + '.webp' } : null;
    },
    levels: V5_LEVELS,
    TOK,
    // ---- before gravity: finished 2x2 objects leave, unlocked regions open (after the wave that earned them)
    async preGravity() {
      const S = window.S_();
      if (!S) return;
      if (S.rel && S.rel.length) {
        const L = S.rel.splice(0);
        if (!window.FAST_()) await new Promise((r) => setTimeout(r, 420));
        L.forEach((o) => {
          P.objRemove(o);
          o.cells.forEach((c) => {
            c.b = null;
          });
        });
      }
      if (S.unlockQ && S.unlockQ.length) {
        const Q = S.unlockQ.splice(0);
        for (const R of Q) {
          R.open = true;
          R.cells.forEach((c) => {
            c.b = c.b && c.b.k == 'lock' ? c.b.under : c.b;
          });
          P.regionOpen(R);
        }
        if (!window.FAST_()) await new Promise((r) => setTimeout(r, 350));
      }
    },
    // ---- drawing
    floorDraw(cell) {
      if (!cell.fl) return;
      let el = cell.fl.el;
      const S = window.S_();
      if (cell.fl.hp <= 0) {
        if (el) {
          el.classList.add('wipe');
          setTimeout(() => el.remove(), 380);
          cell.fl.el = null;
        }
        return;
      }
      if (!el) {
        el = document.createElement('img');
        el.className = 'mudf';
        cell.fl.el = el;
        document.getElementById('tiles').appendChild(el);
        el.style.cssText += `left:${cell.c * CS_()}px;top:${cell.r * CS_()}px;width:${CS_()}px;height:${CS_()}px`;
      }
      el.src =
        A +
        'optb2/' +
        (cell.fl.nuis ? 'mud_spread' : cell.fl.hp >= 2 ? 'mud_goal_full' : 'mud_goal_partial') +
        '.png';
    },
    objDraw(o) {
      const el = document.createElement('div');
      el.className = 'pc pobj';
      const cs = CS_();
      el.style.width = o.w * cs + 'px';
      el.style.height = o.h * cs + 'px';
      el.innerHTML = `<img src="${objectArt(o)}.webp">`;
      o.el = el;
      document.getElementById('pcs').appendChild(el);
      el.style.transform = `translate(${o.c * cs}px,${o.r * cs}px)`;
    },
    objStage(o) {
      if (!o.el) return;
      o.el.querySelector('img').src = objectArt(o) + '.webp';
      if (!window.FAST_()) {
        o.el.classList.remove('hit');
        void o.el.offsetWidth;
        o.el.classList.add('hit');
      }
    },
    objRemove(o) {
      const el = o.el;
      if (!el) return;
      o.el = null;
      if (window.FAST_()) {
        el.remove();
        return;
      }
      el.classList.add('gone');
      setTimeout(() => el.remove(), 360);
    },
    regionDraw(R) {
      const cs = CS_(),
        box = document.createElement('div');
      box.className = 'plock';
      const rs = R.cells.map((c) => c.r),
        cl = R.cells.map((c) => c.c);
      const r0 = Math.min(...rs),
        c0 = Math.min(...cl),
        m = Math.ceil(cs * 0.05);
      const cols = Math.max(...cl) - c0 + 1;
      box.style.cssText = `left:${c0 * cs - m}px;top:${r0 * cs - m}px;width:${cols * cs + 2 * m}px;height:${(Math.max(...rs) - r0 + 1) * cs + 2 * m}px`;
      gateArt(box, R, cs, m);
      const sp = badgeSpot(R, cs),
        bw = 1.42 * cs * sp.sc,
        bh = 0.61 * cs * sp.sc,
        pk = 0.49 * cs * sp.sc,
        ox = c0 * cs - m,
        oy = r0 * cs - m,
        cx = sp.x * cs - ox + 0.18 * cs * sp.sc,
        cy = sp.y * cs - oy;
      R.badgeCost = sp.cost;
      R.badgeScale = sp.sc;
      R.badgeMeas = sp.meas;
      R.place = () => {
        const q = badgeSpot(R, cs);
        R.badgeMeas = q.meas;
        R.badgeCost = q.cost;
        R.badgeScale = q.sc;
        const g = box.querySelector('.pl-goal'),
          l = box.querySelector('.pl-lock');
        if (!g || !l) return;
        const bw = 1.42 * cs * q.sc,
          bh = 0.61 * cs * q.sc,
          pk = 0.49 * cs * q.sc,
          cx = q.x * cs - ox + 0.18 * cs * q.sc,
          cy = q.y * cs - oy;
        Object.assign(g.style, {
          width: bw + 'px',
          height: bh + 'px',
          left: cx + 'px',
          top: cy - bh / 2 + 'px',
        });
        const ic = g.querySelector('.ic'),
          nm = g.querySelector('.num');
        if (ic) Object.assign(ic.style, { width: bh * 0.78 + 'px', height: bh * 0.78 + 'px' });
        if (nm) {
          nm.style.width = bw * 0.42 + 'px';
          nm.style.height = bh * 0.62 + 'px';
          nm.textContent = '';
          P.regionCount(R);
        }
        Object.assign(l.style, {
          width: pk + 'px',
          height: pk + 'px',
          left: cx - bw / 2 - 0.07 * cs * q.sc + 'px',
          top: cy - pk / 2 - 0.04 * cs * q.sc + 'px',
        });
        badgeClamp(box);
        // gate badge pointer (Option B Batch 2): only when the badge sits beside its gate with a visible gap; broad edge tucked behind the badge /
        // padlock edge, tip toward the gate rim, 0.25 cell, uniform scale, no hitbox. Badges touching or straddling their gate get none.
        let pt = box.querySelector('.pl-ptr');
        const gx1 = g.offsetLeft + bw / 2,
          lx0 = l.offsetLeft - pk / 2,
          rimL = m,
          rimR = m + (Math.max(...R.cells.map((c) => c.c)) - Math.min(...R.cells.map((c) => c.c)) + 1) * cs;
        const gapL = rimL - gx1,
          gapR = lx0 - rimR,
          gp = Math.max(gapL, gapR),
          PW = (gp > 0.15 * cs ? 0.3 : 0.25) * cs,
          PH = PW / 2,
          tuck = 0.03 * cs;
        let side = 0;
        if (gapL > 0.08 * cs) side = 1;
        else if (gapR > 0.08 * cs) side = -1;
        if (!side) {
          if (pt) pt.remove();
        } else {
          if (!pt) {
            pt = document.createElement('img');
            pt.className = 'pl-ptr';
            pt.alt = '';
            pt.src = A + 'optb2/gate_badge_pointer.png';
            box.insertBefore(pt, g);
          }
          const vx = side > 0 ? gx1 + PH / 2 - tuck : lx0 - PH / 2 + tuck;
          Object.assign(pt.style, {
            position: 'absolute',
            pointerEvents: 'none',
            width: PW + 'px',
            height: PH + 'px',
            left: vx - PW / 2 + 'px',
            top: cy - PH / 2 + 'px',
            transform: `rotate(${side > 0 ? -90 : 90}deg)`,
          });
          R.badgePtr = side;
        }
      };
      box.insertAdjacentHTML(
        'beforeend',
        `<div class="pl-goal" style="width:${bw}px;height:${bh}px;left:${cx}px;top:${cy - bh / 2}px"><img class="cap" src="${v5GoalAsset('v5/pilot_gate_count_badge')}"><img class="ic" src="${A + TOK[R.t]}.webp" style="width:${bh * 0.78}px;height:${bh * 0.78}px"><span class="num" style="width:${bw * 0.42}px;height:${bh * 0.62}px"></span></div><img class="pl-lock" src="${A}padlock_locked.webp" style="width:${pk}px;height:${pk}px;left:${cx - bw / 2 - 0.07 * cs * sp.sc}px;top:${cy - pk / 2 - 0.04 * cs * sp.sc}px">`,
      );
      R.el = box;
      ovLayer('v5gate', 5).appendChild(box);
      P.regionCount(R);
      badgeClamp(box);
      R.place();
    },
    regionCount(R) {
      if (!R.el) return;
      const n = R.el.querySelector('.num');
      if (!n) return;
      const w = parseFloat(n.style.width),
        h = parseFloat(n.style.height);
      if (!(window.G3 && G3.pr && G3.pr(n, String(R.left), 'white', w, h, 1))) n.textContent = R.left;
    },
    regionOpen(R) {
      const el = R.el;
      if (!el) return;
      R.el = null;
      try {
        if (fx3on()) {
          const lk = el.querySelector('.pl-lock'),
            bd = document.getElementById('board');
          if (lk && bd) {
            const a = lk.getBoundingClientRect(),
              b = bd.getBoundingClientRect(),
              k = b.width / (bd.offsetWidth || 1) || 1,
              cs = CS_(),
              w = cs * 0.72;
            fxSpr(
              ovLayer('v5fx3', 6),
              B3 + 'fx_gate_unlock_glint.png',
              (a.left + a.width / 2 - b.left) / k,
              (a.top + a.height / 2 - b.top) / k,
              w,
              w,
              [
                { transform: 'scale(.3) rotate(0deg)', opacity: 0 },
                { transform: 'scale(1) rotate(12deg)', opacity: 1, offset: 0.4 },
                { transform: 'scale(.85) rotate(24deg)', opacity: 0 },
              ],
              280,
            );
            R.glinted = (R.glinted || 0) + 1;
          }
        }
      } catch (e) {}
      if (window.FAST_()) {
        el.remove();
        return;
      }
      const lk = el.querySelector('.pl-lock');
      if (lk) lk.src = A + 'padlock_unlocked.webp';
      setTimeout(() => {
        el.classList.add('open');
        setTimeout(() => el.remove(), 220);
      }, 160);
    },
    pieceSrc(p) {
      if (p.carrot || (p.t < 0 && !(p.sp == 'row' || p.sp == 'col'))) return null;
      const t = p.sp ? p.dc : p.t;
      if (t == null || t < 0 || t > 4) return null;
      return v5GoalAsset('v5/' + TOK[t] + (p.sp == 'row' ? '_row_blast' : p.sp == 'col' ? '_column_blast' : ''));
    },
    goalSrc(g) {
      if (g.img) return 'v5/' + g.img;
      if (g.k == 'piece') return 'v5/' + TOK[g.t];
      if (g.k == 'cushion') return 'v5/pilot_cushion_full';
      if (g.k == 'mud') return 'v5/pilot_mud_floor_full';
      if (g.k == 'crate') return 'v5/crate_intact';
      if (g.k == 'obj') return 'v5/' + (g.tok == 'buried_ball' ? 'buried_ball_revealed' : 'toy_chest_open');
      return null;
    },
    PCOL: PCOLP,
    countGate(k, t) {
      const S = window.S_();
      if (k == 'piece' && S && S.regions)
        S.regions.forEach((R) => {
          if (!R.open && R.t == t && R.left > 0) {
            R.left--;
            P.regionCount(R);
            if (R.left == 0 && (!R.needKey || R.keyGot)) S.unlockQ.push(R);
          }
        });
    },
  });
  // small accessors (the engine's own variables live in the page's script scope)
  window.S_ = () => {
    try {
      return S;
    } catch (e) {
      return null;
    }
  };
  window.FAST_ = () => {
    try {
      return FAST;
    } catch (e) {
      return true;
    }
  };
  window.CS_ = () => {
    try {
      return CS;
    } catch (e) {
      return 64;
    }
  };
  const css = document.createElement('style');
  css.textContent = `
.mudf{position:absolute;object-fit:contain;pointer-events:none;transition:opacity .35s,transform .35s}
.mudf.wipe{opacity:0;transform:scale(1.15)}
.pc.pobj{display:flex;align-items:center;justify-content:center;z-index:2}.pc.pobj img{width:100%;height:100%;object-fit:contain}
.pc.pobj.hit{animation:pobjhit .32s}@keyframes pobjhit{40%{scale:1.07}}
.pc.pobj.gone{transition:opacity .35s,scale .35s;opacity:0;scale:1.18}
.plock{position:absolute;z-index:5;box-sizing:border-box;border:0;background:none;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:opacity .55s}
.plock{transition:opacity .18s}.plock.open{opacity:0}.pl-lock{position:absolute;transform:translateX(-50%);z-index:3;pointer-events:none}.plock.open .pl-goal{transform:translateX(-50%) scale(1.2)}
.pl-badge{position:relative;transition:transform .5s}.pl-badge>img.hatch{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
.pl-goal{position:absolute;transform:translateX(-50%);transition:transform .5s;z-index:2}
.pl-goal .cap{position:absolute;left:0;top:50%;width:100%;aspect-ratio:1;transform:translateY(-50%);object-fit:contain}
.pl-goal .ic{position:absolute;left:9%;top:50%;transform:translateY(-50%);object-fit:contain}
.pl-goal .num{position:absolute;right:16%;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;font:900 16px/1 system-ui;color:#fff}
`;
  document.head.appendChild(css);

  // ---- V5 mechanics from ChatGPT's ANSWERS (levels 11-50): ice overlay, keys, fill jars/bowls, fences, delivery path, dispensers, launchers.
  const BL = () => document.getElementById('board');
  function ovLayer(id, z) {
    let L = document.getElementById(id);
    if (!L) {
      L = document.createElement('div');
      L.id = id;
      L.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${z}`;
      BL().appendChild(L);
    }
    return L;
  }
  P.iceDraw = function (cell) {
    try {
      const ic = cell && cell.ice;
      if (ic && ic.el && ic._hp != null && ic.hp < ic._hp && fx3on()) {
        const cs = CS_(),
          w = cs * 1.3;
        fxSpr(
          ovLayer('v5fx3', 6),
          B3 + 'fx_ice_crack_shards.png',
          (cell.c + 0.5) * cs,
          (cell.r + 0.5) * cs,
          w,
          w,
          [
            { transform: 'scale(.55)', opacity: 1 },
            { transform: 'scale(1)', opacity: 1, offset: 0.45 },
            { transform: 'scale(1.12)', opacity: 0 },
          ],
          260,
        );
      }
      if (ic) ic._hp = ic.hp;
      iceDraw0(cell);
    } catch (e) {}
  };
  function iceDraw0(cell) {
    const cs = CS_();
    let el = cell.ice && cell.ice.el;
    if (!cell.ice) return;
    if (cell.ice.hp <= 0) {
      if (el) {
        el.classList.add('wipe');
        setTimeout(() => el.remove(), 300);
        cell.ice.el = null;
      }
      return;
    }
    if (!el) {
      el = document.createElement('img');
      el.className = 'v5ice';
      cell.ice.el = el;
      ovLayer('v5ov', 4).appendChild(el);
      el.style.cssText = `left:${cell.c * cs}px;top:${cell.r * cs}px;width:${cs}px;height:${cs}px`;
    }
    el.src = A + (cell.ice.hp >= 2 ? 'ice_overlay_intact' : 'ice_overlay_cracked') + '.webp';
  }
  P.keyGot = function (cell) {
    const S = window.S_();
    const k = cell.key;
    if (!k || k.got) return;
    k.got = true;
    if (S.lv && S.lv.keyGoal) goalHit('obj', S.lv.keyGoal, cell);
    const R = S.regions && S.regions[k.reg || 0];
    const el = k.el;
    if (el) {
      const lk = R && R.el && R.el.querySelector('.pl-lock');
      if (lk && !window.FAST_()) {
        const a = el.getBoundingClientRect(),
          b = lk.getBoundingClientRect(),
          z = a.width / el.offsetWidth || 1;
        el.style.transition = 'transform .45s cubic-bezier(.4,0,.2,1),opacity .45s';
        el.style.transform = `translate(${(b.left + b.width / 2 - a.left - a.width / 2) / z}px,${(b.top + b.height / 2 - a.top - a.height / 2) / z}px) scale(.6)`;
        el.style.opacity = '.2';
        setTimeout(() => el.remove(), 470);
      } else el.remove();
    }
    if (R) {
      R.keyGot = true;
      if (!R.open && R.left <= 0 && !S.unlockQ.includes(R)) S.unlockQ.push(R);
    }
  };
  function keyDraw(S) {
    const cs = CS_();
    S.cells.flat().forEach((cl) => {
      if (cl && cl.key && !cl.key.got && !cl.key.el) {
        const el = document.createElement('div');
        el.className = 'v5key';
        const ic = A + ((S.lv && S.lv.keyImg) || 'dog_tag_ready') + '.webp';
        el.style.cssText = `left:${cl.c * cs + cs * 0.6}px;top:${cl.r * cs}px;width:${cs * 0.4}px;height:${cs * 0.4}px`;
        el.innerHTML = `<img src="${A}optb2/key_corner_accent_gold.png" style="position:absolute;left:0;top:0;width:100%;height:100%"><img src="${ic}" style="position:absolute;left:${cs * 0.133}px;top:${cs * -0.003}px;width:${cs * 0.27}px;height:${cs * 0.27}px;object-fit:contain;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))">`;
        cl.key.el = el;
        ovLayer('v5ov', 4).appendChild(el);
      }
    });
  }
  // fill objects: every cleared fuel toy goes to ONE nearest unfinished jar/bowl (Manhattan to footprint; ties by anchor row,col)
  P.fuel = function (cell) {
    const S = window.S_();
    const L = (S.objs || []).filter((o) => o.mode === 'fill' && !o.done && o.fill < o.total);
    if (!L.length) return;
    const dist = (o) => Math.min(...o.cells.map((c) => Math.abs(c.r - cell.r) + Math.abs(c.c - cell.c)));
    L.sort((a, b) => dist(a) - dist(b) || a.r - b.r || a.c - b.c);
    const o = L[0];
    o.fill++;
    const st = o.fill >= o.total ? 2 : o.fill >= o.half ? 1 : 0;
    if (st !== o.stage) {
      o.stage = st;
      P.objStage(o);
    }
    fillBadge(o);
    if (o.fill >= o.total) {
      o.done = true;
      o.hp = 0;
      setTimeout(() => {}, 0);
      goalHit('obj', o.tok, o.cells[0]);
      S.rel.push(o);
    }
  };
  // fill counter (Option B Batch 2): cream plaque (256x112 canvas, whole canvas, never trimmed) at the existing badge footprint and
  // bottom-centre anchor; the level's own fuel-toy sprite in the left slot (x 43-109) and the live remaining count in the house navy
  // painted digits (shop3/numbers/navy_N, the runtime navy set) in the right slot (x 127-220).
  const NAVY = {
    '/': [62, 9, 196, 302],
    0: [25, 10, 269, 300],
    1: [39, 10, 242, 300],
    2: [31, 10, 257, 300],
    3: [35, 10, 249, 300],
    4: [17, 10, 286, 300],
    5: [28, 10, 264, 300],
    6: [27, 10, 265, 300],
    7: [24, 10, 272, 300],
    8: [24, 10, 271, 300],
    9: [27, 10, 266, 300],
  };
  function navyNum(el, txt, w, h) {
    const ch = [...String(txt)];
    if (ch.some((c) => !NAVY[c])) return false;
    el.innerHTML = '';
    const gap = 0.04,
      ws = ch.map((c) => NAVY[c][2] / NAVY[c][3]),
      units = ws.reduce((a, b) => a + b, 0) + gap * (ch.length - 1),
      k = Math.min(h, w / units);
    let x = (w - units * k) / 2;
    ch.forEach((c, i) => {
      const [rx, ry, rw, rh] = NAVY[c],
        gw = ws[i] * k,
        f = document.createElement('div');
      f.style.cssText = `position:absolute;overflow:hidden;left:${x}px;top:${(h - k) / 2}px;width:${gw}px;height:${k}px`;
      const im = document.createElement('img');
      im.alt = '';
      im.src = 'bovo11/rd/shop3/numbers/' + (c === '/' ? 'navy_slash.png' : 'navy_' + c + '.webp');
      im.style.cssText = `position:absolute;max-width:none;width:${(320 * gw) / rw}px;height:${(320 * k) / rh}px;left:${(-rx * gw) / rw}px;top:${(-ry * k) / rh}px`;
      f.appendChild(im);
      el.appendChild(f);
      x += gw + gap * k;
    });
    el.setAttribute('aria-label', String(txt));
    return true;
  }
  P.navyNum = navyNum;
  function fillBadge(o) {
    if (!o.el) return;
    const S = window.S_();
    let b = o.el.querySelector('.v5fb');
    const cs = CS_();
    if (!b) {
      b = document.createElement('div');
      b.className = 'v5fb v5fp';
      const bw = Math.min(o.w * cs * 0.9, 1.2 * cs),
        bh = (bw * 112) / 256;
      b.style.cssText = `width:${bw}px;height:${bh}px`;
      b.innerHTML = `<img class="plq" src="${A}optb2/fill_counter_plaque_blank.png" style="position:absolute;left:0;top:0;width:100%;height:100%"><img class="ic2" src="${A + TOK[S.fillToy]}.webp" style="position:absolute;object-fit:contain;left:${(bw * 43) / 256}px;top:${bh * (56 / 112) - (bw * 33) / 256}px;width:${(bw * 66) / 256}px;height:${(bw * 66) / 256}px"><span class="num2" style="position:absolute;left:${(bw * 127) / 256}px;top:${bh * 0.24}px;width:${(bw * 93) / 256}px;height:${bh * 0.52}px"></span>`;
      o.el.appendChild(b);
    }
    const n = b.querySelector('.num2'),
      left = Math.max(0, o.total - o.fill);
    if (!navyNum(n, String(left), parseFloat(n.style.width), parseFloat(n.style.height)))
      n.textContent = left;
  }
  // fences (permanent dividers), delivery lane + exit, dispenser / launcher machines
  function staticDraw(S) {
    const cs = CS_(),
      lv = S.lv,
      L = ovLayer('v5fx', 3),
      U = document.getElementById('tiles');
    if (L.dataset.k === String(S.li)) return;
    L.dataset.k = String(S.li);
    L.innerHTML = '';
    document.querySelectorAll('#board .v5path').forEach((e) => e.remove());
    ovLayer('v5under', 1).innerHTML = '';
    // fences (Option B Batch 2): one rail per authored fence edge, centred on the shared cell edge (rail canvas S x 72/256 S), then one post
    // per unique board vertex that ends any present edge (72/256 S square, centred on the vertex) - posts cover the rail ends and joints.
    {
      const fs = lv.fences || [],
        t = (72 / 256) * cs,
        V = new Map();
      fs.forEach(([a, b]) => {
        const im = document.createElement('img');
        im.className = 'v5fence';
        const hz = a[0] !== b[0];
        let v1, v2;
        if (hz) {
          const r = Math.max(a[0], b[0]),
            c = a[1];
          v1 = [r, c];
          v2 = [r, c + 1];
          im.src = A + 'optb2/fence_rail_horizontal.png';
          im.style.cssText = `left:${c * cs}px;top:${r * cs - t / 2}px;width:${cs}px;height:${t}px`;
        } else {
          const c = Math.max(a[1], b[1]),
            r = a[0];
          v1 = [r, c];
          v2 = [r + 1, c];
          im.src = A + 'optb2/fence_rail_vertical.png';
          im.style.cssText = `left:${c * cs - t / 2}px;top:${r * cs}px;width:${t}px;height:${cs}px`;
        }
        L.appendChild(im);
        [v1, v2].forEach((v) => V.set(v.join(','), v));
      });
      V.forEach(([r, c]) => {
        const im = document.createElement('img');
        im.className = 'v5fence v5post';
        im.src = A + 'optb2/fence_post.png';
        im.style.cssText = `left:${c * cs - t / 2}px;top:${r * cs - t / 2}px;width:${t}px;height:${t}px`;
        L.appendChild(im);
      });
      P.fenceStats = P.fenceStats || {};
      P.fenceStats[S.li] = { edges: fs.length, posts: V.size };
    }
    // delivery (Option B Batch 2): subdued lane cue behind toys on authored route cells (not the exit cell), and the gold exit tray
    // outside the board under the authored exit cell. The tray is only drawn where the cell below is outside the board AND the measured
    // free space under the board holds it; otherwise the Batch 1 exit marker stays and the case is reported (P.exitTrayFlags).
    if (lv.pathCells) {
      const ex = (lv.exitCells || [])[0];
      lv.pathCells.forEach(([r, c]) => {
        if (ex && r === ex[0] && c === ex[1]) return;
        const im = document.createElement('img');
        im.className = 'v5path v5lane';
        im.src = A + 'optb2/delivery_lane_marker.png';
        im.style.cssText = `left:${c * cs}px;top:${r * cs}px;width:${cs}px;height:${cs}px;opacity:.55`;
        U.appendChild(im);
      });
      if (ex) {
        const below = S.cells[ex[0] + 1] && S.cells[ex[0] + 1][ex[1]];
        let room = 0;
        try {
          const t = document.getElementById('tiles').getBoundingClientRect(),
            c = t.width / 8,
            bs = document.querySelector('#g3 .bs');
          const bot = t.top + (ex[0] + 1) * c;
          room = bs ? (bs.getBoundingClientRect().top - bot) / c : 0.5;
        } catch (e) {}
        const ok = !below && room >= 0.27;
        P.exitTrayFlags = P.exitTrayFlags || {};
        P.exitTrayFlags[S.li] = { exit: ex, below: !!below, room: Math.round(room * 100) / 100, tray: ok };
        const im = document.createElement('img');
        im.className = 'v5path v5exit';
        if (ok) {
          im.src = A + 'optb2/delivery_exit_marker.png';
          im.style.cssText = `left:${ex[1] * cs}px;top:${(ex[0] + 1) * cs}px;width:${cs}px;height:${cs * 0.5}px;z-index:1`;
          ovLayer('v5under', 1).appendChild(im);
        } else if (below) {
          // interior exit: compact marker centred on the edge between the exit cell and the cell below, drawn above the toys so it stays fully visible
          const w = cs * 0.3;
          im.src = A + 'exit_marker_ready.webp';
          im.style.cssText = `left:${ex[1] * cs + cs / 2 - w / 2}px;top:${(ex[0] + 1) * cs - w / 2}px;width:${w}px;height:${w}px;z-index:2`;
          ovLayer('v5ov', 4).appendChild(im);
        } else {
          // exterior exit without room for the tray (SE): compact marker sized to the measured gap above the booster bar so none of it is hidden
          const w = cs * Math.max(0.24, Math.min(0.44, room + 0.06));
          im.src = A + 'exit_marker_ready.webp';
          im.style.cssText = `left:${ex[1] * cs + cs / 2 - w / 2}px;top:${(ex[0] + 1) * cs - cs * 0.06}px;width:${w}px;height:${w}px;z-index:1`;
          U.appendChild(im);
        }
      }
    }
    // devices (Option B Batch 2 corrections). Normal: full canvas, uniform scale, centred on the cell top edge (dispenser 0.64 / launcher 0.56 cell).
    // Constrained layout = the doghouse art is stacked above the board (SE): scale the device uniformly so its top keeps >= 2 pt below the
    // painted ledge (arch art painted to y 1115 of 1145). Tall is unchanged. Interior device (playable cell directly above): compact indicator
    // inside its own cell's top-left corner, its own counter in the top-right corner. Counter = cream plaque + live navy n/3 or n/4.
    const ledge = (() => {
      try {
        const a = [...document.querySelectorAll('#g3 img')].find((i) => /arch_backyard/.test(i.src));
        if (!a) return null;
        const r = a.getBoundingClientRect(),
          t = document.getElementById('tiles').getBoundingClientRect();
        return { bot: r.top + (r.height * 1115) / 1145, tTop: t.top, k: t.width / (8 * cs) };
      } catch (e) {
        return null;
      }
    })();
    const mach = (arr, img, per, kind) =>
      arr.forEach((m) => {
        const d = document.createElement('div');
        d.className = 'v5mach v5m-' + kind;
        let w = cs * (kind === 'disp' ? 0.64 : 0.56);
        const inner = !!(S.cells[m.r - 1] && S.cells[m.r - 1][m.c]);
        m.compact = inner;
        if (inner) {
          w = cs * 0.36;
          d.classList.add('v5cmp');
          d.style.cssText = `left:${m.c * cs + cs * 0.01}px;top:${m.r * cs + cs * 0.01}px;width:${w}px;height:${w}px`;
        } else {
          let top = m.r * cs - (w * 126) / 128 + cs * 0.06;
          if (ledge && m.r === 0) {
            const body = ((w * 126) / 128) * ledge.k,
              base = ledge.tTop + cs * 0.06 * ledge.k,
              room = base - (ledge.bot + 2);
            if (room < body) {
              const f = Math.max(0.4, room / body);
              w *= f;
              top = m.r * cs - (w * 126) / 128 + cs * 0.06;
              m.scaled = Math.round(f * 100) / 100;
            }
          }
          d.style.cssText = `left:${m.c * cs + cs / 2 - w / 2}px;top:${top}px;width:${w}px;height:${w}px`;
        }
        const pw = cs * (inner ? 0.34 : 0.4),
          ph = pw / 2,
          px = inner ? (m.c + 1) * cs - cs * 0.01 - pw : m.c * cs + cs / 2 - w / 2 + w * 0.7,
          py = inner ? m.r * cs + cs * 0.01 : m.r * cs + cs * 0.06 - ph;
        d.innerHTML =
          `<img src="${A + img}${img.startsWith('optb2/') ? '.png' : '.webp'}">` +
          (kind === 'disp' ? '<img class="nx">' : '');
        m.el = d;
        m.per = per;
        L.appendChild(d);
        const pl = document.createElement('div');
        pl.className = 'v5mplq';
        pl.style.cssText = `position:absolute;pointer-events:none;left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`;
        pl.innerHTML = `<img src="${A}optb2/device_counter_plaque_blank.png" style="position:absolute;left:0;top:0;width:100%;height:100%"><span class="mp" style="position:absolute;left:${pw * 0.14}px;top:${ph * 0.2}px;width:${pw * 0.72}px;height:${ph * 0.6}px"></span>`;
        L.appendChild(pl);
        m.plq = pl;
        machDraw(m, kind);
      });
    mach(S.disp || [], 'optb2/dispenser_device_mini', 3, 'disp');
    mach(S.launch || [], 'optb2/launcher_device_mini', 4, 'launch');
    // portals (Option B Batch 2): the full 256-square sprite maps to the exact sending / receiving cell; its painted band sits on the cell edge.
    // sending end = bottom edge of the source cell (entrance), receiving end = top edge of the destination cell (exit). Pair 1 teal, pair 2 purple.
    (lv.spread || []).forEach(([r, c]) => {
      const im = document.createElement('img');
      im.className = 'v5sprmk';
      im.dataset.rc = r + ',' + c;
      im.src = A + 'optb2/mud_spread_source_marker.png';
      im.style.cssText = `position:absolute;pointer-events:none;z-index:4;left:${c * cs}px;top:${r * cs}px;width:${cs * 0.26}px;height:${cs * 0.26}px`;
      const st = (S.spreadSt || []).find((m) => m.r === r && m.c === c);
      if (st && st.n >= 3) im.style.display = 'none';
      L.appendChild(im);
    });
    (lv.portals || []).forEach(([o, i, id]) => {
      const col = { 1: 'teal', 2: 'purple' }[String(id)];
      if (!col) {
        console.warn('V5 portal pair without Option B art', id);
        return;
      }
      [
        [o, 'entrance'],
        [i, 'exit'],
      ].forEach(([rc, role]) => {
        const h = document.createElement('img');
        h.className = 'v5portal';
        h.dataset.pair = String(id);
        h.dataset.role = role;
        h.src = A + 'optb2/portal_' + col + '_' + role + '.png';
        h.style.cssText = `left:${rc[1] * cs}px;top:${rc[0] * cs}px;width:${cs}px;height:${cs}px`;
        L.appendChild(h);
      });
    });
  }
  function machDraw(m, kind) {
    if (!m.el) return;
    const sp = (m.plq || m.el).querySelector('.mp');
    if (!sp) return;
    const t = m.n + '/' + m.per;
    if (!navyNum(sp, t, parseFloat(sp.style.width), parseFloat(sp.style.height))) sp.textContent = t;
    if (kind === 'disp') {
      const S = window.S_(),
        nx = m.el.querySelector('.nx'),
        cols = S.lv.spawn;
      nx.src = v5GoalAsset('v5/' + TOK[cols[m.next % cols.length]] + (m.next % 2 ? '_column_blast' : '_row_blast'));
      nx.style.opacity = m.pend ? 1 : 0.55;
    }
  }
  P.paidMove = function () {
    const S = window.S_();
    if (!S) return;
    S.paid = true;
    S.mudCleared = false;
    (S.disp || []).forEach((m) => {
      if (m.pend) return;
      m.n++;
      if (m.n >= 3) {
        m.n = 0;
        m.pend = 1;
      }
      machDraw(m, 'disp');
    });
    (S.launch || []).forEach((m) => {
      m.n++;
      machDraw(m, 'launch');
    });
  };
  P.spawnFor = function (tgt) {
    const S = window.S_();
    if (!S || !S.disp) return null;
    const m = S.disp.find((x) => x.pend && x.r === tgt.r && x.c === tgt.c);
    if (!m) return null;
    const cols = S.lv.spawn,
      spec = { sp: m.next % 2 ? 'col' : 'row', dc: cols[m.next % cols.length] };
    m.pend = 0;
    m.next++;
    machDraw(m, 'disp');
    try {
      if (fx3on() && m.el) {
        const L = parseFloat(m.el.style.left),
          T = parseFloat(m.el.style.top),
          W = parseFloat(m.el.style.width),
          cs = CS_(),
          w = cs * 0.85;
        fxSpr(
          ovLayer('v5under', 1),
          B3 + 'fx_dispenser_release.png',
          L + W * 0.5,
          T + W * 0.82,
          w,
          w,
          [
            { transform: 'scale(.5)', opacity: 0 },
            { transform: 'scale(1)', opacity: 0.95, offset: 0.35 },
            { transform: 'scale(1.05)', opacity: 0 },
          ],
          300,
          { px: (w * 127) / 256, py: (w * 32) / 256 },
        );
        m.releases = (m.releases || 0) + 1;
      }
    } catch (e) {}
    return spec;
  };
  const launch = async function () {
    const S = window.S_();
    if (!S || !S.launch || !S.launch.length || S.over) return;
    const L = S.launch.filter((m) => m.n >= 4).sort((a, b) => a.r - b.r || a.c - b.c);
    for (const m of L) {
      m.n = 0;
      machDraw(m, 'launch');
      const t = launchTarget(S, m);
      if (!t) continue;
      await shot(m, t);
      S.tag = (S.tag || 0) + 1;
      damage(t);
      await resolve([]);
    }
  };
  // spread (ANSWERS 5g): each marker adds at most 3 uncredited single-layer nuisance mud cells per level, max 1 per paid move when no mud was cleared that move
  P.afterTurn = async function () {
    const S = window.S_();
    if (S.goals.every((g) => g.left <= 0)) return;
    await launch();
    if (!S || S.over || !S.lv || !(S.lv.spread || []).length) return;
    if (!S.paid) return;
    S.paid = false;
    if (S.mudCleared) return;
    if (!S.spreadSt) {
      S.spreadSt = S.lv.spread.map(([r, c]) => ({ r, c, n: 0 }));
      S.goalMud = new Set((S.lv.floor || []).map((f) => f[0] + ',' + f[1]));
      S.usedNuis = new Set();
    }
    const lv = S.lv,
      mk = new Set([
        ...lv.spread.map((x) => x.join()),
        ...(lv.portals || []).flatMap((p) => [p[0].join(), p[1].join()]),
      ]),
      path = new Set([...(lv.pathCells || []), ...(lv.exitCells || [])].map((x) => x.join()));
    for (const m of S.spreadSt) {
      if (m.n >= 3) continue;
      const el = S.cells
        .flat()
        .filter(
          (c) =>
            c &&
            !c.b &&
            !(c.fl && c.fl.hp > 0) &&
            !(c.ice && c.ice.hp > 0) &&
            !c.key &&
            !path.has(c.r + ',' + c.c) &&
            !mk.has(c.r + ',' + c.c) &&
            !(c.p && c.p.carrot) &&
            !S.goalMud.has(c.r + ',' + c.c) &&
            !S.usedNuis.has(c.r + ',' + c.c),
        );
      const d = (c) => Math.abs(c.r - m.r) + Math.abs(c.c - m.c);
      el.sort((a, b) => d(a) - d(b) || a.r - b.r || a.c - b.c);
      const t = el[0];
      if (!t) continue;
      t.fl = { hp: 1, max: 1, nuis: true };
      m.n++;
      if (m.n >= 3) {
        const mk = document.querySelector(`.v5sprmk[data-rc="${m.r},${m.c}"]`);
        if (mk) mk.style.display = 'none';
      }
      S.usedNuis.add(t.r + ',' + t.c);
      S.spreadN = (S.spreadN || 0) + 1;
      try {
        P.floorDraw(t);
        if (fx3on()) {
          const cs = CS_(),
            U = document.getElementById('tiles'),
            clip = document.createElement('div');
          clip.className = 'v5fx3clip';
          clip.style.cssText = `position:absolute;pointer-events:none;overflow:hidden;left:${t.c * cs}px;top:${t.r * cs}px;width:${cs}px;height:${cs}px`;
          U.appendChild(clip);
          const w = cs * 1.1,
            im = fxSpr(
              clip,
              B3 + 'fx_mud_splash_tan.png',
              cs / 2,
              cs / 2,
              w,
              w,
              [
                { transform: 'scale(.4)', opacity: 1 },
                { transform: 'scale(1)', opacity: 1, offset: 0.5 },
                { transform: 'scale(1.06)', opacity: 0 },
              ],
              220,
            );
          setTimeout(() => clip.remove(), 400);
          S.splashN = (S.splashN || 0) + 1;
        }
        if (!window.FAST_() && t.fl.el) t.fl.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      } catch (e) {}
    }
  };
  function launchTarget(S, m) {
    const cells = S.cells.flat().filter((c) => c && !(c.b && c.b.k === 'lock') && !(c.p && c.p.carrot));
    const d = (c) => Math.abs(c.r - m.r) + Math.abs(c.c - m.c),
      pick = (a) => a.sort((x, y) => d(x) - d(y) || x.r - y.r || x.c - y.c)[0];
    const t1 = cells.filter((c) => (c.ice && c.ice.hp > 0) || (c.fl && c.fl.hp > 0));
    if (t1.length) return pick(t1);
    const t2 = cells.filter((c) => c.b && (c.b.k !== 'obj' || c.b.o.mode !== 'fill'));
    if (t2.length) return pick(t2);
    const t3 = cells.filter((c) => c.p && !c.b && !c.p.sp);
    return t3.length ? pick(t3) : null;
  }
  function shot(m, t) {
    return new Promise((res) => {
      if (window.FAST_()) return res();
      const cs = CS_(),
        im = document.createElement('img');
      im.src = A + 'green_tennis.webp';
      im.className = 'v5shot';
      let sx = (m.c + 0.5) * cs,
        sy = (m.r + 0.5) * cs;
      const nw = fx3on() && m.el;
      if (nw) {
        const L = parseFloat(m.el.style.left),
          T = parseFloat(m.el.style.top),
          W = parseFloat(m.el.style.width);
        if (isFinite(L + T + W)) {
          sx = L + W * 0.64;
          sy = T + W * 0.3;
        }
      }
      const tx = (t.c + 0.5) * cs,
        ty = (t.r + 0.5) * cs;
      im.style.cssText = `left:${sx - cs * 0.25}px;top:${sy - cs * 0.25}px;width:${cs * 0.5}px;height:${cs * 0.5}px;transition:transform .25s cubic-bezier(.3,.1,.3,1);z-index:2`;
      ovLayer('v5ov', 4).appendChild(im);
      let tr = null;
      if (nw) {
        const ang = Math.atan2(ty - sy, tx - sx),
          tw = cs * 0.8,
          th = tw / 4,
          tip = (tw * 237) / 256;
        tr = document.createElement('img');
        tr.src = B3 + 'fx_launcher_trail.png';
        tr.className = 'v5fx3';
        tr.style.cssText = `position:absolute;pointer-events:none;left:${sx - tip + cs * 0.06}px;top:${sy - th / 2}px;width:${tw}px;height:${th}px;transform-origin:${tip - cs * 0.06}px 50%;transform:rotate(${ang}rad) scaleX(.2);opacity:.95;transition:transform .25s cubic-bezier(.3,.1,.3,1),opacity .12s;z-index:1`;
        ovLayer('v5ov', 4).insertBefore(tr, im);
        m.shots = (m.shots || 0) + 1;
      }
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          im.style.transform = `translate(${tx - sx}px,${ty - sy}px)`;
          if (tr)
            tr.style.transform = `translate(${tx - sx}px,${ty - sy}px) rotate(${Math.atan2(ty - sy, tx - sx)}rad)`;
        }),
      );
      setTimeout(() => {
        if (tr) {
          tr.style.opacity = 0;
          setTimeout(() => tr.remove(), 130);
        }
      }, 250);
      setTimeout(() => {
        im.style.transition = 'transform .12s,opacity .12s';
        im.style.transform += ' scale(1.4)';
        im.style.opacity = 0;
        setTimeout(() => {
          im.remove();
          res();
        }, 120);
      }, 250);
    });
  }
  // draw everything static once the board exists (and again whenever a level is (re)built)
  P.syncState = () => {
    const S = window.S_();
    if (!S || !S.cells || !BL()) return;
    try {
      staticDraw(S);
      keyDraw(S);
      S.cells.flat().forEach((c) => {
        if (c && c.ice && c.ice.hp > 0 && !c.ice.el) P.iceDraw(c);
      });
      (S.objs || []).forEach((o) => {
        if (o.mode === 'fill' && o.el && !o.el.querySelector('.v5fb')) fillBadge(o);
      });
    } catch (e) {}
  };
  const css3 = document.createElement('style');
  css3.textContent = `
.v5ice,.v5key,.v5fence,.v5path,.v5shot{position:absolute;pointer-events:none}.v5ice{transition:opacity .3s,transform .3s}.v5ice.wipe{opacity:0;transform:scale(1.15)}
.v5pchev{position:absolute;left:50%;top:54%;width:44%;aspect-ratio:1;transform:translateX(-50%);pointer-events:none;z-index:2}.v5pchev img{width:100%;height:100%;object-fit:contain}.v5portal,.v5parrow{position:absolute;pointer-events:none;z-index:4}.v5fb{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);z-index:3;pointer-events:none}.pc.pobj .v5fb img.cap,.v5fb .cap{position:absolute;left:0;top:50%;width:100%;height:auto;aspect-ratio:1;transform:translateY(-50%);object-fit:contain}
.pc.pobj .v5fb img.ic,.v5fb .ic{position:absolute;left:9%;top:50%;transform:translateY(-50%);object-fit:contain}.v5fb .num{position:absolute;right:16%;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;font:900 12px/1 system-ui;color:#fff}
.v5mach{position:absolute;pointer-events:none}.v5mach>img:first-child{width:100%;height:100%;object-fit:contain}.v5mach .mp{position:absolute;left:86%;top:auto;bottom:4%;margin-left:1px;display:flex;justify-content:flex-start}
.v5mach .nx{position:absolute;left:-24%;top:34%;width:34%;height:34%;object-fit:contain;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}.v5mach.v5cmp .nx{left:3%;top:203%;width:61%;height:61%}
.pc.payload{z-index:2}.pc.payload img{width:100%;height:100%;object-fit:contain}
img.v5leash{position:absolute;inset:4%;width:92%!important;height:92%!important;object-fit:contain;pointer-events:none}`;
  document.head.appendChild(css3);

  // ---- compact portrait layout (e.g. iPhone SE 375x667). Tall phones untouched. Screen-space targets from ChatGPT:
  // header 78% width centred, 4pt below safe top; header->board 8pt; board 88.8% width (min 83.2%); board->boosters >=8pt; boosters 64pt tall, bottom 6pt above safe bottom.
  function readInsets() {
    const shell = parent !== window && parent.GBB_SHELL;
    if (shell) return shell.insets();
    let p = document.getElementById('v5safe');
    if (!p) {
      p = document.createElement('div');
      p.id = 'v5safe';
      p.style.cssText =
        'position:fixed;left:0;top:0;width:env(safe-area-inset-bottom,0px);height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none';
      document.body.appendChild(p);
    }
    // Independent axes catch changes even if the total inset stays constant.
    const { height, width } = p.getBoundingClientRect();
    return GBBInsets(height, width);
  }
  P.readInsets = readInsets;
  function safe() {
    const { top, bottom } = readInsets();
    return [top, bottom];
  }
  P.safe = safe;
  const isCompact = () => innerHeight / innerWidth < 2.0;
  let cmpKey = '';
  function compact() {
    const S = window.S_(),
      app = document.getElementById('app'),
      g3 = document.getElementById('g3'),
      board = document.getElementById('board'),
      arch = document.getElementById('v5arch');
    if (!S || !app || !g3 || !board || !arch || !S.cells) return;
    const [st, sb] = safe();
    const small = isCompact();
    const on = small || st > 0 || sb > 0;
    let hg = document.getElementById('v5hg'),
      bg = document.getElementById('v5bg');
    if (!on) {
      if (hg) {
        document.getElementById('g2skin').appendChild(arch);
        g3.append(...hg.children, ...bg.children);
        hg.remove();
        bg.remove();
      }
      board.style.transform = '';
      delete window.__v5cmp;
      board.style.left = (S.left = window.G3LEFT) + 'px';
      board.style.top = S.top + 'px';
      cmpKey = '';
      return;
    }
    const k = app.getBoundingClientRect().width / app.offsetWidth || 1,
      ar = app.getBoundingClientRect(),
      origin = g3.getBoundingClientRect(),
      W = innerWidth,
      Hs = innerHeight;
    // group header pieces (Rambo, panels, counts, pause, the arch) and boosters into two containers, once
    if (!hg) {
      hg = document.createElement('div');
      hg.id = 'v5hg';
      hg.style.cssText =
        'position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0;pointer-events:none';
      bg = document.createElement('div');
      bg.id = 'v5bg';
      bg.style.cssText =
        'position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0;pointer-events:none';
      const bt = board.getBoundingClientRect().top,
        kids = [...g3.children];
      kids.forEach((e) => {
        if (e.classList.contains('bs')) bg.appendChild(e);
        else if (e.classList.contains('tag') || e === document.getElementById('pilotbar')) return;
        else {
          const r = e.getBoundingClientRect();
          if (r.height === 0 || r.top < bt) hg.appendChild(e);
        }
      });
      hg.insertBefore(arch, hg.firstChild);
      g3.appendChild(hg);
      g3.appendChild(bg);
      hg.querySelectorAll('.tap,.pz').forEach((e) => (e.style.pointerEvents = 'auto'));
      bg.querySelectorAll('.tap,.bs').forEach((e) => (e.style.pointerEvents = 'auto'));
    }
    // reset to measure untransformed rects
    hg.style.transform = 'none';
    bg.style.transform = 'none';
    const A0 = arch.getBoundingClientRect();
    const bs = [...bg.children].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
    const B0 = {
      l: Math.min(...bs.map((r) => r.left)),
      t: Math.min(...bs.map((r) => r.top)),
      r: Math.max(...bs.map((r) => r.right)),
      b: Math.max(...bs.map((r) => r.bottom)),
    };
    // targets (points)
    const boostH = small ? 64 : B0.b - B0.t,
      boostBot = Hs - sb - 6,
      boostTop = boostBot - boostH;
    let hw = small ? W * 0.78 : W,
      hh = (hw * 1145) / 1374,
      ht = st + 4,
      bw = small ? W * 0.888 : CS_() * 8 * k;
    const fitBoard = () => boostTop - 8 - (ht + hh + 8);
    if (fitBoard() < bw - 0.01) bw = Math.max(W * 0.832, Math.min(bw, fitBoard()));
    while (fitBoard() < bw - 0.01 && hw > W * 0.5) {
      hw -= 1;
      hh = (hw * 1145) / 1374;
    }
    const key = [W, Hs, st, sb, S.li, S.R].join('|');
    // header group: arch rect -> target
    const sH = hw / A0.width,
      tx = (W - hw) / 2,
      ty = ht;
    hg.style.transform = `translate(${(tx - A0.left * sH - origin.left * (1 - sH)) / k}px,${(ty - A0.top * sH - origin.top * (1 - sH)) / k}px) scale(${sH})`;
    // boosters: uniform scale (64pt on compact screens), centred, bottom 6pt above safe bottom
    const sB = boostH / (B0.b - B0.t),
      bcx = (B0.l + B0.r) / 2,
      ntx = W / 2 - (bcx - origin.left) * sB - origin.left,
      nty = boostTop - (B0.t - origin.top) * sB - origin.top;
    bg.style.transform = `translate(${ntx / k}px,${nty / k}px) scale(${sB})`;
    // board: equal square cells; the 8 columns fill bw, centred; top = header bottom + 8
    const s8 = bw / 8 / (CS_() * k),
      bl = (W - bw) / 2,
      btop = ht + hh + 8;
    const L = (bl - ar.left) / k,
      T = (btop - ar.top) / k;
    board.style.left = L + 'px';
    board.style.top = T + 'px';
    board.style.transform = `scale(${s8})`;
    board.style.transformOrigin = '0 0';
    S.left = L;
    S.top = T;
    if (key !== cmpKey) {
      cmpKey = key;
      try {
        P.drawBoard && ((brdKey = ''), P.drawBoard());
      } catch (e) {}
    }
    window.__v5cmp = {
      W,
      Hs,
      safe: [st, sb],
      header: [tx, ty, hw, hh],
      board: [bl, btop, bw, (bw * S.R) / 8],
      cell: bw / 8,
      boost: [boostTop, boostH],
    };
  }
  P.compact = compact;
  // ---- GBB_APPROVED_JEWEL_PERIWINKLE_V1 (Arch & Board Finish Patch, Dec 24): one shared board material for every V5 level.
  // contours()/roundedPath() are ported verbatim from ChatGPT's board_renderer_reference.js; values from board_skin.json.
  function contours(mask) {
    const has = (r, c) => r >= 0 && c >= 0 && r < mask.length && c < mask[r].length && mask[r][c] !== '#';
    const edges = [],
      from = new Map();
    const key = (x, y) => x + ',' + y;
    function edge(x, y, X, Y, d) {
      const e = { x, y, X, Y, d, used: false };
      edges.push(e);
      const k = key(x, y);
      if (!from.has(k)) from.set(k, []);
      from.get(k).push(e);
    }
    for (let r = 0; r < mask.length; r++)
      for (let c = 0; c < mask[r].length; c++)
        if (has(r, c)) {
          if (!has(r - 1, c)) edge(c, r, c + 1, r, 0);
          if (!has(r, c + 1)) edge(c + 1, r, c + 1, r + 1, 1);
          if (!has(r + 1, c)) edge(c + 1, r + 1, c, r + 1, 2);
          if (!has(r, c - 1)) edge(c, r + 1, c, r, 3);
        }
    const loops = [];
    for (const e of edges)
      if (!e.used) {
        const pts = [];
        let a = e,
          limit = 0;
        do {
          a.used = true;
          pts.push([a.x, a.y]);
          if (a.X === e.x && a.Y === e.y) break;
          const avail = (from.get(key(a.X, a.Y)) || []).filter((b) => !b.used);
          // prefer clockwise turn, straight, counterclockwise, reverse
          avail.sort(
            (b, c) => [1, 0, 3, 2].indexOf((b.d - a.d + 4) % 4) - [1, 0, 3, 2].indexOf((c.d - a.d + 4) % 4),
          );
          a = avail[0];
          if (!a || ++limit > edges.length) throw Error('invalid board contour');
        } while (true);
        const simple = pts.filter((p, i) => {
          const prev = pts[(i + pts.length - 1) % pts.length],
            next = pts[(i + 1) % pts.length];
          return (p[0] - prev[0]) * (next[1] - p[1]) !== (p[1] - prev[1]) * (next[0] - p[0]);
        });
        if (simple.length >= 4) loops.push(simple);
      }
    return loops;
  }
  function roundedPath(mask, x, y, s, convex = 0.16, concave = 0.09) {
    const p = new Path2D();
    for (const loop of contours(mask)) {
      for (let i = 0; i < loop.length; i++) {
        const a = loop[(i + loop.length - 1) % loop.length],
          b = loop[i],
          c = loop[(i + 1) % loop.length];
        const ux = Math.sign(b[0] - a[0]),
          uy = Math.sign(b[1] - a[1]),
          vx = Math.sign(c[0] - b[0]),
          vy = Math.sign(c[1] - b[1]);
        const r = Math.min(
          ux * vy - uy * vx > 0 ? convex : concave,
          Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
          Math.hypot(c[0] - b[0], c[1] - b[1]) / 2,
        );
        const enter = [x + s * (b[0] - ux * r), y + s * (b[1] - uy * r)],
          exit = [x + s * (b[0] + vx * r), y + s * (b[1] + vy * r)];
        if (i === 0) p.moveTo(...enter);
        else p.lineTo(...enter);
        p.quadraticCurveTo(x + s * b[0], y + s * b[1], ...exit);
      }
      p.closePath();
    }
    return p;
  }

  const SKIN = {
    tileA: ['#6884DC', '#627BD4'],
    tileB: ['#7691E0', '#6F88D7'],
    field: '#647FD9',
    seam: 'rgba(58,83,159,0.2)',
    seamW: 0.009,
    rimW: 0.078,
    rim: [
      [0, '#B3C5F7'],
      [0.095, '#86A3E8'],
      [0.52, '#7895DE'],
      [0.9, '#6282CB'],
      [1, '#4163B0'],
    ],
    hair: 'rgba(46,76,166,0.30)',
    hairW: 0.014,
    shadow: ['rgba(22,54,107,0.28)', 0.035, 0.065],
  };
  const BOUNDS = {
    arch_backyard: [15, 13, 1343, 1103, 1374, 1145],
    birthday_cupcake_ready: [60, 29, 392, 453, 512, 512],
    blue_rope: [37, 36, 438, 438, 512, 512],
    blue_rope_column_blast: [37, 30, 437, 453, 512, 512],
    blue_rope_row_blast: [37, 30, 437, 453, 512, 512],
    buried_ball_hidden: [69, 69, 884, 884, 1024, 1024],
    buried_ball_partial: [59, 69, 904, 884, 1024, 1024],
    buried_ball_revealed: [91, 91, 840, 842, 1024, 1024],
    cookie_jar_empty: [109, 59, 805, 903, 1024, 1024],
    cookie_jar_full: [107, 60, 808, 903, 1024, 1024],
    cookie_jar_half_full: [109, 60, 806, 903, 1024, 1024],
    crate_damaged: [26, 28, 458, 456, 512, 512],
    crate_intact: [28, 28, 454, 456, 512, 512],
    delivery_path_right: [41, 47, 175, 170, 256, 256],
    dispenser_ready: [40, 10, 176, 240, 256, 256],
    dog_tag_ready: [34, 53, 188, 159, 256, 256],
    exit_marker_ready: [40, 64, 177, 169, 256, 256],
    fence_horizontal_intact: [26, 90, 206, 76, 256, 256],
    fence_vertical_intact: [90, 26, 76, 206, 256, 256],
    food_bowl_empty: [28, 57, 454, 398, 512, 512],
    food_bowl_full: [28, 57, 454, 398, 512, 512],
    food_bowl_half_full: [28, 57, 454, 398, 512, 512],
    gold_paw: [29, 46, 453, 419, 512, 512],
    gold_paw_column_blast: [29, 36, 453, 438, 512, 512],
    gold_paw_row_blast: [29, 36, 453, 440, 512, 512],
    green_ring_ready: [31, 27, 450, 458, 512, 512],
    green_tennis: [10, 8, 140, 143, 160, 160],
    green_tennis_column_blast: [37, 29, 438, 453, 512, 512],
    green_tennis_row_blast: [37, 29, 438, 453, 512, 512],
    grooming_brush_ready: [22, 26, 468, 462, 512, 512],
    house_key_ready: [81, 30, 350, 452, 512, 512],
    hydrant_ready: [49, 29, 413, 454, 512, 512],
    ice_overlay_cracked: [29, 47, 805, 794, 887, 887],
    ice_overlay_intact: [45, 47, 805, 794, 887, 887],
    key_hatch_locked: [29, 31, 199, 196, 256, 256],
    key_hatch_open: [29, 31, 199, 197, 256, 256],
    launcher_ready: [38, 20, 186, 216, 256, 256],
    leash_tangled: [25, 26, 462, 461, 512, 512],
    milk_jug_ready: [55, 29, 401, 454, 512, 512],
    mud_patch_covered: [69, 63, 886, 897, 1024, 1024],
    mud_patch_partly_clean: [58, 71, 906, 883, 1024, 1024],
    padlock_locked: [51, 49, 154, 189, 256, 256],
    padlock_unlocked: [54, 29, 149, 207, 256, 256],
    pilot_cushion_compressed: [28, 35, 457, 443, 512, 512],
    pilot_cushion_full: [29, 34, 453, 444, 512, 512],
    pilot_cushion_worn: [30, 38, 455, 437, 512, 512],
    pilot_gate_count_badge: [9, 153, 491, 206, 512, 512],
    pilot_goal_gate_hatch_open: [41, 35, 430, 436, 512, 512],
    pilot_locked_area_frame: [21, 25, 468, 462, 512, 512],
    pilot_mud_floor_full: [18, 26, 473, 465, 512, 512],
    pilot_mud_floor_partial: [14, 26, 478, 462, 512, 512],
    purple_bone: [33, 37, 445, 437, 512, 512],
    purple_bone_column_blast: [34, 32, 443, 448, 512, 512],
    purple_bone_row_blast: [34, 30, 444, 451, 512, 512],
    rain_boot_ready: [37, 29, 438, 453, 512, 512],
    rain_puddle_full: [20, 135, 472, 242, 512, 512],
    rain_puddle_partial: [85, 220, 341, 157, 512, 512],
    rain_umbrella_ready: [22, 36, 469, 439, 512, 512],
    raincoat_ready: [21, 26, 469, 460, 512, 512],
    red_ball: [36, 30, 440, 453, 512, 512],
    red_ball_column_blast: [36, 32, 440, 447, 512, 512],
    red_ball_row_blast: [36, 33, 439, 447, 512, 512],
    sandwich_ready: [28, 31, 455, 449, 512, 512],
    sealed_envelope_sealed: [29, 60, 454, 391, 512, 512],
    toy_chest_closed: [78, 125, 865, 839, 1024, 1024],
    toy_chest_open: [81, 58, 862, 906, 1024, 1024],
    toy_chest_opening: [88, 99, 846, 865, 1024, 1024],
    treat_blocker: [8, 8, 143, 143, 160, 160],
    vet_bandage_ready: [42, 29, 426, 453, 512, 512],
    vet_kit_ready: [43, 29, 426, 453, 512, 512],
    acorn_ready: [49, 29, 414, 454, 512, 512],
    agility_tunnel_blocked: [15, 46, 993, 931, 1024, 1024],
    agility_tunnel_clear: [16, 46, 993, 931, 1024, 1024],
    apple_basket_empty: [90, 445, 843, 520, 1024, 1024],
    apple_basket_full: [76, 58, 870, 907, 1024, 1024],
    apple_basket_half_full: [84, 247, 856, 718, 1024, 1024],
    autumn_leaves_full: [48, 54, 414, 403, 512, 512],
    autumn_leaves_partial: [29, 181, 454, 277, 512, 512],
    backpack_ready: [29, 32, 453, 447, 512, 512],
    banana_peel_ready: [20, 88, 472, 337, 512, 512],
    bandana_hide_hidden_in_hedge: [65, 70, 894, 884, 1024, 1024],
    bandana_hide_partly_uncovered: [60, 58, 904, 906, 1024, 1024],
    bandana_hide_recovered: [75, 58, 874, 906, 1024, 1024],
    bath_towel_ready: [21, 48, 472, 414, 512, 512],
    bedtime_blanket_ready: [20, 90, 472, 332, 512, 512],
    cake_slice_ready: [33, 29, 445, 454, 512, 512],
    camera_ready: [28, 51, 455, 410, 512, 512],
    campfire_lit: [90, 58, 841, 908, 1024, 1024],
    campfire_starting_fire: [98, 177, 826, 789, 1024, 1024],
    campfire_unlit: [112, 535, 800, 431, 1024, 1024],
    camping_lantern_lit: [89, 38, 333, 436, 512, 512],
    camping_lantern_unlit: [89, 29, 333, 454, 512, 512],
    car_wash_clean: [4, 72, 1020, 886, 1024, 1024],
    car_wash_dirty: [0, 70, 1023, 889, 1024, 1024],
    car_wash_soapy: [1, 71, 1020, 886, 1024, 1024],
    cardinal_seed_bag_ready: [39, 29, 434, 454, 512, 512],
    carrot_ready: [37, 28, 438, 456, 512, 512],
    cat_face_idle: [42, 28, 427, 456, 512, 512],
    cat_face_retreat: [29, 35, 454, 442, 512, 512],
    cat_face_swatting: [29, 28, 454, 456, 512, 512],
    celebration_gift_wrapped: [40, 28, 432, 454, 512, 512],
    chicken_ready: [96, 27, 320, 458, 512, 512],
    christmas_ornament_ready: [52, 28, 407, 456, 512, 512],
    cinema_drink_ready: [63, 29, 386, 454, 512, 512],
    cocoa_mug_ready: [28, 41, 454, 430, 512, 512],
    concession_case_closed: [52, 161, 916, 757, 1024, 1024],
    concession_case_open: [42, 105, 946, 813, 1024, 1024],
    concession_case_opening: [52, 129, 920, 783, 1024, 1024],
    crumpled_paper_ready: [20, 39, 471, 433, 512, 512],
    dog_food_bag_ready: [32, 29, 446, 453, 512, 512],
    doghouse_complete: [58, 63, 908, 896, 1024, 1024],
    doghouse_incomplete: [58, 115, 908, 844, 1024, 1024],
    firefly_jar_lit: [60, 34, 391, 444, 512, 512],
    firefly_jar_unlit: [60, 28, 391, 455, 512, 512],
    firework_bundle_ready: [33, 28, 446, 455, 512, 512],
    fishing_bobber_ready: [56, 21, 399, 473, 512, 512],
    flower_pot_bloomed: [132, 58, 760, 908, 1024, 1024],
    flower_pot_planted: [152, 366, 720, 600, 1024, 1024],
    flower_pot_sprouting: [150, 194, 722, 772, 1024, 1024],
    foam_bath_duck_revealed: [57, 194, 908, 733, 1024, 1024],
    foam_bath_foam_covered: [73, 94, 875, 833, 1024, 1024],
    folded_shirt_ready: [30, 47, 452, 418, 512, 512],
    glow_mushroom_ready: [20, 25, 473, 461, 512, 512],
    graduation_cap_ready: [29, 53, 453, 405, 512, 512],
    green_leaves_full: [18, 23, 476, 469, 512, 512],
    green_leaves_partial: [22, 106, 468, 383, 512, 512],
    gummy_damaged: [37, 36, 401, 439, 512, 512],
    gummy_whole: [32, 31, 441, 448, 512, 512],
    heart_gift_ready: [28, 36, 455, 439, 512, 512],
    hero_shield_ready: [37, 28, 438, 454, 512, 512],
    ice_block_cracked: [33, 22, 455, 454, 512, 512],
    ice_block_frozen: [37, 36, 436, 439, 512, 512],
    ice_cream_cone_ready: [75, 18, 361, 476, 512, 512],
    ice_cream_cup_ready: [37, 28, 438, 455, 512, 512],
    ink_bottle_ready: [29, 32, 454, 448, 512, 512],
    ink_spill_full: [27, 46, 457, 420, 512, 512],
    lake_rowboat_reeds_covered: [38, 143, 948, 739, 1024, 1024],
    lake_rowboat_revealed: [95, 258, 835, 624, 1024, 1024],
    life_ring_ready: [31, 28, 450, 454, 512, 512],
    lightning_charged: [99, 27, 314, 457, 512, 512],
    mail_pile_reduced: [82, 123, 342, 273, 512, 512],
    mail_pile_stacked: [61, 41, 391, 415, 512, 512],
    moon_pillow_ready: [31, 29, 449, 454, 512, 512],
    movie_ticket_ready: [19, 95, 475, 320, 512, 512],
    mr_buck_ready: [82, 57, 858, 910, 1024, 1024],
    mr_cardinal_ready: [117, 57, 787, 910, 1024, 1024],
    paint_can_ready: [30, 28, 452, 456, 512, 512],
    paint_case_closed: [47, 113, 929, 855, 1024, 1024],
    paint_case_open: [52, 52, 914, 920, 1024, 1024],
    paint_case_opening: [41, 83, 943, 883, 1024, 1024],
    paint_spill_full: [28, 29, 455, 453, 512, 512],
    paintbrush_ready: [20, 25, 471, 463, 512, 512],
    party_balloons_ready: [28, 32, 455, 448, 512, 512],
    party_popper_ready: [46, 27, 420, 458, 512, 512],
    paw_frisbee_ready: [29, 39, 454, 432, 512, 512],
    paw_notebook_ready: [29, 30, 454, 452, 512, 512],
    paw_rosette_ready: [56, 29, 399, 454, 512, 512],
    paw_trophy_ready: [28, 34, 455, 443, 512, 512],
    picnic_basket_empty: [90, 59, 843, 906, 1024, 1024],
    picnic_basket_full: [90, 62, 846, 905, 1024, 1024],
    picnic_basket_half_full: [89, 62, 845, 904, 1024, 1024],
    pine_cone_ready: [34, 28, 444, 455, 512, 512],
    popcorn_carton_ready: [28, 40, 456, 433, 512, 512],
    postage_stamp_ready: [21, 28, 471, 456, 512, 512],
    postal_parcel_closed: [135, 216, 752, 678, 1024, 1024],
    postal_parcel_open: [41, 134, 942, 760, 1024, 1024],
    postal_parcel_opening: [125, 162, 778, 732, 1024, 1024],
    pumpkin_ready: [32, 28, 448, 454, 512, 512],
    puppy_face_ready: [39, 27, 434, 460, 512, 512],
    rambo_bandana_ready: [35, 29, 440, 454, 512, 512],
    recyclable_can_ready: [67, 20, 377, 471, 512, 512],
    recycling_bin_closed: [89, 157, 846, 826, 1024, 1024],
    recycling_bin_open: [107, 42, 814, 940, 1024, 1024],
    recycling_bin_opening: [98, 149, 829, 839, 1024, 1024],
    rescue_gate_locked: [52, 65, 920, 885, 1024, 1024],
    rescue_gate_open: [52, 65, 920, 885, 1024, 1024],
    road_trip_jeep_loading: [39, 69, 946, 887, 1024, 1024],
    road_trip_jeep_parked: [46, 69, 931, 887, 1024, 1024],
    road_trip_jeep_ready: [36, 114, 952, 842, 1024, 1024],
    rolling_rock_blocking: [29, 27, 454, 458, 512, 512],
    rubber_duck_ready: [35, 29, 441, 453, 512, 512],
    sand_pail_ready: [47, 29, 418, 453, 512, 512],
    sandcastle_complete: [58, 73, 906, 878, 1024, 1024],
    sandcastle_sand_base: [82, 508, 857, 443, 1024, 1024],
    sandcastle_under_construction: [60, 186, 904, 765, 1024, 1024],
    seashell_ready: [29, 18, 455, 473, 512, 512],
    snow_globe_ready: [42, 28, 428, 455, 512, 512],
    snowman_face_ready: [51, 28, 410, 455, 512, 512],
    soap_foam_full: [19, 26, 473, 472, 512, 512],
    soap_foam_half_popped: [105, 130, 327, 293, 512, 512],
    splash_ball_ready: [18, 21, 476, 470, 512, 512],
    sterile_wipes_ready: [20, 100, 472, 312, 512, 512],
    stolen_sock_ready: [30, 29, 451, 454, 512, 512],
    studio_case_closed: [40, 121, 948, 867, 1024, 1024],
    studio_case_open: [46, 36, 930, 952, 1024, 1024],
    studio_case_opening: [38, 72, 941, 913, 1024, 1024],
    sundae_station_empty: [69, 157, 891, 831, 1024, 1024],
    sundae_station_full: [54, 41, 915, 947, 1024, 1024],
    sundae_station_half_full: [62, 158, 901, 830, 1024, 1024],
    swim_raft_covered: [38, 179, 947, 665, 1024, 1024],
    swim_raft_revealed: [88, 190, 847, 655, 1024, 1024],
    taped_box_sealed: [52, 27, 408, 458, 512, 512],
    teddy_prize_ready: [28, 41, 455, 430, 512, 512],
    toy_suv_ready: [29, 60, 453, 392, 512, 512],
    traffic_cone_ready: [29, 33, 453, 446, 512, 512],
    trash_can_closed: [59, 35, 393, 448, 512, 512],
    trash_can_dented: [61, 28, 390, 455, 512, 512],
    trash_can_tipped: [35, 29, 441, 454, 512, 512],
    wash_sponge_ready: [29, 52, 453, 407, 512, 512],
    washing_machine_clean: [105, 57, 812, 910, 1024, 1024],
    washing_machine_dirty: [107, 57, 808, 910, 1024, 1024],
    washing_machine_washing: [105, 57, 812, 910, 1024, 1024],
    water_square_water: [28, 35, 455, 441, 512, 512],
    watering_can_ready: [28, 39, 454, 434, 512, 512],
    watermelon_ready: [29, 32, 453, 448, 512, 512],
    winter_mitten_ready: [43, 30, 425, 452, 512, 512],
  };
  let brdKey = '';

  // Option B Batch 1: gate count badge (padlock + badge unit) goes in the free space nearest the gate: never over the gate's own
  // tiles or a portal hatch when a clear spot exists; otherwise the spot covering the least board, straddling the gate edge on a tie.
  function badgeClamp(box) {
    try {
      const g = box.querySelector('.pl-goal'),
        l = box.querySelector('.pl-lock');
      if (!g || !l) return;
      const a = g.getBoundingClientRect(),
        b = l.getBoundingClientRect();
      if (!a.width) return;
      const L = Math.min(a.left, b.left),
        Rr = Math.max(a.right, b.right),
        M = 8,
        k = box.getBoundingClientRect().width / (box.offsetWidth || 1) || 1;
      let d = 0;
      if (L < M) d = M - L;
      else if (Rr > innerWidth - M) d = innerWidth - M - Rr;
      if (d) {
        [g, l].forEach((e) => (e.style.left = parseFloat(e.style.left) + d / k + 'px'));
      }
    } catch (e) {}
  }
  function badgeSpot(R, cs) {
    const S = window.S_(),
      rs = R.cells.map((c) => c.r),
      cl = R.cells.map((c) => c.c),
      r0 = Math.min(...rs),
      r1 = Math.max(...rs) + 1,
      c0 = Math.min(...cl),
      c1 = Math.max(...cl) + 1;
    const UW0 = 1.78,
      BH0 = 0.61,
      RR = S.cells.length,
      CC = S.cells[0].length;
    let top = 0,
      bot = 0,
      meas = 0,
      lft = -0.3,
      rgt = CC + 0.3;
    try {
      const U = document.getElementById('tiles'),
        t = U.getBoundingClientRect(),
        c = cs * (t.width / (U.offsetWidth || 1));
      let a = -1e9,
        b = 1e9;
      document.querySelectorAll('#g3 *').forEach((e) => {
        if (e.closest('#v5ov,#pcs')) return;
        const r = e.getBoundingClientRect();
        if (r.height < 16 || r.width < 16) return;
        if (r.bottom <= t.top + 4 && r.top < t.top) a = Math.max(a, r.bottom);
        if (r.top >= t.top + RR * c - 4 && r.bottom > t.top + RR * c) b = Math.min(b, r.top);
      });
      lft = Math.min(0, -(t.left - 8) / c);
      rgt = CC + Math.max(0, (innerWidth - t.right - 8) / c);
      if (a > -1e9) {
        top = Math.min(0, -(t.top - a) / c + 0.04);
        meas++;
      }
      if (b < 1e9) {
        bot = Math.max(0, (b - t.top) / c - RR - 0.04);
        meas++;
      }
    } catch (e) {}
    const act = [];
    S.cells.forEach((row, r) =>
      row.forEach((x, c) => {
        if (x) act.push([r, c]);
      }),
    );
    const hat = [];
    (S.lv.portals || []).forEach(([o, i]) => {
      hat.push([o[1] + 0.2, o[0] + 0.7, o[1] + 0.8, o[0] + 1.3]);
      hat.push([i[1] + 0.2, i[0] - 0.3, i[1] + 0.8, i[0] + 0.3]);
    });
    const ov = (a, b) =>
      Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
      Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    let best = null;
    for (const sc of [1, 0.8, 0.66]) {
      const UW = UW0 * sc,
        BH = BH0 * sc,
        cand = [];
      for (let k = 0; k <= (c1 - c0) * 4; k++) {
        const x = c0 + k / 4;
        cand.push([x, r0 - BH / 2 - 0.03], [x, r1 + BH / 2 + 0.03], [x, r0], [x, r1]);
      }
      for (let k = 0; k <= (r1 - r0) * 4; k++) {
        const y = r0 + k / 4;
        cand.push([c0 - 0.71 * sc - 0.03, y], [c1 + 1.025 * sc + 0.03, y]);
      }
      for (const [x, y] of cand) {
        const bx = [x - 1.025 * sc, y - BH / 2, x + 0.71 * sc, y + BH / 2];
        if (bx[0] < lft || bx[2] > rgt || bx[1] < top || bx[3] > RR + bot) continue;
        let cost = 0;
        for (const [r, c] of act) cost += ov(bx, [c, r, c + 1, r + 1]);
        for (const h of hat) cost += 4 * ov(bx, h);
        // smaller badge only when it uncovers toys: 0.8 costs like 3% of a cell, 0.66 like 5%
        const key =
          Math.round(cost * 1000) * 100 +
          (1 - sc) * 15000 +
          Math.abs(x - (c0 + c1) / 2) +
          Math.abs(y - (r0 + r1) / 2) * 0.5;
        if (!best || key < best.k) best = { k: key, x, y, cost, sc };
      }
    }
    return best
      ? { x: best.x - 0.18 * best.sc, y: best.y, cost: best.cost, sc: best.sc, meas }
      : { x: (c0 + c1) / 2 - 0.18, y: r0, cost: -1, sc: 1, meas };
  }
  P.badgeSpot = badgeSpot;
  function drawBoard() {
    const S = window.S_(),
      b = document.getElementById('board');
    if (!S || !S.cells || !b) return false;
    const s = CS_();
    if (!s) return false;
    const mask = S.cells.map((row) => row.map((c) => (c ? '.' : '#')));
    const key = s + '|' + mask.map((r) => r.join('')).join('/');
    if (key === brdKey && document.getElementById('v5brd')) return true;
    brdKey = key;
    let cv = document.getElementById('v5brd');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'v5brd';
      b.insertBefore(cv, b.firstChild);
    }
    const m = Math.ceil(s * 0.25),
      W = 8 * s + 2 * m,
      H = S.R * s + 2 * m,
      dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.cssText = `position:absolute;left:${-m}px;top:${-m}px;width:${W}px;height:${H}px;pointer-events:none;z-index:-1`;
    const ctx = cv.getContext('2d');
    if (!ctx) return false;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const x = m,
      y = m,
      p = roundedPath(mask, x, y, s, 0.16, 0.09);
    ctx.save();
    ctx.fillStyle = SKIN.field;
    ctx.shadowColor = SKIN.shadow[0];
    ctx.shadowBlur = SKIN.shadow[2] * s;
    ctx.shadowOffsetY = SKIN.shadow[1] * s;
    ctx.fill(p, 'evenodd');
    ctx.restore();
    ctx.save();
    ctx.clip(p, 'evenodd');
    ctx.fillStyle = SKIN.field;
    ctx.fillRect(x, y, s * 8, s * S.R);
    for (let r = 0; r < S.R; r++)
      for (let c = 0; c < 8; c++)
        if (mask[r][c] !== '#') {
          const X = x + c * s,
            Y = y + r * s,
            st = (r + c) % 2 ? SKIN.tileA : SKIN.tileB,
            g = ctx.createLinearGradient(X, Y, X, Y + s);
          g.addColorStop(0, st[0]);
          g.addColorStop(1, st[1]);
          ctx.fillStyle = g;
          ctx.fillRect(X, Y, s, s);
          ctx.strokeStyle = SKIN.seam;
          ctx.lineWidth = SKIN.seamW * s;
          ctx.strokeRect(X, Y, s, s);
        }
    const rim = ctx.createLinearGradient(0, y, 0, y + s * S.R);
    SKIN.rim.forEach((v) => rim.addColorStop(v[0], v[1]));
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2 * SKIN.rimW * s;
    ctx.lineJoin = 'round';
    ctx.stroke(p);
    ctx.strokeStyle = SKIN.hair;
    ctx.lineWidth = 2 * SKIN.hairW * s;
    ctx.stroke(p);
    ctx.restore();
    document.documentElement.style.setProperty('--v5sy', (0.042 * s).toFixed(2) + 'px');
    document.documentElement.style.setProperty('--v5sb', (0.065 * s).toFixed(2) + 'px');
    return true;
  }
  P.drawBoard = drawBoard;
  // toys/objects: fit the PAINTED part (alpha>=96) to 86% of the cell (93% of the footprint for 2x2), aspect kept, centred on its painted centre

  // Option B Batch 1 (approved): one shared bounds box per story object across its states (union of the states' painted bounds,
  // same canvas only), so a state change keeps the object's scale and anchor instead of refitting each state on its own.
  let _SB = null;
  function SHARED_B() {
    if (_SB) return _SB;
    _SB = {};
    const grp = {};
    (P.levels || []).forEach((l) =>
      (l.objs || []).forEach((o) => {
        if (Array.isArray(o[6]) && o[6].length > 1) {
          const g = grp[o[0]] || (grp[o[0]] = new Set());
          o[6].forEach((st) => g.add(o[0] + '_' + st));
        }
      }),
    );
    for (const t in grp) {
      const ks = [...grp[t]].filter((k) => BOUNDS[k]);
      if (ks.length < 2) continue;
      const b0 = BOUNDS[ks[0]];
      if (ks.some((k) => BOUNDS[k][4] !== b0[4] || BOUNDS[k][5] !== b0[5])) continue;
      let l = 1e9,
        t2 = 1e9,
        r = -1e9,
        bt = -1e9;
      ks.forEach((k) => {
        const b = BOUNDS[k];
        l = Math.min(l, b[0]);
        t2 = Math.min(t2, b[1]);
        r = Math.max(r, b[0] + b[2]);
        bt = Math.max(bt, b[1] + b[3]);
      });
      const U = [l, t2, r - l, bt - t2, b0[4], b0[5]];
      ks.forEach((k) => (_SB[k] = U));
    }
    return _SB;
  }
  P.sharedBounds = () => SHARED_B();
  function fitImg(im) {
    const m = /\/v5\/([a-z_0-9]+)\.webp/.exec(im.getAttribute('src') || '');
    const pc = im.parentElement;
    if (!m || !pc || !pc.classList.contains('pc')) return;
    const bd = SHARED_B()[m[1]] || BOUNDS[m[1]];
    if (!bd) return;
    const s = CS_(),
      multi = pc.classList.contains('pobj'),
      bw = multi ? parseFloat(pc.style.width) || 2 * s : s,
      bh = multi ? parseFloat(pc.style.height) || 2 * s : s,
      frac = multi ? 0.93 : 0.86;
    const [l, t, w, h, NW, NH] = bd,
      k = (frac * Math.min(bw, bh)) / Math.max(w, h),
      key = m[1] + '|' + bw + '|' + bh;
    if (im.dataset.fit === key) return;
    im.dataset.fit = key;
    im.style.cssText = `position:absolute;width:${NW * k}px!important;height:${NH * k}px!important;left:${bw / 2 - (l + w / 2) * k}px;top:${bh / 2 - (t + h / 2) * k}px;max-width:none;max-height:none`;
  }
  P.fitImg = fitImg;
  function fitAll() {
    document.querySelectorAll('#pcs .pc>img').forEach(fitImg);
  }
  addEventListener('load', () => {
    const pcs = document.getElementById('pcs');
    if (!pcs) return;
    fitAll();
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'attributes' && m.target.tagName === 'IMG') fitImg(m.target);
        else
          m.addedNodes.forEach((n) => {
            if (n.nodeType !== 1) return;
            if (n.tagName === 'IMG') fitImg(n);
            else n.querySelectorAll && n.querySelectorAll('img').forEach(fitImg);
          });
      }
    }).observe(pcs, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  });

  P.layout = () => {
    compact();
    P.syncState();
    if (drawBoard()) fitAll();
    // gate badges are re-placed whenever the board or booster bar moves (they are first placed before the Ready card closes)
    try {
      const S = window.S_ && window.S_();
      if (S && S.cells) {
        const t = document.getElementById('tiles').getBoundingClientRect(),
          bs = document.querySelector('#g3 .bs'),
          hb = bs ? bs.getBoundingClientRect().top : -1;
        const sig = [t.top, t.bottom, t.width, hb].map((v) => Math.round(v)).join(',');
        if (sig !== P._lsig) {
          P._lsig = sig;
          try {
            ovLayer('v5fx', 3).dataset.k = '';
            staticDraw(S);
          } catch (e) {}
          (S.regions || []).forEach((R) => {
            if (R.el && R.place) R.place();
          });
        }
      }
    } catch (e) {}
  };
  // gate glass: translucent ice-blue wrap following the gate cells (corner .29/.11), strokes clipped inside; badge + padlock over it
  // gate art (Option B Batch 2): one glass tile per locked cell (tile = one cell, its alpha is already baked) and the gold rim as a true
  // 9-slice (64px source insets, cap = 0.20 cell at every gate size) on the gate's exact outer rectangle. The glass is clipped to the rim's
  // rounded corner (58/64 of the cap). Badge, padlock and counter are unchanged and sit above both.
  function gateArt(box, R, cs, m) {
    const rs = R.cells.map((c) => c.r),
      cl = R.cells.map((c) => c.c),
      r0 = Math.min(...rs),
      c0 = Math.min(...cl),
      rows = Math.max(...rs) - r0 + 1,
      cols = Math.max(...cl) - c0 + 1,
      cap = 0.2 * cs;
    const g = document.createElement('div');
    g.className = 'v5glass';
    g.style.cssText = `position:absolute;left:${m}px;top:${m}px;width:${cols * cs}px;height:${rows * cs}px;background:url(${A}optb2/gate_glass_tile.png) 0 0/${cs}px ${cs}px repeat;border-radius:${(cap * 58) / 64}px;pointer-events:none`;
    const r = document.createElement('div');
    r.className = 'v5rim';
    r.style.cssText = `position:absolute;left:${m}px;top:${m}px;width:${cols * cs}px;height:${rows * cs}px;box-sizing:border-box;border:${cap}px solid transparent;border-image:url(${A}optb2/gate_rim_9slice.png) 64 / ${cap}px stretch;pointer-events:none`;
    box.appendChild(g);
    box.appendChild(r);
  }
  P.gateArt = gateArt;
  function drawGlass(cv, cells, s, m) {
    const r0 = Math.min(...cells.map((a) => a[0])),
      c0 = Math.min(...cells.map((a) => a[1]));
    const rows = Math.max(...cells.map((a) => a[0])) - r0 + 1,
      cols = Math.max(...cells.map((a) => a[1])) - c0 + 1,
      bits = Array.from({ length: rows }, () => Array(cols).fill('#'));
    cells.forEach(([r, c]) => (bits[r - r0][c - c0] = '.'));
    const W = cols * s + 2 * m,
      H = rows * s + 2 * m,
      dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none`;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const p = roundedPath(bits, m, m, s, 0.29, 0.11);
    ctx.save();
    ctx.clip(p, 'evenodd');
    ctx.fillStyle = 'rgba(162,223,255,.12)';
    ctx.fill(p, 'evenodd');
    ctx.strokeStyle = 'rgba(36,102,162,.38)';
    ctx.lineWidth = 0.21 * s;
    ctx.stroke(p);
    ctx.strokeStyle = '#86C7EA';
    ctx.lineWidth = 0.15 * s;
    ctx.stroke(p);
    ctx.strokeStyle = '#E6F6FF';
    ctx.lineWidth = 0.05 * s;
    ctx.stroke(p);
    ctx.restore();
  }
  P.drawGlass = drawGlass;
  // ===== Option B Batch 3 effects: one isolated sprite per real event, in board coordinates (same transform as toys / markers).
  // No gameplay waits: every effect is fire-and-forget and is skipped in FAST mode.
  const B3 = A + 'optb3/';
  const RMO = (() => {
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  })();
  function fx3on() {
    const S = window.S_();
    return !!(S && S.lv && S.lv.v5) && !window.FAST_();
  }
  function fxSpr(layer, src, x, y, w, h, frames, dur, opt = {}) {
    try {
      const im = document.createElement('img');
      im.src = src;
      im.alt = '';
      im.className = 'v5fx3';
      im.style.cssText = `position:absolute;pointer-events:none;left:${x - (opt.px ?? w / 2)}px;top:${y - (opt.py ?? h / 2)}px;width:${w}px;height:${h}px;transform-origin:${opt.px ?? w / 2}px ${opt.py ?? h / 2}px;z-index:${opt.z || 1}`;
      if (opt.before && opt.before.parentNode === layer) layer.insertBefore(im, opt.before);
      else layer.appendChild(im);
      const ez = opt.ease || 'cubic-bezier(.2,.7,.3,1)';
      frames = frames.map((f, j) =>
        j < frames.length - 1 && !f.easing ? Object.assign({}, f, { easing: ez }) : f,
      );
      const a = im.animate(frames, { duration: RMO ? dur * 0.6 : dur, easing: 'linear', fill: 'forwards' });
      a.onfinish = () => im.remove();
      return im;
    } catch (e) {
      return null;
    }
  }
  P.fx3on = fx3on;
  // V5 test session marker (this app session only): the app shell then routes Continue / tabs to the approved V5 pages and levels to their V5 versions
  try {
    if (typeof location !== 'undefined' && /[?&]v5=/.test(location.search))
      sessionStorage.setItem('gbb_v5', '1');
  } catch (e) {}
  window.GBB_V5X = true;
  // victory: the engine's existing transient call comboText('LEVEL CLEAR!') at the start of win() (previously suppressed) now shows the isolated
  // "Level Clear!" lettering for ~1.3 s over the board top, V5 levels only. Results card, its own title, stars and flow are unchanged.
  // victory celebration (Option B reference): the approved teal and gold streamers pop in beside the Level Clear lettering with a few gold twinkles,
  // drift a little and fade within ~1.4 s. Nothing flies across the HUD or Rambo; the board does not move.

  const LCS = ['streamer_2_teal', 'streamer_3_gold'].map((n) => B3 + n + '.png');
  const LCT = 'fx2/confetti_twinkle.webp?v=1';
  function lcConfetti(app, y, W, H) {
    if (RMO) return;
    const S = window.S_(),
      put = (src, x, yy, s, z) => {
        const c = document.createElement('img');
        c.src = src;
        c.alt = '';
        c.className = 'v5lcc';
        c.style.cssText = `position:absolute;left:${x - s / 2}px;top:${yy - s / 2}px;width:${s}px;height:${s}px;object-fit:contain;pointer-events:none;z-index:${z}`;
        app.appendChild(c);
        return c;
      };
    const sz = H * 1.25;
    [
      [-0.5, -0.28, 0, -14],
      [0.5, -0.3, 1, 12],
      [-0.4, 0.42, 1, 10],
      [0.42, 0.4, 0, -10],
    ].forEach(([fx, fy, k, r], j) => {
      const c = put(LCS[k], 195 + fx * W, y + fy * H, sz * (j < 2 ? 1 : 0.8), 37);
      c.animate(
        [
          { transform: `scale(.35) rotate(${r - 20}deg)`, opacity: 0 },
          { transform: `scale(1.05) rotate(${r}deg)`, opacity: 1, offset: 0.22 },
          { transform: `scale(1) rotate(${r}deg)`, opacity: 1, offset: 0.7 },
          { transform: `translateY(16px) scale(.96) rotate(${r + 6}deg)`, opacity: 0 },
        ],
        { duration: 1400, delay: 80 + j * 60, easing: 'ease-out', fill: 'both' },
      ).onfinish = () => c.remove();
    });
    [
      [-0.3, -0.55, 14],
      [0.18, -0.6, 11],
      [0.33, 0.55, 13],
      [-0.15, 0.6, 10],
    ].forEach(([fx, fy, s], j) => {
      const c = put(LCT, 195 + fx * W, y + fy * H, s, 39);
      c.animate(
        [
          { transform: 'scale(0) rotate(0deg)', opacity: 0 },
          { transform: 'scale(1.15) rotate(40deg)', opacity: 1, offset: 0.4 },
          { transform: 'scale(.3) rotate(90deg)', opacity: 0 },
        ],
        { duration: 700, delay: 200 + j * 110, easing: 'ease-out', fill: 'both' },
      ).onfinish = () => c.remove();
    });
    if (S) S.lcConfetti = (S.lcConfetti || 0) + 8;
  }
  // remaining-moves bonus: when the engine turns a leftover move into a blast on a toy (after the win), a small approved gold glint marks that toy in its own cell.
  // No line from the Moves counter or Rambo; the blast then fires with the approved streak / shockwave.
  P.pieceEffect = (p) => {
    try {
      const S = window.S_();
      if (S && !S.over && S.busy && p && p.sp && p._v5c !== p.sp && fx3on()) {
        p._v5c = p.sp;
        let cl = null;
        for (const row of S.cells) for (const c of row || []) if (c && c.p === p) cl = c;
        if (cl) {
          popGlint(cl, 1.2, 360);
          S.created = (S.created || 0) + 1;
          try {
            const im = p.el && p.el.querySelector('img');
            im &&
              im.animate(
                [
                  { transform: 'scale(.72)', filter: 'brightness(1)' },
                  {
                    transform: 'scale(1.22)',
                    filter: 'brightness(1.55) drop-shadow(0 0 5px #fff)',
                    offset: 0.45,
                  },
                  { transform: 'scale(1)', filter: 'brightness(1)' },
                ],
                { duration: 320, easing: 'ease-out' },
              );
          } catch (e) {}
        }
      }
      if (S && S.over && p && p.sp && p.dc != null && !p._v5b && fx3on()) {
        p._v5b = 1;
        let cell = null;
        for (const row of S.cells) for (const c of row || []) if (c && c.p === p) cell = c;
        if (cell) {
          const cs = CS_(),
            L = ovLayer('v5fx3', 6);
          fxSpr(
            L,
            C5 + 'fx_celebration_glint.png',
            (cell.c + 0.5) * cs,
            (cell.r + 0.5) * cs,
            cs * 1.25,
            cs * 1.25,
            [
              { transform: 'scale(.4) rotate(0deg)', opacity: 0 },
              { transform: 'scale(1) rotate(20deg)', opacity: 1, offset: 0.35 },
              { transform: 'scale(1.1) rotate(35deg)', opacity: 0 },
            ],
            380,
          );
          S.bonusCues = (S.bonusCues || 0) + 1;
        }
      }
    } catch (e) {}
  };

  P.levelClear = () => {
    try {
      if (fx3on()) {
        const S = window.S_(),
          app = document.getElementById('app');
        if (app && S) {
          const cs = CS_(),
            W = Math.min(360, (app.offsetWidth || 390) * 0.88),
            H = (W * 480) / 2048,
            y = (S.top || 300) + cs * 0.95;
          const i = document.createElement('img');
          i.src = B3 + 'level_clear_lettering.png';
          i.alt = 'Level Clear!';
          i.className = 'v5lc';
          i.style.cssText = `position:absolute;left:50%;top:${y - H / 2}px;width:${W}px;height:${H}px;margin-left:${-W / 2}px;pointer-events:none;z-index:38;filter:drop-shadow(0 5px 6px rgba(0,20,40,.35))`;
          app.appendChild(i);
          S.levelClearShown = (S.levelClearShown || 0) + 1;
          i.animate(
            [
              { transform: 'scale(.55)', opacity: 0 },
              { transform: 'scale(1.06)', opacity: 1, offset: 0.2 },
              { transform: 'scale(1)', opacity: 1, offset: 0.32 },
              { transform: 'scale(1)', opacity: 1, offset: 0.8 },
              { transform: 'translateY(-14px) scale(1.02)', opacity: 0 },
            ],
            { duration: RMO ? 800 : 1300, easing: 'ease-out', fill: 'forwards' },
          ).onfinish = () => i.remove();
          lcConfetti(app, y, W, H);
        }
        return;
      }
    } catch (e) {}
  };

  // portal pulses: the engine marks a portal pair "used" when it really moves a toy through it (once per pair per gravity pass).
  // Each new use pulses that pair's own sending hatch (cell y + 227/256) and receiving hatch (cell y + 29/256), teal = pair 1, purple = pair 2.
  (function portalWatch() {
    const seen = new Map();
    const tick = () => {
      try {
        const S = window.S_();
        if (S && S.portals && S.portals.length && fx3on()) {
          const cs = CS_();
          S.portals.forEach((q) => {
            const was = seen.get(q);
            if (q.used && !was) {
              const col = { 1: 'teal', 2: 'purple' }[String(q.id)];
              if (col) {
                const L = ovLayer('v5fx3', 6),
                  w = cs;
                [
                  [q.outC, 227],
                  [q.inC, 29],
                ].forEach(([c, yy]) =>
                  fxSpr(
                    L,
                    B3 + 'portal_pulse_' + col + '.png',
                    (c.c + 0.5) * cs,
                    c.r * cs + (cs * yy) / 256,
                    w,
                    w,
                    [
                      { transform: 'scale(.6)', opacity: 0 },
                      { transform: 'scale(1)', opacity: 1, offset: 0.35 },
                      { transform: 'scale(1.08)', opacity: 0 },
                    ],
                    300,
                  ),
                );
                S.portPulses = (S.portPulses || 0) + 1;
              }
            }
            seen.set(q, !!q.used);
          });
        } else seen.clear();
      } catch (e) {}
    };
    P.portal = tick;
  })();
  // ---- V5 excitement pass: how "hot" the board is right now (specials fired close together, or a special+special combo), a light board
  // nudge for bombs and combos (CSS translate, composes with the board's own transform; geometry unchanged), and the approved gold glint as the
  // activation / creation pop on the exact cell. No new art.
  // once every goal is complete, go straight to the win: end-of-turn launcher / mud-spread animations no longer change anything

  const HY = { t: 0, n: 0, combo: 0 };
  function hype() {
    const now = performance.now();
    if (now - HY.t > 380) HY.n = 0;
    HY.n++;
    HY.t = now;
    return HY.n + (now < HY.combo ? 2 : 0);
  }
  function kick(a, ms) {
    try {
      const b = document.getElementById('board');
      if (!b || RMO) return;
      b.animate(
        [
          [0, 0],
          [a, -a * 0.6],
          [-a * 0.8, a * 0.5],
          [a * 0.45, a * 0.3],
          [0, 0],
        ].map(([x, y]) => ({ translate: x + 'px ' + y + 'px' })),
        { duration: ms, easing: 'ease-out' },
      );
    } catch (e) {}
  }
  function popGlint(cell, sz, dur) {
    try {
      const cs = CS_();
      fxSpr(
        ovLayer('v5fx3', 6),
        B3 + 'fx_gate_unlock_glint.png',
        (cell.c + 0.5) * cs,
        (cell.r + 0.5) * cs,
        cs * sz,
        cs * sz,
        [
          { transform: 'scale(.3) rotate(0deg)', opacity: 0 },
          { transform: 'scale(1) rotate(25deg)', opacity: 1, offset: 0.3 },
          { transform: 'scale(1.15) rotate(40deg)', opacity: 0 },
        ],
        dur,
      );
    } catch (e) {}
  }
  P.combo = (cb, pa, pb) => {
    try {
      if (fx3on() && pa && pb && pa.sp && pb.sp) {
        HY.combo = performance.now() + 1100;
        kick(3.2, 280);
        try {
          if (GBB_BFX.combo(cb)) throw 0;
          const cs = CS_();
          fxSpr(
            ovLayer('v5fx3', 6),
            C5 + 'fx_special_combo_flash.png',
            (cb.c + 0.5) * cs,
            (cb.r + 0.5) * cs,
            cs * 3.6,
            cs * 3.6,
            [
              { transform: 'scale(.3)', opacity: 0 },
              { transform: 'scale(1)', opacity: 1, offset: 0.35 },
              { transform: 'scale(1.15)', opacity: 0 },
            ],
            230,
          );
        } catch (e) {}
        const S = window.S_();
        if (S) S.combos = (S.combos || 0) + 1;
      }
    } catch (e) {}
  };

  // final objective complete: before the engine's win, the plaque goal icons get the approved gold twinkles and Rambo cheers (his own animation)
  (function goalDoneWatch() {
    let done = null;
    const tick = () => {
      try {
        const S = window.S_();
        if (S && S.goals && S.goals.length && window.GBB_V5X) {
          if (done !== S.goals && S.goals.every((g) => g.left <= 0)) {
            done = S.goals;
            const ap = document.getElementById('app');
            if (ap && !RMO) {
              const ar = ap.getBoundingClientRect(),
                k = ar.width / 390;
              document.querySelectorAll('#g3gl>div img:first-child').forEach((gi, j) => {
                const r = gi.getBoundingClientRect();
                if (r.width < 4) return;
                const cx = (r.left + r.width / 2 - ar.left) / k,
                  cy = (r.top + r.height / 2 - ar.top) / k;
                [
                  [-0.55, -0.5],
                  [0.6, -0.35],
                  [0.1, 0.65],
                ].forEach(([dx, dy], q) => {
                  const c = document.createElement('img');
                  c.src = C5 + 'fx_celebration_glint.png';
                  c.alt = '';
                  c.className = 'v5gdone';
                  const s = 18 + q * 4;
                  c.style.cssText = `position:absolute;left:${cx + (dx * r.width) / k - s / 2}px;top:${cy + (dy * r.height) / k - s / 2}px;width:${s}px;height:${s}px;z-index:41;pointer-events:none`;
                  ap.appendChild(c);
                  c.animate(
                    [
                      { transform: 'scale(0) rotate(0deg)', opacity: 0 },
                      { transform: 'scale(1.2) rotate(45deg)', opacity: 1, offset: 0.4 },
                      { transform: 'scale(.2) rotate(90deg)', opacity: 0 },
                    ],
                    { duration: 600, delay: j * 70 + q * 60, fill: 'both' },
                  ).onfinish = () => c.remove();
                });
              });
            }
            S.goalDone = (S.goalDone || 0) + 1;
          }
        }
      } catch (e) {}
    };
    P.goalDone = tick;
  })();

  // ======== V5 completion art (a/v5/optc, ChatGPT "V5 Completion Art", byte-identical) ========
  const C5 = A + 'optc/';
  const v5css = document.createElement('style');
  v5css.textContent = `
/* painted goal-complete badge replaces the old CSS tick (fits inside the goal's counter slot) */
#g3gl .ok{background:url(${C5}goal_complete_check.png) center/contain no-repeat!important;border:0!important;box-shadow:none!important;color:transparent!important;font-size:0!important;text-shadow:none!important}

#v5ban{position:absolute;left:50%;pointer-events:none;z-index:46;opacity:0;transform:translateX(-50%) scale(.92);transition:opacity .16s,transform .2s cubic-bezier(.2,.8,.3,1.25)}
#v5ban.on{opacity:1;transform:translateX(-50%) scale(1)}#v5ban>img.bg{position:absolute;inset:0;width:100%;height:100%}#v5ban .ln{position:absolute;left:0;right:0;display:flex;justify-content:center}`;
  try {
    document.head.appendChild(v5css);
  } catch (e) {}
  // instruction banner (approved blank navy/cyan plaque + live white/navy painted lettering). It sits just above the booster row,
  // shows for a moment and fades, so it never stays over the board.
  let banT = 0;
  function v5Banner(l1, l2, ms) {
    try {
      const app = document.getElementById('app'),
        bs = document.querySelector('#g3 .bs');
      if (!app || !window.GBBText) return;
      let b = document.getElementById('v5ban');
      if (!b) {
        b = document.createElement('div');
        b.id = 'v5ban';
        const bg = new Image();
        bg.className = 'bg';
        bg.alt = '';
        bg.src = C5 + 'booster_instruction_banner.png';
        b.appendChild(bg);
        app.appendChild(b);
      }
      [...b.querySelectorAll('.ln')].forEach((e) => e.remove());
      const W = Math.min(300, (app.offsetWidth || 390) * 0.78),
        H = (W * 420) / 1600;
      Object.assign(b.style, { width: W + 'px', height: H + 'px' });
      const ar = app.getBoundingClientRect(),
        k = ar.width / 390;
      let top = (app.offsetHeight || 852) * 0.7;
      if (bs) {
        const r = bs.getBoundingClientRect();
        top = (r.top - ar.top) / k - H - 4;
      }
      b.style.top = top + 'px';
      const add = (t, cap, y) => {
        const d = document.createElement('div');
        d.className = 'ln';
        d.style.top = y + 'px';
        const s = document.createElement('div');
        s.style.position = 'relative';
        GBBText(s, t, 'white', cap, {});
        d.appendChild(s);
        b.appendChild(d);
        requestAnimationFrame(() => {
          const w = s.scrollWidth || s.offsetWidth;
          if (w > W * 0.84) {
            s.style.transform = 'scale(' + (W * 0.84) / w + ')';
            s.style.transformOrigin = '50% 50%';
          }
        });
      };
      if (l2) {
        add(l1, H * 0.2, H * 0.2);
        add(l2, H * 0.13, H * 0.56);
      } else add(l1, H * 0.22, H * 0.34);
      b.setAttribute('aria-label', l1 + (l2 ? '. ' + l2 : ''));
      b.classList.add('on');
      clearTimeout(banT);
      banT = setTimeout(() => b.classList.remove('on'), ms || 2000);
    } catch (e) {}
  }
  const BAN = {
    0: ['Tap any toy to clear it', 'Tap the booster again to cancel'],
    1: ['Tap two toys side by side to swap', 'Tap the booster again to cancel'],
    2: ['Tap where to blast', 'Tap the booster again to cancel'],
  };
  P.shuffleEffect = () => {
    const S = window.S_();
    if (fx3on() && S && !S.busy && !S.over && SAVE.boost && SAVE.boost[3]) {
      const L = ovLayer('v5fx3', 6),
        cs = CS_(),
        bw = (S.cells[0] || []).length * cs,
        bh = S.cells.length * cs;
      fxSpr(
        L,
        C5 + 'fx_shuffle.png',
        bw / 2,
        bh / 2,
        Math.max(bw, bh) * 0.9,
        Math.max(bw, bh) * 0.9,
        [
          { transform: 'scale(.6) rotate(0deg)', opacity: 0 },
          { transform: 'scale(1) rotate(30deg)', opacity: 0.9, offset: 0.4 },
          { transform: 'scale(1.05) rotate(60deg)', opacity: 0 },
        ],
        300,
      );
    }
  };
  P.boosterHint = () => {
    try {
      const S2 = window.S_();
      if (fx3on() && S2 && S2.booster >= 0 && BAN[S2.booster]) v5Banner(...BAN[S2.booster], 2200);
      else {
        const b = document.getElementById('v5ban');
        b && b.classList.remove('on');
      }
    } catch (e) {}
  };
  P.boosterEffect = (cell) => {
    try {
      const S = window.S_();
      if (fx3on() && S && S.booster >= 0 && cell && !S.busy) {
        const cs = CS_(),
          L = ovLayer('v5fx3', 6),
          x = (cell.c + 0.5) * cs,
          y = (cell.r + 0.5) * cs,
          k = S.booster;
        if (k === 0 && (cell.p || cell.b))
          fxSpr(
            L,
            C5 + 'fx_paw_tap.png',
            x,
            y,
            cs * 1.7,
            cs * 1.7,
            [
              { transform: 'scale(.3)', opacity: 0 },
              { transform: 'scale(1)', opacity: 1, offset: 0.4 },
              { transform: 'scale(1.12)', opacity: 0 },
            ],
            220,
          );
        else if (k === 2) {
          window.__v5bombBoost = performance.now();
          fxSpr(
            L,
            C5 + 'fx_bomb_booster.png',
            x,
            y,
            cs * 5.4,
            cs * 5.4,
            [
              { transform: 'scale(.2)', opacity: 1 },
              { transform: 'scale(.9)', opacity: 1, offset: 0.5 },
              { transform: 'scale(1)', opacity: 0 },
            ],
            340,
          );
          kick(2.6, 240);
        } else if (
          k === 1 &&
          S.bsel &&
          cell.p &&
          Math.abs(S.bsel.r - cell.r) + Math.abs(S.bsel.c - cell.c) === 1
        ) {
          const a = S.bsel,
            mx = ((a.c + cell.c) / 2 + 0.5) * cs,
            my = ((a.r + cell.r) / 2 + 0.5) * cs,
            rot = a.r === cell.r ? 0 : 90;
          fxSpr(
            L,
            C5 + 'fx_free_swap.png',
            mx,
            my,
            cs * 2.3,
            cs * 2.3,
            [
              { transform: `rotate(${rot}deg) scale(.4)`, opacity: 0 },
              { transform: `rotate(${rot}deg) scale(1)`, opacity: 1, offset: 0.45 },
              { transform: `rotate(${rot}deg) scale(1.08)`, opacity: 0 },
            ],
            240,
          );
        }
        if (k !== 1 || S.bsel) {
          const b = document.getElementById('v5ban');
          b && b.classList.remove('on');
        }
      }
    } catch (e) {}
  };
  // V5 messages (e.g. the automatic "no moves" shuffle) use the same banner; a manual Shuffle booster never claims there were no moves
  P.noMoves = () => v5Banner('No moves left - shuffling!', null, 1400);
  // old combo words ("MEGA COMBO!" etc.) are not V5 lettering: only the approved Level Clear title stays
  // rainbow ball: brief charge + radial burst on the activated toy, then thin links to the toys it really clears (capped, batched)
  {
    let src = null,
      t0 = 0,
      n = 0;
    P.zap = (a, b) => {
      if (!fx3on() || !a || !b) return;
      const now = performance.now();
      if (a !== src || now - t0 > 350) {
        src = a;
        n = 0;
        rbBurst(a);
      }
      t0 = now;
      if (n < 20 || (window.GBB_BFX && GBB_BFX.v5())) rbLink(a, b, n);
      n++;
    };
  }
  // flyer: the new flyer toy flies to its real target with the approved cyan streak behind it
  P.fly = async (a, b, img) => {
    if (!fx3on()) return;
    const fx = document.getElementById('fx');
    const [x1, y1] = center(a),
      [x2, y2] = center(b);
    // ChatGPT FX: the flyer toy follows the renderer's arc and timing exactly (310 ms); the renderer draws its trail and the impact
    if (window.GBB_BFX && GBB_BFX.flyer(a, b)) {
      const cs = CS_(),
        src = /bomb/.test(img) ? 'bomb' : /rainbow/.test(img) ? 'rainbow_ball' : 'flyer',
        s = cs * 1.05,
        kf = [];
      for (let q = 0; q <= 24; q++) {
        const P = GBB_BFX.flyerPath(a, b, q / 24);
        if (P) kf.push({ transform: `translate(${P.x - x1}px,${P.y - y1}px)` });
      }
      if (kf.length < 2)
        kf.push({ transform: 'translate(0,0)' }, { transform: `translate(${x2 - x1}px,${y2 - y1}px)` });
      const im = document.createElement('img');
      im.src = C5 + src + '.png?v=1';
      im.alt = '';
      im.style.cssText = `position:absolute;left:${x1 - s / 2}px;top:${y1 - s / 2}px;width:${s}px;height:${s}px;z-index:30;pointer-events:none`;
      fx.appendChild(im);
      await im.animate(kf, { duration: 310, easing: 'linear' }).finished;
      im.remove();
      await new Promise((r) => setTimeout(r, 0));
      return;
    }
    const cs = CS_(),
      src = /bomb/.test(img) ? 'bomb' : /rainbow/.test(img) ? 'rainbow_ball' : 'flyer',
      s = cs * 1.05;
    const st = document.createElement('img');
    st.src = C5 + 'fx_cyan_streak.png';
    st.alt = '';
    const sl = cs * 2.2;
    st.style.cssText = `position:absolute;left:0;top:0;width:${sl}px;height:${sl}px;transform-origin:${sl * 0.92}px ${sl * 0.46}px;z-index:29;pointer-events:none;opacity:0`;
    fx.appendChild(st);
    const im = document.createElement('img');
    im.src = C5 + src + '.png?v=1';
    im.alt = '';
    im.style.cssText = `position:absolute;left:${x1 - s / 2}px;top:${y1 - s / 2}px;width:${s}px;height:${s}px;z-index:30;pointer-events:none`;
    fx.appendChild(im);
    const an = im.animate(
      [
        { transform: 'translate(0,0) scale(1) rotate(0)' },
        { transform: 'translate(0,0) scale(1.2) rotate(10deg)', offset: 0.14 },
        {
          transform: `translate(${(x2 - x1) / 2}px,${(y2 - y1) / 2 - cs * 1.2}px) scale(1.25) rotate(-18deg)`,
        },
        { transform: `translate(${x2 - x1}px,${y2 - y1}px) scale(1) rotate(0)` },
      ],
      { duration: 480, easing: 'ease-in-out' },
    );
    let px = x1,
      py = y1;
    const tk = () => {
      if (!im.isConnected) return;
      const r = im.getBoundingClientRect(),
        fr = fx.getBoundingClientRect(),
        kk = fr.width / (fx.offsetWidth || fr.width || 1),
        x = (r.left + r.width / 2 - fr.left) / kk,
        y = (r.top + r.height / 2 - fr.top) / kk;
      if (Math.hypot(x - px, y - py) > 0.5) {
        const ang = (Math.atan2(y - py, x - px) * 180) / Math.PI;
        st.style.transform = `translate(${x - sl * 0.92}px,${y - sl * 0.46}px) rotate(${ang}deg)`;
        st.style.opacity = '1';
      }
      px = x;
      py = y;
      requestAnimationFrame(tk);
    };
    requestAnimationFrame(tk);
    await an.finished;
    im.remove();
    try {
      popGlint(b, 1.05, 260);
    } catch (e) {}
    st.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).onfinish = () => st.remove();
    await new Promise((r) => setTimeout(r, 0));
  };

  P.finale = async () => {
    if (!fx3on() || FAST) return;
    const cs = CS_(),
      L = ovLayer('v5fx3', 6),
      x = (cs * COLS) / 2,
      y = (cs * S.R) / 2,
      wd = cs * Math.min(COLS, S.R) * 1.1;
    if (!(window.GBB_BFX && GBB_BFX.victory()))
      fxSpr(
        L,
        B3 + 'fx_bomb_shockwave.png',
        x,
        y,
        wd,
        wd,
        [
          { transform: 'scale(.15)', opacity: 1 },
          { transform: 'scale(.8)', opacity: 1, offset: 0.5 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        520,
      );
    if (!(window.GBB_BFX && GBB_BFX.v5()))
      [
        [0, 0, 1.9],
        [-0.3, -0.25, 1.1],
        [0.3, -0.2, 1.2],
        [-0.25, 0.28, 1],
        [0.28, 0.3, 1.1],
      ].forEach(([dx, dy, k], i) =>
        setTimeout(() => {
          try {
            fxSpr(
              L,
              C5 + 'fx_celebration_glint.png',
              x + dx * cs * COLS,
              y + dy * cs * S.R,
              cs * 1.4 * k,
              cs * 1.4 * k,
              [
                { transform: 'scale(.3) rotate(0)', opacity: 0 },
                { transform: 'scale(1) rotate(25deg)', opacity: 1, offset: 0.4 },
                { transform: 'scale(1.15) rotate(45deg)', opacity: 0 },
              ],
              520,
            );
          } catch (e) {}
        }, i * 70),
      );
    kick(3, 260);
    try {
      if (SAVE.sound && window.BA) BA.play('victory_finale', { gap: 400 });
    } catch (e) {}
    await wait(560);
  };
  function rbBurst(cell) {
    try {
      if (GBB_BFX.combo(cell)) {
        kick(2.4, 240);
        const S = window.S_();
        if (S) S.rainbows = (S.rainbows || 0) + 1;
        return;
      }
    } catch (e) {}
    try {
      const cs = CS_(),
        L = ovLayer('v5fx3', 6),
        x = (cell.c + 0.5) * cs,
        y = (cell.r + 0.5) * cs;
      fxSpr(
        L,
        C5 + 'fx_colour_bomb_burst.png',
        x,
        y,
        cs * 3.6,
        cs * 3.6,
        [
          { transform: 'scale(.25)', opacity: 0.8 },
          { transform: 'scale(.45)', opacity: 1, offset: 0.35 },
          { transform: 'scale(1)', opacity: 1, offset: 0.7 },
          { transform: 'scale(1.08)', opacity: 0 },
        ],
        340,
      );
      kick(2.4, 240);
      const S = window.S_();
      if (S) S.rainbows = (S.rainbows || 0) + 1;
    } catch (e) {}
  }
  function rbLink(a, b, i) {
    try {
      if (GBB_BFX.link(a, b, i)) return;
    } catch (e) {}
    try {
      const cs = CS_(),
        L = ovLayer('v5fx3', 6),
        ax = (a.c + 0.5) * cs,
        ay = (a.r + 0.5) * cs,
        bx = (b.c + 0.5) * cs,
        by = (b.r + 0.5) * cs,
        len = Math.hypot(bx - ax, by - ay);
      if (len < 2) return;
      const W = len / 0.9,
        ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
      const im = document.createElement('img');
      im.src = C5 + 'fx_colour_bomb_link.png';
      im.alt = '';
      im.className = 'v5fx3';
      im.style.cssText = `position:absolute;pointer-events:none;left:${ax - W * 0.05}px;top:${ay - W * 0.51}px;width:${W}px;height:${W}px;transform-origin:${W * 0.05}px ${W * 0.51}px;z-index:2`;
      L.appendChild(im);
      im.animate(
        [
          { transform: `rotate(${ang}deg) scaleX(.05)`, opacity: 0 },
          { transform: `rotate(${ang}deg) scaleX(1)`, opacity: 1, offset: 0.45 },
          { transform: `rotate(${ang}deg) scaleX(1)`, opacity: 0 },
        ],
        { duration: 300, delay: 90 + Math.floor(i / 6) * 45, fill: 'both', easing: 'ease-out' },
      ).onfinish = () => im.remove();
    } catch (e) {}
  }
  // ======== ChatGPT "V5 FX Candidate" (a/v5/fxc: bobo_fx_atlas.png + bobo-fx.js, unchanged) ========
  // One transparent canvas over the board (board-local coordinates, CS tiles, board + small margin only). It replaces the
  // ordinary match bursts, the row/column streak, bomb shockwave, rainbow burst/links, flyer trail, double-special flash and
  // the victory finale. Gameplay is untouched: we only time the visual pop of the toys a blast removes to the moment the
  // effect reaches them, and never add a second burst for the same toy.
  window.GBB_BFX = (function () {
    const D = 'a/v5/fxc/',
      DL = new WeakMap();
    let fx = null,
      fxOld = null,
      jw = null,
      jgr = null,
      jq = null,
      img = null,
      cv = null,
      ctx = null,
      raf = 0,
      M = 0,
      lw = 0,
      lh = 0,
      lk = 0; // Kinetic FX 2.0 (ChatGPT) drives gameplay; old BoboFX only for the locked victory finale
    const css = document.createElement('style');
    css.textContent =
      '@keyframes v5bpop{0%{transform:var(--t) scale(1)}55%{transform:var(--t) scale(.88)}94%{transform:var(--t) scale(1.08);opacity:1}100%{transform:var(--t) scale(1.08);opacity:0}}html.v5bfx .pc.pop{animation:v5bpop 105ms linear forwards!important}@keyframes v5jpose{0%{transform:var(--t) scale(1)}47.6%{transform:var(--t) scale(1)}52.4%{transform:var(--t) scale(.941)}57.1%{transform:var(--t) scale(.902)}61.9%{transform:var(--t) scale(.878)}66.7%{transform:var(--t) scale(.865)}71.4%{transform:var(--t) scale(.861)}76.2%{transform:var(--t) scale(.86)}81%{transform:var(--t) scale(.983)}85.7%{transform:var(--t) scale(1.062)}90.5%{transform:var(--t) scale(1.103)}95.2%{transform:var(--t) scale(1.118);opacity:1}99%{transform:var(--t) scale(1.12);opacity:1}100%{transform:var(--t) scale(1.12);opacity:0}}html.v5bfx .pc.pop.v5jw{animation:v5jpose 105ms linear forwards!important}';
    document.head.appendChild(css);

    function load() {
      if (fx) return true;
      if (!img) {
        img = new Image();
        img.onload = load;
        img.src = D + 'bobo_fx_atlas.png?v=1';
      }
      if (!img.naturalWidth || !window.BoboImpactFX) return false;
      fx = BoboImpactFX.create(img, { reducedMotion: !!RMO });
      document.documentElement.classList.add('v5bfx');
      return true;
    }
    // ChatGPT "Jewel Impact" (ordinary matches only): created once the RC12 renderer and atlas are ready; RC12 debris stays the fallback
    const jewel = () => {
      if (window.__noJewel) return null;
      if (!jw && fx && window.BoboJewelImpact && img && img.complete)
        try {
          jw = BoboJewelImpact.create(img, { reducedMotion: !!RMO });
        } catch (e) {
          jw = null;
        }
      return jw;
    };
    // the real matched lines of this clearing step (recorded from the game's own findGroups, valid only for the same synchronous step)
    P.groups = (r) => {
      jgr = r?.length ? { g: r, t: performance.now() } : null;
      if (jgr)
        queueMicrotask(() => {
          jgr = null;
        });
    };
    const oldFx = () => {
      if (!fxOld && window.BoboFX && img && img.complete)
        try {
          fxOld = BoboFX.create(img);
        } catch (e) {}
      return fxOld;
    };
    const v5 = () => {
        try {
          return !!window.GBB_V5X && fx3on();
        } catch (e) {
          return false;
        }
      },
      on = () => v5() && load();
    // Defer the 2.4 MB effects atlas until the Ready card has the connection.
    if (!window.GBB_FRAMED) load();
    function canvas() {
      const S = window.S_(),
        cs = CS_(),
        L = ovLayer('v5fx3', 6),
        W = COLS * cs,
        H = S.R * cs;
      M = Math.round(cs * 0.35);
      if (!cv || !cv.isConnected) {
        cv = document.createElement('canvas');
        cv.id = 'bfxcv';
        cv.style.cssText = 'position:absolute;pointer-events:none;z-index:3';
        L.appendChild(cv);
        ctx = cv.getContext('2d');
      }
      const w = W + 2 * M,
        h = H + 2 * M;
      if (w !== lw || h !== lh) {
        cv.style.left = -M + 'px';
        cv.style.top = -M + 'px';
        cv.style.width = w + 'px';
        cv.style.height = h + 'px';
        lw = w;
        lh = h;
        lk = 0;
      }
      const r = cv.getBoundingClientRect(),
        px = Math.min(3, Math.max(1, (r.width / w || 1) * (devicePixelRatio || 1)));
      if (Math.abs(px - lk) > 0.01) {
        cv.width = Math.round(w * px);
        cv.height = Math.round(h * px);
        lk = px;
      }
    }
    function frame() {
      raf = 0;
      if (!fx || !cv) return;
      ctx.setTransform(lk, 0, 0, lk, 0, 0);
      ctx.clearRect(0, 0, lw, lh);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, lw, lh);
      ctx.clip();
      ctx.translate(M, M);
      const tn = performance.now();
      try {
        fx.render(ctx, tn);
      } catch (e) {}
      try {
        if (fxOld) fxOld.render(ctx, tn);
      } catch (e) {}
      try {
        if (jw) jw.render(ctx, tn);
      } catch (e) {}
      ctx.restore();
      if (fx.active || (fxOld && fxOld.active) || (jw && jw.active)) raf = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, lw, lh);
    }
    function go() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    const cs = () => CS_(),
      cx = (c) => (c.c + 0.5) * cs(),
      cy = (c) => (c.r + 0.5) * cs();
    const typeOf = (p) => {
      try {
        const i = p && p.el && p.el.querySelector('img'),
          n = i ? (i.getAttribute('src') || '').split('/').pop() : '';
        const m = n.match(/^(red_ball|blue_rope|green_tennis|gold_paw|purple_bone)/);
        return m ? m[1] : null;
      } catch (e) {
        return null;
      }
    };
    // the toy's own pop is held until its effect arrives (visual only; the engine already removed it)
    function hold(p, ms) {
      if (p && p.el && ms > 0) DL.set(p, { ms, t: performance.now() });
    }
    P.delayPop = (p) => {
      const d = p && DL.get(p);
      if (d && on() && !(typeof FAST !== 'undefined' && FAST) && performance.now() - d.t < 700) {
        DL.delete(p);
        const el = p.el,
          dl = Math.max(0, d.ms - 70);
        el.style.animationDelay = dl + 'ms';
        el.classList.add('pop');
        setTimeout(() => el.remove(), dl + 110);
        return true;
      }
      return false;
    };

    const done = new WeakSet();
    let org = null,
      flyT = null,
      lastCombo = { t: 0, k: '' };
    const LG = (k, o) => {
      try {
        const l = window.__bfxlog;
        if (l) {
          o = o || {};
          o.k = k;
          o.t = Math.round(performance.now());
          l.push(o);
          if (l.length > 4000) l.shift();
        }
      } catch (e) {}
    };
    const pid = (p) => p && p.id;
    // one Jewel Impact call per clearing step: hits = the real cleared toys, groups = each real matched line in adjacent order
    function flushJ() {
      const b = jq;
      jq = null;
      if (!b || !jw) return;
      const key = (c) => c.r + ',' + c.c,
        H = new Map();
      b.cells.forEach((c, i) => H.set(key(c), b.hits[i]));
      const lines = [];
      b.groups.forEach((g) => {
        const cs_ = (g.cells || []).filter((c) => H.has(key(c)));
        const run = (arr, ax) => {
          arr.sort((a, b) => a[ax] - b[ax]);
          let cur = [];
          arr.forEach((c) => {
            if (cur.length && c[ax] !== cur[cur.length - 1][ax] + 1) {
              if (cur.length >= 3) lines.push(cur);
              cur = [];
            }
            cur.push(c);
          });
          if (cur.length >= 3) lines.push(cur);
        };
        const byR = {},
          byC = {};
        cs_.forEach((c) => {
          (byR[c.r] = byR[c.r] || []).push(c);
          (byC[c.c] = byC[c.c] || []).push(c);
        });
        Object.values(byR).forEach((a) => run(a, 'c'));
        Object.values(byC).forEach((a) => run(a, 'r'));
      });
      try {
        jw.match({
          hits: b.hits,
          groups: lines.map((l) => l.map((c) => H.get(key(c)))),
          tile: cs(),
          at: b.at,
          cascade: b.cascade,
        });
        LG('jewel', { n: b.hits.length, lines: lines.length, cascade: b.cascade });
      } catch (e) {}
      go();
    }
    const tColor = (dc) => {
      try {
        const S = window.S_();
        for (const row of S.cells)
          for (const c of row) {
            if (c && c.p && !c.p.sp && c.p.t === dc) {
              const t = typeOf(c.p);
              if (t) return t;
            }
          }
      } catch (e) {}
      return 'gold_paw';
    };
    const origin = (cell, at, tile) => {
      if (!org || !cell || org.cell.r !== cell.r || org.cell.c !== cell.c || performance.now() - org.t > 400)
        return;
      const o = org;
      org = null;
      if (done.has(o.p)) return;
      done.add(o.p);
      fx.burst({ x: cx(cell), y: cy(cell), tile, type: o.type, at, power: 1.15 });
      LG('debris', { id: pid(o.p), src: 'origin', r: cell.r, c: cell.c });
    };
    return {
      on,
      v5,
      load,
      // the special toy that sets off a row/column/bomb: held through the charge and broken once at its own impact
      origin(p, cell) {
        if (!v5() || !p || !cell || !p.el) return false;
        if (!load()) return false;
        hold(p, 120);
        org = { p, cell, t: performance.now(), type: tColor(p.dc != null && p.dc >= 0 ? p.dc : p.t) };
        return true;
      },
      // ordinary removal (called from game_fx3 pop): one burst at impact, unless a blast already owns this toy
      burst(cell, p) {
        if (!v5() || !cell) return false;
        if (!load()) return true;
        if (p && done.has(p)) {
          LG('skip', { id: pid(p) });
          return true;
        }
        const t = typeOf(p);
        if (!t) {
          LG('notype', { id: pid(p) });
          return false;
        }
        const now = performance.now(),
          fl = flyT && flyT.r === cell.r && flyT.c === cell.c && now < flyT.at + 300;
        if (fl) flyT = null;
        if (p) done.add(p);
        const J = !fl && jgr && jgr.g.some((g) => g.cells && g.cells.includes(cell)) ? jewel() : null;
        if (J) {
          try {
            p && p.el && p.el.classList.add('v5jw');
          } catch (e) {}
          if (!jq) {
            jq = {
              hits: [],
              cells: [],
              groups: jgr.g,
              at: now + 105,
              cascade: (() => {
                try {
                  return Math.max(0, (window.S_().combo || 1) - 1);
                } catch (e) {
                  return 0;
                }
              })(),
            };
            queueMicrotask(flushJ);
          }
          jq.hits.push({ x: cx(cell), y: cy(cell), type: t });
          jq.cells.push(cell);
          LG('debris', { id: pid(p), src: 'jewel', r: cell.r, c: cell.c });
          canvas();
          go();
          return true;
        }
        fx.burst({
          x: cx(cell),
          y: cy(cell),
          tile: cs(),
          type: t,
          at: fl ? now : now + 100,
          power: fl ? 1.35 : 1,
        });
        LG('debris', { id: pid(p), src: fl ? 'flyer' : 'match', r: cell.r, c: cell.c });
        canvas();
        go();
        return true;
      },
      streak(cell, dir) {
        if (!v5() || !cell) return false;
        if (!load()) return true;
        const S = window.S_(),
          row = dir === 'row',
          n = row ? COLS : S.R,
          now = performance.now(),
          tile = cs(),
          CH = 120;
        canvas();
        fx.charge({ x: cx(cell), y: cy(cell), tile, at: now, duration: CH + 50, color: '#ffcb46' });
        origin(cell, now + CH, tile);
        LG('streak', { dir, r: cell.r, c: cell.c });
        const at = (i) => (row ? S.cells[cell.r][i] : S.cells[i] && S.cells[i][cell.c]);
        const o = row ? cell.c : cell.r;
        [-1, 1].forEach((sg) => {
          let far = -1;
          const hits = [];
          for (let i = o + sg; i >= 0 && i < n; i += sg) {
            const c = at(i);
            if (!c) continue;
            far = i;
            if (c.p && !c.b && !done.has(c.p)) {
              const t = typeOf(c.p);
              if (t) {
                hits.push({ x: cx(c), y: cy(c), type: t, _p: c.p });
              }
            }
          }
          if (far < 0) return;
          const fc = row ? { r: cell.r, c: far } : { r: far, c: cell.c },
            x = cx(cell),
            y = cy(cell),
            tx = cx(fc),
            ty = cy(fc),
            dist = Math.hypot(tx - x, ty - y),
            dur = Math.max(130, Math.min(300, (dist / tile) * 55));
          hits.forEach((h) => {
            const d = Math.hypot(h.x - x, h.y - y);
            if (done.has(h._p)) return;
            done.add(h._p);
            LG('debris', { id: pid(h._p), src: 'streak' });
            hold(h._p, CH + dur * Math.min(1, d / Math.max(dist, 1)));
          });
          fx.streak({
            x,
            y,
            toX: tx,
            toY: ty,
            tile,
            at: now + CH,
            travel: dur,
            type: hits[0] ? hits[0].type : 'blue_rope',
            hits: hits.map(({ x, y, type }) => ({ x, y, type })),
          });
        });
        go();
        return true;
      },
      bomb(cell, rad) {
        if (!v5() || !cell) return false;
        if (!load()) return true;
        const now = performance.now(),
          tile = cs(),
          x = cx(cell),
          y = cy(cell),
          hits = [],
          CH = 120,
          seen = new Set();
        canvas();
        fx.charge({ x, y, tile, at: now, duration: CH + 60, color: '#ffb32c' });
        origin(cell, now + CH, tile);
        LG('bomb', { r: cell.r, c: cell.c, rad: rad || 2 });
        try {
          areaBomb(cell.r, cell.c, rad || 2).forEach((c) => {
            if (c && c !== cell && c.p && !c.b && !seen.has(c) && !done.has(c.p)) {
              seen.add(c);
              const t = typeOf(c.p);
              if (t) {
                LG('debris', { id: pid(c.p), src: 'bomb' });
                const hx = cx(c),
                  hy = cy(c);
                hits.push({ x: hx, y: hy, type: t });
                done.add(c.p);
                hold(c.p, CH + (Math.hypot(hx - x, hy - y) / tile) * 65);
              }
            }
          });
        } catch (e) {}
        fx.bomb({ x, y, tile, at: now + CH, hits, radius: (rad || 2) + 0.35 });
        go();
        return true;
      },
      combo(cell) {
        if (!v5() || !cell) return false;
        if (!load()) return true;
        const ck = cell.r + ',' + cell.c,
          cn = performance.now();
        if (cn - lastCombo.t < 450) {
          LG('comboDup', {});
          return true;
        }
        lastCombo = { t: cn, k: ck };
        LG('combo', { r: cell.r, c: cell.c });
        canvas();
        fx.combo({ x: cx(cell), y: cy(cell), tile: cs(), at: performance.now() });
        go();
        return true;
      },
      link(a, b, i) {
        if (!v5() || !a || !b) return false;
        if (!load()) return true;
        canvas();
        if (b.p && done.has(b.p)) return true;
        const t = typeOf(b.p),
          st = Math.min(i, 24) * 34;
        if (b.p && t) {
          done.add(b.p);
          hold(b.p, st + 235);
          LG('debris', { id: pid(b.p), src: 'link' });
        }
        LG('link', {});
        fx.link({
          x: cx(a),
          y: cy(a),
          toX: cx(b),
          toY: cy(b),
          tile: cs(),
          at: performance.now() + st,
          travel: 235,
          type: t || undefined,
        });
        go();
        return true;
      },
      flyer(a, b) {
        if (!v5() || !a || !b) return false;
        if (!load()) return true;
        canvas();
        fx.flyer({
          x: cx(a),
          y: cy(a),
          toX: cx(b),
          toY: cy(b),
          tile: cs(),
          at: performance.now(),
          travel: 310,
        });
        flyT = { r: b.r, c: b.c, at: performance.now() + 310 };
        LG('flyer', {});
        go();
        return true;
      },
      flyerPath(a, b, f) {
        return fx && fx.flyerPath
          ? fx.flyerPath({ x: cx(a), y: cy(a), toX: cx(b), toY: cy(b), tile: cs() }, f)
          : null;
      },
      victory() {
        if (!v5()) return false;
        if (!load()) return true;
        const o = oldFx();
        if (!o) return false;
        const S = window.S_();
        canvas();
        o.victory({ x: (COLS * cs()) / 2, y: (S.R * cs()) / 2, tile: cs(), at: performance.now() });
        go();
        return true;
      },
    };
  })();
  // row/column streak and bomb shockwave: draw once at the blast origin
  window.GBB_FXO = {
    beam(cell, dir) {
      if (!fx3on() || !cell) return false;
      try {
        if (GBB_BFX.streak(cell, dir)) {
          if (hype() >= 3) kick(2, 220);
          const S = window.S_();
          S.streaks = (S.streaks || 0) + 1;
          return true;
        }
      } catch (e) {}
      const S = window.S_(),
        cs = CS_(),
        L = ovLayer('v5fx3', 6),
        hv = hype(),
        big = hv >= 3,
        th = cs * (big ? 0.98 : 0.82),
        row = dir === 'row',
        R = S.cells.length,
        C = S.cells[0].length;
      popGlint(cell, big ? 1.5 : 1.05, big ? 380 : 300);
      if (big) kick(2, 220);
      // contiguous active runs along the blast line (the cells the blast actually reaches); the streak is shown only over them
      const n = row ? C : R,
        act = (i) => (row ? !!S.cells[cell.r][i] : !!(S.cells[i] && S.cells[i][cell.c])),
        runs = [];
      let a = -1;
      for (let i = 0; i <= n; i++) {
        if (i < n && act(i)) {
          if (a < 0) a = i;
        } else if (a >= 0) {
          runs.push([a, i]);
          a = -1;
        }
      }
      if (!runs.length) return false;
      const o = row ? cell.c + 0.5 : cell.r + 0.5,
        lo = runs[0][0],
        hi = runs[runs.length - 1][1];
      runs.forEach(([r0, r1]) => {
        const box = document.createElement('div');
        box.className = 'v5fx3clip';
        const along0 = r0 * cs,
          along1 = r1 * cs;
        box.style.cssText = row
          ? `position:absolute;pointer-events:none;overflow:hidden;left:${along0}px;top:${(cell.r + 0.5) * cs - th / 2}px;width:${along1 - along0}px;height:${th}px`
          : `position:absolute;pointer-events:none;overflow:hidden;top:${along0}px;left:${(cell.c + 0.5) * cs - th / 2}px;height:${along1 - along0}px;width:${th}px`;
        L.appendChild(box);
        // left half of the art spans origin -> far end of the first run, right half origin -> far end of the last run (stretched along the line only)
        [
          [lo, o, 0],
          [o, hi, 1],
        ].forEach(([u0, u1, half]) => {
          if (u1 <= u0) return;
          const d = document.createElement('div');
          const len = (u1 - u0) * cs,
            off = u0 * cs - along0;
          d.style.cssText = row
            ? `position:absolute;left:${off}px;top:0;width:${len}px;height:${th}px;background:url(${B3}fx_streak_row.png) ${half ? '100%' : '0'} 0/${len * 2}px ${th}px no-repeat;transform-origin:${half ? '0' : '100%'} 50%`
            : `position:absolute;top:${off}px;left:0;height:${len}px;width:${th}px;transform-origin:50% ${half ? '0' : '100%'}`;
          if (!row) {
            const inner = document.createElement('div');
            inner.style.cssText = `position:absolute;left:${th / 2 - len / 2}px;top:${len / 2 - th / 2}px;width:${len}px;height:${th}px;transform:rotate(90deg);background:url(${B3}fx_streak_row.png) ${half ? '100%' : '0'} 0/${len * 2}px ${th}px no-repeat`;
            d.appendChild(inner);
          }
          box.appendChild(d);
          (box._an = box._an || []).push(
            d.animate(
              [
                {
                  transform: row ? 'scaleX(.05)' : 'scaleY(.05)',
                  opacity: 1,
                  easing: 'cubic-bezier(.2,.8,.3,1)',
                },
                { transform: 'scale(1)', opacity: 1, offset: 0.45, easing: 'ease-in' },
                { transform: row ? 'scaleY(.45)' : 'scaleX(.45)', opacity: 0 },
              ],
              { duration: RMO ? 140 : big ? 330 : 260, easing: 'linear', fill: 'forwards' },
            ),
          );
        });
        Promise.all((box._an || []).map((a) => a.finished)).then(
          () => box.remove(),
          () => box.remove(),
        );
      });
      S.streaks = (S.streaks || 0) + 1;
      return true;
    },
    bomb(cell, size) {
      if (!fx3on() || !cell) return false;
      if (window.__v5bombBoost && performance.now() - window.__v5bombBoost < 500) {
        window.__v5bombBoost = 0;
        return true;
      }
      try {
        if (GBB_BFX.bomb(cell, size >= 480 ? 9 : size >= 330 ? 3 : 2)) {
          const big = hype() >= 3;
          kick(big ? 3.6 : 2.2, big ? 320 : 230);
          const S = window.S_();
          S.bombs = (S.bombs || 0) + 1;
          return true;
        }
      } catch (e) {}
      const S = window.S_(),
        cs = CS_(),
        hv = hype(),
        big = hv >= 3,
        w = (cs * (big ? 6.6 : 5) * 512) / 446,
        L = ovLayer('v5fx3', 6),
        x = (cell.c + 0.5) * cs,
        y = (cell.r + 0.5) * cs;
      fxSpr(
        L,
        B3 + 'fx_bomb_shockwave.png',
        x,
        y,
        w,
        w,
        [
          { transform: 'scale(.2)', opacity: 1 },
          { transform: 'scale(.85)', opacity: 1, offset: 0.5 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        big ? 400 : 320,
      );
      popGlint(cell, big ? 1.7 : 1.25, 340);
      kick(big ? 3.6 : 2.2, big ? 320 : 230);
      if (big)
        setTimeout(
          () =>
            fxSpr(
              L,
              B3 + 'fx_bomb_shockwave.png',
              x,
              y,
              w * 0.7,
              w * 0.7,
              [
                { transform: 'scale(.2)', opacity: 0.9 },
                { transform: 'scale(1)', opacity: 0 },
              ],
              300,
            ),
          110,
        );
      S.bombs = (S.bombs || 0) + 1;
      return true;
    },
  };

  function roundMask() {
    const S = window.S_();
    if (!S) return;
    const cs = CS_(),
      rad = (cs * 0.08).toFixed(1) + 'px',
      has = (r, c) => r >= 0 && c >= 0 && r < S.R && c < 8 && !!S.cells[r][c];
    document.querySelectorAll('#tiles .tile').forEach((t) => {
      const c = Math.round(parseFloat(t.style.left) / cs),
        r = Math.round(parseFloat(t.style.top) / cs);
      const k = (a, b) => (!has(r + a, c) && !has(r, c + b) ? rad : '0');
      t.style.setProperty('border-radius', `${k(-1, -1)} ${k(-1, 1)} ${k(1, 1)} ${k(1, -1)}`, 'important');
    });
  }
  P.roundMask = roundMask;
  const css2 = document.createElement('style');
  css2.textContent = `

#board{isolation:isolate}
html body #app #board #tiles .tile,html body #app #board #tiles .tile.a{background:transparent!important;background-image:none!important;box-shadow:none!important}
html body #app #board #tiles .tile::before,html body #app #board #tiles .tile::after{display:none!important}
html body #app #board #tiles{filter:none!important}
html body #app #board #pcs .pc>img,html body #app #board #pcs .pc>img:first-child{filter:drop-shadow(0 var(--v5sy,2px) var(--v5sb,3px) rgba(27,37,84,.32))!important}`;
  document.head.appendChild(css2);

  document.documentElement.classList.add('v5x');
})();
(function () {
  if (!window.GBBMotion) return;
  const M = GBBMotion,
    on = () => !!window.GBB_V5X;
  const css = document.createElement('style');
  css.textContent =
    'html.v5x #g3pop.on:not(.out) .card{transition:none!important}html.v5x #g3pop.on:not(.out) .dim{transition:none!important}html.v5x #g3pop .hit.dn .pr{transform:none!important}html.v5x #g3pop .hit .pr{transition:none!important}';
  document.head.appendChild(css);
  const seen = new WeakSet(),
    bound = new Map();
  function scan(r) {
    for (const [h, dispose] of bound)
      if (!r.contains(h)) {
        try {
          dispose();
        } catch (e) {}
        bound.delete(h);
        delete h.__jm;
      }
    const card = r.querySelector('.card'),
      pic = card && card.querySelector('img.pic');
    if (card && pic && !seen.has(card)) {
      seen.add(card);
      if (!/Level_Clear/.test(pic.getAttribute('src') || '')) {
        const d = r.querySelector('.dim');
        if (d) M.dim(d);
        card.classList.add('gbb-motion-card');
        M.modal(card);
      }
    }
    r.querySelectorAll('.hit').forEach((h) => {
      const pr = h.querySelector('img.pr');
      if (pr && !h.__jm) {
        h.__jm = 1;
        try {
          const dispose = M.bindButton(h, pr);
          if (typeof dispose === 'function') bound.set(h, dispose);
        } catch (e) {}
      }
    });
  }
  function hook() {
    const r = document.getElementById('g3pop');
    if (!r || r.__jm) return;
    r.__jm = 1;
    new MutationObserver(() => {
      if (on())
        try {
          scan(r);
        } catch (e) {}
    }).observe(r, { childList: true, subtree: true });
    if (on()) scan(r);
  }

  hook();
})();
// ======== V5 Immersive Audio hooks (ChatGPT package) ========
// Sounds follow the real action: toy/obstacle cues fire at each visible break (the existing particles() callback), panned to that cell;
// specials pan at their real tile; the flyer pans from where it leaves to where it lands over its real 420 ms flight.
(function () {
  const on = () => !!window.GBB_V5X;
  const TK = ['toy_red_ball', 'toy_blue_rope', 'toy_green_tennis', 'toy_gold_paw', 'toy_purple_bone'];
  const play = (n, o) => {
    try {
      if (SAVE.sound && !FAST && window.BA) BA.play(n, o || {});
    } catch (e) {}
  };
  const panC = (c) => {
    try {
      return Math.max(-1, Math.min(1, ((c.c + 0.5) / COLS) * 2 - 1)) * 0.65;
    } catch (e) {
      return 0;
    }
  };
  const rate = () => {
    try {
      return (
        (1 + Math.min(7, Math.max(0, (S.combo || 1) - 1)) * 0.045) * (1 + (Math.random() * 2 - 1) * 0.025)
      );
    } catch (e) {
      return 1;
    }
  };
  let boardPan = 0;
  window.V5Sound = {
    panC,
    get pan() {
      return boardPan;
    },
    burst(cell, color) {
      if (on() && cell) {
        const p = cell.p || cell._lastP;
        let id = null;
        if (color === '#8a5a2b') id = 'toy_dirt';
        else if (color === '#c8873f') id = 'toy_crate';
        else if (color === '#bfe8ff') id = 'toy_ice';
        else {
          let t = p && p.t != null ? p.t : -1;
          try {
            if (t < 0 && typeof PCOL !== 'undefined') t = PCOL.indexOf(color);
          } catch (e) {}
          id = (!p || !p.sp) && TK[t] ? TK[t] : 'match_generic';
        }
        if (id)
          play(id, { pan: panC(cell), rate: /^toy_(red|blue|green_t|gold|purple)/.test(id) ? rate() : 1 });
      }
    },
  };
  document.getElementById('board').addEventListener(
    'pointerdown',
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      if (r.width) boardPan = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)) * 0.65;
    },
    { passive: true, capture: true },
  );
})();
