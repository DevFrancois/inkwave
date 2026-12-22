// GUERRILLA: original cartoon kids (boys + girls) built from one spec. One continuous skinned body per kid on the shared rig:
// hoodie torso, optional animal-ear hood or visible hair, pants / shorts / skirt, sneakers, drawn face. Nothing here is copied
// from any third-party model: the shapes are generated from ellipsoids, lathes and lofted limbs.
import * as THREE from 'three';
import { mergeSkinned, paint, ell, lathe, curveTube, loft, interp } from './kid-nico.js';

const V = THREE.Vector3;
const HC = new V(0, 1.17, 0.008), HRX = 0.108, HRY = 0.114, HRZ = 0.106;
const ZS = 0.84;
const BODY = [[0.108, 0.572], [0.118, 0.62], [0.124, 0.72], [0.12, 0.84], [0.108, 0.95], [0.074, 1.0], [0.046, 1.02]];
const lighten = (hex, k) => '#' + new THREE.Color(hex).lerp(new THREE.Color(k > 0 ? '#ffffff' : '#000000'), Math.abs(k)).getHexString();

export const CARTOON_KIDS = {
  kai:   { name: 'Kai',   hoodie: '#1fb3b0', skin: '#c68a5a', hair: '#2b1b14', hood: 'up', ears: 'bear', bottom: 'pants', pants: '#2b3a55', shoe: '#f2f2f2', bag: '#f2a33a', eye: '#2a1a14' },
  milo:  { name: 'Milo',  hoodie: '#f2c230', skin: '#f0c6a0', hair: '#5a3418', hood: 'down', ears: 'none', hairStyle: 'short', cap: '#2a6fd6', glasses: true, bottom: 'shorts', pants: '#33415c', shoe: '#e0483a', eye: '#2a1a14' },
  rex:   { name: 'Rex',   hoodie: '#e2483c', skin: '#8a5a3a', hair: '#161013', hood: 'up', ears: 'none', hairStyle: 'short', bottom: 'pants', pants: '#232733', shoe: '#ffffff', bag: '#2b2f3a', eye: '#1a1010' },
  luna:  { name: 'Luna',  hoodie: '#8f6be0', skin: '#e8b48a', hair: '#3a2230', hood: 'up', ears: 'cat', hairStyle: 'pigtails', bottom: 'shorts', pants: '#3b2f66', shoe: '#ffd6f0', eye: '#2a1a24', blush: true },
  sunny: { name: 'Sunny', hoodie: '#ff8a3d', skin: '#a8714a', hair: '#1c1210', hood: 'down', ears: 'none', hairStyle: 'bun', bow: '#ffe14d', bottom: 'skirt', pants: '#2c6fcb', legCol: '#2c6fcb', shoe: '#ffffff', eye: '#201410', blush: true },
  pip:   { name: 'Pip',   hoodie: '#ff9ccf', skin: '#f6d2b0', hair: '#7a4a28', hood: 'up', ears: 'bunny', hairStyle: 'bob', bottom: 'pants', pants: '#4a8fd8', shoe: '#9be8d6', eye: '#2a1a14', blush: true },
};

export const PLUSH_KIDS = {
  onyx:   { name: 'Onyx',   plush: true, hoodie: '#15161b', skin: '#e8d5bb', paw: '#e8d5bb', hood: 'up', ears: 'bear', earIn: '#ff9bb8', eye: '#15110f', lace: '#ffffff' },
  nyx:    { name: 'Nyx',    plush: true, hoodie: '#23242d', skin: '#f0dcc4', paw: '#ff8fb5', hood: 'up', ears: 'cat', earIn: '#ff8fb5', eye: '#15110f', lace: '#ff8fb5', blush: true },
  ember:  { name: 'Ember',  plush: true, hoodie: '#e2483c', skin: '#f3e0c8', paw: '#15161b', hood: 'up', ears: 'bunny', earIn: '#ffb0c0', eye: '#15110f', lace: '#ffffff', blush: true },
  frost:  { name: 'Frost',  plush: true, hoodie: '#e9e4da', skin: '#f6e6d0', paw: '#9bb7d8', hood: 'up', ears: 'bear', earIn: '#9bb7d8', eye: '#2a2430', lace: '#9bb7d8' },
  sky:    { name: 'Sky',    plush: true, hoodie: '#2f9fd8', skin: '#f3dcc0', paw: '#f0c46a', hood: 'up', ears: 'dog', earCol: '#1f6f9c', earIn: '#1f6f9c', eye: '#15110f', lace: '#ffffff' },
  violet: { name: 'Violet', plush: true, hoodie: '#7b55d6', skin: '#f2dcc6', paw: '#2a2038', hood: 'up', ears: 'cat', earIn: '#ffb0e0', eye: '#15110f', lace: '#ffe14d', blush: true },
};

