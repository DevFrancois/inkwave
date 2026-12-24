// Playa Caribe — prop pack ('playa_*') and set dressing. Half list: mirrored by the 180° turn unless `mirror: false`.
const P = Math.PI;

export function register(D, H) {
  const { shade, mixc, TAU, HP, P3 } = H;
  const ns = (m) => H.noShadow(m);
  const C = { trim: '#fdf8ee', wood: '#9c6638', woodLt: '#c98f55', shutter: '#1f7f7a', glass: '#24485c', thatch: '#c79a4e', thatchDk: '#a67a36', red: '#ff4b4b', sand: '#eec583' };

  // facade of one painted house (wall at z = 0, faces +Z, pos = bottom centre): doors, shutters, balconies, bougainvillea
  D.playa_house = {
    desc: 'Caribbean town-house facade', params: { width: 'm', height: 'm', accent: 'shutter colour', base: 'floor the doors stand on' }, variants: 1, mount: 'wall',
    build(B, o) {
      B.aoBase = null;
      const W = o.width ?? 8.6, Ht = o.height ?? 6, ac = o.accent ?? C.shutter, y0 = o.base ?? 0, n = Math.max(2, Math.round(W / 2.9)), bay = W / n;
      B.box('paint', C.trim, W + 0.1, 0.26, 0.34, 0, Ht + 0.05, 0.1, { r: 0.05 });                    // cornice
      B.box('paint', C.trim, W + 0.02, 0.12, 0.2, 0, Ht - 0.36, 0.06, { r: 0.03 });
      for (const s of [-1, 1]) B.box('paint', C.trim, 0.26, Ht, 0.12, s * (W / 2 - 0.13), Ht / 2, 0.04, { r: 0.03 });
      const f2 = Math.max(y0 + 2.75, 3.0), upper = Ht - f2 > 1.9;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + bay * (i + 0.5);
        // ground floor: a panelled door or a shuttered window, white surround
        const door = i === (n >> 1) || i === 0, w = 1.1, h = door ? 2.1 : 1.3, cy = y0 + (door ? h / 2 : 1.45);
        B.box('paint', C.trim, w + 0.3, h + 0.26, 0.08, x, cy + 0.05, 0.03, { r: 0.03 });
        if (door) { B.box('paint', ac, w, h, 0.09, x, cy, 0.05, { r: 0.02 }); for (const k of [-1, 1]) for (const yy of [-0.5, 0.42]) B.box(ns('paint'), shade(ac, 0.8), 0.38, 0.72, 0.03, x + k * 0.26, cy + yy, 0.1, { r: 0.02 }); B.sph('metal', 'mustard', 0.045, x + 0.08, cy, 0.13, { ws: 6, hs: 4 }); }
        else { B.box(ns('gloss'), C.glass, w, h, 0.06, x, cy, 0.05, { r: 0.01 }); for (const k of [-1, 1]) B.box('paint', ac, 0.5, h + 0.06, 0.06, x + k * 0.84, cy, 0.08, { r: 0.02 }); }
        if (!upper) continue;
        // upper floor: balcony door, timber balcony with turned balusters, flowers spilling over
        const uy = f2, bw = Math.min(bay - 0.5, 2.2), dp = o.flat ? 0.16 : 0.78;   // flat: over the spawn, where the camera backs up to the wall
        B.box('paint', C.trim, 1.3, 2.0, 0.08, x, uy + 1.05, 0.03, { r: 0.03 });
        B.box(ns('gloss'), C.glass, 0.96, 1.78, 0.07, x, uy + 0.98, 0.05, { r: 0.01 });
        for (const k of [-1, 1]) B.box('paint', ac, 0.46, 1.8, 0.06, x + k * 0.78, uy + 0.98, 0.1, { r: 0.02, ry: o.flat ? 0 : k * 0.35 });
        B.box('wood', C.woodLt, bw, 0.12, dp, x, uy, dp / 2 + 0.01, { r: 0.03 });
        if (!o.flat) for (const k of [-1, 1]) B.box('wood', C.wood, 0.1, 0.34, 0.5, x + k * (bw / 2 - 0.2), uy - 0.2, 0.26, { r: 0.03 });
        B.box('wood', C.wood, bw, 0.08, 0.08, x, uy + 0.86, dp - 0.03, { r: 0.02 });
        const nb = Math.round(bw / 0.24);
        for (let j = 0; j <= nb; j++) B.cyl(ns('paint'), C.trim, 0.026, 0.78, x - bw / 2 + 0.04 + (j / nb) * (bw - 0.08), uy + 0.45, dp - 0.03, { seg: 5 });
        for (let j = 0; j < 5; j++) B.sph(ns('foliage'), j % 2 ? '#e8368f' : '#3f9b4c', B.r(0.13, 0.2), x - bw * 0.36 + j * bw * 0.18, uy + B.r(0.72, 0.9), dp + 0.04, { ws: 6, hs: 4, sy: 0.75 });
      }
    },
  };

  const thatch = (B, y, R, h) => {      // palm-thatch cone in three shaggy tiers
    for (let i = 0; i < 3; i++) { const t = i / 3, r = R * (1 - t * 0.62); B.cyl('wood', i % 2 ? C.thatchDk : C.thatch, r, h * 0.5, 0, y + h * (0.25 + t * 0.78), 0, { r2: r * 0.42, seg: 14 }); }
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; B.box(ns('wood'), i % 2 ? C.thatch : C.thatchDk, 0.3, 0.34, 0.04, Math.cos(a) * R * 0.97, y - 0.08, Math.sin(a) * R * 0.97, { ry: HP - a, rx: 0.25, r: 0.01 }); }
    B.sph('wood', C.wood, 0.16, 0, y + h * 1.05, 0, { ws: 8, hs: 5 });
  };
  D.playa_kioskroof = { desc: 'Thatched roof + counter for a kiosk block (pos = block floor centre)', params: { width: 'm', depth: 'm', height: 'm' }, variants: 1, mount: 'ground',
    build(B, o) {
      B.aoBase = null; const W = o.width ?? 2.4, Dp = o.depth ?? 3, Ht = o.height ?? 2.5;
      thatch(B, Ht + 0.05, Math.max(W, Dp) * 0.78, 1.7);
      for (const s of [-1, 1]) { B.box('wood', C.woodLt, 0.34, 0.09, Dp * 0.8, s * (W / 2 + 0.12), 1.12, 0, { r: 0.02 }); B.box(ns('paint'), '#3b2a22', 0.05, 0.85, Dp * 0.74, s * (W / 2 + 0.005), 1.62, 0, { r: 0.01 });
        for (let i = 0; i < 5; i++) B.sph(ns('gloss'), ['#ffb02e', '#ff5a4d', '#8bd14b', '#ffd94a', '#ff7f3f'][i], 0.12, s * (W / 2 + 0.14), 1.27, -0.8 + i * 0.4, { ws: 8, hs: 6 }); }
    } };

  D.playa_guard = { desc: 'Lifeguard hut dressing on its 2.4 × 2.4 × 2.1 block', params: {}, variants: 1, mount: 'ground',
    build(B) {
      B.aoBase = null; const Ht = 2.1, S = 1.2;
      for (const s of [-1, 1]) for (const k of [-1, 1]) { B.box('paint', C.red, 0.14, Ht, 0.14, s * S, Ht / 2, k * S, { r: 0.03 }); }
      for (let q = 0; q < 4; q++) { B.push(0, 0, 0, q * HP); B.box(ns('gloss'), C.glass, 1.5, 0.75, 0.05, 0, 1.35, S + 0.01, { r: 0.02 }); B.box('paint', C.red, 2.4, 0.3, 0.05, 0, 0.55, S + 0.01, { r: 0.02 }); B.pop(); }
      B.cyl('paint', C.red, 2.15, 0.95, 0, Ht + 0.47, 0, { r2: 0.12, seg: 4, ry: P / 4 });
      B.box('paint', C.trim, 3.1, 0.1, 3.1, 0, Ht + 0.02, 0, { r: 0.03 });
      B.cyl('metal', 'galv', 0.03, 1.3, 0, Ht + 1.5, 0, { seg: 6 });
      B.box('paint', 'mustard', 0.7, 0.42, 0.03, 0.36, Ht + 1.9, 0, { r: 0.01 });
      for (const q of [0, 2]) { B.push(0, 0, 0, q * HP); B.tor('gloss', '#ffffff', 0.3, 0.08, 0.72, 0.62, S + 0.1, { rs: 6, ts: 16 }); for (let i = 0; i < 4; i++) B.tor('gloss', C.red, 0.3, 0.084, 0.72, 0.62, S + 0.1, { rs: 6, ts: 6, arc: 0.5, rz: i * HP }); B.pop(); }
    } };

  D.playa_castle = { desc: 'Sand castle towers round the 6.4 × 5.6 × 1.2 block with its keep (pos = block floor centre)', params: {}, variants: 1, mount: 'ground',
    build(B) {
      B.aoBase = null;
      const tower = (x, z, r, y0, h, flag) => {
        B.cyl('wood', C.sand, r * 1.08, h, x, y0 + h / 2, z, { r2: r * 0.9, seg: 14 });
        B.cyl('wood', shade(C.sand, 1.06), r * 1.08, 0.18, x, y0 + h, z, { seg: 14 });
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; B.box(ns('wood'), C.sand, 0.22, 0.24, 0.2, x + Math.cos(a) * r * 0.86, y0 + h + 0.18, z + Math.sin(a) * r * 0.86, { ry: -a, r: 0.03 }); }
        if (flag) { B.cyl('wood', C.woodLt, 0.025, 0.9, x, y0 + h + 0.5, z, { seg: 5 }); B.box('paint', flag, 0.46, 0.28, 0.02, x + 0.24, y0 + h + 0.78, z, { r: 0.005 }); }
      };
      const cs = ['#ff5a7a', '#2fc4b8', '#ffc83d', '#4a90f0']; let i = 0;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { tower(sx * 3.0, sz * 2.6, 0.62, 0, 2.3, cs[i++]); B.col(sx * 3.0 - 0.5, 0, sz * 2.6 - 0.5, sx * 3.0 + 0.5, 2.4, sz * 2.6 + 0.5, { roof: true }); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) tower(sx * 1.4, 0.05 + sz * 1.05, 0.36, 1.2, 2.0);
      B.cyl('wood', C.sand, 0.95, 1.1, 0, 3.45, 0.05, { r2: 0.75, seg: 16 }); B.cyl('wood', shade(C.sand, 0.93), 0.9, 0.9, 0, 4.4, 0.05, { r2: 0.05, seg: 16 });
      B.cyl('wood', C.woodLt, 0.025, 1, 0, 5.1, 0.05, { seg: 5 }); B.box('paint', '#ff5a7a', 0.6, 0.36, 0.02, 0.31, 5.4, 0.05, { r: 0.005 });
      for (let k = 0; k < 7; k++) B.sph(ns('gloss'), ['#fff3e0', '#ffc9b8'][k % 2], 0.12, -2.1 + k * 0.7, 0.6, 2.82, { ws: 7, hs: 5, sz: 0.4 });
    } };

  // giant painted letters, the kind every Caribbean town puts on its seafront (5 × 5 block font); solid: they are cover
  const F = { C: ['11111', '1', '1', '1', '11111'], A: ['11111', '10001', '11111', '10001', '10001'], R: ['11110', '10001', '11110', '10010', '10001'], I: ['1', '1', '1', '1', '1'], B: ['11110', '10001', '11110', '10001', '11110'], E: ['11111', '1', '1111', '1', '11111'], S: ['11111', '1', '11111', '00001', '11111'], U: ['10001', '10001', '10001', '10001', '11111'], F: ['11111', '1', '1111', '1', '1'], P: ['11111', '10001', '11111', '1', '1'], L: ['1', '1', '1', '1', '11111'], Y: ['10001', '10001', '11111', '00100', '00100'], O: ['11111', '10001', '10001', '10001', '11111'] };
  const word = (B, text, u, depth, y, z, cols, plain) => {
    let w = 0; const ws = [...text].map((ch) => Math.max(...F[ch].map((r) => r.length))); w = ws.reduce((a, b) => a + b + 0.9, -0.9) * u;
    let x = -w / 2;
    [...text].forEach((ch, i) => {
      const c = cols[i % cols.length];
      // uprights as one piece per column run, bars as one piece per row run: no brick joints
      const N = Math.max(...F[ch].map((r) => r.length)), on = (r, k) => F[ch][r]?.[k] === '1';
      for (let k = 0; k < N; k++) for (let r = 0; r < 5; r++) { if (!on(r, k) || on(r - 1, k)) continue; let e = r; while (on(e, k)) e++; if (e - r > 1) B.box('gloss', c, u, (e - r) * u, depth, x + (k + 0.5) * u, y + (5 - (r + e) / 2) * u, z, { r: 0.004 }); }
      F[ch].forEach((row, r) => { let k = 0; while (k < row.length) { if (row[k] !== '1') { k++; continue; } let e = k; while (row[e] === '1') e++; if (e - k > 1 || (!on(r - 1, k) && !on(r + 1, k))) B.box('gloss', c, (e - k) * u, u, depth * 0.985, x + (k + (e - k) / 2) * u, y + (4.5 - r) * u, z, { r: 0.004 }); k = e; } });
      x += (ws[i] + 0.9) * u;
    });
    return w;
  };
  D.playa_letters = { desc: 'Giant CARIBE letters on a plinth (solid cover), faces ±Z', params: { text: 'A–Z subset' }, variants: 1, mount: 'ground',
    build(B, o) {
      const t = o.text ?? 'CARIBE', w = word(B, t, 0.25, 0.5, 0.2, 0, ['#ff4f79', '#ffc83d', '#2fc4b8', '#4a90f0', '#ff8f45', '#8b5cf6']);
      B.box('paint', C.trim, w + 0.6, 0.2, 1.0, 0, 0.1, 0, { r: 0.03 });
      B.col(-w / 2, 0, -0.3, w / 2, 1.45, 0.3, { perch: true }); B.blob(w + 1, 1.6);
    } };
  D.playa_bar = { desc: 'Juice-bar dressing on its 3.2 × 1.2 × 1.1 counter block', params: {}, variants: 1, mount: 'ground',
    build(B) {
      B.aoBase = null;
      B.box('wood', C.woodLt, 3.4, 0.09, 1.4, 0, 1.13, 0, { r: 0.03 });
      for (const x of [-1.5, 1.5]) for (const z of [-0.5, 0.5]) B.cyl('wood', C.wood, 0.06, 2.7, x, 1.35, z, { seg: 7 });
      for (let i = 0; i < 9; i++) B.box('paint', i % 2 ? C.trim : '#ff4f79', 0.4, 0.05, 2.3, -1.6 + i * 0.4, 2.75, 0, { r: 0.01, rx: 0.12 });
      for (const [x, c] of [[-1, '#ff7f3f'], [-0.72, '#ffd94a'], [0.7, '#8bd14b'], [1, '#ff4f79']]) B.cyl('gloss', c, 0.075, 0.24, x, 1.3, 0.2, { r2: 0.1, seg: 9 });
      for (const [x, z] of [[-0.1, -0.1], [0.12, 0.05], [0, 0.22]]) B.sph('foliage', '#6cb84a', 0.13, x, 1.3, z, { ws: 8, hs: 6 });
    } };
  D.playa_sign = { desc: 'Painted board with block lettering (wall z = 0)', params: { text: '', color: '' }, variants: 1, mount: 'wall',
    build(B, o) { B.aoBase = null; const u = o.size ?? 0.13; const w = word(B, o.text ?? 'SURF', u, 0.08, 0.16, 0.12, [C.trim], true); B.box('paint', o.color ?? '#1677d2', w + 0.5, u * 5 + 0.34, 0.1, 0, u * 2.5 + 0.16, 0.05, { r: 0.04 }); } };

  D.playa_boat = { desc: 'Painted fishing boat pulled up on the sand (long axis X, solid)', params: { color: '', trim: '' }, variants: 1, mount: 'ground',
    build(B, o) {
      const c = o.color ?? '#2f7fe0', t = o.trim ?? '#ffc83d', L = 2.1;
      B.push(0, 0.02, 0, 0, 0.06, 0);
      B.sph('gloss', c, 1, 0, 0.72, 0, { ws: 18, hs: 12, half: true, sx: L, sy: 0.7, sz: 0.72, rx: P });
      B.sph('gloss', C.trim, 1, 0, 0.7, 0, { ws: 18, hs: 6, sx: L * 0.955, sy: 0.05, sz: 0.66 });
      B.tor('gloss', t, 1, 0.045, 0, 0.72, 0, { rx: HP, rs: 5, ts: 26, sx: L, sy: 0.72, sz: 1 });
      for (const x of [-0.9, 0, 0.9]) B.box('wood', C.woodLt, 0.28, 0.07, 1.15 - Math.abs(x) * 0.18, x, 0.76, 0, { r: 0.02 });
      for (const s of [-1, 1]) B.box('wood', C.wood, 2.3, 0.05, 0.07, 0.1, 0.84, s * 0.24, { r: 0.02, ry: s * 0.05 });
      B.pop(); B.col(-1.75, 0, -0.62, 1.75, 0.85, 0.62); B.blob(4.6, 2);
    } };

  D.playa_towel = { desc: 'Parasol, towel and beach ball', params: { color: '' }, variants: 1, mount: 'ground',
    build(B, o) {
      const c = o.color ?? '#ff4f79';
      B.cyl('wood', C.trim, 0.035, 3.05, 0, 1.52, 0, { seg: 7, rx: 0.08 });
      for (let i = 0; i < 8; i++) B.cyl('paint', i % 2 ? C.trim : c, 1.35, 0.5, 0, 3.05, 0.24, { r2: 0.03, seg: 3, rx: 0.08, ry: (i / 8) * TAU, sx: 0.98 - (i % 2) * 0.02, sz: 0.98 });
      B.box(ns('paint'), c, 0.85, 0.03, 1.8, 0.95, 0.03, 0.2, { r: 0.01, ry: 0.15 }); for (const z of [-0.5, 0, 0.5]) B.box(ns('paint'), C.trim, 0.86, 0.034, 0.16, 0.95 + z * 0.15, 0.031, 0.2 + z, { r: 0.01, ry: 0.15 });
      B.sph('gloss', C.trim, 0.2, -0.7, 0.2, 0.5, { ws: 12, hs: 8 }); B.tor('gloss', c, 0.17, 0.05, -0.7, 0.2, 0.5, { rs: 5, ts: 14, rx: 0.6 });
      B.blob(3, 3);
    } };

  D.playa_piles = { desc: 'Row of pier piles with rope along +X', params: { length: 'm' }, variants: 1, mount: 'ground',
    build(B, o) {
      B.aoBase = null; const L = o.length ?? 6, n = Math.max(1, Math.round(L / 3));
      let prev = null;
      for (let i = 0; i <= n; i++) { const x = (i / n) * L; B.cyl('wood', C.wood, 0.14, 3.2, x, -0.75, 0, { seg: 9 }); B.cyl('paint', C.trim, 0.155, 0.12, x, 0.88, 0, { seg: 9 });
        if (prev !== null && !o.bare) { const p = []; for (let k = 0; k <= 8; k++) { const u = k / 8; p.push(P3(prev + (x - prev) * u, 0.74 - 0.7 * u * (1 - u), 0)); } B.tube(ns('wood'), '#e6d3a8', p, 0.028, { radial: 5 }); } prev = x; }
    } };
}

