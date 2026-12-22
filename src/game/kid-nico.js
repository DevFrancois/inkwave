// GUERRILLA: "Nico", copied from the user's reference render. ONE continuous skinned body (lofted limbs with real anatomy,
// smooth weights so elbows and knees bend like skin) + two projected texture patches taken from the reference (face, jacket front).
import * as THREE from 'three';

const V = THREE.Vector3;
const paint = (g, hex) => { const c = new THREE.Color(hex); const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
function ell(rx, ry, rz, x, y, z, hex, o = {}) {
  const g = new THREE.SphereGeometry(1, o.ws || 22, o.hs || 16, 0, Math.PI * 2, o.ts || 0, o.tl ?? Math.PI);
  g.scale(rx, ry, rz); if (o.rx) g.rotateX(o.rx); g.translate(x, y, z); return paint(g, hex);
}
function lathe(profile, phiStart, phiLen, zScale, hex) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 32, phiStart, phiLen);
  g.scale(1, 1, zScale); return paint(g, hex);
}
function curveTube(points, r, hex, seg = 24) { const c = new THREE.CatmullRomCurve3(points.map((p) => new V(...p))); return paint(new THREE.TubeGeometry(c, seg, r, 7, false), hex); }
/** Lofted organic limb: elliptical rings along a smooth path. rings = [[t, rx, ry, colour], …] (t 0..1, linear in between). */
function loft(path, rings, N = 40, M = 18) {
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new V(...p)), false, 'catmullrom', 0.5);
  const pos = [], col = [], idx = []; const X = new V(1, 0, 0);
  const at = (t, k) => { let i = 0; while (i < rings.length - 2 && t > rings[i + 1][0]) i++; const a = rings[i], b = rings[i + 1]; const u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))); return a[k] + (b[k] - a[k]) * u; };
  const colAt = (t) => { let c = rings[0][3]; for (const r of rings) if (r[0] <= t + 1e-6) c = r[3]; return new THREE.Color(c); };
  for (let i = 0; i <= N; i++) {
    const t = i / N, C = curve.getPoint(t), T = curve.getTangent(t).normalize();
    const S = X.clone().sub(T.clone().multiplyScalar(X.dot(T))).normalize(), U = new V().crossVectors(S, T).normalize();
    const rx = at(t, 1), ry = at(t, 2), cc = colAt(t);
    for (let j = 0; j < M; j++) { const a = j / M * Math.PI * 2; const p = C.clone().addScaledVector(S, Math.cos(a) * rx).addScaledVector(U, Math.sin(a) * ry); pos.push(p.x, p.y, p.z); col.push(cc.r, cc.g, cc.b); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M; idx.push(a, c, b, b, c, d); }
  for (const [ring, flip] of [[0, false], [N, true]]) { const cp = pos.length / 3, C = curve.getPoint(ring / N), cc = colAt(ring / N); pos.push(C.x, C.y, C.z); col.push(cc.r, cc.g, cc.b); for (let j = 0; j < M; j++) { const a = ring * M + j, b = ring * M + (j + 1) % M; flip ? idx.push(a, b, cp) : idx.push(a, cp, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const SKIN = '#9a6238', HAIR = '#2e1c12', NAVY = '#1c2a80', CHAR = '#2c2d33', CHAR_L = '#3a3c45', PANTS = '#17181c', PANTS_L = '#262830',
  BOOT = '#24456b', BOOT_D = '#152a44', LACE = '#4a78ad', COPPER = '#c0692f', COPPER_D = '#8a4620';
const interp = (pr, y) => { for (let i = 0; i < pr.length - 1; i++) { const a = pr[i], b = pr[i + 1]; if (y >= a[1] && y <= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return pr[y < pr[0][1] ? 0 : pr.length - 1][0]; };
const ZS = 0.8;
const JACKET = [[0.1, 0.655], [0.112, 0.7], [0.117, 0.78], [0.119, 0.88], [0.112, 0.96], [0.086, 1.015], [0.055, 1.035]];
const HOOD_B = [[0.094, 0.572], [0.106, 0.62], [0.109, 0.72], [0.109, 0.84], [0.1, 0.95], [0.066, 1.0], [0.04, 1.02]];

/** Merge lofted/lathed pieces into ONE skinned geometry: smooth weights = inverse distance to the bone segments of each piece's chain. */
export function mergeSkinned(items, rest, bi) {
  const R = (n) => rest[n];
  const gs = items.map((it) => ({ g: it.geo.index ? it.geo.toNonIndexed() : it.geo, chain: it.chain }));
  let n = 0; for (const o of gs) n += o.g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
  const child = { hips: 'spine', spine: 'chest', chest: 'neck', neck: 'head', thighL: 'shinL', shinL: 'footL', thighR: 'shinR', shinR: 'footR', uArmL: 'fArmL', fArmL: 'handL', uArmR: 'fArmR', fArmR: 'handR' };
  const seg = (b) => { const a = R(b); let e; if (child[b]) e = R(child[b]); else if (b === 'head') e = a.clone().add(new V(0, 0.14, 0)); else if (b.startsWith('foot')) e = new V(a.x, 0.03, a.z + 0.12); else e = a.clone().add(new V(0, -0.08, 0)); return [a, e]; };
  const segs = {}; for (const it of items) for (const b of it.chain) if (!segs[b]) segs[b] = seg(b);
  const dseg = (p, [a, e]) => { const ab = e.clone().sub(a), t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return p.distanceTo(a.clone().addScaledVector(ab, t)); };
  let o = 0; const pv = new V();
  for (const { g, chain } of gs) {
    P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3);
    for (let i = 0; i < g.attributes.position.count; i++) {
      pv.fromBufferAttribute(g.attributes.position, i);
      let w = chain.map((b) => [b, chain.length === 1 ? 1 : 1 / Math.pow(dseg(pv, segs[b]) + 0.014, 4)]);
      w.sort((a, b) => b[1] - a[1]); w = w.slice(0, 4); const sum = w.reduce((s, q) => s + q[1], 0);
      for (let k = 0; k < 4; k++) { SI[(o + i) * 4 + k] = w[k] ? bi[w[k][0]] : 0; SW[(o + i) * 4 + k] = w[k] ? w[k][1] / sum : 0; }
    }
    o += g.attributes.position.count;
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.BufferAttribute(P, 3)); body.setAttribute('normal', new THREE.BufferAttribute(N, 3)); body.setAttribute('color', new THREE.BufferAttribute(C, 3));
  body.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); body.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));

  return body;
}
export { paint, ell, lathe, curveTube, loft, interp };

/** rest = Character.rest (bone name → Vector3), bi = BONE_INDEX. Returns { body: skinned geometry, patches: [{bone, geo, mat}] }. */
export function buildNico(rest, bi) {
  const items = [];                                   // { geo, chain }
  const add = (chain, g) => items.push({ geo: g, chain });
  const R = (n) => rest[n];

  // ---------------- torso (continuous jacket + hoodie + pelvis)
  const T3 = ['hips', 'spine', 'chest'];
  add(T3, lathe(HOOD_B, 0, Math.PI * 2, ZS, NAVY));
  const g0 = 0.66;
  add(T3, lathe(JACKET, g0, Math.PI - g0 + 0.0001, ZS, CHAR));
  add(T3, lathe(JACKET, Math.PI, Math.PI - g0, ZS, CHAR));
  add(T3, lathe([[0.097, 0.578], [0.103, 0.59], [0.1, 0.6]], 0, Math.PI * 2, ZS, '#16206a'));
  for (const s of [1, -1]) { const pts = []; for (let y = 0.66; y <= 1.03; y += 0.04) { const r = interp(JACKET, y) * 1.012; pts.push([r * Math.sin(s * g0), y, r * ZS * Math.cos(s * g0)]); } add(T3, curveTube(pts, 0.0048, '#f0781e', 20)); }
  add(['spine', 'chest', 'neck'], lathe([[0.075, 0.985], [0.08, 1.0], [0.066, 1.03], [0.052, 1.04]], 0, Math.PI * 2, 0.9, CHAR_L));
  add(['chest', 'neck', 'head'], lathe([[0.07, 0.98], [0.082, 1.0], [0.07, 1.04], [0.056, 1.052]], 0, Math.PI * 2, 0.95, NAVY));
  add(['hips', 'spine'], lathe([[0.085, 0.52], [0.096, 0.57], [0.1, 0.62], [0.098, 0.665]], 0, Math.PI * 2, 0.82, PANTS));

  // ---------------- neck + head
  add(['neck', 'head'], loft([[0, 0.985, 0], [0, 1.03, 0.003], [0, 1.08, 0.006]], [[0, 0.04, 0.04, SKIN], [1, 0.037, 0.036, SKIN]], 8, 14));
  const HC = new V(0, 1.17, 0.008), HRX = 0.098, HRY = 0.112, HRZ = 0.1;
  { const g = new THREE.SphereGeometry(1, 36, 28); g.scale(HRX, HRY, HRZ); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < 0) { const t = Math.pow(-y / HRY, 1.25); x *= 1 - 0.2 * t; z *= 1 - 0.1 * t * (z > 0 ? 1 : 0.4); y *= 1 + 0.03 * t; } p.setXYZ(i, x, y, z); }
    g.computeVertexNormals(); g.translate(HC.x, HC.y, HC.z); add(['head'], paint(g, SKIN)); }
  const hz = (x, y) => { const a = x / HRX, b = (y - HC.y) / HRY; return HC.z + HRZ * Math.sqrt(Math.max(0.02, 1 - a * a - b * b)); };
  for (const s of [1, -1]) add(['head'], ell(0.012, 0.027, 0.02, s * (HRX - 0.001), HC.y - 0.03, HC.z - 0.004, SKIN, { ws: 10, hs: 8 }));
  add(['head'], ell(HRX * 1.035, HRY, HRZ * 1.03, HC.x, HC.y + 0.016, HC.z - 0.004, HAIR, { ws: 28, hs: 18, tl: 1.12, rx: -0.05 }));
  { let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const Q = new THREE.Quaternion(), Y = new V(0, 1, 0);
    const tuft = (az, el, len, w, lean, hex) => { const c = Math.cos(el);
      const n = new V(Math.sin(az) * c, Math.sin(el), Math.cos(az) * c).normalize();
      const base = new V(HC.x + n.x * HRX, HC.y + 0.012 + n.y * HRY, HC.z + n.z * HRZ);
      const dir = n.clone().add(new V(Math.sin(az + 1.7) * lean, 0.25, Math.cos(az + 1.7) * lean)).normalize();
      const g = new THREE.SphereGeometry(1, 10, 8); g.scale(w, len, w); Q.setFromUnitVectors(Y, dir); g.applyQuaternion(Q);
      const c0 = base.clone().addScaledVector(dir, len * 0.55); g.translate(c0.x, c0.y, c0.z); add(['head'], paint(g, hex)); };
    const cols = [HAIR, '#3b2417', '#241710'];
    for (let k = 0; k < 20; k++) tuft(k / 20 * Math.PI * 2 + rnd() * 0.3, 0.7 + rnd() * 0.4, 0.045 + rnd() * 0.025, 0.04 + rnd() * 0.01, 1.0, cols[k % 3]);
    for (let k = 0; k < 9; k++) tuft(k / 9 * Math.PI * 2 + 0.2, 1.15 + rnd() * 0.3, 0.05 + rnd() * 0.025, 0.044, 0.9, cols[k % 3]);
    for (let k = 0; k < 7; k++) tuft(-0.85 + k * 0.28, 0.55 + rnd() * 0.1, 0.04 + rnd() * 0.015, 0.032, 0.7, cols[k % 3]);
    for (let k = 0; k < 5; k++) { tuft(1.7 + k * 0.3, 0.6 + rnd() * 0.15, 0.04, 0.026, 0.2, HAIR); tuft(-1.7 - k * 0.3, 0.6 + rnd() * 0.15, 0.04, 0.026, 0.2, HAIR); }
    for (let k = 0; k < 7; k++) tuft(Math.PI + (k - 3) * 0.38, 0.55 + rnd() * 0.35, 0.055, 0.03, 0.3, cols[k % 3]);
  }

  // ---------------- arms, legs (lofted, one continuous surface each)
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const sh = R('uArm' + S), el = R('fArm' + S), wr = R('hand' + S);
    const mid = (a, b, t) => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t];
    // arm: shoulder cap → jacket sleeve → rolled cuff → forearm → copper wristband → wrist
    add(['chest', 'uArm' + S, 'fArm' + S, 'hand' + S], loft(
      [[sh.x - s * 0.012, sh.y + 0.02, sh.z], mid(sh, el, 0.5), [el.x, el.y, el.z], mid(el, wr, 0.5), [wr.x, wr.y + 0.01, wr.z]],
      [[0, 0.034, 0.034, CHAR], [0.04, 0.05, 0.05, CHAR], [0.2, 0.052, 0.05, CHAR], [0.42, 0.044, 0.043, CHAR], [0.5, 0.043, 0.043, CHAR], [0.54, 0.05, 0.05, CHAR_L],
        [0.6, 0.053, 0.052, CHAR_L], [0.64, 0.05, 0.05, CHAR], [0.66, 0.031, 0.03, SKIN], [0.78, 0.027, 0.026, SKIN], [0.8, 0.036, 0.036, COPPER], [0.9, 0.036, 0.036, COPPER_D], [0.92, 0.0255, 0.025, SKIN], [1, 0.022, 0.02, SKIN]], 56, 18));
    // hand: flat palm + thumb
    add(['hand' + S], loft([[wr.x, wr.y + 0.012, wr.z], [wr.x + s * 0.002, wr.y - 0.03, wr.z + 0.004], [wr.x + s * 0.004, wr.y - 0.07, wr.z + 0.012]],
      [[0, 0.023, 0.016, SKIN], [0.3, 0.029, 0.017, SKIN], [0.7, 0.028, 0.016, SKIN], [0.9, 0.02, 0.011, SKIN], [1, 0.012, 0.008, SKIN]], 12, 12));
    add(['hand' + S], loft([[wr.x - s * 0.02, wr.y - 0.012, wr.z + 0.012], [wr.x - s * 0.03, wr.y - 0.038, wr.z + 0.026]], [[0, 0.011, 0.01, SKIN], [1, 0.008, 0.007, SKIN]], 4, 8));

    // leg: baggy black cargo jogger, elastic cuff
    const hp = R('thigh' + S), kn = R('shin' + S), an = R('foot' + S);
    add(['hips', 'thigh' + S, 'shin' + S, 'foot' + S], loft(
      [[hp.x * 0.75, hp.y + 0.03, 0], [hp.x + s * 0.002, hp.y - 0.14, 0.006], [kn.x, kn.y, kn.z], [kn.x + s * 0.002, kn.y - 0.12, 0.004], [an.x, an.y + 0.07, an.z + 0.002]],
      [[0, 0.05, 0.055, PANTS], [0.16, 0.078, 0.076, PANTS], [0.4, 0.07, 0.067, PANTS], [0.52, 0.066, 0.064, PANTS], [0.72, 0.066, 0.066, PANTS], [0.9, 0.061, 0.062, PANTS], [0.935, 0.05, 0.05, PANTS_L], [1, 0.047, 0.047, PANTS_L]], 48, 18));
    // boot: one lofted shape (shaft → ankle → instep → rounded toe) + flat lug sole
    const bx = an.x;
    add(['shin' + S, 'foot' + S], loft([[bx, 0.19, -0.012], [bx, 0.12, -0.012], [bx, 0.07, 0.02], [bx, 0.05, 0.085], [bx, 0.045, 0.14]],
      [[0, 0.057, 0.056, BOOT_D], [0.06, 0.059, 0.057, BOOT_D], [0.14, 0.056, 0.054, BOOT], [0.45, 0.055, 0.054, BOOT], [0.62, 0.052, 0.045, BOOT], [0.86, 0.049, 0.037, '#2c5384'], [0.97, 0.04, 0.03, '#2c5384'], [1, 0.02, 0.014, '#2c5384']], 40, 18));
    add(['foot' + S], ell(0.059, 0.017, 0.14, bx, 0.017, 0.04, BOOT_D, { ws: 20, hs: 8 }));
    for (let k = 0; k < 3; k++) add(['shin' + S, 'foot' + S], curveTube([[bx - 0.03, 0.11 + k * 0.016, 0.012 + k * 0.012], [bx, 0.122 + k * 0.016, 0.03 + k * 0.012], [bx + 0.03, 0.11 + k * 0.016, 0.012 + k * 0.012]], 0.0048, LACE, 10));
  }

  const body = mergeSkinned(items, rest, bi);

  // ---------------- projected texture patches taken from the reference render (face + jacket front)
  const loader = new THREE.TextureLoader();
  const texMat = (url, emi) => { const t = loader.load(new URL(url, import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.04, roughness: 0.85, metalness: 0, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: emi, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); };
  const patch = (w, h, cx, cy, nx, ny, zf) => { const g = new THREE.PlaneGeometry(1, 1, nx, ny); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = cx + p.getX(i) * w, y = cy + p.getY(i) * h; p.setXYZ(i, x, y, zf(x, y)); }
    g.computeVertexNormals(); return g; };
  const FACE_PX = 0.00085, FW = 214 * FACE_PX, FH = 143 * FACE_PX, EYE_Y = HC.y - 0.035;
  const faceG = patch(FW, FH, 0, EYE_Y - (71.5 - 60) * FACE_PX, 20, 14, (x, y) => hz(Math.max(-HRX * 0.93, Math.min(HRX * 0.93, x)), y) + 0.0025);
  const torsoPx = 0.00101, TW = 235 * torsoPx, TH = 395 * torsoPx, TCX = 2.5 * torsoPx, TCY = 0.6 + TH / 2;
  const torsoG = patch(TW, TH, TCX, TCY, 16, 24, (x, y) => { const r = interp(JACKET, y) * 1.012; const q = Math.max(-0.96, Math.min(0.96, x / r)); return r * ZS * Math.sqrt(1 - q * q) + 0.003; });
  const patches = [{ name: 'nico_face', bone: 'head', geo: faceG, mat: texMat('../../assets/models/nico-face.png', 0.45) }, { name: 'nico_torso', bone: 'spine', geo: torsoG, mat: texMat('../../assets/models/nico-torso.png', 0.4) }];
  return { body, patches };
}
