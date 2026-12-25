// Beach remodel kit ('beach_*' props, "Pueblo Surfero"; see beach.js): painted Caribbean houses, a striped lifeguard
// lookout, parasols, boards, palms, and beach_stand, which draws the colliders of every swapped prop as beach pieces.
// None of these collide themselves (the swapped props' colliders stay in the level).
const PI = Math.PI, TAU = PI * 2, HP = PI / 2;

export function registerBeach(D, H) {
  const ns = (m) => H.noShadow(m);
  const C = { white: '#fdf8ee', red: '#ff4b4b', wood: '#9c6638', woodLt: '#c98f55', woodDk: '#8c5a33', glass: '#2b6f8f', thatch: '#e7b25c' };
  const PASTEL = ['#5fd3c8', '#ff8f7a', '#ffd36b', '#7cc8ff', '#ff9ec4', '#a8e06a', '#ffb347'];
  const ACCENT = ['#1f7f7a', '#2b5fb8', '#d9472b', '#7a3fb0', '#1f9a52'];
  const STRIPE = ['#ff5f6d', '#2fc4b8', '#ffb02e'];
  const h3 = (x, y, z) => { let n = Math.imul(Math.round(x * 10) | 0, 73856093) ^ Math.imul(Math.round(y * 10) | 0, 19349663) ^ Math.imul(Math.round(z * 10) | 0, 83492791); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

  // ------------------------------------------------------------------------------------------------ facades
  D.beach_facade = {
    desc: 'Painted house front on a building wall (z = 0, faces +Z, pos = bottom centre)', params: { width: 'm', height: 'm', seed: 'n' }, variants: 1, mount: 'wall',
    build(B, o) {
      B.aoBase = null;
      const W = o.width ?? 8, Ht = o.height ?? 5, seed = o.seed ?? 0;
      if (W >= 3 && Ht >= 2.4) D.playa_house.build(B, { width: W, height: Ht, accent: ACCENT[seed % 5], flat: Ht < 3.5 });
      if (Ht >= 3.2 && W >= 4) {   // striped awning over the ground floor
        const n = Math.floor(W / 0.6);
        for (let i = 0; i < n; i++) B.box(ns('paint'), i % 2 ? C.white : STRIPE[seed % 3], W / n + 0.01, 0.05, 1.0, -W / 2 + (i + 0.5) * (W / n), Math.min(2.75, Ht - 0.4), 0.52, { rx: 0.32, r: 0.01 });
      }
    },
  };

  // ------------------------------------------------------------------------------------------------ centre landmark
  D.beach_tower = {
    desc: 'Striped lifeguard lookout round a central tower block (side `size`, up to `top`)', params: { size: 'm', top: 'm above pos' }, variants: 1, mount: 'ground',
    build(B, o) {
      B.aoBase = null;
      const S = (o.size ?? 3.4) / 2 + 0.06, Ht = o.top ?? 9, n = 7;
      for (let i = 0; i < n; i++) B.box('paint', i % 2 ? C.white : C.red, S * 2, Ht / n + 0.005, S * 2, 0, (i + 0.5) * (Ht / n), 0, { r: 0.06 });
      B.box('wood', C.woodLt, S * 2 + 2.4, 0.22, S * 2 + 2.4, 0, Ht + 0.11, 0, { r: 0.04 });
      const R = S + 1.15;
      for (const [x, z, ry] of [[0, R, 0], [0, -R, 0], [R, 0, HP], [-R, 0, HP]]) {
        B.box('wood', C.white, R * 2, 0.08, 0.08, x, Ht + 1.1, z, { ry });
        for (let k = -3; k <= 3; k++) B.box(ns('wood'), C.white, 0.07, 0.95, 0.07, x + (ry ? 0 : k * R / 3.2), Ht + 0.62, z + (ry ? k * R / 3.2 : 0));
      }
      B.box('paint', '#2fc4b8', S * 1.6, 2.1, S * 1.6, 0, Ht + 1.27, 0, { r: 0.05 });
      B.box(ns('gloss'), C.glass, S * 1.62, 0.8, S * 1.4, 0, Ht + 1.65, 0, { r: 0.02 });
      B.cyl('paint', C.red, S * 1.45, 0.9, 0, Ht + 2.75, 0, { r2: 0.1, seg: 4, ry: PI / 4 });
      B.cyl('metal', '#dfe5ea', 0.05, 2.2, 0, Ht + 4.2, 0, { seg: 6 });
      B.flag(0, Ht + 5.1, 0, { color: '#ffd23f', s: 1.2 });
      for (const [x, z, ry] of [[S + 0.02, 0, HP], [-S - 0.02, 0, -HP], [0, S + 0.02, 0], [0, -S - 0.02, PI]]) B.tor('gloss', C.red, 0.42, 0.11, x, Ht * 0.55, z, { rs: 8, ts: 18, ry });
    },
  };

  // ------------------------------------------------------------------------------------------------ small dressing
  // kind: 'tall' (where a lamp / tree stood), 'seat' (bench), 'small' (bin, sign, planter …)
  D.beach_spot = {
    desc: 'Beach prop in place of a street prop', params: { kind: 'tall|seat|small', seed: 'n' }, variants: 1, mount: 'ground',
    build(B, o) {
      const k = o.kind ?? 'small', s = o.seed ?? 0;
      B.rng = H.mulberry32(1013 + s * 77);
      // high up or out on the edges a palm only gets in the way of the view: a cooler there instead
      if (k === 'tall' && !(o.pos && (o.pos[1] > 1.5 || Math.abs(o.pos[2]) > 27))) { D.tree.build(B, { variant: 1, height: 4.4 + (s % 3) * 0.6 }); return; }
      if (k === 'seat') { D.deckchair.build(B, { variant: 1, color: ['coral', 'teal', 'mustard'][s % 3] }); return; }
      if (s % 3 === 1) D.surfrack.build(B, { variant: 1 }); else D.cooler.build(B, { variant: 0, color: ['teal', 'coral', 'sky'][s % 3] });
    },
  };

  // parasols on a big flat roof (pos = top centre)
  D.beach_roof = {
    desc: 'Roof-terrace parasols', params: { width: 'm', depth: 'm', seed: 'n' }, variants: 1, mount: 'ground',
    build(B, o) {
      B.aoBase = null;
      const W = o.width ?? 6, s = o.seed ?? 0;
      for (let i = 0; i < Math.max(1, Math.floor(W / 3.5)); i++) {
        const x = -W / 2 + 1.75 + i * 3.5;
        B.cyl('wood', C.white, 0.035, 2.2, x, 1.1, 0, { seg: 6 });
        for (let k = 0; k < 8; k++) B.cyl('paint', k % 2 ? C.white : STRIPE[(s + i) % 3], 1.1, 0.4, x, 2.2, 0.2, { r2: 0.03, seg: 3, rx: 0.06, ry: (k / 8) * TAU });
      }
    },
  };

  // ------------------------------------------------------------------------------------------------ swapped props
  // Draws collider boxes (world space, pos [0,0,0]) as beach pieces, so cover keeps its exact size:
  //   thin / rail      white timber rail          slim + tall  timber post with a rope collar
  //   low (≤ 1.4 m)    timber crate (or painted)  tall          beach hut: pastel walls, white trim, doors + windows
  //   overhead beams   painted timber beam        roofs        thatch-orange cap
  D.beach_stand = {
    desc: 'Beach pieces drawn over collider boxes (world space)', params: { boxes: '[{min,max}|{obox,center,size,rotY}]' }, variants: 1, mount: 'ground',
    build(B, o) {
      B.aoBase = null;
      for (const c of o.boxes || []) {
        let cx, cy, cz, w, h, d, ry = 0;
        if (c.obox) { [cx, cy, cz] = c.center; [w, h, d] = c.size; ry = (c.rotY * PI) / 180; }
        else { cx = (c.min[0] + c.max[0]) / 2; cy = (c.min[1] + c.max[1]) / 2; cz = (c.min[2] + c.max[2]) / 2; w = c.max[0] - c.min[0]; h = c.max[1] - c.min[1]; d = c.max[2] - c.min[2]; }
        if (w <= 0.01 || h <= 0.01 || d <= 0.01) continue;
        const y0 = cy - h / 2, m = Math.min(w, d), L = Math.max(w, d), r = h3(cx, y0, cz);
        B.push(cx, cy, cz, ry);
        const along = w >= d;   // long axis is local x
        if (c.rail || (m < 0.3 && h <= 1.7)) {
          // timber rail: cap, mid rail, posts
          B.box('wood', C.white, w, 0.09, d + 0.04, 0, h / 2 - 0.045, 0, { r: 0.02 });
          B.box(ns('wood'), C.white, along ? w : Math.min(d, 0.06), 0.06, along ? Math.min(d, 0.06) : d, 0, 0, 0, { r: 0.01 });
          const n = Math.max(2, Math.round(L / 1.2) + 1);
          for (let i = 0; i < n; i++) { const t = -L / 2 + (i / (n - 1)) * L; B.box('wood', C.white, 0.09, h, 0.09, along ? t : 0, 0, along ? 0 : t, { r: 0.02 }); }
        } else if (y0 > 2.2 && h < 1.2) {
          B.box('wood', r < 0.5 ? C.woodLt : '#2fc4b8', w, h, d, 0, 0, 0, { r: 0.04 });          // overhead beam
        } else if (m < 0.6 && h > 1.7) {
          B.box('wood', C.wood, w, h, d, 0, 0, 0, { r: Math.min(0.05, m * 0.2) });              // timber post
          B.tor(ns('wood'), '#e8d6a8', m * 0.6, 0.035, 0, h / 2 - 0.25, 0, { rs: 5, ts: 12, rx: HP });
        } else if (h <= 1.4) {
          // timber crate / painted bench box: planks + a darker frame
          const painted = r > 0.62, base = painted ? PASTEL[Math.floor(r * 97) % PASTEL.length] : C.woodLt;
          B.box('wood', base, w, h, d, 0, 0, 0, { r: Math.min(0.05, m * 0.15) });
          const nb = Math.max(1, Math.floor(h / 0.28));
          for (let i = 1; i <= nb; i++) B.box(ns('wood'), painted ? H.shade(base, 0.85) : C.woodDk, w + 0.02, 0.03, d + 0.02, 0, -h / 2 + i * (h / (nb + 1)), 0, { r: 0.01 });
          if (L > 1.2 && m > 0.5 && r < 0.3) {   // a towel or a board on top now and then
            B.box(ns('paint'), STRIPE[Math.floor(r * 31) % 3], Math.min(w, 1.6) * (along ? 1 : 0.5), 0.03, Math.min(d, 1.6) * (along ? 0.5 : 1), 0, h / 2 + 0.02, 0, { r: 0.01 });
          }
        } else {
          // beach hut: pastel walls, white corner trim and cap, doors / windows on the long faces
          const wall = PASTEL[Math.floor(r * 89) % PASTEL.length];
          B.box('paint', wall, w, h, d, 0, 0, 0, { r: 0.05 });
          for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B.box(ns('paint'), C.white, 0.12, h, 0.12, sx * (w / 2 - 0.04), 0, sz * (d / 2 - 0.04), { r: 0.02 });
          B.box('paint', c.roof ? C.thatch : C.white, w + 0.16, 0.16, d + 0.16, 0, h / 2 + 0.06, 0, { r: 0.04 });
          if (h >= 2.0) {
            for (const [nx, nz, fw] of [[0, 1, w], [0, -1, w], [1, 0, d], [-1, 0, d]]) {
              if (fw < 1.6) continue;
              const fy = -h / 2, n = Math.min(12, Math.max(1, Math.floor(fw / 2.2)));
              B.push(nx * w / 2, 0, nz * d / 2, Math.atan2(nx, nz));
              for (let i = 0; i < n; i++) {
                const x = -fw / 2 + (i + 0.5) * (fw / n), door = (i + Math.floor(r * 10)) % 3 === 0 && h >= 2.3;
                const ac = ACCENT[(i + Math.floor(r * 7)) % 5];
                if (door) { B.box(ns('paint'), C.white, 1.05, 2.05, 0.06, x, fy + 1.0, 0.02, { r: 0.02 }); B.box(ns('paint'), ac, 0.85, 1.9, 0.08, x, fy + 0.95, 0.04, { r: 0.02 }); }
                else {
                  const wy = Math.min(fy + 1.5, h / 2 - 0.55);
                  B.box(ns('paint'), C.white, 1.0, 0.85, 0.06, x, wy, 0.02, { r: 0.02 });
                  B.box(ns('gloss'), C.glass, 0.78, 0.65, 0.07, x, wy, 0.03, { r: 0.01 });
                  for (const k of [-1, 1]) B.box(ns('paint'), ac, 0.3, 0.8, 0.06, x + k * 0.58, wy, 0.05, { r: 0.02 });
                }
              }
              if (fw >= 3.5 && h >= 2.6) {   // striped awning
                const na = Math.min(40, Math.floor(fw / 0.6));
                for (let i = 0; i < na; i++) B.box(ns('paint'), i % 2 ? C.white : STRIPE[Math.floor(r * 13) % 3], fw / na + 0.01, 0.05, 0.8, -fw / 2 + (i + 0.5) * (fw / na), fy + 2.45, 0.42, { rx: 0.32, r: 0.01 });
              }
              B.pop();
            }
          }
        }
        B.pop();
      }
    },
  };
}