const parasols = [['#ff4f79', -6.4, -26.2], ['#ffc83d', 6.2, -24.6], ['#2fc4b8', -7.6, -21.2], ['#4a90f0', 7.4, -20.6]];
export const PLACEMENTS = [
  { type: 'playa_house', pos: [-21.75, 0, -41.6], width: 8.5, height: 5.2, accent: '#1f7f7a' },
  { type: 'playa_house', pos: [-13.05, 0, -41.6], width: 8.9, height: 6.4, accent: '#3a57b8' },
  { type: 'playa_house', pos: [0, 0, -41.6], width: 17.2, height: 7.4, accent: '#ff7a45', base: 2.4, flat: true },
  { type: 'playa_house', pos: [13.05, 0, -41.6], width: 8.9, height: 5.8, accent: '#d23c5a' },
  { type: 'playa_house', pos: [21.75, 0, -41.6], width: 8.5, height: 6.6, accent: '#ffc83d' },
  { type: 'playa_guard', pos: [0, 2.4, 0], mirror: false },
  { type: 'playa_castle', pos: [0, 0, -20.2] },
  { type: 'playa_letters', pos: [-5.4, 0, -11.9], rotY: P + 0.1 },
  { type: 'playa_kioskroof', pos: [17.3, 0, -12.9], width: 2.4, depth: 3, height: 2.5 },
  { type: 'playa_bar', pos: [10.8, 0, -28] },
  { type: 'playa_sign', pos: [-19.6, 1.3, -17.2], text: 'SURF', color: '#1677d2', size: 0.17 },
  { type: 'playa_sign', pos: [-16.6, 1.3, -25.6], rotY: P, text: 'PLAYA', color: '#ff4f79', size: 0.15 },
  ...parasols.map(([color, x, z]) => ({ type: 'playa_towel', pos: [x, 0, z], color, rotY: x * 0.4 })),
  { type: 'playa_boat', pos: [6.9, 0, -14.9], rotY: 0.5, color: '#2f7fe0', trim: '#ffc83d' },
  { type: 'playa_boat', pos: [-23.2, 0, -9.7], rotY: 0.12, color: '#ff5a4d', trim: '#fdf8ee' },
  { type: 'playa_piles', pos: [20.6, 0, 8], rotY: P / 2, length: 33 },
  { type: 'playa_piles', pos: [14, 0, -13.6], rotY: -P / 2, length: 11.4, bare: true },
  // surf club: boards, chairs, lights; the promenade: fruit stall, carts, benches
  { type: 'surfrack', pos: [-11.6, 0, -22.4], rotY: P / 2, count: 4 },
  { type: 'surfrack', pos: [-23.6, 0, -20.6], rotY: -P / 2, count: 3 },
  { type: 'surfrack', pos: [-14.6, 2.8, -25.0], count: 2 },
  { type: 'deckchair', pos: [-21.4, 2.8, -18.4], rotY: 0.2, variant: 1 },
  { type: 'cooler', pos: [-18, 3.9, -21.4] },
  { type: 'stall', pos: [-13.4, 0, -36.4], rotY: 0, variant: 1 },
  { type: 'cart', pos: [17.8, 0, -36.8], rotY: -0.2, variant: 0 },
  { type: 'picnic', pos: [20.6, 0, -29.0], rotY: 0.2, variant: 0 },
  { type: 'bench', pos: [-17.4, 0, -31.7] }, { type: 'bench', pos: [11.6, 0, -31.9] },
  { type: 'lifering', pos: [19.9, 0, -20.4], rotY: -P / 2 },
  { type: 'net', pos: [23, 0, -25.8], rotY: P / 2 },
  { type: 'crabtrap', pos: [19.6, 0, -5.4], variant: 1 },
  { type: 'crates', pos: [15.0, 0, -7.0], variant: 1 },
  { type: 'barrel', pos: [15.1, 0, -20.6], variant: 0 },
  { type: 'bunting', pos: [-10.6, 0, -31.4], length: 7 }, { type: 'bunting', pos: [4.4, 0, -31.2], length: 7 },
];
