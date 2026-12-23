// Pre-rigged kid (Mixamo-style 52-bone skeleton from an image-to-3D + auto-rig tool): the mesh keeps its own skin weights,
// which are folded onto this game's rig (fingers → hand, toes → foot, ...). The T-pose is swung into the rig's arms-down rest
// pose with the same weights, then the whole mesh is scaled so its hips/shoulders land on the rig's joints.
import * as THREE from 'three';
import { BONE_INDEX } from './character-geo.js';

const cache = new Map();
const b64 = (s, T) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); };

const jsonCache = new Map(), texCache = new Map();
export function loadRiggedKid(url, texUrl) {
  const key = url + '|' + texUrl;
  if (!cache.has(key)) {
    if (!jsonCache.has(url)) jsonCache.set(url, fetch(url).then((r) => r.json()));
    if (!texCache.has(texUrl)) texCache.set(texUrl, new THREE.TextureLoader().loadAsync(texUrl));
    cache.set(key, Promise.all([jsonCache.get(url), texCache.get(texUrl)]).then(([j, tex]) => {
      if (j.flipY === false) tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      return { face: j.face, bones: j.bones, n: j.verts, pos: b64(j.pos, Float32Array), nrm: b64(j.nrm, Float32Array), uv: b64(j.uv || j.uvb, Float32Array), si: b64(j.si, Uint16Array), sw: b64(j.sw, Float32Array), tex };
    }));
  }
  return cache.get(key);
}

function gameBone(name) {
  const side = name.startsWith('Left') ? 'L' : name.startsWith('Right') ? 'R' : '', n = name.replace(/^(Left|Right)/, '');
  if (n === 'Hips') return 'hips'; if (n === 'Spine' || n === 'Spine1') return 'spine'; if (n === 'Spine2') return 'chest';
  if (n === 'Neck') return 'neck'; if (n === 'Head') return 'head'; if (n === 'Shoulder') return 'clav' + side;
  if (n === 'Arm') return 'uArm' + side; if (n === 'ForeArm') return 'fArm' + side; if (n.startsWith('Hand')) return 'hand' + side;
  if (n === 'UpLeg') return 'thigh' + side; if (n === 'Leg') return 'shin' + side; if (n === 'Foot' || n === 'ToeBase') return 'foot' + side;
  return 'hips';
}

/** → SkinnedMesh (unbound) in the rig's rest space. */
export function buildRiggedKid(kid, opts = {}) {
  const n = kid.n, B = kid.bones, names = []; for (const k in B) names[B[k][0]] = k;
  const s = opts.scale ?? 0.622 / B.LeftUpLeg[2], hz = B.Hips[3];
  const P = new Float32Array(kid.pos), N = new Float32Array(kid.nrm);
  const armW = (name, side) => (name.startsWith(side === 1 ? 'Left' : 'Right') && /(Arm|ForeArm|Hand)/.test(name) && !/Shoulder/.test(name));
  for (const side of [1, -1]) {
    const piv = B[side === 1 ? 'LeftArm' : 'RightArm'], hnd = B[side === 1 ? 'LeftHand' : 'RightHand'];
    const dep = Math.atan2(piv[2] - hnd[2], (hnd[1] - piv[1]) * side), ang = opts.armAngle != null ? opts.armAngle * Math.PI / 180 : Math.max(0, Math.PI / 2 - dep - 0.07), isArm = names.map((nm) => armW(nm, side));
    for (let i = 0; i < n; i++) {
      let w = 0; for (let j = 0; j < 4; j++) if (isArm[kid.si[4 * i + j]]) w += kid.sw[4 * i + j];
      if (w <= 0) continue;
      const a = ang * Math.min(1, w), c = Math.cos(a), sn = Math.sin(a);
      const dx = (P[3 * i] - piv[1]) * side, dy = P[3 * i + 1] - piv[2];
      P[3 * i] = piv[1] + side * (dx * c + dy * sn); P[3 * i + 1] = piv[2] + (-dx * sn + dy * c);
      const nx = N[3 * i] * side, ny = N[3 * i + 1];
      N[3 * i] = side * (nx * c + ny * sn); N[3 * i + 1] = -nx * sn + ny * c;
    }
  }
  // Straighten the splayed legs so each leg's joints line up with the rig's (bones rotate about the rig's joints, not the mesh's)
  const tgt = [[0.622, 0.078], [0.347, 0.081], [0.085, 0.084], [0, 0.086]];
  for (const side of [1, -1]) {
    const nm = side === 1 ? 'Left' : 'Right', J = [B[nm + 'UpLeg'], B[nm + 'Leg'], B[nm + 'Foot'], B[nm + 'ToeBase']];
    const ys = J.map((j) => j[2]), xs = J.map((j) => Math.abs(j[1])), ty = tgt.map((t) => t[0] / s), tx = tgt.map((t) => t[1] / s);
    const interp = (Y, ya, xa) => { if (Y >= ya[0]) return xa[0]; for (let k = 0; k < 3; k++) if (Y >= ya[k + 1]) { const t = (Y - ya[k + 1]) / (ya[k] - ya[k + 1]); return xa[k + 1] + t * (xa[k] - xa[k + 1]); } return xa[3]; };
    const isLeg = names.map((x) => x.startsWith(nm) && /(UpLeg|Leg|Foot|Toe)/.test(x));
    for (let i = 0; i < n; i++) {
      let w = 0; for (let j = 0; j < 4; j++) if (isLeg[kid.si[4 * i + j]]) w += kid.sw[4 * i + j];
      if (w <= 0) continue;
      const Y = P[3 * i + 1], d = interp(Y, ty, tx) - interp(Y, ys, xs);
      P[3 * i] += side * d * Math.min(1, w);
    }
  }
  for (let i = 0; i < n; i++) { P[3 * i] *= s; P[3 * i + 1] *= s; P[3 * i + 2] = (P[3 * i + 2] - hz) * s; }
  const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), gb = names.map((nm) => BONE_INDEX[gameBone(nm)]);
  for (let i = 0; i < n; i++) {
    const acc = new Map();
    for (let j = 0; j < 4; j++) { const w = kid.sw[4 * i + j]; if (w > 0) { const g = gb[kid.si[4 * i + j]]; acc.set(g, (acc.get(g) || 0) + w); } }
    let sum = 0; for (const w of acc.values()) sum += w; let j = 0;
    for (const [g, w] of acc) { SI[4 * i + j] = g; SW[4 * i + j] = w / (sum || 1); j++; }
  }
  // Rigid shoes: everything at/below the ankle belongs 100 % to its foot bone (so the shoe can never stretch or fold between
  // shin and foot); a short band above blends smoothly into the leg. Only the foot bone's rotation moves the shoe.
  {
    const FL = BONE_INDEX.footL, FR = BONE_INDEX.footR, Y0 = 0.115, Y1 = 0.17;
    for (let i = 0; i < n; i++) {
      const y = P[3 * i + 1]; if (y > Y1) continue;
      const fb = P[3 * i] >= 0 ? FL : FR, t = Math.min(1, (Y1 - y) / (Y1 - Y0));
      if (t >= 1) { SI[4 * i] = fb; SW[4 * i] = 1; for (let j = 1; j < 4; j++) { SI[4 * i + j] = 0; SW[4 * i + j] = 0; } continue; }
      let slot = -1, low = 0, lw = 9;
      for (let j = 0; j < 4; j++) { SW[4 * i + j] *= 1 - t; if (SI[4 * i + j] === fb && SW[4 * i + j] > 0) slot = j; if (SW[4 * i + j] < lw) { lw = SW[4 * i + j]; low = j; } }
      if (slot < 0) { slot = low; SI[4 * i + slot] = fb; SW[4 * i + slot] = 0; }
      SW[4 * i + slot] += t;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(kid.uv, 2));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
  const mat = new THREE.MeshStandardMaterial({ map: kid.tex, roughness: 0.72, metalness: 0, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: kid.tex, emissiveIntensity: 0.28 });
  return new THREE.SkinnedMesh(geo, mat);
}