function faceTexture(spec) {
  const W = 300, H = 220, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.clearRect(0, 0, W, H);
  const eye = spec.eye || '#2a1a14';
  if (spec.plush) {
    if (spec.blush) { g.fillStyle = 'rgba(255,110,130,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(150 + s * 92, 140, 18, 11, 0, 0, 7); g.fill(); } }
    for (const s of [-1, 1]) { g.fillStyle = eye; g.beginPath(); g.ellipse(150 + s * 50, 104, 11, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(150 + s * 50 - 3, 98, 4, 0, 7); g.fill(); }
    g.fillStyle = eye; g.beginPath(); g.moveTo(138, 128); g.quadraticCurveTo(150, 124, 162, 128); g.quadraticCurveTo(150, 142, 138, 128); g.fill();
    g.strokeStyle = eye; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 150); g.quadraticCurveTo(140, 160, 150, 148); g.quadraticCurveTo(160, 160, 170, 150); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  if (spec.blush) { g.fillStyle = 'rgba(255,110,130,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(150 + s * 100, 146, 22, 13, 0, 0, 7); g.fill(); } }
  for (const s of [-1, 1]) {
    g.fillStyle = eye; g.beginPath(); g.ellipse(150 + s * 62, 98, 15, 21, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(150 + s * 62 - 5, 90, 6, 0, 7); g.fill(); g.beginPath(); g.arc(150 + s * 62 + 5, 108, 3, 0, 7); g.fill();
    g.strokeStyle = eye; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(150 + s * 62 - 16, 62 - (s > 0 ? 0 : 0)); g.quadraticCurveTo(150 + s * 62, 54, 150 + s * 62 + 16, 62); g.stroke();
  }
  g.fillStyle = 'rgba(120,60,40,0.55)'; g.beginPath(); g.ellipse(150, 132, 6, 4, 0, 0, 7); g.fill();
  g.strokeStyle = '#6b2a22'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 160); g.quadraticCurveTo(150, 184, 172, 160); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function buildCartoonKid(rest, bi, spec) {
  const items = [], add = (chain, g) => items.push({ geo: g, chain }), R = (n) => rest[n];
  const T3 = ['hips', 'spine', 'chest'];
  const H1 = spec.hoodie, H2 = lighten(spec.hoodie, -0.22), H3 = lighten(spec.hoodie, 0.35), SKIN = spec.skin, HAIR = spec.hair;
  const PL = !!spec.plush, FAT = PL ? 1.3 : 1;
  const PANTS = PL ? H1 : spec.pants, SHOE = PL ? (spec.paw || SKIN) : spec.shoe, SOLE = PL ? (spec.paw || SKIN) : '#f4f4f4', HANDC = PL ? (spec.paw || SKIN) : SKIN, LACEC = spec.lace || '#ffffff';
  const FR = (rings) => rings.map((r) => [r[0], r[1] * FAT, r[2] * FAT, r[3]]);
  const BODYP = PL ? [[0.15, 0.3], [0.185, 0.34], [0.205, 0.42], [0.212, 0.52], [0.21, 0.66], [0.2, 0.8], [0.17, 0.93], [0.12, 0.99], [0.075, 1.02]] : BODY;

  // ---- torso: round hoodie, ribbed hem, kangaroo pocket, drawstrings
  add(PL ? ['hips', 'spine', 'chest', 'thighL', 'thighR'] : T3, lathe(BODYP, 0, Math.PI * 2, PL ? 0.92 : ZS, H1));
  if (!PL) add(T3, lathe([[0.112, 0.572], [0.12, 0.6], [0.119, 0.625]], 0, Math.PI * 2, ZS, H2));
  if (!PL) add(T3, ell(0.07, 0.036, 0.024, 0, 0.7, interp(BODY, 0.7) * ZS - 0.004, H2, { ws: 18, hs: 10 }));
  if (PL) add(T3, ell(0.1, 0.09, 0.03, 0, 0.55, 0.2, lighten(H1, 0.07), { ws: 20, hs: 12 }));   // soft belly patch
  for (const s of [-1, 1]) add(T3, curveTube(PL ? [[s * 0.03, 0.99, 0.12], [s * 0.04, 0.9, 0.17], [s * 0.038, 0.82, 0.185]] : [[s * 0.022, 0.99, 0.085], [s * 0.026, 0.93, 0.104], [s * 0.024, 0.88, 0.107]], 0.0048 * (PL ? 1.4 : 1), LACEC, 12));
  if (!PL) add(['hips', 'spine'], lathe([[0.1, 0.5], [0.108, 0.57], [0.112, 0.62]], 0, Math.PI * 2, 0.84, PANTS));

  // ---- neck + head
  add(['neck', 'head'], loft([[0, 0.985, 0], [0, 1.03, 0.003], [0, 1.08, 0.006]], [[0, 0.042, 0.04, SKIN], [1, 0.039, 0.037, SKIN]], 8, 14));
  { const g = new THREE.SphereGeometry(1, 40, 30); g.scale(HRX, HRY, HRZ); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0) { const t = Math.pow(-y / HRY, 1.2); x *= 1 - 0.16 * t; z *= 1 - 0.08 * t * (z > 0 ? 1 : 0.4); } p.setXYZ(i, x, y, z); }
    g.computeVertexNormals(); g.translate(HC.x, HC.y, HC.z); add(['head'], paint(g, SKIN)); }
  const hz = (x, y) => { const a = x / HRX, b = (y - HC.y) / HRY; return HC.z + HRZ * Math.sqrt(Math.max(0.02, 1 - a * a - b * b)); };
  for (const s of [1, -1]) add(['head'], ell(0.012, 0.026, 0.02, s * (HRX - 0.002), HC.y - 0.02, HC.z - 0.004, SKIN, { ws: 10, hs: 8 }));
  if (spec.glasses) for (const s of [1, -1]) { const x = s * 0.04, y = HC.y - 0.004;
    const pts = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; const xx = x + Math.cos(a) * 0.024, yy = y + Math.sin(a) * 0.024; pts.push([xx, yy, hz(xx, yy) + 0.01]); }
    add(['head'], curveTube(pts, 0.0034, '#3a2a22', 28)); }

  // ---- hood (up: animal-ear shell with a face opening) or collar (down)
  const up = spec.hood === 'up';
  if (up) {
    const g = new THREE.SphereGeometry(1, 64, 44, 0, Math.PI * 2, 0, Math.PI * 0.74).toNonIndexed();
    const sx = HRX * 1.2, sy = HRY * 1.14, sz = HRZ * 1.2, cy = HC.y + 0.01, cz = HC.z - 0.018;
    const P = g.attributes.position, keep = [];
    const oval = (x, y, z) => z > cz && (x / 0.085) ** 2 + ((y - (HC.y - 0.008)) / 0.098) ** 2 < 1;
    for (let i = 0; i < P.count; i += 3) { const m = [0, 1, 2].map((k) => new V(P.getX(i + k) * sx, P.getY(i + k) * sy + cy, P.getZ(i + k) * sz + cz));
      const cx = (m[0].x + m[1].x + m[2].x) / 3, cyy = (m[0].y + m[1].y + m[2].y) / 3, czz = (m[0].z + m[1].z + m[2].z) / 3;
      if (!oval(cx, cyy, czz)) keep.push(...m.flatMap((v) => [v.x, v.y, v.z])); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); hg.computeVertexNormals();
    // normals from the ellipsoid itself so the shell stays smooth
    const hp = hg.attributes.position, nn = new Float32Array(hp.count * 3);
    for (let i = 0; i < hp.count; i++) { const n = new V((hp.getX(i)) / (sx * sx), (hp.getY(i) - cy) / (sy * sy), (hp.getZ(i) - cz) / (sz * sz)).normalize(); nn.set([n.x, n.y, n.z], i * 3); }
    hg.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); add(['head', 'neck'], paint(hg, H1));
    // rolled rim around the opening
    const rim = []; for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, x = 0.088 * Math.cos(a), y = HC.y - 0.008 + 0.101 * Math.sin(a);
      const q = 1 - (x / sx) ** 2 - ((y - cy) / sy) ** 2; rim.push([x, y, cz + sz * Math.sqrt(Math.max(0.01, q)) + 0.002]); }
    add(['head'], curveTube(rim, 0.0085, H3, 48));
    add(['head', 'neck', 'chest'], lathe(PL ? [[0.1, 0.97], [0.15, 0.99], [0.15, 1.06], [0.1, 1.1]] : [[0.086, 0.985], [0.106, 1.0], [0.1, 1.05], [0.078, 1.07]], 0, Math.PI * 2, 0.95, H1));
  } else {
    add(['chest', 'neck', 'head'], lathe([[0.08, 0.975], [0.104, 0.995], [0.098, 1.04], [0.066, 1.056]], 0, Math.PI * 2, 0.95, H1));
    add(['chest', 'neck', 'head'], ell(0.082, 0.05, 0.05, 0, 1.015, -0.075, H1, { ws: 18, hs: 10 }));
  }

  // ---- ears
  const earY = HC.y + HRY * (up ? 1.04 : 0.98);
  const earX = HRX * (up ? 0.74 : 0.62), earZ = HC.z - (up ? 0.03 : 0.012), EAR = up ? H1 : (spec.earCol || HAIR), EAR_IN = '#ffb0c8';
  if (spec.ears === 'bear') for (const s of [-1, 1]) { add(['head'], ell(0.04, 0.04, 0.026, s * earX, earY, earZ, EAR, { ws: 16, hs: 12 })); add(['head'], ell(0.024, 0.024, 0.014, s * earX, earY, earZ + 0.016, EAR_IN, { ws: 12, hs: 8 })); }
  if (spec.ears === 'cat') for (const s of [-1, 1]) { const g = new THREE.ConeGeometry(0.042, 0.082, 5); g.scale(1, 1, 0.55); g.rotateZ(-s * 0.32); g.translate(s * earX, earY + 0.025, earZ); add(['head'], paint(g, EAR));
    const gi = new THREE.ConeGeometry(0.024, 0.052, 5); gi.scale(1, 1, 0.4); gi.rotateZ(-s * 0.32); gi.translate(s * earX, earY + 0.018, earZ + 0.012); add(['head'], paint(gi, EAR_IN)); }
  if (spec.ears === 'dog') for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 14, 12); g.scale(0.026, 0.075, 0.04); g.rotateZ(s * 0.25); g.translate(s * (HRX * 1.12), HC.y - 0.01, earZ + 0.01); add(['head'], paint(g, spec.earCol || EAR)); }
  if (spec.ears === 'bunny') for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 14, 12); g.scale(0.03, 0.09, 0.02); g.rotateZ(-s * 0.18); g.translate(s * earX * 0.8, earY + 0.075, earZ); add(['head'], paint(g, EAR));
    const gi = new THREE.SphereGeometry(1, 12, 10); gi.scale(0.016, 0.06, 0.01); gi.rotateZ(-s * 0.18); gi.translate(s * earX * 0.8, earY + 0.075, earZ + 0.012); add(['head'], paint(gi, EAR_IN)); }

  // ---- hair (hood up: fringe + whatever escapes the hood; hood down: full style)
  const fringe = () => { for (let k = 0; k < 7; k++) { const x = -0.06 + k * 0.02; add(['head'], ell(0.02, 0.024, 0.014, x, HC.y + 0.068 - Math.abs(x) * 0.2, hz(x, HC.y + 0.07) + 0.004, HAIR, { ws: 10, hs: 8 })); } };
  const cap = (tl = 1.1) => add(['head'], ell(HRX * 1.04, HRY * 1.0, HRZ * 1.04, HC.x, HC.y + 0.016, HC.z - 0.004, HAIR, { ws: 28, hs: 18, tl, rx: -0.05 }));
  const tail = (s, y0) => add(['head', 'neck'], loft([[s * 0.1, y0, HC.z - 0.01], [s * 0.128, y0 - 0.05, HC.z - 0.01], [s * 0.13, y0 - 0.12, HC.z - 0.005], [s * 0.118, y0 - 0.19, HC.z]],
    [[0, 0.016, 0.016, HAIR], [0.3, 0.026, 0.024, HAIR], [0.7, 0.026, 0.022, HAIR], [1, 0.006, 0.006, HAIR]], 20, 12));
  if (up) {
    if (!PL) fringe();
    if (spec.hairStyle === 'pigtails') for (const s of [-1, 1]) { tail(s, HC.y - 0.02); add(['head'], ell(0.014, 0.014, 0.014, s * 0.1, HC.y - 0.022, HC.z - 0.01, '#ffe14d', { ws: 8, hs: 6 })); }
    if (spec.hairStyle === 'bob') for (const s of [-1, 1]) add(['head'], ell(0.014, 0.05, 0.05, s * (HRX * 1.08), HC.y - 0.045, HC.z - 0.02, HAIR, { ws: 12, hs: 10 }));
  } else {
    cap(spec.cap ? 1.75 : 1.1);
    if (spec.cap) { add(['head'], ell(HRX * 1.08, HRY * 1.02, HRZ * 1.08, HC.x, HC.y + 0.012, HC.z - 0.006, spec.cap, { ws: 28, hs: 18, tl: 1.5, rx: 0.1 }));
      add(['head'], ell(0.1, 0.008, 0.06, 0, HC.y + 0.04, HC.z + 0.105, lighten(spec.cap, -0.18), { ws: 20, hs: 8, rx: -0.1 })); }
    else {
      fringe();
      if (spec.hairStyle === 'short') for (let k = 0; k < 14; k++) { const az = k / 14 * Math.PI * 2, el = 0.9 + (k % 3) * 0.12; const n = new V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
        add(['head'], ell(0.026, 0.03, 0.026, n.x * HRX, HC.y + 0.012 + n.y * HRY, HC.z + n.z * HRZ, HAIR, { ws: 8, hs: 6 })); }
      if (spec.hairStyle === 'bun') { add(['head'], ell(0.044, 0.044, 0.044, 0, HC.y + HRY + 0.03, HC.z - 0.02, HAIR, { ws: 16, hs: 12 })); }
      if (spec.hairStyle === 'pigtails') for (const s of [-1, 1]) tail(s, HC.y + 0.02);
    }
    if (spec.hairStyle === 'bun') for (const s of [-1, 1]) add(['head'], ell(0.02, 0.07, 0.05, s * HRX * 1.0, HC.y - 0.02, HC.z - 0.02, HAIR, { ws: 10, hs: 8 }));
    if (spec.bow) for (const s of [-1, 1]) { add(['head'], ell(0.03, 0.02, 0.012, s * 0.036, HC.y + HRY + 0.045, HC.z - 0.01, spec.bow, { ws: 10, hs: 8, }));
      add(['head'], ell(0.008, 0.008, 0.008, s * 0.012, HC.y + HRY + 0.044, HC.z - 0.01, lighten(spec.bow, -0.2), { ws: 6, hs: 5 })); }
  }

  // ---- arms (sleeve → cuff → bare forearm → mitten hand + thumb)
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const sh = R('uArm' + S), el = R('fArm' + S), wr = R('hand' + S), mid = (a, b, t) => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t];
    add(['chest', 'uArm' + S, 'fArm' + S, 'hand' + S], loft([[sh.x - s * 0.012, sh.y + 0.02, sh.z], mid(sh, el, 0.5), [el.x, el.y, el.z], mid(el, wr, 0.5), [wr.x, wr.y + 0.01, wr.z]],
      FR([[0, 0.04, 0.04, H1], [0.05, 0.056, 0.055, H1], [0.25, 0.056, 0.054, H1], [0.45, 0.05, 0.05, H1], [0.62, 0.052, 0.05, H1], [0.7, 0.05, 0.05, PL ? H1 : H2], [0.72, PL ? 0.05 : 0.034, PL ? 0.05 : 0.033, HANDC], [0.88, PL ? 0.05 : 0.03, PL ? 0.05 : 0.029, HANDC], [1, PL ? 0.046 : 0.026, PL ? 0.044 : 0.024, HANDC]]), 50, 18));
    add(['hand' + S], loft([[wr.x, wr.y + 0.012, wr.z], [wr.x + s * 0.002, wr.y - 0.03, wr.z + 0.004], [wr.x + s * 0.004, wr.y - 0.066, wr.z + 0.01]],
      [[0, 0.026, 0.02, HANDC], [0.4, 0.033, 0.022, HANDC], [0.8, 0.03, 0.02, HANDC], [1, 0.016, 0.012, HANDC]].map((r) => [r[0], r[1] * (PL ? 1.5 : 1), r[2] * (PL ? 1.6 : 1), r[3]]), 12, 12));
    add(['hand' + S], loft([[wr.x - s * 0.022, wr.y - 0.012, wr.z + 0.014], [wr.x - s * 0.034, wr.y - 0.04, wr.z + 0.028]], [[0, 0.012, 0.011, HANDC], [1, 0.009, 0.008, HANDC]], 4, 8));

    // ---- legs + sneakers
    const hp = R('thigh' + S), kn = R('shin' + S), an = R('foot' + S);
    const bare = spec.legCol || SKIN, cut = PL ? 2 : spec.bottom === 'pants' ? 2 : spec.bottom === 'shorts' ? 0.4 : -1;
    const lc = (t) => (t <= cut ? PANTS : bare);
    add(['hips', 'thigh' + S, 'shin' + S, 'foot' + S], loft([[hp.x * 0.75, hp.y + 0.03, 0], [hp.x + s * 0.002, hp.y - 0.14, 0.006], [kn.x, kn.y, kn.z], [kn.x + s * 0.002, kn.y - 0.12, 0.004], [an.x, an.y + 0.07, an.z + 0.002]],
      [[0, 0.055, 0.058, lc(0)], [0.16, 0.074, 0.072, lc(0.16)], [0.38, 0.066, 0.064, lc(0.38)], [0.41, 0.064, 0.062, lc(0.5)], [0.52, 0.056, 0.055, lc(0.52)], [0.72, 0.05, 0.05, lc(0.72)], [0.9, 0.046, 0.046, lc(0.9)], [0.935, 0.048, 0.048, PL ? H1 : '#f4f4f4'], [1, 0.046, 0.046, PL ? H1 : '#f4f4f4']].map((r) => [r[0], r[1] * (PL ? 1.55 : 1), r[2] * (PL ? 1.55 : 1), r[3]]), 48, 18));
    const bx = an.x;
    add(['shin' + S, 'foot' + S], loft([[bx, 0.16, -0.01], [bx, 0.11, -0.01], [bx, 0.07, 0.025], [bx, 0.052, 0.085], [bx, 0.046, 0.15]],
      FR([[0, 0.056, 0.054, PL ? H1 : '#f4f4f4'], [0.1, 0.057, 0.055, SHOE], [0.45, 0.056, 0.054, SHOE], [0.65, 0.054, 0.046, SHOE], [0.88, 0.05, 0.04, SHOE], [1, 0.024, 0.016, SHOE]]), 36, 18));
    add(['foot' + S], ell(0.062, 0.02, 0.15, bx, 0.02, 0.045, SOLE, { ws: 20, hs: 8 }));
  }

  // ---- skirt (hips) and backpack
  if (spec.bottom === 'skirt') add(['hips', 'thighL', 'thighR'], lathe([[0.112, 0.64], [0.13, 0.6], [0.16, 0.52], [0.172, 0.47]], 0, Math.PI * 2, 0.9, PANTS));
  if (spec.bag) { add(['chest', 'spine'], ell(0.082, 0.1, 0.05, 0, 0.82, -0.125, spec.bag, { ws: 18, hs: 12 }));
    for (const s of [-1, 1]) add(['chest', 'spine'], curveTube([[s * 0.062, 0.99, 0.0], [s * 0.088, 0.9, 0.09], [s * 0.08, 0.76, 0.1], [s * 0.07, 0.68, 0.06]], 0.011, lighten(spec.bag, -0.25), 20)); }

  const body = mergeSkinned(items, rest, bi);

  // ---- drawn face patch on the head
  const t = faceTexture(spec);
  const mat = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.04, roughness: 0.9, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const FW = 0.15, FH = FW * 220 / 300, g = new THREE.PlaneGeometry(1, 1, 18, 14), p = g.attributes.position, cy = HC.y - 0.014;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * FW, y = cy + p.getY(i) * FH; p.setXYZ(i, x, y, hz(Math.max(-HRX * 0.93, Math.min(HRX * 0.93, x)), y) + 0.0025); }
  g.computeVertexNormals();
  return { body, patches: [{ name: 'kid_face', bone: 'head', geo: g, mat }] };
}
