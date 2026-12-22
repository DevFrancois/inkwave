// Auto-skinned kid: any static, textured humanoid GLB (e.g. from an image-to-3D tool) is scaled to the rig, then every
// vertex is weighted to the nearest rig bone segments. The result is a SkinnedMesh on the character's own skeleton, so the
// whole animation set drives it. Works best when the source is in a T/A pose, without a weapon.
import * as THREE from 'three';
import { BONE_INDEX } from './character-geo.js';

const cache = new Map();
export function loadAutoKid(url) {
  if (!cache.has(url)) {
    cache.set(url, import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader().loadAsync(url)).then((g) => {
      let mesh = null; g.scene.traverse((o) => { if (o.isMesh && !mesh) mesh = o; });
      return { geo: mesh.geometry, mat: mesh.material };
    }));
  }
  return cache.get(url);
}
export const autoKidReady = (url) => cache.get(url)?.ready;

// bone segments [bone, from, to] in rig rest space (left side +X); weights follow the distance to the segment
function segments(rest) {
  const R = (n) => rest[n];
  const out = [];
  const seg = (bone, a, b) => out.push({ bone, a, b, ab: b.clone().sub(a), l2: Math.max(1e-6, b.distanceToSquared(a)), side: /thigh|shin|foot|uArm|fArm|hand/.test(bone) ? (bone.endsWith('L') ? 1 : -1) : 0 });
  const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  seg('hips', R('hips'), R('spine')); seg('spine', R('spine'), R('chest')); seg('chest', R('chest'), R('neck'));
  seg('neck', R('neck'), R('head')); seg('head', R('head'), V(0, R('head').y + 0.26, 0));
  for (const s of ['L', 'R']) {
    seg('uArm' + s, R('uArm' + s), R('fArm' + s)); seg('fArm' + s, R('fArm' + s), R('hand' + s));
    seg('hand' + s, R('hand' + s), R('hand' + s).clone().add(V(0.01, -0.1)));
    seg('thigh' + s, R('thigh' + s), R('shin' + s)); seg('shin' + s, R('shin' + s), R('foot' + s));
    seg('foot' + s, R('foot' + s), R('foot' + s).clone().add(V(0, -0.05, 0.14)));
  }
  return out;
}

/** → SkinnedMesh (unbound) in kid rest space. opts: { height, cx, cz, faceZ } */
export function buildAutoSkinned(kid, rest, opts = {}) {
  const src = kid.geo, n = src.attributes.position.count;
  const H = opts.height ?? 1.3, srcH = opts.srcHeight ?? 1.9, s = H / srcH, cx = opts.cx ?? 0, cz = opts.cz ?? 0;
  const geo = new THREE.BufferGeometry();
  const P = new Float32Array(n * 3), sp = new Float32Array(src.attributes.position.array), N = new Float32Array(src.attributes.normal.array);
  // T-pose source: swing the arms down about the shoulders (soft blend over the shoulder) so the mesh matches the rig's rest pose
  const tp = opts.tpose;
  const isArm = new Uint8Array(n), notArm = new Uint8Array(n);   // from the SOURCE pose: arm tubes vs trunk/pants (so pockets never follow the hands)
  for (let i = 0; i < n; i++) { const ax = Math.abs(sp[3 * i]), y = sp[3 * i + 1]; if (tp) { isArm[i] = y > 1.1 && ax > 0.3 ? 1 : 0; notArm[i] = (y < 1.12 || ax < 0.2) ? 1 : 0; } }
  if (tp) {
    const ang = (tp.angle ?? 78) * Math.PI / 180, px = tp.pivotX ?? 0.28, py = tp.pivotY ?? 1.3, x0 = tp.x0 ?? 0.24, x1 = tp.x1 ?? 0.4, ymin = tp.ymin ?? 1.05;
    const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    for (let i = 0; i < n; i++) {
      const x = sp[3 * i], y = sp[3 * i + 1], sg = x < 0 ? -1 : 1, ax = Math.abs(x);
      const w = y > ymin ? sm((ax - x0) / (x1 - x0)) : 0;
      if (w <= 0) continue;
      const a = ang * w, c = Math.cos(a), sn = Math.sin(a), dx = ax - px, dy = y - py;
      sp[3 * i] = sg * (px + dx * c + dy * sn); sp[3 * i + 1] = py - dx * sn + dy * c;
      const nx = N[3 * i] * sg, ny = N[3 * i + 1];
      N[3 * i] = sg * (nx * c + ny * sn); N[3 * i + 1] = -nx * sn + ny * c;
    }
  }
  for (let i = 0; i < n; i++) { P[3 * i] = (sp[3 * i] - cx) * s; P[3 * i + 1] = sp[3 * i + 1] * s; P[3 * i + 2] = (sp[3 * i + 2] - cz) * s; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('uv', src.attributes.uv.clone());
  geo.setIndex(src.index.clone());
  const segs = segments(rest), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
  const v = new THREE.Vector3(), q = new THREE.Vector3(), d = new Array(segs.length);
  const sigma = opts.sigma ?? 0.035;
  for (let i = 0; i < n; i++) {
    v.set(P[3 * i], P[3 * i + 1], P[3 * i + 2]);
    for (let k = 0; k < segs.length; k++) {
      const g = segs[k]; q.copy(v).sub(g.a); const t = Math.min(1, Math.max(0, q.dot(g.ab) / g.l2));
      q.copy(g.ab).multiplyScalar(t).add(g.a); d[k] = v.distanceTo(q);
      // keep each leg/arm on its own side: a vertex on the other side of the midline pays a penalty, so baggy trousers don't web between the legs
      if (tp) { const arm = /uArm|fArm|hand/.test(g.bone); if (arm && notArm[i]) d[k] += 0.6; else if (!arm && isArm[i] && !/chest|spine/.test(g.bone)) d[k] += 0.4; }
      if (g.side && v.x * g.side < -0.012) d[k] += Math.min(0.12, -v.x * g.side * 2.2 + 0.03);
    }
    // four nearest segments, soft-max weighted
    const idx = d.map((_, k) => k).sort((a, b) => d[a] - d[b]).slice(0, 4);
    const d0 = d[idx[0]]; let sum = 0; const w = idx.map((k) => { const e = Math.exp(-((d[k] - d0) ** 2) / (sigma * sigma) * 0.5); sum += e; return e; });
    for (let j = 0; j < 4; j++) { SI[4 * i + j] = BONE_INDEX[segs[idx[j]].bone]; SW[4 * i + j] = w[j] / sum; }
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  const mat = kid.mat.clone(); mat.side = THREE.FrontSide;
  return new THREE.SkinnedMesh(geo, mat);
}
