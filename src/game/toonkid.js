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
  // ---- more doodle folk: new body shapes (k = kind, f = hair / hats / extras, m = mouth)
  { id: 'gotita', name: 'Gotita', g: 1, k: 3, skin: '#f6cfae', iris: '#1aa6d8', hair: '#ff6f61', hair2: '#ffd23f', trim: '#ffffff', shoe: '#ff6f61', f: ['pony', 'flower'] },
  { id: 'tofu', name: 'Tofu', g: 0, k: 4, skin: '#ffe3cc', iris: '#27b36a', hair: '#20263a', hair2: '#ff8a2a', trim: '#ffd23f', shoe: '#20263a', f: ['bowl', 'shades'], m: 'smile' },
  { id: 'perla', name: 'Perla', g: 1, k: 5, skin: '#e9b48a', iris: '#8a4be0', hair: '#7a3df0', hair2: '#ff8fd0', trim: '#ff8fd0', shoe: '#7a3df0', f: ['bun'] },
  { id: 'palo', name: 'Palo', g: 0, k: 6, skin: '#f9e1d3', iris: '#c8791c', hair: '#ff3d8b', hair2: '#35d6e8', trim: '#35d6e8', shoe: '#35d6e8', f: ['mohawk', 'headband'] },
  { id: 'bolo', name: 'Bolo', g: 0, k: 7, skin: '#eab48e', iris: '#1668e3', hair: '#4a2a18', hair2: '#35d6e8', trim: '#35d6e8', shoe: '#ffd23f', f: ['curl', 'snorkel'] },
  { id: 'mallow', name: 'Mallow', g: 1, k: 8, skin: '#c98d63', iris: '#7a4a1e', hair: '#2a1a14', hair2: '#c6ff3d', trim: '#c6ff3d', shoe: '#c6ff3d', f: ['afro', 'headband'] },
  { id: 'rocio', name: 'Rocio', g: 0, k: 0, skin: '#ffd9c2', iris: '#0f9b9b', hair: '#ffc83d', hair2: '#20263a', trim: '#ff5a3c', shoe: '#ff5a3c', f: ['capback'], m: 'smile' },
  { id: 'cubi', name: 'Cubi', g: 1, k: 4, skin: '#f6cfae', iris: '#3fae49', hair: '#14829c', hair2: '#ff4fa3', trim: '#ff4fa3', shoe: '#ffffff', f: ['beanie'] },
  // ---- doodle critters (fur is the skin colour)
  { id: 'michi', name: 'Michi', g: 1, k: 3, skin: '#f4a259', iris: '#27b36a', hair: '#f4a259', hair2: '#ffe3c2', trim: '#ffffff', shoe: '#ff5f6d', f: ['cat', 'whiskers'], m: 'smile' },
  { id: 'coneja', name: 'Coneja', g: 1, k: 6, skin: '#f4f1ff', iris: '#ff4fa3', hair: '#f4f1ff', hair2: '#ff9ec2', trim: '#ff9ec2', shoe: '#ff9ec2', f: ['bunny'] },
  { id: 'osito', name: 'Osito', g: 0, k: 8, skin: '#a86b45', iris: '#20263a', hair: '#a86b45', hair2: '#e3b98f', trim: '#ffd23f', shoe: '#ffd23f', f: ['bear', 'muzzle'] },
  { id: 'rana', name: 'Rana', g: 0, k: 7, skin: '#7ed957', iris: '#20263a', hair: '#7ed957', hair2: '#ffe066', trim: '#ffe066', shoe: '#ffe066', f: ['frog'], m: 'smile' },
  { id: 'tibu', name: 'Tibu', g: 0, k: 3, skin: '#7fa7c9', iris: '#1668e3', hair: '#7fa7c9', hair2: '#f4f6fa', trim: '#ffffff', shoe: '#ff5a3c', f: ['fin', 'belly'], m: 'teeth' },
  { id: 'dino', name: 'Dino', g: 0, k: 4, skin: '#3dc9a5', iris: '#c8791c', hair: '#ffd23f', hair2: '#b8f2df', trim: '#ffd23f', shoe: '#ff8a2a', f: ['spines', 'belly'] },
  { id: 'pio', name: 'Pio', g: 1, k: 7, skin: '#ffd84d', iris: '#20263a', hair: '#ffb703', hair2: '#fb8500', trim: '#35d6e8', shoe: '#fb8500', f: ['tuft'], m: 'beak' },
  { id: 'zorri', name: 'Zorri', g: 1, k: 5, skin: '#ff8a3d', iris: '#27b36a', hair: '#ff8a3d', hair2: '#fff3e6', trim: '#ffffff', shoe: '#20263a', f: ['fox', 'muzzle'], m: 'smile' },
  // ---- doodle beach snacks
  { id: 'sandia', name: 'Sandía', g: 1, k: 8, skin: '#ff5f6d', iris: '#2f9e57', limb: '#38a85c', brow: 0.28, hair: '#2f9e57', hair2: '#b8f27a', trim: '#2f9e57', shoe: '#2f9e57', f: ['rind', 'seeds'] },
  { id: 'pina', name: 'Piña', g: 0, k: 5, skin: '#ffcf3a', iris: '#8a5216', limb: '#e39a1c', brow: 0.12, hair: '#2f9e57', hair2: '#c27a1f', trim: '#2f9e57', shoe: '#c27a1f', f: ['crown', 'dots'], m: 'smile' },
  { id: 'coco', name: 'Coco', g: 0, k: 7, skin: '#8a5a3a', iris: '#35a7d8', limb: '#5e3a22', brow: -0.22, hair: '#5a3a24', hair2: '#ff4fa3', trim: '#ff4fa3', shoe: '#ffffff', f: ['coco', 'straw'] },
  { id: 'helado', name: 'Helado', g: 1, k: 3, skin: '#ffb3c7', iris: '#c2185b', limb: '#e0a95e', brow: 0.3, waffle: true, hair: '#ff3d6e', hair2: '#ffffff', trim: '#8a5a3a', shoe: '#8a5a3a', f: ['sauce', 'cherry'], m: 'smile' },
  { id: 'solecito', name: 'Solecito', g: 0, k: 7, skin: '#ffd23f', iris: '#20263a', limb: '#ff9a1f', hair: '#ff8a2a', hair2: '#ffe680', trim: '#ff8a2a', shoe: '#ff8a2a', f: ['rays', 'shades'], m: 'smile' },
  { id: 'nube', name: 'Nube', g: 1, k: 8, skin: '#f4f6fa', iris: '#1aa6d8', limb: '#dcecff', brow: 0.2, hair: '#ffffff', hair2: '#c9e7ff', trim: '#35d6e8', shoe: '#35d6e8', f: ['cloud'] },
  { id: 'paleta', name: 'Paleta', g: 0, k: 6, skin: '#ff8a3d', iris: '#7a3df0', limb: '#dcb57c', brow: -0.12, wood: true, hair: '#ff3d6e', hair2: '#ffd23f', trim: '#ffd23f', shoe: '#c9a46a', f: ['bite', 'drip'], m: 'smile' },
  { id: 'limon', name: 'Limón', g: 1, k: 9, skin: '#e6f04a', iris: '#2f9e57', limb: '#8cc63f', brow: 0.05, hair: '#2f9e57', hair2: '#fffbd0', trim: '#2f9e57', shoe: '#2f9e57', f: ['leaf', 'nub'], m: 'smile' },
];
/** the three groups of new doodle folk (indices into TOONS), for the locker and the labs */
export const TOON_SETS = { formas: [12, 13, 14, 15, 16, 17, 18, 19], bichitos: [20, 21, 22, 23, 24, 25, 26, 27], playa: [28, 29, 30, 31, 32, 33, 34, 35] };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const HS = 0.36, HC = V(0, 1.22, 0.004);      // head: design units → metres, centre in kid space
const _cache = new Map(), _faces = new Map();
// Body builds are shared by every kid wearing the same look. Every match deals the bots new tops and shoes, so the cache
// used to grow without end and the phone's graphics memory filled up match after match until iOS reloaded the page.
// Now each build counts its users; when the last one goes it waits in a short idle list (a quick rematch reuses it)
// and the oldest idle builds are freed.
const USERS = Symbol('users'), _idle = new Set(), IDLE_MAX = 6;
function release(key) {
  const G = _cache.get(key); if (!G || --G[USERS] > 0) return;
  _idle.delete(key); _idle.add(key);
  while (_idle.size > IDLE_MAX) {
    const old = _idle.values().next().value; _idle.delete(old);
    const g = _cache.get(old); _cache.delete(old);
    if (g) for (const k in g) g[k].dispose();
  }
}
// graphics A/B switch (?norim turns the rim light off for comparison shots)
const LITE = typeof window !== 'undefined' && !!window.__wrLite;
const RIM_ON = !LITE && !(typeof location !== 'undefined' && new URLSearchParams(location.search).has('norim'));