// Cartoon look: stepped toon shading + rim light on the kid's own texture, and an inverted-hull ink outline (same skeleton).
let _ramp = null;
function ramp() {
  if (_ramp) return _ramp;
  const d = new Uint8Array([150, 190, 230, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return (_ramp = t);
}
export function toonify(sm, pal = { top: 0x2f86ff, bottom: 0xff7a3c, hat: 0xffd23c, rim: 0x7fd0ff }, th = 0.0065) {
  const rim = pal.rim;
  const m = new THREE.MeshToonMaterial({ map: sm.material.map, gradientMap: ramp(), side: THREE.DoubleSide, emissive: 0x223355, emissiveMap: sm.material.map, emissiveIntensity: 0.36 });
  m.onBeforeCompile = (s) => {
    s.uniforms.rimC = { value: new THREE.Color(rim) };
    s.uniforms.cTop = { value: new THREE.Color(pal.top) }; s.uniforms.cBot = { value: new THREE.Color(pal.bottom) }; s.uniforms.cHat = { value: new THREE.Color(pal.hat) };
    s.vertexShader = 'varying float vOY; varying float vOX;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOY = position.y; vOX = position.x;');
    s.fragmentShader = 'uniform vec3 rimC, cTop, cBot, cHat; varying float vOY; varying float vOX;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{ float lum = dot(diffuseColor.rgb, vec3(0.3,0.59,0.11)); float mk = (1.0 - smoothstep(0.10, 0.26, lum)); vec3 c0 = diffuseColor.rgb; bool grn = c0.g > c0.r * 1.12 && c0.g > c0.b * 1.05; vec3 t = vOY > 1.33 ? cHat : (grn ? cBot : cTop); float sh = (vOY < 0.1 && lum > 0.45) ? 1.0 : 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, t * (0.75 + lum * 2.5), mk); diffuseColor.rgb = mix(diffuseColor.rgb, cHat * (0.7 + lum * 0.5), sh * 0.85); }').replace('#include <opaque_fragment>',
      'float fr = pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 2.6); outgoingLight += rimC * smoothstep(0.35, 0.8, fr) * 0.75;\n#include <opaque_fragment>');
  };
  sm.material = m;
  if (!th) return null;   // low quality: toon colours and rim only, no second (outline) pass
  const om = new THREE.MeshBasicMaterial({ color: 0x0b1030, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 });
  om.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\nfloat od = length((modelViewMatrix * vec4(transformed, 1.0)).xyz); transformed += normalize(objectNormal) * ' + th.toFixed(4) + ' * clamp(od * 0.4, 0.9, 3.5) * step(od, 16.0);'); };
  const o = new THREE.SkinnedMesh(sm.geometry, om); o.name = 'rigged_outline'; return o;
}
