// Cartoon faces for the pre-rigged kids: flat-shaded eyes, brows, mouth and extras parented to the head bone.
// The painted face of the model is erased from the texture; these are drawn on top at the measured face plane.
import * as THREE from 'three';

const cache = new Map();
const mat = (c) => { if (!cache.has(c)) cache.set(c, new THREE.MeshLambertMaterial({ color: c })); return cache.get(c); };
const sph = (r, c, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(c)); m.scale.set(sx, sy, sz); return m; };
const bar = (w, h, c) => new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), mat(c));
const arc = (r, t, c, a) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 16, a), mat(c));

export const FACES = ['happy', 'cool', 'wow', 'wink', 'grumpy', 'sleepy'];

/** a = body anchor from the model json {y,x,z,my,mz,u}; spec = {type, iris, brow, glasses, freckles, blush, tooth}. Returns a Group in rig space. */
export function buildFace(a, spec = {}) {
  const g = new THREE.Group(), u = a.u || 1, t = spec.type || 'happy', ir = spec.iris ?? 0x2a1c12, bc = spec.brow ?? 0x1a1420;
  const E = 0.017 * u, gap = a.x;
  const wrap = (o, x, y, z, rz = 0) => { o.position.set(x, y, z); o.rotation.z = rz; g.add(o); return o; };
  for (const sd of [-1, 1]) {
    const x = sd * gap, ez = a.z + 0.008;
    if (t === 'wink' && sd === 1) wrap(arc(E * 0.9, 0.0035, bc, Math.PI), x, a.y - 0.004, ez + 0.004, 0);
    else if (t === 'sleepy') { wrap(sph(E * 0.95, 0xffffff, 1, 0.55, 0.4), x, a.y, ez); wrap(sph(E * 0.6, ir, 1, 0.5, 0.4), x, a.y - 0.002, ez + 0.006); wrap(bar(E * 2.2, 0.006, bc), x, a.y + E * 0.45, ez + 0.01); }
    else {
      const big = t === 'wow' ? 1.3 : 1;
      wrap(sph(E * big, 0xffffff, 1, 1.15, 0.45), x, a.y, ez);
      wrap(sph(E * 0.62 * big, ir, 1, 1.1, 0.45), x - sd * 0.002, a.y - 0.002, ez + 0.006);
      wrap(sph(E * 0.2 * big, 0xffffff, 1, 1, 1), x + sd * 0.004, a.y + 0.006, ez + 0.012);
    }
    const tilt = t === 'grumpy' ? -0.4 : t === 'cool' ? -0.18 : t === 'wow' ? 0.15 : 0.05;
    wrap(bar(E * 2.3, t === 'cool' || t === 'grumpy' ? 0.009 : 0.006, bc), x, a.y + E * (t === 'wow' ? 2.0 : 1.7), ez + 0.004, sd * tilt);
    if (spec.blush) wrap(sph(0.011 * u, 0xf08a8a, 1.4, 0.8, 0.2), x + sd * 0.012, a.y - 0.03, a.z + 0.002);
    if (spec.freckles) for (let i = 0; i < 3; i++) wrap(sph(0.0032, 0xa9663c, 1, 1, 0.5), x + sd * (0.008 + i * 0.008), a.y - 0.026 - (i % 2) * 0.006, a.z + 0.004);
    if (spec.glasses) { const ring = arc(E * 1.9, 0.0028, 0x1d1b28, Math.PI * 2); wrap(ring, x, a.y, ez + 0.014); }
  }
  if (spec.glasses) wrap(bar(gap * 0.5, 0.004, 0x1d1b28), 0, a.y + 0.004, a.z + 0.022);
  // nose
  const nose = sph(0.0085 * u, spec.noseCol ?? 0x9a6a4a, 1, 0.8, 0.9); wrap(nose, 0, a.y - 0.03 * u, a.z + 0.018);
  // mouth
  const my = a.my, mz = a.mz + 0.01;
  if (t === 'happy') wrap(arc(0.016 * u, 0.0032, 0x3a1a1a, Math.PI), 0, my + 0.013, mz, Math.PI);
  else if (t === 'wow') { wrap(sph(0.013 * u, 0x4a1620, 1, 1.2, 0.4), 0, my, mz); }
  else if (t === 'cool') wrap(arc(0.014 * u, 0.0032, 0x3a1a1a, Math.PI * 0.7), 0.006, my + 0.012, mz, Math.PI * 1.1);
  else if (t === 'wink') { wrap(sph(0.02 * u, 0x4a1620, 1.2, 0.55, 0.4), 0, my + 0.003, mz - 0.002); wrap(bar(0.03 * u, 0.006, 0xffffff), 0, my + 0.009, mz + 0.006); }
  else if (t === 'grumpy') wrap(arc(0.013 * u, 0.0032, 0x3a1a1a, Math.PI), 0, my - 0.004, mz, 0);
  else wrap(bar(0.024 * u, 0.0045, 0x3a1a1a), 0, my, mz);
  if (spec.tooth) wrap(bar(0.008, 0.008, 0xffffff), 0.004, my - 0.006, mz + 0.002);
  return g;
}
