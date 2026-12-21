// GUERRILLA: the 7 stylised kids (assets/models/personajes.glb) as rigid parts that ride on the game's skeleton.
// The GLB is Z-up, faces -Y, one row of 7 characters along X; every node is one part named
// `<part>_<char>[_<side>][_jointA|jointB]` (side -1 = right = -X). We convert each part into kid space
// (Y-up, facing +Z, feet at y = 0), split the leg at the knee, and Character._applyGlb() hangs the parts on bones.
import * as THREE from 'three';

export const GLB_KID_COUNT = 7;
const SCALE = 0.4;            // GLB units → kid space (character ≈ 1.51 tall, hips ≈ 0.6)
const KNEE_Y = 0.347;         // rig knee height: the leg mesh is cut here
let cache = null, promise = null;

const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.72, metalness: 0.02 });
export const glbKidMaterial = mat;
export const smoothKidMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.03, side: THREE.DoubleSide });

function toKidSpace(src, cx) {
  const g = src.index ? src.toNonIndexed() : src.clone();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setXYZ(i, (x - cx) * SCALE, z * SCALE, -y * SCALE);
  }
  const col = g.attributes.color; if (col) { const arr = new Float32Array(col.count * 3); for (let i = 0; i < col.count; i++) for (let q = 0; q < 3; q++) arr[i * 3 + q] = Math.pow(col.getComponent(i, q), 2.2); g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); }   // GLB bytes are sRGB picks
  g.deleteAttribute('normal'); g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

function splitAtY(g, y) {
  const p = g.attributes.position, c = g.attributes.color, cs = c ? c.itemSize : 0;
  const up = [], dn = [], upC = [], dnC = [];
  const V = (i) => ({ p: [p.getX(i), p.getY(i), p.getZ(i)], c: cs ? Array.from({ length: cs }, (_, q) => c.getComponent(i, q)) : [] });
  const mix = (a, b, t) => ({ p: a.p.map((v, k) => v + (b.p[k] - v) * t), c: a.c.map((v, k) => v + (b.c[k] - v) * t) });
  const emit = (poly, P, C) => { for (let k = 1; k + 1 < poly.length; k++) for (const v of [poly[0], poly[k], poly[k + 1]]) { P.push(...v.p); C.push(...v.c); } };
  for (let t = 0; t < p.count; t += 3) {
    const tri = [V(t), V(t + 1), V(t + 2)];
    const hi = [], lo = [];
    for (let k = 0; k < 3; k++) {
      const a = tri[k], b = tri[(k + 1) % 3];
      const ah = a.p[1] >= y, bh = b.p[1] >= y;
      (ah ? hi : lo).push(a);
      if (ah !== bh) { const m = mix(a, b, (y - a.p[1]) / (b.p[1] - a.p[1])); hi.push(m); lo.push(m); }
    }
    if (hi.length >= 3) emit(hi, up, upC);
    if (lo.length >= 3) emit(lo, dn, dnC);
  }
  const mk = (P, C) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (C.length) o.setAttribute('color', new THREE.Float32BufferAttribute(C, cs)); o.computeVertexNormals(); return o; };
  return [mk(up, upC), mk(dn, dnC)];
}

/** Which bone a part rides on: [bone for the (upper) piece, bone for the split-off lower piece]. */
function boneFor(base, side, joint) {
  const S = side === -1 ? 'R' : 'L';
  switch (base) {
    case 'shoe': case 'sole': return ['foot' + S];
    case 'leg': return joint === 'jointA' ? ['foot' + S] : joint === 'jointB' ? ['thigh' + S] : ['thigh' + S, 'shin' + S];
    case 'torso': return ['spine'];
    case 'neck': return ['neck'];
    case 'armUpper': return ['uArm' + S];
    case 'armLower': return ['fArm' + S];
    case 'hand': return ['hand' + S];
    case 'strap': case 'string1': case 'string2': case 'logo': case 'backpack': return ['chest'];
    default: return ['head'];
  }
}

export function glbKidsReady() { return !!cache; }
export function getGlbKid(i) { return cache && cache[((i % GLB_KID_COUNT) + GLB_KID_COUNT) % GLB_KID_COUNT]; }

export function loadGlbKids(url = new URL('../../assets/models/personajes.glb', import.meta.url).href) {
  if (promise) return promise;
  const loaderP = import('three/addons/loaders/GLTFLoader.js').then((m) => new m.GLTFLoader());   // dynamic: if it can't load, the game still runs with the old bodies
  const viaB64 = async () => { const m = await import('../../assets/models/personajes-b64.js'); const bin = atob(m.default); const u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i); return (await loaderP).parseAsync(u.buffer, ''); };
  promise = loaderP.then((l) => l.loadAsync(url)).catch(viaB64).then((gltf) => {
    const kids = Array.from({ length: GLB_KID_COUNT }, () => ({ parts: [], cx: 0 }));
    const nodes = []; gltf.scene.traverse((o) => { if (o.isMesh) nodes.push(o); });
    // character centre = torso centre in X
    for (const o of nodes) {
      const a = o.name.split('_'); if (a[0] !== 'torso') continue;
      o.geometry.computeBoundingBox(); kids[+a[1]].cx = (o.geometry.boundingBox.min.x + o.geometry.boundingBox.max.x) / 2;
    }
    for (const o of nodes) {
      const a = o.name.split('_'); const base = a[0], ci = +a[1];
      if (!(ci >= 0 && ci < GLB_KID_COUNT)) continue;
      const side = a[2] === '-1' ? -1 : a[2] === '1' ? 1 : 0;
      const joint = a.find((s) => s === 'jointA' || s === 'jointB');
      const g = toKidSpace(o.geometry, kids[ci].cx);
      const bones = boneFor(base, side, joint);
      if (bones.length === 2) {
        const [hi, lo] = splitAtY(g, KNEE_Y);
        kids[ci].parts.push({ name: o.name, bone: bones[0], geo: hi }, { name: o.name + '_low', bone: bones[1], geo: lo });
        // knee ball so the bent leg stays closed
        g.computeBoundingBox(); const bb = g.boundingBox; const col = g.attributes.color;
        const r = (bb.max.x - bb.min.x) * 0.5;
        const ball = new THREE.SphereGeometry(r * 0.98, 12, 9); ball.translate((bb.min.x + bb.max.x) / 2, KNEE_Y, (bb.min.z + bb.max.z) / 2);
        const n = ball.attributes.position.count; const cc = new Float32Array(n * col.itemSize);
        for (let k = 0; k < n; k++) for (let q = 0; q < col.itemSize; q++) cc[k * col.itemSize + q] = col.getComponent(0, q);
        ball.setAttribute('color', new THREE.BufferAttribute(cc, col.itemSize));
        kids[ci].parts.push({ name: o.name + '_knee', bone: bones[0], geo: ball });
      } else kids[ci].parts.push({ name: o.name, bone: bones[0], geo: g });
    }
    cache = kids; return kids;
  });
  return promise;
}
