// The 12 surfer kids (cartoon look): rigid parts merged into a few skinned meshes on the game's own skeleton.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BONE_INDEX } from './character-geo.js';

// g: girl · hair: style below · top colour is always the team's (that is how you read the sides)
export const TOONS = [
  { id: 'kai', name: 'Kai', g: 0, skin: '#e9b48a', iris: '#1aa6d8', hair: '#1f2f6b', hair2: '#35d6e8', trim: '#ffffff', pants: '#1c2b4a', shoe: '#ff5a3c', style: 'spikes' },
  { id: 'luna', name: 'Luna', g: 1, skin: '#a86b45', iris: '#c8791c', hair: '#f4f1ff', hair2: '#ff4fa3', trim: '#c6ff3d', pants: '#4a4f6b', shoe: '#c6ff3d', style: 'buns' },
  { id: 'rio', name: 'Rio', g: 0, skin: '#f6cfae', iris: '#27b36a', hair: '#e8452c', hair2: '#20263a', trim: '#ffd23f', pants: '#3a2a55', shoe: '#7a4dff', style: 'cap' },
  { id: 'maya', name: 'Maya', g: 1, skin: '#6e4429', iris: '#7a4a1e', hair: '#2a1a14', hair2: '#ffd23f', trim: '#ffd23f', pants: '#ff5f6d', shoe: '#ffffff', style: 'puffs' },
  { id: 'teo', name: 'Teo', g: 0, skin: '#c98d63', iris: '#5a3418', hair: '#4a2a18', hair2: '#ff8a2a', trim: '#35d6e8', pants: '#2f6b4f', shoe: '#ff8a2a', style: 'curls' },
  { id: 'sol', name: 'Sol', g: 1, skin: '#eab48e', iris: '#b3541c', hair: '#ffc83d', hair2: '#ff5f6d', trim: '#ffffff', pants: '#1668e3', shoe: '#ff5f6d', style: 'pony', skirt: 1 },
  { id: 'max', name: 'Max', g: 0, skin: '#ffd9c2', iris: '#4f7fc4', hair: '#35d63f', hair2: '#1d8a2a', trim: '#20263a', pants: '#c9a46a', shoe: '#20263a', style: 'mohawk' },
  { id: 'zoe', name: 'Zoe', g: 1, skin: '#f9e1d3', iris: '#8a4be0', hair: '#7a3df0', hair2: '#35d6e8', trim: '#ff8fd0', pants: '#20263a', shoe: '#ff8fd0', style: 'bob' },
  { id: 'nico', name: 'Nico', g: 0, skin: '#8f5a3a', iris: '#2f8f5b', hair: '#1c1614', hair2: '#f4e3b8', trim: '#ff5a3c', pants: '#14829c', shoe: '#ffd23f', style: 'bucket' },
  { id: 'coral', name: 'Coral', g: 1, skin: '#d9a577', iris: '#0f9b9b', hair: '#ff6f61', hair2: '#35d6e8', trim: '#35d6e8', pants: '#ffffff', shoe: '#35d6e8', style: 'braids', skirt: 1 },
  { id: 'leo', name: 'Leo', g: 0, skin: '#b37a52', iris: '#c78a12', hair: '#f2f2f2', hair2: '#20263a', trim: '#ff3d8b', pants: '#20263a', shoe: '#ff3d8b', style: 'sweep' },
  { id: 'ivy', name: 'Ivy', g: 1, skin: '#4a2c20', iris: '#3fae49', hair: '#0f3f3a', hair2: '#ff4fa3', trim: '#ffd23f', pants: '#7a4dff', shoe: '#ffd23f', style: 'long' },
];

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const HS = 0.36, HC = V(0, 1.22, 0.004);      // head: design units → metres, centre in kid space
const _cache = new Map(), _faces = new Map();

