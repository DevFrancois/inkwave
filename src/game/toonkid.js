// The 12 surfer kids (cartoon look): rigid parts merged into a few skinned meshes on the game's own skeleton.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BONE_INDEX } from './character-geo.js';
import { TOPS, SHOE_COLORS } from './character-style.js';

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
// graphics A/B switch (?norim turns the rim light off for comparison shots)
const RIM_ON = !(typeof location !== 'undefined' && new URLSearchParams(location.search).has('norim'));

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
      gl_Position.xy += normalize(nn.xy + 1e-5) * 0.008 * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);`);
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

function build(t, rest, look = {}) {
  const TOP = TOPS[look.top | 0] || null, SHOE = SHOE_COLORS[look.shoe | 0] || t.shoe;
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

  // ---- doodle folk: 0 Frijol (bean) · 1 Fideo (noodle) · 2 Gordi (round, duck float)
  const kind = TOONS.indexOf(t) % 3, INK = '#101a33';
  const lathe = (pts, dz = 0.86) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 36); g.scale(1, 1, dz); g.computeVertexNormals(); return g; };
  const ball = (r, color, bone, x, y, z, sc, bucket) => put(place(sph(r, 20, 14), V(x, y, z), sc), color, bone, bucket);
  const prof = [
    [[0, 0.5], [0.15, 0.53], [0.235, 0.66], [0.25, 0.82], [0.225, 1.02], [0.215, 1.2], [0.22, 1.33], [0.19, 1.45], [0.11, 1.53], [0, 1.555]],
    [[0, 0.5], [0.12, 0.52], [0.168, 0.64], [0.16, 0.9], [0.162, 1.15], [0.168, 1.34], [0.15, 1.46], [0.09, 1.53], [0, 1.55]],
    [[0, 0.5], [0.18, 0.53], [0.29, 0.66], [0.325, 0.88], [0.29, 1.14], [0.235, 1.33], [0.14, 1.43], [0, 1.46]],
  ][kind];
  const rAt = (y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.05; };
  put(lathe(prof), t.skin, 'chest');
  // shorts / shirt in the team colour, hugging the body
  const top = [0.82, 0.95, 0.74][kind];
  const sh = [[0, 0.488], ...[0.53, 0.66, (0.66 + top) / 2, top].map((y) => [rAt(y) + 0.014, y])];
  put(lathe(sh), '#ffffff', 'chest', 'team');
  put(place(tor(rAt(top) + 0.014, 0.012), V(0, top, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0]), INK, 'chest');
  // vestidor top: worn over the waistband, up to just under the mouth; stripes are bands of alternating colour.
  // Tees get short sleeves at the shoulders (added with the arms below).
  if (TOP) {
    const ey0 = [1.3, 1.32, 1.23][kind], y0 = top - 0.06, y1 = ey0 - [0.245, 0.215, 0.235][kind];
    const n = TOP.b ? 7 : 1;
    for (let i = 0; i < n; i++) {
      const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n;
      const ys = [a, (a * 2 + b) / 3, (a + b * 2) / 3, b];
      const band = new THREE.LatheGeometry(ys.map((y) => new THREE.Vector2(rAt(y) + 0.022, y)), 36);
      band.scale(1, 1, 0.86);
      band.computeVertexNormals();
      put(band, i % 2 && TOP.b ? TOP.b : TOP.a, 'chest');
    }
    // neckline + hem rims so the top reads as cloth, not paint
    put(place(tor(rAt(y1) + 0.022, 0.011), V(0, y1, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0]), TOP.b || TOP.a, 'chest');
    put(place(tor(rAt(y0) + 0.023, 0.011), V(0, y0, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0]), INK, 'chest');
  }
  // face, painted with solid shapes so it reads from far away
  const zf = (x, y) => Math.sqrt(Math.max(0.0004, rAt(y) ** 2 - x * x)) * 0.86;
  const eye = (x, y, r) => { const z = zf(x, y) + 0.004; ball(r * 1.16, INK, 'chest', x, y, z - 0.014, [1, 1.08, 0.42]); ball(r, '#ffffff', 'chest', x, y, z, [1, 1.08, 0.46]); ball(r * 0.42, INK, 'chest', x + 0.008, y - 0.006, z + r * 0.45, [1, 1, 0.4]); ball(r * 0.13, '#ffffff', 'chest', x + 0.022, y + 0.014, z + r * 0.66, [1, 1, 0.4]); };
  const ey = [1.3, 1.32, 1.23][kind];
  eye(-0.075, ey, [0.092, 0.07, 0.088][kind]); eye(0.092, ey + 0.012, [0.068, 0.07, 0.066][kind]);
  const my = ey - [0.175, 0.15, 0.17][kind], mz = zf(0, my);
  if (kind === 1) { put(place(tor(0.055, 0.011, Math.PI), V(0, my + 0.03, mz + 0.008), undefined, [0, 0, Math.PI]), INK, 'chest'); ball(0.03, '#ff5d73', 'chest', 0.018, my - 0.035, mz + 0.012, [0.9, 1.35, 0.6]); }
  else { ball(0.088, '#7a1f2b', 'chest', 0.004, my, mz - 0.008, [1, 0.6, 0.36]); put(place(new THREE.BoxGeometry(0.036, 0.04, 0.012), V(0, my + 0.026, mz + 0.028)), '#ffffff', 'chest'); ball(0.04, '#ff7d93', 'chest', 0.02, my - 0.03, mz + 0.012, [1.1, 0.55, 0.4]); }
  const tube = (pts, r, color, bone = 'chest') => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, r, 8), color, bone);
  const hy = prof[prof.length - 1][1];
  if (kind === 0) { for (const [k, q] of [[-1, V(0.0, hy + 0.17, 0)], [1, V(0.13, hy + 0.12, 0)]]) { tube([V(k * 0.015, hy - 0.015, 0), V(k * 0.05, hy + 0.11, 0), q], 0.022, t.hair); ball(0.022, t.hair, 'chest', q.x, q.y, q.z); } }
  if (kind === 1) { for (let i = -2; i <= 2; i++) { const g = new THREE.ConeGeometry(0.055, 0.2, 10); g.rotateZ(-i * 0.42); put(place(g, V(i * 0.062, hy + 0.055 - Math.abs(i) * 0.012, 0)), t.hair, 'chest'); }
    for (const k of [-1, 1]) put(place(tor(0.083, 0.017), V(k * 0.085, ey + 0.006, zf(0.085, ey) + 0.03)), t.hair2, 'chest');
    put(place(tor(rAt(ey) + 0.006, 0.012), V(0, ey + 0.006, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0]), t.hair2, 'chest'); }
  if (kind === 2) { put(place(new THREE.SphereGeometry(rAt(1.32) + 0.018, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), V(0, 1.315, 0), [1, 0.75, 0.9]), t.hair2, 'chest'); ball(0.035, t.trim, 'chest', 0, 1.52, 0);
    put(place(tor(0.335, 0.075), V(0, 0.7, 0), [1, 0.92, 1], [Math.PI / 2, 0, 0]), '#ffd60a', 'chest');
    ball(0.095, '#ffd60a', 'chest', -0.2, 0.8, 0.31); const beak = new THREE.ConeGeometry(0.038, 0.09, 12); beak.rotateX(Math.PI / 2); put(place(beak, V(-0.22, 0.79, 0.42)), '#fb8500', 'chest'); for (const k of [-1, 1]) ball(0.014, INK, 'chest', -0.2 + k * 0.045, 0.835, 0.39); }
  for (const k of [-1, 1]) ball(0.034, '#ff8fa3', 'chest', k * rAt(my + 0.05) * 0.66, my + 0.055, zf(rAt(my + 0.05) * 0.66, my + 0.05) - 0.006, [1.3, 0.8, 0.4]);
  // noodle arms: start at the side of the body, hands stay where the game expects the weapon
  const wide = rAt(0.93);
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const shd = R('uArm' + S), el = R('fArm' + S), wr = R('hand' + S);
    const a0 = shd.clone(); a0.x = s * (wide - 0.025);
    const e0 = el.clone(); e0.x += s * Math.max(0, wide - 0.14);
    limb(a0, e0, 0.034, t.skin, 'uArm' + S);
    if (TOP && TOP.kind === 'tee') {   // short sleeve: a stubby capsule over the top of the upper arm
      const sl = a0.clone().lerp(e0, 0.42);
      limb(a0.clone().add(V(-s * 0.012, 0, 0)), sl, 0.05, TOP.a, 'uArm' + S);
    }
    limb(e0, wr, 0.032, t.skin, 'fArm' + S);
    ball(0.055, t.skin, 'hand' + S, wr.x - s * 0.014, wr.y - 0.044, wr.z);
  }
  // noodle legs and big round shoes
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const hp = R('thigh' + S), kn = R('shin' + S), an = R('foot' + S);
    limb(hp, kn, 0.04, t.skin, 'thigh' + S);
    limb(kn, an.clone().add(V(0, 0.01, 0)), 0.037, t.skin, 'shin' + S);
    ball(0.085, SHOE, 'foot' + S, an.x, 0.05, an.z + 0.055, [1, 0.68, 1.5]);
  }
  const geos = {};
  for (const k in out) { if (!out[k].length) continue; geos[k] = mergeGeometries(out[k].map((g) => (g.index ? g.toNonIndexed() : g)), false); out[k].forEach((g) => g.dispose()); }
  return geos;
}

/** Put kid `i` on `ch` (a Character): adds its skinned meshes to ch.kid. Returns { setColor, dispose }. */
export function buildToon(ch, i, look = {}) {
  const t = TOONS[((i % TOONS.length) + TOONS.length) % TOONS.length];
  const key = `${t.id}|${look.top | 0}|${look.shoe | 0}`;   // one cached build per kid × top × shoes actually worn
  let G = _cache.get(key);
  if (!G) { G = build(t, ch.rest, look); _cache.set(key, G); }
  const mats = {
    body: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm }),
    team: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm }),
  };
  const teamColor = ch.color.clone();
  // rim: team colour, lightened so it reads as light (not paint) on every palette
  const rim = { value: new THREE.Vector4() };
  const setRim = (c) => { const l = c.clone().lerp(new THREE.Color(1, 1, 1), 0.35); rim.value.set(l.r, l.g, l.b, RIM_ON ? 1 : 0); };
  setRim(teamColor);
  mats.team.color.copy(teamColor);
  // soaked: the enemy's water clings to the body in wet patches and runs down (amount = uHurt, visual only)
  for (const k in mats) {
    mats[k].onBeforeCompile = (sh) => {
      sh.uniforms.uWet = ch.u.uHurt;
      sh.uniforms.uRim = rim;
      sh.vertexShader = 'varying vec3 vWet;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWet = position;');
      sh.fragmentShader = `uniform vec4 uWet; uniform vec4 uRim; varying vec3 vWet;
        float wh(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float wn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(wh(i), wh(i+vec3(1,0,0)), f.x), mix(wh(i+vec3(0,1,0)), wh(i+vec3(1,1,0)), f.x), f.y),
                     mix(mix(wh(i+vec3(0,0,1)), wh(i+vec3(1,0,1)), f.x), mix(wh(i+vec3(0,1,1)), wh(i+vec3(1,1,1)), f.x), f.y), f.z); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float wet = 0.0, glint = 0.0;
        if (uWet.a > 0.02) {
          float n = wn(vWet * vec3(9.0, 4.5, 9.0)) * 0.75 + wn(vWet * 22.0) * 0.25;
          wet = smoothstep(0.0, 0.03, n - (0.78 - 0.42 * uWet.a));
          glint = wet * smoothstep(0.66, 0.74, wn(vWet * vec3(30.0, 14.0, 30.0)));
          diffuseColor.rgb = mix(diffuseColor.rgb, uWet.rgb * 0.95 + diffuseColor.rgb * 0.3, wet * 0.7);
        }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(glint * 0.55);')
        // Fresnel rim: a thin edge of light in the team colour on the silhouette. It lifts the kid off the background
        // (sand and water are bright and busy) and tells the sides apart at a glance. Two dot products, no texture.
        .replace('#include <opaque_fragment>', `float iwRim = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
        iwRim = smoothstep(0.52, 0.9, iwRim) * uRim.a;
        outgoingLight = mix(outgoingLight, uRim.rgb * 1.35 + outgoingLight * 0.25, iwRim * 0.75);
        #include <opaque_fragment>`);
    };
    mats[k].customProgramCacheKey = () => 'toon-wet-rim';
  }
  const meshes = [], lines = [];
  const add = (geo, mat, name, shadow) => {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(ch.skeleton, new THREE.Matrix4());
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.75, 0), 1.3);
    m.castShadow = shadow; m.name = 'toon:' + name; ch.kid.add(m); meshes.push(m); return m;
  };
  for (const k of ['body', 'team']) {
    const m = add(G[k], mats[k], k, k === 'body');
    m.onBeforeRender = (r, s, cam) => { // the menu stage is lit much harder than a match: dim the paint there so the colours look the same
      const dim = s.userData.toonLight || 1; if (k === 'team') mats.team.color.copy(teamColor).multiplyScalar(dim); else mats.body.color.setRGB(dim, dim * 0.955, dim * 0.9);   // the same warm light as the stage
      const f = ch.u.uFlash?.value; if (f?.isColor) mats[k].emissive.copy(f); ch._camHook(r, s, cam); };
    lines.push(add(G[k], outlineMaterial(), k + ':line', false));
  }
  return {
    name: t.name,
    // the doodle bodies are thicker than the kid: the water tank sits this much further back (and higher)
    tank: [[-0.12, 0], [-0.05, 0], [-0.18, 0.07]][TOONS.indexOf(t) % 3],
    setColor(c) { teamColor.copy(c); mats.team.color.copy(c); setRim(c); },
    // outlines are a few pixels wide: past this distance they cost draws nobody can see
    detail(near) { let top = ch.root; while (top?.parent) top = top.parent; for (const m of lines) m.visible = near || !!top?.userData.toonLight; },
    dispose() { for (const k in mats) mats[k].dispose(); },
  };
}