// FINISH (proposal, ?finish=1|2): 0 = flat 3-step doodle shading; 1 = soft studio shading like the Inkwave kids (smooth
// ramp, soft highlight, thinner line); 2 = 1 + Inkwave-grade gear (sneakers with laces and socks, shorts trim and
// drawstring, tank harness). Same draw calls and materials as 0, so it costs phones nothing extra.
export const FINISH = (() => { try { const q = new URLSearchParams(location.search).get('finish'); return q == null ? 0 : Math.max(0, Math.min(2, +q | 0)); } catch (e) { return 0; } })();
const gm = (() => {
  if (!FINISH) { const g = new THREE.DataTexture(new Uint8Array([135, 135, 135, 255, 195, 195, 195, 255, 255, 255, 255, 255]), 3, 1); g.needsUpdate = true; g.magFilter = g.minFilter = THREE.NearestFilter; return g; }
  const N = 32, d = new Uint8Array(N * 4);   // soft S-curve from shade to light, with a short warm toe (no hard bands)
  for (let i = 0; i < N; i++) { const x = i / (N - 1), s = x * x * (3 - 2 * x), v = 0.5 + 0.5 * Math.pow(s, 0.8); d.set([Math.round(255 * v), Math.round(255 * v * 0.985), Math.round(255 * v * 0.97), 255], i * 4); }
  const g = new THREE.DataTexture(d, N, 1); g.needsUpdate = true; g.magFilter = g.minFilter = THREE.LinearFilter; return g;
})();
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
      gl_Position.xy += normalize(nn.xy + 1e-5) * ${FINISH ? '0.0052' : '0.008'} * vec2(projectionMatrix[0][0], projectionMatrix[1][1]);`);
  };
  m.customProgramCacheKey = () => 'toon-outline' + FINISH;
  return (_outline = m);
}

// ---- painted patterns for the beach snacks (per vertex, from the rest position in kid space)
const fr = (v) => v - Math.floor(v);
const vh3 = (x, y, z) => fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
function vn3(x, y, z) { const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z); let fx = x - ix, fy = y - iy, fz = z - iz; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t, h = (a, b, c) => vh3(ix + a, iy + b, iz + c);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), fx), l(h(0, 1, 0), h(1, 1, 0), fx), fy), l(l(h(0, 0, 1), h(1, 0, 1), fx), l(h(0, 1, 1), h(1, 1, 1), fx), fy), fz); }
const _c = new THREE.Color(), _c2 = new THREE.Color();
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const azOf = (x, z) => Math.atan2(x, z / 0.86);
const inFace = (az, y, K, wide = 0.62) => Math.abs(az) < wide && y > K.ey - K.mouth - 0.07 && y < K.ey + 0.1;
/** wavy sauce line of the ice cream: drips run down between the face and the back */
const DRIPS = [[1.0, 0.09], [1.55, 0.15], [2.1, 0.07], [2.7, 0.13], [-1.05, 0.12], [-1.6, 0.07], [-2.2, 0.15], [-2.85, 0.09], [3.14, 0.06]];
function sauceY(az, K) { let y = K.ey + 0.085 + 0.012 * Math.sin(az * 6); for (const [a, L] of DRIPS) { let d = Math.abs(az - a); d = Math.min(d, Math.PI * 2 - d); const w = 0.16; if (d < w) y -= L * Math.sqrt(1 - (d / w) ** 2); } return y; }
const SNACK = {
  sandia: { tex(x, o) { const { W, H, K, Y, U, faceBox, rnd, grad } = o;
      grad([[0.5, '#e8283f'], [K.ey - 0.1, '#ff4458'], [K.ey + 0.09, '#ff6170'], [K.ey + 0.105, '#ffd9dc'], [1.9, '#ffd9dc']]);
      for (let r = 0; r < 14; r++) { const y = K.top + 0.05 + r * 0.075; if (y > K.ey + 0.085) break;
        for (let i = 0; i < 11; i++) { const az = ((i + (r % 2) * 0.5) / 11 - 0.5) * Math.PI * 2 + (rnd() - 0.5) * 0.12; if (faceBox(az, y)) continue;
          const cx = U(az), cy = Y(y); x.fillStyle = '#1b1215'; x.beginPath(); x.moveTo(cx, cy - 34); x.quadraticCurveTo(cx + 20, cy + 3, cx, cy + 22); x.quadraticCurveTo(cx - 20, cy + 3, cx, cy - 34); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.ellipse(cx - 4, cy - 6, 3, 6, 0, 0, 7); x.fill(); } } },
    body(x, y, z, c, o) { const K = o.K, az = azOf(x, z);
    if (y > K.ey + 0.105) { c.set('#ffd9dc'); return; }                      // pale flesh just under the rind
    c.set('#ff4458').lerp(_c.set('#ff2d47'), 0.5 * vn3(x * 18, y * 18, z * 18));
    if (y < K.top + 0.03 || inFace(az, y, K)) return;
    const v = (y - 0.55) / 0.085, row = Math.floor(v), u = (az / (Math.PI * 2) + 1) * 9 + (row % 2) * 0.5;
    const fu = fr(u) - 0.5, fv = fr(v) - 0.5;
    if ((fu / 0.12) ** 2 + ((fv + 0.05) / 0.3) ** 2 * (1 + fv * 1.2) < 1) c.set(fu < -0.03 && fv > 0.08 ? '#6b5a5e' : '#1b1215');
  } },
  pina: { tex(x, o) { const { W, H, K, Y, U, faceBox, grad } = o;
      grad([[0.5, '#e88a18'], [0.85, '#f5a623'], [1.3, '#ffd54a'], [1.9, '#ffe27a']]);
      const step = 0.075, n = 22;
      for (let j = -40; j < 60; j++) for (let i = 0; i < n; i++) {   // diamond cells
        const az = (i + (j % 2) * 0.5) / n * Math.PI * 2 - Math.PI, y = 0.5 + j * step * 0.5; if (y < K.top) continue;
        const cx = U(az), cy = Y(y), w = W / n / 2, h = (Y(0.5) - Y(0.5 + step)) / 2;
        const face = faceBox(az, y, 0.5);
        x.strokeStyle = face ? 'rgba(170,100,25,0.35)' : '#a8661a'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx, cy - h); x.lineTo(cx + w, cy); x.lineTo(cx, cy + h); x.lineTo(cx - w, cy); x.closePath(); x.stroke();
        if (!face) { x.fillStyle = 'rgba(255,240,150,0.35)'; x.beginPath(); x.ellipse(cx - w * 0.15, cy - h * 0.2, w * 0.35, h * 0.3, 0, 0, 7); x.fill(); x.fillStyle = '#7a4a14'; x.beginPath(); x.ellipse(cx, cy + h * 0.15, 6, 8, 0, 0, 7); x.fill(); } } },
    body(x, y, z, c, o) { const K = o.K, az = azOf(x, z);
    c.set('#f0961e').lerp(_c.set('#ffd54a'), ss(0.6, 1.4, y));
    if (y < K.top + 0.02) return;
    const face = inFace(az, y, K, 0.5);
    const u = az * 12 / Math.PI, v = (y - 0.5) / 0.07, a = fr(u + v), b = fr(u - v);
    const line = Math.min(a, 1 - a) < 0.07 || Math.min(b, 1 - b) < 0.07;
    if (line) c.lerp(_c.set('#b5731c'), face ? 0.35 : 1);
    else if (!face && (a - 0.5) ** 2 + (b - 0.5) ** 2 < 0.02) c.set('#8a5216');
  } },
  coco: { tex(x, o) { const { W, H, rnd, grad } = o;
      grad([[0.5, '#4a2c18'], [0.9, '#6b4228'], [1.25, '#7d4f30']]);
      for (let i = 0; i < 1800; i++) { const px = rnd() * W, py = rnd() * H, l = 30 + rnd() * 90; x.strokeStyle = rnd() < 0.5 ? `rgba(40,22,10,${0.25 + rnd() * 0.3})` : `rgba(190,140,95,${0.2 + rnd() * 0.3})`; x.lineWidth = 2 + rnd() * 4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (rnd() - 0.5) * 20, py + l / 2, px + (rnd() - 0.5) * 16, py + l); x.stroke(); } },
    body(x, y, z, c, o) { const az = azOf(x, z);
    const n = vn3(az * 9, y * 2.5, 0) * 0.6 + vn3(az * 30, y * 6, 3) * 0.4;
    c.set('#5e3a22').lerp(_c.set('#9a6a44'), n);
    if (vn3(az * 60, y * 14, 7) > 0.78) c.lerp(_c.set('#c99a6e'), 0.6);   // loose fibres
  } },
  helado: { tex(x, o) { const { W, H, K, Y, U, rnd, grad } = o;
      grad([[0.5, '#ffb3c7'], [1.0, '#ffd0dd'], [1.6, '#ffe4ec']]);
      x.fillStyle = '#ff2f62'; x.beginPath(); x.moveTo(0, 0);
      for (let i = 0; i <= 400; i++) { const az = (i / 400 - 0.5) * Math.PI * 2; x.lineTo(U(az), Y(sauceY(az, K))); }
      x.lineTo(W, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.3)'; for (let i = 0; i < 9; i++) { const az = (i / 9 - 0.5) * Math.PI * 2 + 0.2; x.beginPath(); x.ellipse(U(az), Y(sauceY(az, K) + 0.05), 18, 34, 0, 0, 7); x.fill(); } },
    body(x, y, z, c, o) { const K = o.K, az = azOf(x, z);
    if (y > sauceY(az, K)) { c.set('#ff2f62').lerp(_c.set('#ff6f93'), ss(0.0, 0.08, y - sauceY(az, K)) * 0.0 + 0.15 * vn3(x * 20, y * 20, z * 20)); return; }
    c.set('#ffc6d6').lerp(_c.set('#ffe4ec'), 0.5 * vn3(x * 14, y * 14, z * 14));
  } },
  solecito: { body(x, y, z, c) { c.set('#ff9a1f').lerp(_c.set('#ffe24d'), ss(0.62, 1.15, y)); } },
  nube: { body(x, y, z, c) { c.set('#bcdcff').lerp(_c.set('#ffffff'), ss(0.62, 1.05, y)); } },
  paleta: { tex(x, o) { const { W, H, K, Y, U, grad, t } = o; const hy = K.prof[K.prof.length - 1][1];
      grad([[0.5, '#ffd23f'], [hy - 0.6, '#ffd23f'], [hy - 0.5, '#ff8a2a'], [hy - 0.33, '#ff8a2a'], [hy - 0.22, '#ff3d6e'], [1.9, '#ff3d6e']]);
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(U(-0.5), 0, U(-0.3) - U(-0.5), H);   // a glossy streak
      x.fillStyle = '#ffe0c2'; for (const [az, y, r] of [[1.45, hy - 0.06, 60], [1.75, hy - 0.11, 54], [1.25, hy - 0.13, 46]]) { x.beginPath(); x.arc(U(az), Y(y), r, 0, 7); x.fill(); } },
    body(x, y, z, c, o) { const hy = o.hy;
    c.set('#ffd23f').lerp(_c.set('#ff8a2a'), ss(hy - 0.62, hy - 0.5, y)).lerp(_c2.set('#ff3d6e'), ss(hy - 0.32, hy - 0.22, y));
    for (const [bx, by, br] of [[0.1, hy - 0.05, 0.05], [0.13, hy - 0.12, 0.045]]) if (x > 0.02 && (x - bx) ** 2 + (y - by) ** 2 < br * br) c.set('#ffe0c2');   // a bite
  } },
  limon: { tex(x, o) { const { W, H, rnd, grad } = o;
      grad([[0.5, '#e6d22e'], [0.9, '#f6e84a'], [1.2, '#fff27a'], [1.4, '#e8d83a']]);
      for (let i = 0; i < 2600; i++) { const px = rnd() * W, py = rnd() * H, r = 3 + rnd() * 6; x.fillStyle = rnd() < 0.6 ? 'rgba(190,170,20,0.35)' : 'rgba(255,255,200,0.5)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); } },
    body(x, y, z, c) { c.set('#f6e84a').lerp(_c.set('#e3cf2e'), ss(0.55, 0.75, vn3(x * 40, y * 40, z * 40))); c.lerp(_c.set('#fff7a8'), 0.35 * ss(0.15, 0.3, z) * ss(0.9, 1.15, y)); } },
};

// ---- body shapes: lathe profile [radius, height] from the hips up, waistband height, eyes / mouth / neckline offsets
const KINDS = [
  { prof: [[0, 0.5], [0.15, 0.53], [0.235, 0.66], [0.25, 0.82], [0.225, 1.02], [0.215, 1.2], [0.22, 1.33], [0.19, 1.45], [0.11, 1.53], [0, 1.555]], top: 0.82, ey: 1.3, er: [0.092, 0.068], mouth: 0.175, neck: 0.245 },   // Frijol
  { prof: [[0, 0.5], [0.12, 0.52], [0.168, 0.64], [0.16, 0.9], [0.162, 1.15], [0.168, 1.34], [0.15, 1.46], [0.09, 1.53], [0, 1.55]], top: 0.95, ey: 1.32, er: [0.07, 0.07], mouth: 0.15, neck: 0.215 },   // Fideo
  { prof: [[0, 0.5], [0.18, 0.53], [0.29, 0.66], [0.325, 0.88], [0.29, 1.14], [0.235, 1.33], [0.14, 1.43], [0, 1.46]], top: 0.74, ey: 1.23, er: [0.088, 0.066], mouth: 0.17, neck: 0.235 },   // Gordi
  { prof: [[0, 0.5], [0.2, 0.53], [0.29, 0.68], [0.3, 0.86], [0.275, 1.04], [0.22, 1.21], [0.14, 1.37], [0.06, 1.5], [0, 1.545]], top: 0.78, ey: 1.13, ex: 0.088, er: [0.078, 0.064], mouth: 0.15, neck: 0.2 },   // Gota (drop)
  { prof: [[0, 0.5], [0.18, 0.505], [0.235, 0.56], [0.245, 0.7], [0.245, 1.3], [0.235, 1.4], [0.17, 1.455], [0, 1.47]], top: 0.8, ey: 1.25, ex: 0.092, er: [0.082, 0.066], mouth: 0.16, neck: 0.22, square: true },   // Cubito (tofu)
  { prof: [[0, 0.5], [0.2, 0.52], [0.31, 0.64], [0.33, 0.8], [0.29, 0.98], [0.225, 1.12], [0.2, 1.24], [0.205, 1.36], [0.15, 1.47], [0, 1.5]], top: 0.84, ey: 1.33, ex: 0.075, er: [0.066, 0.056], mouth: 0.13, neck: 0.2 },   // Pera (pear)
  { prof: [[0, 0.5], [0.11, 0.52], [0.14, 0.64], [0.135, 1.0], [0.14, 1.45], [0.13, 1.6], [0.075, 1.69], [0, 1.71]], top: 0.98, ey: 1.5, ex: 0.066, er: [0.06, 0.054], mouth: 0.13, neck: 0.2 },   // Palito (stick)
  { prof: [[0, 0.5], [0.15, 0.52], [0.26, 0.6], [0.315, 0.78], [0.31, 0.96], [0.25, 1.12], [0.14, 1.21], [0, 1.23]], top: 0.66, ey: 1.0, ex: 0.092, er: [0.086, 0.07], mouth: 0.15, neck: 0.16 },   // Bolita (ball)
  { prof: [[0, 0.5], [0.2, 0.5], [0.265, 0.54], [0.28, 0.66], [0.28, 1.2], [0.265, 1.3], [0.18, 1.345], [0, 1.355]], top: 0.78, ey: 1.17, ex: 0.092, er: [0.082, 0.066], mouth: 0.16, neck: 0.2 },   // Malvavisco
  { prof: [[0, 0.5], [0.16, 0.52], [0.25, 0.6], [0.295, 0.74], [0.305, 0.92], [0.285, 1.08], [0.22, 1.21], [0.12, 1.3], [0.05, 1.35], [0.03, 1.385], [0, 1.39]], top: 0.7, ey: 1.06, ex: 0.092, er: [0.084, 0.068], mouth: 0.155, neck: 0.17 },   // Limón (oval with a nub)
];
function tankFor(k) { const p = KINDS[k].prof; let r = 0.2; for (let i = 1; i < p.length; i++) if (0.95 <= p[i][1]) { const [r0, y0] = p[i - 1], [r1, y1] = p[i]; r = r0 + (r1 - r0) * (0.95 - y0) / (y1 - y0); break; } return [-(r * 0.86 - 0.08), 0]; }

/** hair, hats, ears and other extras of the new doodle folk (t.f) */
function extras(t, F, K, h) {
  const { put, place, ball, tube, sph, tor, rAt, zf, hy, ey, my, mz, INK, sq, lathe, top } = h;
  const B = 'chest';
  const shell = (y0, col, d = 0.016, front = 0, paint = null) => {   // hair / cap hugging the top of the body from y0 up
    const pts = []; for (let i = 0; i <= 10; i++) { const y = y0 + (hy - y0) * i / 10; pts.push([rAt(Math.min(y, hy - 0.001)) + d, y]); } pts.push([0.0, hy + d]);
    const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), paint ? 56 : 36); g.scale(1, 1, 0.86); g.computeVertexNormals(); put(sq(g), col, B, 'body', paint);
  };
  const cone = (r, len, col, pos, rot, sc) => put(place(new THREE.ConeGeometry(r, len, 12), pos, sc, rot), col, B);
  const surfPt = (az, y, out = 0) => { const r = rAt(y) + out; return V(Math.sin(az) * r, y, Math.cos(az) * r * 0.86); };
  const yT = hy - 0.05, rT = rAt(yT);
  // ---- hair / hats
  if (F.has('pony')) { shell(ey + 0.07, t.hair); const r = rAt(ey + 0.1); tube([V(0, hy - 0.06, -r * 0.7), V(0, ey + 0.08, -r - 0.1), V(0, ey - 0.07, -r - 0.13)], 0.04, t.hair); put(place(tor(0.038, 0.014), V(0, ey + 0.1, -r * 0.86 - 0.05), undefined, [Math.PI / 2.4, 0, 0]), t.hair2, B); }
  if (F.has('flower')) { const p = surfPt(1.25, ey + 0.1, 0.01); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; ball(0.028, '#ff4fa3', B, p.x + 0.004, p.y + Math.cos(a) * 0.03, p.z + Math.sin(a) * 0.03); } ball(0.02, '#ffd23f', B, p.x + 0.018, p.y, p.z); }
  if (F.has('bowl')) { shell(ey + 0.045, t.hair, 0.02); }
  if (F.has('shades')) { for (const x of [-(K.ex ?? 0.08) * 0.94, (K.ex ?? 0.08) * 1.15]) ball(K.er[0] * 1.3, '#141a2e', B, x, ey + 0.006, zf(x, ey) + 0.014, [1.2, 0.85, 0.32]); tube([V(-0.02, ey + 0.02, zf(0, ey) + 0.02), V(0, ey + 0.03, zf(0, ey) + 0.026), V(0.02, ey + 0.02, zf(0, ey) + 0.02)], 0.009, t.hair2); }
  if (F.has('bun')) { shell(ey + 0.075, t.hair); ball(0.075, t.hair, B, 0, hy + 0.04, -0.03); put(place(tor(0.05, 0.012), V(0, hy + 0.0, -0.03), undefined, [Math.PI / 2, 0, 0]), t.hair2, B); }
  if (F.has('mohawk')) { for (let i = 0; i < 6; i++) { const az = Math.PI * (-0.15 + i * 0.25), y = hy - 0.02 - Math.abs(i - 1.5) * 0.012; const p = V(0, y, 0.11 - i * 0.05); cone(0.038, 0.16, i % 2 ? t.hair2 : t.hair, p.clone().add(V(0, 0.06, 0)), [-0.5 + i * 0.25, 0, 0]); } }
  if (F.has('headband')) put(sq(place(tor(rAt(ey + 0.1) + 0.01, 0.018), V(0, ey + 0.1, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0])), t.hair2, B);
  if (F.has('curl')) { shell(ey + 0.09, t.hair, 0.012); const pts = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2.4; pts.push(V(Math.cos(a) * 0.05 * (1 - i / 22), hy + 0.02 + i * 0.008, 0.06 + Math.sin(a) * 0.05 * (1 - i / 22))); } tube(pts, 0.022, t.hair); }
  if (F.has('snorkel')) { const r = rAt(ey + 0.1); put(place(tor(0.15, 0.02), V(0, ey + 0.004, zf(0, ey) + 0.005), [1, 0.62, 0.6]), t.hair2, B); put(sq(place(tor(r + 0.01, 0.014), V(0, ey + 0.04, 0), [1, 0.86, 1], [Math.PI / 2 - 0.15, 0, 0])), t.hair2, B);
    tube([V(r + 0.02, ey - 0.02, 0.05), V(r + 0.05, ey + 0.15, 0.02), V(r + 0.03, hy + 0.08, -0.02)], 0.018, '#ffd23f'); }
  if (F.has('afro')) { for (let i = 0; i < 16; i++) { const az = i * 2.39996, y = ey + 0.1 + (i % 4) * 0.06; const p = surfPt(az, Math.min(y, hy - 0.04), 0.02); if (p.z > rAt(y) * 0.5 && y < ey + 0.16) continue; ball(0.085, t.hair, B, p.x, p.y + 0.02, p.z); } ball(0.12, t.hair, B, 0, hy + 0.02, -0.02); }
  if (F.has('capback')) { shell(ey + 0.1, t.hair2, 0.02); const r = rAt(ey + 0.1); put(place(new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, -Math.PI * 0.5, Math.PI), V(0, ey + 0.11, -r * 0.86 - 0.05), [r * 0.75, 0.012, 0.13], [0.12, Math.PI, 0]), t.hair2, B); ball(0.025, t.hair, B, 0, hy + 0.02, 0); for (const x of [-0.06, 0, 0.06]) cone(0.03, 0.08, t.hair, V(x, ey + 0.11, zf(x, ey + 0.1) + 0.0), [0.9, 0, x * 4]); }
  if (F.has('beanie')) { shell(ey + 0.09, t.hair, 0.02); put(sq(place(tor(rAt(ey + 0.1) + 0.02, 0.03), V(0, ey + 0.1, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0])), t.hair2, B); ball(0.055, t.hair2, B, 0, hy + 0.05, 0); }
  // ---- critters
  if (F.has('cat') || F.has('fox')) { const tall = F.has('fox') ? 0.2 : 0.13; for (const k of [-1, 1]) { const p = surfPt(k * 0.6, yT - 0.02); cone(0.07, tall, t.skin, p.clone().add(V(0, tall * 0.42, 0)), [0, 0, -k * 0.35]); cone(0.04, tall * 0.7, t.hair2, p.clone().add(V(0, tall * 0.38, 0.03)), [0, 0, -k * 0.35]); if (F.has('fox')) cone(0.025, 0.05, INK, p.clone().add(V(-k * tall * 0.3, tall * 0.85, 0)), [0, 0, -k * 0.35]); } }
  if (F.has('whiskers')) for (const k of [-1, 1]) for (const d of [-0.02, 0.015]) tube([V(k * 0.07, my + 0.03 + d, zf(0.07, my) + 0.01), V(k * 0.13, my + 0.04 + d * 1.6, zf(0.13, my) + 0.01), V(k * 0.19, my + 0.05 + d * 2.2, zf(0.12, my) - 0.03)], 0.005, INK);
  if (F.has('bunny')) for (const k of [-1, 1]) { const p = V(k * 0.05, hy - 0.03, 0); const g = new THREE.CapsuleGeometry(0.04, 0.26, 4, 12); put(place(g, p.clone().add(V(k * 0.04, 0.16, 0)), [1, 1, 0.55], [0, 0, -k * 0.22]), t.skin, B); put(place(new THREE.CapsuleGeometry(0.022, 0.2, 4, 10), p.clone().add(V(k * 0.04, 0.16, 0.015)), [1, 1, 0.5], [0, 0, -k * 0.22]), t.hair2, B); }
  if (F.has('bear')) for (const k of [-1, 1]) { const p = surfPt(k * 0.75, yT - 0.04); ball(0.065, t.skin, B, p.x, p.y + 0.05, p.z); ball(0.036, t.hair2, B, p.x, p.y + 0.05, p.z + 0.035); }
  if (F.has('muzzle')) ball(0.026, INK, B, 0, my + 0.055, zf(0, my + 0.055) + 0.01, [1.3, 0.9, 0.7]);
  if (F.has('fin')) { const g = new THREE.ConeGeometry(0.09, 0.22, 3); put(place(g, V(0, hy + 0.06, -0.06), [0.35, 1, 1.4], [-0.45, 0, 0]), t.skin, B); }
  if (F.has('belly')) { const y = top + 0.14; ball(rAt(y) * 0.62, t.hair2, B, 0, y, zf(0, y) - 0.035, [1, 1.35, 0.35]); }
  if (F.has('spines')) for (let i = 0; i < 6; i++) { const y = hy - 0.02 - i * 0.12; if (y < top) break; const z = -rAt(y) * 0.86; cone(0.045, 0.11, t.hair, V(0, y + (i === 0 ? 0.05 : 0), z - 0.03), [i === 0 ? 0 : -1.2, 0, 0]); }
  if (F.has('tuft')) for (let i = -1; i <= 1; i++) cone(0.025, 0.1, t.hair, V(i * 0.03, hy + 0.04, 0.02), [0.2, 0, -i * 0.45]);
  // ---- beach snacks
  const P2 = (g, pos, sc, rot) => place(g, pos, sc, rot);
  if (F.has('rind')) {   // watermelon: striped green rind cap with a pale edge
    const y0 = ey + 0.12;
    shell(y0, t.hair, 0.022, 0, (x, y, z, c) => { const az = azOf(x, z); if (y < y0 + 0.02) { c.set('#d8f7b0'); return; } c.set(Math.sin(az * 9 + Math.sin(y * 50) * 0.8) > 0.15 ? '#1e7a3a' : '#43b85c'); });
  }
  if (F.has('crown')) {   // pineapple: three rings of curved leaves, dark at the base, light at the tip
    let n = 0; for (const [cnt, len, tilt, ring] of [[5, 0.26, 0.18, 0.02], [7, 0.21, 0.55, 0.045], [8, 0.15, 0.95, 0.06]]) for (let i = 0; i < cnt; i++, n++) {
      const a = (i / cnt) * Math.PI * 2 + ring * 10, g = new THREE.ConeGeometry(0.045, len, 12, 6); g.translate(0, len / 2, 0);
      const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / len; p.setZ(k, p.getZ(k) * 0.3 + v * v * 0.04); } g.computeVertexNormals();
      g.rotateX(tilt); g.rotateY(a); g.translate(Math.sin(a) * ring, hy - 0.03, Math.cos(a) * ring);
      put(g, '#2f9e57', B, 'body', (x, y, z, c) => c.set('#1f7a3a').lerp(_c.set('#7ed957'), ss(hy, hy + len * 0.95, y)));
    }
  }
  if (F.has('coco')) {   // coconut: the top is cut open: white flesh ring around the coconut water
    put(sq(P2(tor(rT * 0.82, 0.022), V(0, yT + 0.01, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0])), '#fff8ea', B);
    put(sq(P2(new THREE.CylinderGeometry(rT * 0.8, rT * 0.8, 0.01, 32), V(0, yT + 0.012, 0), [1, 1, 0.86])), '#e6f4f7', B);
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = rT * 0.95, g = new THREE.ConeGeometry(0.018, 0.05 + (i % 3) * 0.015, 6); put(P2(g, V(Math.sin(a) * r, yT - 0.005, Math.cos(a) * r * 0.86), undefined, [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5]), i % 2 ? '#5e3a22' : '#7d4f30', B); }
  }
  if (F.has('straw')) {   // striped straw + paper umbrella with coloured panels
    const st = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.05, yT - 0.02, 0.02), V(0.07, hy + 0.12, 0.0), V(0.14, hy + 0.2, -0.02)]), 30, 0.012, 8);
    put(st, '#ff4fa3', B, 'body', (x, y, z, c) => c.set(fr((y + x) * 22) < 0.5 ? '#ff4fa3' : '#ffffff'));
    const um = new THREE.ConeGeometry(0.13, 0.06, 16, 1); put(P2(um, V(-0.08, hy + 0.21, -0.02), undefined, [0, 0, 0.3]), '#35d6e8', B, 'body', (x, y, z, c) => c.set(Math.floor((Math.atan2(z + 0.02, x + 0.08) / Math.PI + 1) * 4) % 2 ? '#35d6e8' : '#ffd23f'));
    tube([V(-0.06, yT, 0), V(-0.075, hy + 0.19, -0.02)], 0.006, '#ffffff');
  }
  if (F.has('sauce')) {   // ice cream: sprinkles on the strawberry sauce
    const cs = ['#ffd23f', '#35d6e8', '#7ed957', '#ffffff', '#7a3df0', '#ff8a2a'];
    for (let i = 0; i < 40; i++) { const az = i * 2.39996, y = ey + 0.1 + fr(i * 0.618) * (hy - ey - 0.12); if (y < sauceY(((az + Math.PI) % (Math.PI * 2)) - Math.PI, K) + 0.01) continue; const p = surfPt(az, Math.min(y, hy - 0.015), 0.006); if (Math.abs(Math.atan2(p.x, p.z / 0.86)) < 0.75 && p.y < ey + 0.2) continue;
      put(P2(new THREE.CapsuleGeometry(0.007, 0.024, 3, 8), p, undefined, [i * 1.3, i * 2.1, i * 0.7]), cs[i % cs.length], B); }
  }
  if (F.has('cherry')) { put(P2(sph(0.05, 24, 16), V(0, hy + 0.06, 0)), '#e5202f', B, 'body', (x, y, z, c) => { if (x < -0.012 && y > hy + 0.075 && z > 0) c.set('#ff8a8a'); }); tube([V(0, hy + 0.1, 0), V(0.02, hy + 0.17, 0), V(0.06, hy + 0.21, 0)], 0.006, '#2f9e57'); }
  if (F.has('rays')) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.22, long = i % 2 === 0, R = 0.37, x = Math.cos(a) * R, y = 0.9 + Math.sin(a) * R; if (y < 0.66) continue;
    const g = new THREE.ConeGeometry(long ? 0.055 : 0.045, long ? 0.15 : 0.1, 16); put(P2(g, V(x * (long ? 1.05 : 1), y, -0.03), [1, 1, 0.55], [0, 0, a - Math.PI / 2]), long ? '#ffcf2e' : '#ff8a2a', B); }
  if (F.has('cloud')) {   // cloud: big soft puffs round the top and the sides, bluish underneath
    const puffs = [[0, 1.33, -0.02, 0.15], [-0.15, 1.28, 0.0, 0.12], [0.16, 1.29, -0.01, 0.12], [-0.27, 1.16, -0.02, 0.11], [0.28, 1.17, -0.02, 0.105], [-0.31, 0.98, -0.02, 0.09], [0.31, 1.0, -0.03, 0.085], [0, 1.25, -0.17, 0.14], [-0.12, 1.36, -0.1, 0.1], [0.12, 1.35, -0.1, 0.11], [-0.3, 0.84, -0.04, 0.075], [0.3, 0.86, -0.05, 0.075], [-0.2, 1.05, -0.2, 0.1], [0.2, 1.08, -0.2, 0.1]];
    for (const [x, y, z, r] of puffs) put(P2(sph(r, 24, 16), V(x, y, z)), '#ffffff', B, 'body', (px, py, pz, c) => c.set('#c6e1ff').lerp(_c.set('#ffffff'), ss(y - r * 0.9, y + r * 0.1, py)));
  }
  if (F.has('bite')) put(P2(new THREE.CylinderGeometry(0.03, 0.03, 0.24, 12), V(0, hy + 0.1, 0), [1, 1, 0.45]), '#d9b47a', B, 'body', (x, y, z, c) => { if (fr(y * 30) < 0.12) c.set('#c49a5e'); });
  if (F.has('drip')) for (const [az, len] of [[1.05, 0.09], [1.6, 0.05], [2.3, 0.11], [-1.1, 0.06], [-1.7, 0.1], [-2.5, 0.07], [3.1, 0.08]]) { const y = hy - 0.24, p = surfPt(az, y - len / 2, 0.004); put(P2(new THREE.CapsuleGeometry(0.016, len, 4, 10), p, [1, 1, 0.6], [0, az, 0]), '#ff3d6e', B); }
  if (F.has('leaf')) { const lf = sph(0.075, 24, 12); put(P2(lf, V(0.075, hy + 0.05, 0.01), [1.5, 0.3, 0.75], [0.25, 0.3, -0.75]), t.hair, B, 'body', (x, y, z, c) => { c.set('#2f9e57').lerp(_c.set('#6fd26a'), ss(-0.05, 0.05, z)); if (Math.abs(z) < 0.006) c.set('#1f6b35'); }); tube([V(0.0, hy - 0.01, 0), V(0.01, hy + 0.04, 0)], 0.011, '#6b4a2a'); }
  if (F.has('nub')) put(P2(sph(0.03, 16, 10), V(0, hy + 0.0, 0), [1, 0.8, 1]), '#c9c23a', B);

}

// ---- crisp painted skins for the snack bodies: canvas in (angle, height) space; u 0.5 = the front, v = (y - 0.5) / 1.3
const _snackTex = new Map();
function snackTexture(t) {
  if (_snackTex.has(t.id)) return _snackTex.get(t.id);
  const W = 2048, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const K = KINDS[t.k], Y = (y) => (1 - (y - 0.5) / 1.3) * H, U = (az) => (az / (Math.PI * 2) + 0.5) * W;
  const faceBox = (az, y, wide = 0.6) => Math.abs(az) < wide && y > K.ey - K.mouth - 0.07 && y < K.ey + 0.1;
  let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const grad = (stops) => { const g = x.createLinearGradient(0, 0, 0, H); for (const [y, c] of stops) g.addColorStop(Math.min(1, Math.max(0, Y(y) / H)), c); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const S = SNACK[t.id];
  S.tex(x, { W, H, K, Y, U, faceBox, rnd, grad, t });
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.wrapS = THREE.RepeatWrapping;
  _snackTex.set(t.id, tx); return tx;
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
  const out = { body: [], team: [], face: [], tex: [] };
  const col = new THREE.Color();
  // geo already in kid space → bucket, bound rigidly to one bone
  const put = (geo, color, bone, bucket = 'body', paint = null) => {
    const g = geo.index ? geo : geo;
    const n = g.attributes.position.count;
    col.set(color);
    const c = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    const P = g.attributes.position;
    for (let i = 0; i < n; i++) { if (paint) { col.set(color); paint(P.getX(i), P.getY(i), P.getZ(i), col); } c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; si[i * 4] = BONE_INDEX[bone]; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    if (bucket !== 'face' && bucket !== 'tex') g.deleteAttribute('uv');
    out[bucket].push(g);
  };
  const place = (g, pos, scale, rot) => {
    const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]))), V(...(scale || [1, 1, 1])));
    return g.applyMatrix4(m);
  };
  const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
  const cyl = (a, b, h, s = 16) => new THREE.CylinderGeometry(a, b, h, s);
  const tor = (r, q, arc = Math.PI * 2) => new THREE.TorusGeometry(r, q, 8, 24, arc);
  const limb = (a, b, r, color, bone, bucket, paint) => {
    const d = b.clone().sub(a), len = d.length();
    const g = new THREE.CapsuleGeometry(r, len, 5, 14);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    put(g, color, bone, bucket || 'body', paint || null);
  };
  const R = (n) => rest[n].clone();

  // ---- doodle folk: 0 Frijol (bean) · 1 Fideo (noodle) · 2 Gordi (round, duck float)
  const kind = t.k ?? TOONS.indexOf(t) % 3, INK = '#101a33', K = KINDS[kind], F = new Set(t.f || []);
  const sqk = (a) => K.square ? 1 / Math.pow(Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4, 0.25) : 1;
  const sq = (g) => { if (!K.square) return g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = sqk(Math.atan2(z, x)); p.setXYZ(i, x * k, p.getY(i), z * k); } g.computeVertexNormals(); return g; };
  const lathe = (pts, dz = 0.86, hi = false) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(hi ? 72 : 48), hi ? 60 : 36); g.scale(1, 1, dz); g.computeVertexNormals(); return g; };
  const FINE = !!SNACK[t.id];
  const ball = (r, color, bone, x, y, z, sc, bucket) => put(place(FINE ? sph(r, 24, 16) : sph(r, 20, 14), V(x, y, z), sc), color, bone, bucket);
  const prof = K.prof;
  const rAt = (y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.05; };
  const SN = SNACK[t.id], BP = SN && SN.body;
  if (SN && SN.tex) {   // painted texture body: uv = (angle round the body, height) so the pattern is drawn crisp in a canvas
    const g = sq(lathe(prof, 0.86, true)), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, azOf(p.getX(i), p.getZ(i)) / (Math.PI * 2) + 0.5, (p.getY(i) - 0.5) / 1.3);
    put(g, '#ffffff', 'chest', 'tex');
  } else put(sq(lathe(prof, 0.86, !!BP)), t.skin, 'chest', 'body', BP ? (x, y, z, c) => BP(x, y, z, c, { K, t, hy: prof[prof.length - 1][1], rAt }) : null);
  // shorts / shirt in the team colour, hugging the body
  const top = K.top;
  const sh = [[0, 0.488], ...[0.53, 0.66, (0.66 + top) / 2, top].map((y) => [rAt(y) + 0.014, y])];
  put(sq(lathe(sh)), '#ffffff', 'chest', 'team');
  put(sq(place(tor(rAt(top) + 0.014, 0.012), V(0, top, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0])), INK, 'chest');
  // vestidor top: worn over the waistband, up to just under the mouth; stripes are bands of alternating colour.
  // Tees get short sleeves at the shoulders (added with the arms below).
  if (TOP) {
    const ey0 = K.ey, y0 = top - 0.06, y1 = ey0 - K.neck;
    const n = TOP.b ? 7 : 1;
    for (let i = 0; i < n; i++) {
      const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n;
      const ys = [a, (a * 2 + b) / 3, (a + b * 2) / 3, b];
      const band = new THREE.LatheGeometry(ys.map((y) => new THREE.Vector2(rAt(y) + 0.022, y)), 36);
      band.scale(1, 1, 0.86);
      band.computeVertexNormals();
      put(sq(band), i % 2 && TOP.b ? TOP.b : TOP.a, 'chest');
    }
    // neckline + hem rims so the top reads as cloth, not paint
    put(sq(place(tor(rAt(y1) + 0.022, 0.011), V(0, y1, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0])), TOP.b || TOP.a, 'chest');
    put(sq(place(tor(rAt(y0) + 0.023, 0.011), V(0, y0, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0])), INK, 'chest');
  }
  // face, painted with solid shapes so it reads from far away
  const zf = (x, y) => K.square ? rAt(y) * 0.86 * Math.max(0.02, 1 - (Math.abs(x) / rAt(y)) ** 4) ** 0.25 : Math.sqrt(Math.max(0.0004, rAt(y) ** 2 - x * x)) * 0.86;
  const eye = (x, y, r) => { const z = zf(x, y) + 0.004; ball(r * 1.16, INK, 'chest', x, y, z - 0.014, [1, 1.08, 0.42]); ball(r, '#ffffff', 'chest', x, y, z, [1, 1.08, 0.46]);
    if (FINE) {   // glossy eye: coloured iris, pupil, two catch-lights and a thick upper lid
      ball(r * 0.6, t.iris, 'chest', x + 0.006, y - 0.008, z + r * 0.4, [1, 1.08, 0.4]); ball(r * 0.36, INK, 'chest', x + 0.008, y - 0.01, z + r * 0.52, [1, 1.05, 0.4]);
      ball(r * 0.17, '#ffffff', 'chest', x + r * 0.28, y + r * 0.3, z + r * 0.66, [1, 1, 0.4]); ball(r * 0.08, '#ffffff', 'chest', x - r * 0.16, y - r * 0.32, z + r * 0.64, [1, 1, 0.4]);
      put(place(tor(r * 1.04, r * 0.13, Math.PI * 0.86), V(x, y + r * 0.04, z + r * 0.1), [1, 1.1, 0.5], [0, 0, Math.PI * 0.07]), INK, 'chest');
    } else { ball(r * 0.42, INK, 'chest', x + 0.008, y - 0.006, z + r * 0.45, [1, 1, 0.4]); ball(r * 0.13, '#ffffff', 'chest', x + 0.022, y + 0.014, z + r * 0.66, [1, 1, 0.4]); } };
  const tube = (pts, r, color, bone = 'chest') => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, r, 8), color, bone);
  const ey = K.ey, ex = K.ex ?? 0.08;
  if (F.has('frog')) { for (const k of [-1, 1]) ball(0.075, t.skin, 'chest', k * 0.09, K.ey + 0.07, zf(k * 0.09, K.ey + 0.07) - 0.035, [1, 1, 0.9]); eye(-0.09, ey + 0.08, 0.06); eye(0.09, ey + 0.08, 0.06); }
  else { eye(-ex * 0.94, ey, K.er[0]); eye(ex * 1.15, ey + 0.012, K.er[1]); }
  if (FINE && t.brow !== undefined && !F.has('shades')) for (const [k, x0, r] of [[-1, -ex * 0.94, K.er[0]], [1, ex * 1.15, K.er[1]]]) {   // eyebrows: tilt gives the mood
    const yb = ey + r * 1.55 + (k > 0 ? 0.012 : 0), tl = -t.brow * k, pts = [-1, 0, 1].map((u) => { const px = x0 + u * r * 0.75, py = yb + u * tl * r * 0.5 + (u === 0 ? r * 0.18 : 0); return V(px, py, zf(px, py) + 0.008); });
    tube(pts, 0.012, INK); for (const p of [pts[0], pts[2]]) ball(0.012, INK, 'chest', p.x, p.y, p.z);
  }
  const my = ey - K.mouth, mz = zf(0, my);
  if (t.m === 'beak') { const bk = new THREE.ConeGeometry(0.045, 0.1, 12); bk.rotateX(Math.PI / 2); put(place(bk, V(0, my + 0.03, mz + 0.04)), t.hair2, 'chest'); }
  else if (t.m === 'teeth') { ball(0.07, '#7a1f2b', 'chest', 0, my, mz - 0.008, [1.2, 0.5, 0.36]); for (let i = -2; i <= 2; i++) { const g = new THREE.ConeGeometry(0.011, 0.024, 6); g.rotateX(Math.PI); put(place(g, V(i * 0.022, my + 0.022, mz + 0.022)), '#ffffff', 'chest'); } }
  else if (t.m === 'smile' || kind === 1) { put(place(tor(0.055, 0.011, Math.PI), V(0, my + 0.03, mz + 0.008), undefined, [0, 0, Math.PI]), INK, 'chest'); ball(0.03, '#ff5d73', 'chest', 0.018, my - 0.035, mz + 0.012, [0.9, 1.35, 0.6]); }
  else { ball(0.088, '#7a1f2b', 'chest', 0.004, my, mz - 0.008, [1, 0.6, 0.36]); put(place(new THREE.BoxGeometry(0.036, 0.04, 0.012), V(0, my + 0.026, mz + 0.028)), '#ffffff', 'chest'); ball(0.04, '#ff7d93', 'chest', 0.02, my - 0.03, mz + 0.012, [1.1, 0.55, 0.4]); }
  const hy = prof[prof.length - 1][1];
  if (kind === 0 && !t.f) { for (const [k, q] of [[-1, V(0.0, hy + 0.17, 0)], [1, V(0.13, hy + 0.12, 0)]]) { tube([V(k * 0.015, hy - 0.015, 0), V(k * 0.05, hy + 0.11, 0), q], 0.022, t.hair); ball(0.022, t.hair, 'chest', q.x, q.y, q.z); } }
  if (kind === 1 && !t.f) { for (let i = -2; i <= 2; i++) { const g = new THREE.ConeGeometry(0.055, 0.2, 10); g.rotateZ(-i * 0.42); put(place(g, V(i * 0.062, hy + 0.055 - Math.abs(i) * 0.012, 0)), t.hair, 'chest'); }
    for (const k of [-1, 1]) put(place(tor(0.083, 0.017), V(k * 0.085, ey + 0.006, zf(0.085, ey) + 0.03)), t.hair2, 'chest');
    put(place(tor(rAt(ey) + 0.006, 0.012), V(0, ey + 0.006, 0), [1, 0.86, 1], [Math.PI / 2, 0, 0]), t.hair2, 'chest'); }
  if (kind === 2 && !t.f) { put(place(new THREE.SphereGeometry(rAt(1.32) + 0.018, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), V(0, 1.315, 0), [1, 0.75, 0.9]), t.hair2, 'chest'); ball(0.035, t.trim, 'chest', 0, 1.52, 0);
    put(place(tor(0.335, 0.075), V(0, 0.7, 0), [1, 0.92, 1], [Math.PI / 2, 0, 0]), '#ffd60a', 'chest');
    ball(0.095, '#ffd60a', 'chest', -0.2, 0.8, 0.31); const beak = new THREE.ConeGeometry(0.038, 0.09, 12); beak.rotateX(Math.PI / 2); put(place(beak, V(-0.22, 0.79, 0.42)), '#fb8500', 'chest'); for (const k of [-1, 1]) ball(0.014, INK, 'chest', -0.2 + k * 0.045, 0.835, 0.39); }
  extras(t, F, K, { put, place, ball, tube, sph, cyl, tor, rAt, zf, hy, ey, my, mz, INK, sq, lathe, top });
  if (!F.has('noblush')) for (const k of [-1, 1]) ball(0.034, '#ff8fa3', 'chest', k * rAt(my + 0.05) * 0.66, my + 0.055, zf(rAt(my + 0.05) * 0.66, my + 0.05) - 0.006, [1.3, 0.8, 0.4]);
  // noodle arms: start at the side of the body, hands stay where the game expects the weapon
  const wide = rAt(Math.min(0.93, prof[prof.length - 1][1] - 0.2));
  const LC = t.limb || t.skin;
  const LP = t.waffle ? (x, y, z, c) => { const a = fr((x + y) * 34), b = fr((y - x + z) * 34); if (Math.min(a, 1 - a) < 0.12 || Math.min(b, 1 - b) < 0.12) c.set('#b9783a'); }
    : t.wood ? (x, y, z, c) => { if (fr(y * 26 + Math.sin(x * 90) * 0.3) < 0.18) c.set('#c49a5e'); } : null;
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const shd = R('uArm' + S), el = R('fArm' + S), wr = R('hand' + S);
    const a0 = shd.clone(); a0.x = s * (wide - 0.025);
    const e0 = el.clone(); e0.x += s * Math.max(0, wide - 0.14);
    limb(a0, e0, 0.034, LC, 'uArm' + S, 'body', LP);
    if (TOP && TOP.kind === 'tee') {   // short sleeve: a stubby capsule over the top of the upper arm
      const sl = a0.clone().lerp(e0, 0.42);
      limb(a0.clone().add(V(-s * 0.012, 0, 0)), sl, 0.05, TOP.a, 'uArm' + S);
    }
    limb(e0, wr, 0.032, LC, 'fArm' + S, 'body', LP);
    if (FINE) {   // cartoon glove with a rolled cuff
      ball(0.06, '#ffffff', 'hand' + S, wr.x - s * 0.014, wr.y - 0.046, wr.z);
      const cf = e0.clone().lerp(wr, 0.9), d = wr.clone().sub(e0).normalize(), g = tor(0.04, 0.016); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d)); g.translate(cf.x, cf.y, cf.z); put(g, '#ffffff', 'hand' + S);
    } else ball(0.055, t.skin, 'hand' + S, wr.x - s * 0.014, wr.y - 0.044, wr.z);
  }
  // Inkwave-grade sneaker: white rubber sole with a toe bumper, padded upper in the shoe colour, contrast side stripe,
  // three laces, a heel tab and a ribbed sock cuff (all rigid on the foot bone, built once per kid)
  const sneaker = (an, S, s) => {
    const B = 'foot' + S, x = an.x, z = an.z + 0.05;
    const sole = new THREE.CapsuleGeometry(0.05, 0.1, 6, 16); sole.rotateX(Math.PI / 2); put(place(sole, V(x, 0.028, z), [1.2, 0.42, 1.08]), '#f4f2ee', B);
    put(place(new THREE.CapsuleGeometry(0.05, 0.1, 6, 16).rotateX(Math.PI / 2), V(x, 0.017, z), [1.24, 0.16, 1.11]), '#c9cdd6', B);   // tread edge
    const up = new THREE.SphereGeometry(0.075, 28, 18); put(place(up, V(x, 0.06, z - 0.005), [0.92, 0.62, 1.45]), SHOE, B);
    put(place(new THREE.SphereGeometry(0.05, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), V(x, 0.045, z + 0.085), [1.05, 0.7, 0.9], [Math.PI * 0.42, 0, 0]), '#f4f2ee', B);   // toe cap
    for (const k of [-1, 1]) put(place(new THREE.CapsuleGeometry(0.008, 0.07, 3, 8).rotateX(Math.PI / 2), V(x + k * 0.066, 0.058, z - 0.01), [1, 1, 1], [0.15, 0, 0]), '#ffffff', B);   // side stripes
    for (let i = 0; i < 3; i++) put(place(new THREE.CapsuleGeometry(0.0055, 0.04, 3, 8).rotateZ(Math.PI / 2), V(x, 0.096 - i * 0.007, z + 0.02 + i * 0.022), [1, 1, 1], [-0.5, 0, 0]), '#ffffff', B);   // laces
    put(place(new THREE.BoxGeometry(0.03, 0.035, 0.012), V(x, 0.1, z - 0.1)), '#f4f2ee', B);   // heel tab
    const cuff = new THREE.CylinderGeometry(0.045, 0.043, 0.05, 20, 1, true); put(place(cuff, V(x, 0.125, z - 0.04)), '#ffffff', B);
    put(place(tor(0.045, 0.006), V(x, 0.136, z - 0.04), undefined, [Math.PI / 2, 0, 0]), '#ffffff', B, 'team');   // team stripe on the sock
  };
  // noodle legs and big round shoes
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const hp = R('thigh' + S), kn = R('shin' + S), an = R('foot' + S);
    limb(hp, kn, 0.04, LC, 'thigh' + S, 'body', LP);
    limb(kn, an.clone().add(V(0, 0.01, 0)), 0.037, LC, 'shin' + S, 'body', LP);
    if (FINE && FINISH < 2) put(place(tor(0.046, 0.016), V(an.x, an.y + 0.075, an.z + 0.01), undefined, [Math.PI / 2, 0, 0]), '#ffffff', 'shin' + S);   // sock cuff
    if (FINISH >= 2) sneaker(an, S, s);
    else ball(0.085, SHOE, 'foot' + S, an.x, 0.05, an.z + 0.055, [1, 0.68, 1.5]);
  }
  if (FINISH >= 2) {
    // shorts: white drawstring with aglets at the front of the waistband, and a contrast cuff round each leg opening
    const wz = zf(0, top) + 0.02;
    for (const k of [-1, 1]) { tube([V(k * 0.02, top - 0.005, wz), V(k * 0.03, top - 0.05, wz + 0.006), V(k * 0.026, top - 0.09, wz + 0.004)], 0.0055, '#ffffff'); ball(0.009, '#d9dde6', 'chest', k * 0.026, top - 0.095, wz + 0.004); }
    put(place(new THREE.SphereGeometry(0.012, 12, 8), V(0, top - 0.004, wz - 0.004)), INK, 'chest');   // eyelet
    for (const [S, s] of [['L', 1], ['R', -1]]) { const hp = R('thigh' + S); put(place(tor(0.058, 0.01), V(hp.x, hp.y - 0.06, hp.z), undefined, [Math.PI / 2, 0, 0]), '#ffffff', 'thigh' + S); }
  }
  const geos = {};
  // Merged INDEXED: shared vertices stay shared. The old merge unrolled every triangle (toNonIndexed), which made a snack's
  // body 5-6x bigger on the graphics chip (15 MB for one character) with no visible difference; on older phones and
  // tablets that alone was enough to run the chip out of memory. Pieces built without an index get a 0..n-1 one.
  const indexed = (g) => { if (!g.index) { const n = g.attributes.position.count, a = n > 65535 ? new Uint32Array(n) : new Uint16Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); } return g; };
  for (const k in out) { if (!out[k].length) continue; geos[k] = mergeGeometries(out[k].map(indexed), false); out[k].forEach((g) => g.dispose()); }
  return geos;
}

/** Put kid `i` on `ch` (a Character): adds its skinned meshes to ch.kid. Returns { setColor, dispose }. */
export function buildToon(ch, i, look = {}) {
  const t = TOONS[((((i | 0) || 0) % TOONS.length) + TOONS.length) % TOONS.length];   // never undefined, even for a bad index
  const key = `${t.id}|${look.top | 0}|${look.shoe | 0}`;   // one cached build per kid × top × shoes actually worn
  let G = _cache.get(key);
  if (!G) { G = build(t, ch.rest, look); G[USERS] = 0; _cache.set(key, G); }
  G[USERS]++; _idle.delete(key);
  // snacks are taller / shorter than the kids: tell portrait framing where the top and the eyes are (kid space)
  if (SNACK[t.id]) { let top = 0; for (const k in G) { G[k].computeBoundingBox(); top = Math.max(top, G[k].boundingBox.max.y); } ch.toonTop = top; ch.toonEyes = KINDS[t.k].ey; }
  else { ch.toonTop = 0; ch.toonEyes = 0; }
  const mats = {
    ...(G.tex ? { tex: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gm, map: snackTexture(t) }) } : {}),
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
        .replace('#include <opaque_fragment>', !RIM_ON ? '#include <opaque_fragment>' : `float iwRim = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
        iwRim = smoothstep(0.52, 0.9, iwRim) * uRim.a;
        outgoingLight = mix(outgoingLight, uRim.rgb * 1.35 + outgoingLight * 0.25, iwRim * 0.75);
        ${FINISH ? `#if NUM_DIR_LIGHTS > 0
        { vec3 iwN2 = normalize(normal), iwV = normalize(vViewPosition), iwH = normalize(directionalLights[0].direction + iwV);
          float iwS = pow(max(dot(iwN2, iwH), 0.0), 36.0);
          outgoingLight += directionalLights[0].color * (smoothstep(0.25, 0.6, iwS) * 0.16 + iwS * 0.08);   // soft satin highlight
          outgoingLight += diffuseColor.rgb * vec3(0.05, 0.035, 0.03) * clamp(-iwN2.y * 0.5 + 0.5, 0.0, 1.0); }  // warm bounce from the sand
        #endif` : ''}
        #include <opaque_fragment>`);
    };
    mats[k].customProgramCacheKey = () => (RIM_ON ? 'toon-wet-rim' : 'toon-wet') + FINISH;
  }
  const meshes = [], lines = [];
  const add = (geo, mat, name, shadow) => {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(ch.skeleton, new THREE.Matrix4());
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.75, 0), 1.3);
    m.castShadow = shadow; m.name = 'toon:' + name; ch.kid.add(m); meshes.push(m); return m;
  };
  for (const k of ['body', 'team', ...(G.tex ? ['tex'] : [])]) {
    const m = add(G[k], mats[k], k, k !== 'team');
    m.onBeforeRender = (r, s, cam) => { // the menu stage is lit much harder than a match: dim the paint there so the colours look the same
      const dim = s.userData.toonLight || 1; if (k === 'team') mats.team.color.copy(teamColor).multiplyScalar(dim); else mats[k].color.setRGB(dim, dim * 0.955, dim * 0.9);   // the same warm light as the stage
      const f = ch.u.uFlash?.value; if (f?.isColor) mats[k].emissive.copy(f); ch._camHook(r, s, cam); };
    lines.push(add(G[k], outlineMaterial(), k + ':line', false));
  }
  return {
    name: t.name,
    // the doodle bodies are thicker than the kid: the water tank sits this much further back (and higher)
    tank: t.k == null ? [[-0.12, 0], [-0.05, 0], [-0.18, 0.07]][TOONS.indexOf(t) % 3] : tankFor(t.k),
    setColor(c) { teamColor.copy(c); mats.team.color.copy(c); setRim(c); },
    // outlines are a few pixels wide: past this distance they cost draws nobody can see
    detail(near) { let top = ch.root; while (top?.parent) top = top.parent; for (const m of lines) m.visible = near || !!top?.userData.toonLight; },
    dispose() { for (const k in mats) mats[k].dispose(); release(key); },
  };
}