const gm = new THREE.DataTexture(new Uint8Array([135, 135, 135, 255, 195, 195, 195, 255, 255, 255, 255, 255]), 3, 1);
gm.needsUpdate = true; gm.magFilter = gm.minFilter = THREE.NearestFilter;
let _outline;
function outlineMaterial() {
  if (_outline) return _outline;
  const m = new THREE.MeshBasicMaterial({ color: '#101a33', side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {   // push the back faces out 5 mm on screen
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec3 iwN = normal;
      #ifdef USE_SKINNING
        iwN = vec4(bindMatrixInverse * (boneMatX * skinWeight.x + boneMatY * skinWeight.y) * bindMatrix * vec4(normal, 0.0)).xyz;
      #endif
      vec3 nn = normalize(normalMatrix * iwN);
      gl_Position.xy += normalize(nn.xy + 1e-5) * 0.005 * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);`);
  };
  m.customProgramCacheKey = () => 'toon-outline';
  return (_outline = m);
}

function faceTexture(t) {
  if (_faces.has(t.id)) return _faces.get(t.id);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d'); x.scale(0.5, 0.5);
  x.fillStyle = t.skin; x.fillRect(0, 0, 2048, 1024); x.lineCap = 'round'; x.lineJoin = 'round';
  const E = (cx, cy, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
  const brow = t.style === 'buns' ? '#d9cfe8' : t.hair;
  for (const k of [-1, 1]) {
    const cx = 512 + k * 118, cy = 545;
    E(cx, cy, 66, 70, '#fff'); x.save(); x.beginPath(); x.ellipse(cx, cy, 66, 70, 0, 0, 7); x.clip();
    const g = x.createLinearGradient(0, cy - 60, 0, cy + 65); g.addColorStop(0, '#141a2e'); g.addColorStop(0.45, t.iris); g.addColorStop(1, '#ffffff');
    E(cx - k * 6, cy + 6, 45, 62, g); E(cx - k * 6, cy, 21, 30, '#141a2e'); E(cx + 12, cy - 28, 15, 19, '#fff'); E(cx - 24, cy + 32, 8, 8, '#fff'); x.restore();
    x.strokeStyle = '#1d1420'; x.lineWidth = t.g ? 24 : 19; x.beginPath(); x.moveTo(cx - k * 66, cy - 30); x.quadraticCurveTo(cx, cy - 98, cx + k * 76, cy - 44); x.stroke();
    if (t.g) { x.lineWidth = 12; for (const [a, b, d, e] of [[62, -56, 98, -74], [74, -38, 106, -44]]) { x.beginPath(); x.moveTo(cx + k * a, cy + b); x.lineTo(cx + k * d, cy + e); x.stroke(); } }
    x.strokeStyle = brow; x.lineWidth = t.g ? 12 : 19; x.beginPath(); x.moveTo(cx - k * 52, cy - 108); x.quadraticCurveTo(cx, cy - (t.g ? 145 : 125), cx + k * 58, cy - (t.g ? 122 : 138)); x.stroke();
    x.globalAlpha = 0.4; E(cx + k * 40, cy + 98, 34, 16, '#ff6a6a'); x.globalAlpha = 1;
  }
  x.fillStyle = '#6e2430'; x.strokeStyle = '#3a141c'; x.lineWidth = 9; x.beginPath();
  if ((t.id.charCodeAt(0) + t.id.length) % 3) { x.moveTo(466, 650); x.quadraticCurveTo(512, 662, 562, 638); x.quadraticCurveTo(540, 712, 500, 704); x.closePath(); x.fill(); x.stroke(); E(520, 690, 24, 10, '#ff7d7d'); } else { x.moveTo(474, 660); x.quadraticCurveTo(515, 695, 556, 648); x.stroke(); }
  if (t.g) { x.strokeStyle = '#c2455a'; x.lineWidth = 7; x.beginPath(); x.moveTo(496, t.id.length % 2 ? 716 : 690); x.quadraticCurveTo(515, t.id.length % 2 ? 726 : 700, 534, t.id.length % 2 ? 714 : 688); x.stroke(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  _faces.set(t.id, tx); return tx;
}

function build(t, rest) {
  const out = { body: [], team: [], face: [] };
  const col = new THREE.Color();
  // geo already in kid space → bucket, bound rigidly to one bone
  const put = (geo, color, bone, bucket = 'body') => {
    const g = geo.index ? geo : geo;
    const n = g.attributes.position.count;
    col.set(color);
    const c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; si[i * 4] = BONE_INDEX[bone]; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    if (bucket !== 'face') g.deleteAttribute('uv');
    out[bucket].push(g);
  };
  const place = (g, pos, scale, rot) => {
    const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), V(...(scale || [1, 1, 1])));
    return g.applyMatrix4(m);
  };
  const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
  const cyl = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);
  const tor = (r, q, arc = Math.PI * 2) => new THREE.TorusGeometry(r, q, 8, 24, arc);
  const limb = (a, b, r, color, bone, bucket) => {
    const d = b.clone().sub(a), len = d.length();
    const g = new THREE.CapsuleGeometry(r, len, 5, 12);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    put(g, color, bone, bucket);
  };
  const R = (n) => rest[n].clone();

  // ---- torso
  put(place(cyl(0.098, 0.108, 0.13, 24), V(0, 0.648, 0), [1, 1, 0.78]), t.pants, 'hips');
  put(place(tor(0.098, 0.013), V(0, 0.705, 0), [1, 0.8, 1], [Math.PI / 2, 0, 0]), t.trim, 'hips');
  if (t.skirt) put(place(cyl(0.1, 0.165, 0.14, 24), V(0, 0.625, 0), [1, 1, 0.82]), t.pants, 'hips');
  put(place(cyl(0.096, 0.094, 0.18, 24), V(0, 0.775, 0), [1, 1, 0.78]), '#ffffff', 'spine', 'team');
  put(place(cyl(0.092, 0.098, 0.13, 24), V(0, 0.9, -0.004), [1, 1, 0.8]), '#ffffff', 'chest', 'team');
  put(place(sph(0.092, 24, 14), V(0, 0.962, -0.006), [1.3, 0.55, 0.82]), '#ffffff', 'chest', 'team');
  put(place(tor(0.05, 0.015), V(0, 1.005, -0.004), [1, 1, 1], [Math.PI / 2.1, 0, 0]), t.trim, 'chest');
  put(place(tor(0.098, 0.012), V(0, 0.885, -0.004), [1, 0.82, 1], [Math.PI / 2, 0, 0]), t.trim, 'chest');
  for (const s of [-1, 1]) put(place(new THREE.BoxGeometry(0.022, 0.19, 0.014), V(s * 0.05, 0.905, 0.076), [1, 1, 1], [-0.06, 0, s * 0.06]), '#17304f', 'chest');
  put(place(cyl(0.036, 0.042, 0.11), V(0, 1.03, -0.006)), t.skin, 'neck');

  // ---- arms
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const sh = R('uArm' + S), el = R('fArm' + S), wr = R('hand' + S);
    limb(sh, sh.clone().lerp(el, 0.48), 0.05, '#ffffff', 'uArm' + S, 'team');
    put(place(tor(0.04, 0.009), sh.clone().lerp(el, 0.6), [1, 1, 1], [Math.PI / 2, 0, 0]), t.trim, 'uArm' + S);
    limb(sh.clone().lerp(el, 0.45), el, 0.036, t.skin, 'uArm' + S);
    limb(el, wr, 0.033, t.skin, 'fArm' + S);
    put(place(tor(0.033, 0.011), el.clone().lerp(wr, 0.86), [1, 1, 1], [Math.PI / 2, 0, 0]), t.trim, 'fArm' + S);
    put(place(sph(0.043), wr.clone().add(V(-s * 0.018, -0.045, 0.002)), [0.95, 1.1, 1]), t.skin, 'hand' + S);
    put(place(sph(0.018, 10, 8), wr.clone().add(V(-s * 0.026, -0.03, 0.038))), t.skin, 'hand' + S);
  }
  // ---- legs + sandals / sneakers
  const sneak = t.style === 'cap' || t.style === 'mohawk' || t.style === 'bob' || t.style === 'sweep';
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const hp = R('thigh' + S), kn = R('shin' + S), an = R('foot' + S);
    if (!t.skirt) { limb(hp, hp.clone().lerp(kn, 0.7), 0.064, t.pants, 'thigh' + S); put(place(tor(0.061, 0.011), hp.clone().lerp(kn, 0.76), [1, 1, 1], [Math.PI / 2, 0, 0]), t.trim, 'thigh' + S); }
    limb(hp.clone().lerp(kn, t.skirt ? 0.1 : 0.6), kn, 0.047, t.skin, 'thigh' + S);
    limb(kn, an.clone().add(V(0, 0.005, 0)), 0.04, t.skin, 'shin' + S);
    const fx = an.x, fz = an.z + 0.042;
    put(place(cyl(0.052, 0.054, 0.028, 20), V(fx, 0.014, fz), [1, 1, 1.75]), sneak ? '#ffffff' : t.shoe, 'foot' + S);
    if (sneak) {
      put(place(sph(0.056, 20, 12), V(fx, 0.055, fz - 0.004), [0.98, 0.8, 1.55]), t.shoe, 'foot' + S);
      put(place(tor(0.038, 0.012), V(fx, 0.092, an.z), [1, 1, 1], [Math.PI / 2, 0, 0]), t.trim, 'foot' + S);
    } else {
      put(place(sph(0.046, 18, 12), V(fx, 0.05, fz), [1, 0.72, 1.65]), t.skin, 'foot' + S);
      put(place(tor(0.042, 0.009, Math.PI), V(fx, 0.052, fz + 0.022), [1.18, 1, 1]), t.trim, 'foot' + S);
    }
  }

  // ---- head: designed in "design units" (radius 0.6) then scaled onto the neck
  const toKid = new THREE.Matrix4().compose(HC, new THREE.Quaternion(), V(HS * 0.92, HS * 1.03, HS * 0.94));
  const hp = (g, color, bucket) => put(g.applyMatrix4(toKid), color, 'head', bucket);
  const H = (g, color, pos, scale, rot) => hp(place(g, pos, scale, rot), color);
  const spike = (a, b, r, color) => {
    const d = b.clone().sub(a), g = new THREE.ConeGeometry(r, d.length(), 10);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); hp(g, color);
  };
  const tube = (pts, r, color) => hp(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 8), color);
  {
    const g = sph(0.6, 40, 30), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const k = Math.max(0, Math.min(1, (0.02 - y) / 0.6));
      x *= 1 - 0.26 * Math.pow(k, 2.2); y *= 1 + 0.04 * k; if (y < -0.5) y = -0.5 + (y + 0.5) * 0.45;
      if (z < 0) z *= 1 - 0.45 * k; else z *= 1 - 0.06 * k + 0.1 * Math.exp(-((k - 0.92) ** 2) / 0.02);
      P.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals(); g.applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 0.95));
    hp(g, '#ffffff', 'face');
  }
  H(sph(0.032, 10, 8), t.skin, V(0, -0.085, 0.562), [0.9, 1.1, 0.8]);
  for (const s of [-1, 1]) H(sph(0.11), t.skin, V(s * 0.6, -0.08, 0), [0.55, 1, 0.8]);
  const a = t.hair, b = t.hair2;
  // every head: crown cap + the back of the hair
  H(new THREE.SphereGeometry(0.645, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.32), a, V(0, 0.02, -0.02));
  H(new THREE.SphereGeometry(0.643, 36, 14, Math.PI * 0.8, Math.PI * 1.4, Math.PI * 0.29, Math.PI * (t.style === 'mohawk' || t.style === 'sweep' ? 0.27 : 0.38)), a, V(0, 0.02, -0.02));
  const fringe = (list, col2 = a, r = 0.13) => { for (const [x, y] of list) spike(V(x * 0.6, 0.55, 0.4), V(x * 1.2, y, 0.6), r, col2); };
  switch (t.style) {
    case 'spikes':
      for (const [p, q, r, c] of [[[-0.1, 0.5, 0.2], [-0.55, 1.05, 0.15], 0.22, a], [[0.1, 0.55, 0.15], [0.05, 1.2, 0.05], 0.25, b], [[0.3, 0.45, 0.15], [0.8, 0.95, 0.05], 0.22, a], [[-0.35, 0.4, 0], [-0.95, 0.62, -0.15], 0.2, a], [[0.4, 0.35, -0.1], [0.98, 0.5, -0.3], 0.18, b], [[0, 0.4, -0.35], [0.1, 0.85, -0.85], 0.26, a]]) spike(V(...p), V(...q), r, c);
      fringe([[-0.34, 0.24], [0.12, 0.27], [0.34, 0.3]]); fringe([[-0.12, 0.2]], b);
      H(new THREE.TorusGeometry(0.625, 0.05, 8, 40), '#ffd23f', V(0, 0.34, -0.02), [1, 0.98, 1], [Math.PI / 2 - 0.12, 0, 0]); break;
    case 'buns':
      for (const s of [-1, 1]) { H(sph(0.26), a, V(s * 0.47, 0.57, -0.05)); H(tor(0.15, 0.05), b, V(s * 0.4, 0.44, -0.03), null, [Math.PI / 2, s * 0.75, 0]); spike(V(s * 0.55, 0.1, 0.2), V(s * 0.7, -0.45, 0.25), 0.11, a); }
      fringe([[-0.3, 0.27], [-0.08, 0.25]]); fringe([[0.16, 0.24], [0.36, 0.3]], b); break;
    case 'cap':
      H(new THREE.SphereGeometry(0.675, 36, 14, 0, Math.PI * 2, 0, Math.PI * 0.3), b, V(0, 0.05, -0.04));
      H(sph(0.09), t.trim, V(0, 0.73, -0.04));
      H(cyl(0.34, 0.36, 0.05, 24), t.trim, V(0, 0.45, 0.55), [1.2, 1, 0.85], [-0.1, 0, 0]);
      fringe([[-0.42, 0.2], [-0.2, 0.22], [0.06, 0.25], [0.3, 0.24]], a, 0.11);
      for (const s of [-1, 1]) spike(V(s * 0.55, 0.2, 0.1), V(s * 0.8, -0.25, 0.05), 0.16, a); break;
    case 'puffs':
      for (const s of [-1, 1]) { H(sph(0.36, 22, 16), a, V(s * 0.6, 0.55, -0.1)); for (let i = 0; i < 9; i++) H(sph(0.12, 8, 6), a, V(s * 0.6 + Math.cos(i * 0.7) * 0.3, 0.55 + Math.sin(i * 0.7) * 0.3, -0.05)); }
      H(new THREE.TorusGeometry(0.628, 0.06, 8, 40), b, V(0, 0.33, -0.02), [1, 0.98, 1], [Math.PI / 2 - 0.2, 0, 0]); break;
    case 'curls':
      for (let i = 0; i < 34; i++) { const u = (i + 0.5) / 34, th = i * 2.39996, ph = Math.acos(1 - u * 0.72); const q = V(Math.sin(ph) * Math.cos(th) * 0.64, Math.cos(ph) * 0.64 + 0.04, Math.sin(ph) * Math.sin(th) * 0.64 - 0.04); if (q.z > 0.25 && q.y < 0.42) continue; H(sph(0.155, 10, 8), i % 9 ? a : b, q); }
      break;
    case 'pony':
      tube([V(0, 0.5, -0.45), V(0, 0.55, -0.85), V(0.05, 0.05, -1.0), V(0.15, -0.55, -0.85)], 0.17, a);
      H(sph(0.17), a, V(0.15, -0.55, -0.85)); H(tor(0.18, 0.06), b, V(0, 0.54, -0.62), null, [-0.7, 0, 0]);
      fringe([[-0.36, 0.22], [-0.16, 0.24], [0.04, 0.27]], a, 0.15);
      H(sph(0.13), b, V(0.45, 0.45, 0.35), [1, 1, 0.5]); H(sph(0.06), '#ffffff', V(0.47, 0.46, 0.43)); break;
    case 'mohawk':
      for (let i = 0; i < 7; i++) { const u = i / 6, an = -0.45 + u * 2.3; const base = V(0, Math.cos(an) * 0.6, -Math.sin(an) * 0.6); spike(base, base.clone().multiplyScalar(1.75), 0.17, i % 2 ? b : a); }
      H(tor(0.16, 0.04), t.trim, V(-0.21, 0.4, 0.52), [1, 1, 0.6], [-0.65, -0.35, 0]); H(tor(0.16, 0.04), t.trim, V(0.21, 0.4, 0.52), [1, 1, 0.6], [-0.65, 0.35, 0]); break;
    case 'bob':
      for (const s of [-1, 1]) { tube([V(s * 0.4, 0.45, 0.2), V(s * 0.66, 0.05, 0.14), V(s * 0.66, -0.35, 0.1), V(s * 0.45, -0.52, 0.18)], 0.15, a); H(sph(0.3), a, V(s * 0.45, -0.12, -0.28), [0.8, 1.5, 1]); }
      H(new THREE.CylinderGeometry(0.58, 0.55, 0.55, 28, 1, true, Math.PI * 0.55, Math.PI * 0.9), a, V(0, -0.12, -0.08));
      fringe([[-0.4, 0.2], [-0.24, 0.21], [-0.08, 0.22], [0.08, 0.22], [0.24, 0.21], [0.4, 0.2]], a, 0.14); fringe([[0.3, 0.3]], b, 0.09); break;
    case 'bucket':
      H(cyl(0.48, 0.66, 0.36, 28), b, V(0, 0.56, -0.02)); H(sph(0.48, 28, 10), b, V(0, 0.72, -0.02), [1, 0.35, 1]);
      H(cyl(0.68, 0.86, 0.09, 32), b, V(0, 0.36, -0.02), null, [-0.14, 0, 0]); H(tor(0.6, 0.045), t.trim, V(0, 0.47, -0.02), null, [Math.PI / 2 - 0.1, 0, 0]);
      fringe([[-0.3, 0.2], [0.05, 0.22]], a, 0.1); break;
    case 'braids':
      for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) H(sph(0.17 - i * 0.012, 12, 10), a, V(s * (0.62 + i * 0.03), -0.02 - i * 0.2, -0.08)); H(tor(0.09, 0.045), b, V(s * 0.8, -1.16, -0.08), null, [Math.PI / 2, 0, 0]); spike(V(s * 0.8, -1.16, -0.08), V(s * 0.84, -1.42, -0.06), 0.11, a); }
      fringe([[-0.34, 0.24], [-0.12, 0.27], [0.12, 0.27], [0.34, 0.24]], a, 0.15);
      H(sph(0.09), b, V(-0.42, 0.5, 0.36)); break;
    case 'sweep':
      for (const [p, q, r] of [[[0.35, 0.55, 0.25], [-0.65, 0.5, 0.45], 0.24], [[0.4, 0.6, 0.0], [-0.55, 0.95, 0.1], 0.26], [[0.3, 0.55, -0.25], [-0.6, 0.75, -0.5], 0.22]]) spike(V(...p), V(...q), r, a);
      H(tor(0.64, 0.07, Math.PI), b, V(0, -0.02, -0.02)); for (const s of [-1, 1]) { H(cyl(0.2, 0.2, 0.15, 20), t.trim, V(s * 0.68, -0.05, -0.02), null, [0, 0, Math.PI / 2]); } break;
    case 'long':
      for (let i = -3; i <= 3; i++) tube([V(i * 0.13, 0.45, -0.4), V(i * 0.2, -0.05, -0.66), V(i * 0.22, -0.6, -0.55), V(i * 0.26, -1.0 - (i & 1) * 0.12, -0.45)], 0.13, a);
      for (const s of [-1, 1]) tube([V(s * 0.45, 0.45, 0.25), V(s * 0.65, 0, 0.18), V(s * 0.62, -0.55, 0.12), V(s * 0.66, -0.9, 0.1)], 0.11, a);
      fringe([[-0.34, 0.2], [-0.16, 0.24]], a, 0.15);
      for (let i = 0; i < 5; i++) H(sph(0.09, 10, 8), b, V(0.45 + Math.cos(i * 1.256) * 0.11, 0.42 + Math.sin(i * 1.256) * 0.11, 0.38), [1, 1, 0.5]);
      H(sph(0.065, 10, 8), '#ffd23f', V(0.45, 0.42, 0.44)); break;
  }
  const geos = {};
  for (const k in out) { geos[k] = mergeGeometries(out[k].map((g) => (g.index ? g.toNonIndexed() : g)), false); out[k].forEach((g) => g.dispose()); }
  return geos;
}

/** Put kid `i` on `ch` (a Character): adds its skinned meshes to ch.kid. Returns { setColor, dispose }. */
export function buildToon(ch, i) {
  const t = TOONS[((i % TOONS.length) + TOONS.length) % TOONS.length];
  let G = _cache.get(t.id);
  if (!G) { G = build(t, ch.rest); _cache.set(t.id, G); }
  const mats = {
    body: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm }),
    team: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm }),
    face: new THREE.MeshToonMaterial({ vertexColors: true, map: faceTexture(t), gradientMap: gm }),
  };
  mats.team.color.copy(ch.color);
  const meshes = [], lines = [];
  const add = (geo, mat, name, shadow) => {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(ch.skeleton, new THREE.Matrix4());
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.75, 0), 1.3);
    m.castShadow = shadow; m.name = 'toon:' + name; ch.kid.add(m); meshes.push(m); return m;
  };
  for (const k of ['body', 'team', 'face']) {
    const m = add(G[k], mats[k], k, k === 'body');
    m.onBeforeRender = (r, s, cam) => { const f = ch.u.uFlash?.value; if (f?.isColor) mats[k].emissive.copy(f); ch._camHook(r, s, cam); };
    lines.push(add(G[k], outlineMaterial(), k + ':line', false));
  }
  return {
    name: t.name,
    setColor(c) { mats.team.color.copy(c); },
    // outlines are a few pixels wide: past this distance they cost draws nobody can see
    detail(near) { for (const m of lines) m.visible = near; },
    dispose() { for (const k in mats) mats[k].dispose(); },
  };
}
