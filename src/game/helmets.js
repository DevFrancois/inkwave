// GUERRILLA: varied rider helmets that hide the face. Each one is a rigid group built around the head centre (kid space);
// Character parents it to the head bone. All glossy hard-surface parts, tinted by the kid's team/accent colours.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HEAD_C } from './character-face.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.15, ...o });
const glass = (c = 0x0a1224) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, metalness: 0.75, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2 });
const glow = (c) => new THREE.MeshBasicMaterial({ color: c });
function mesh(g, m, p, s, r) { const o = new THREE.Mesh(g, m); if (p) o.position.set(...p); if (s) o.scale.set(...s); if (r) o.rotation.set(...r); o.castShadow = true; return o; }
const R = 0.255;
const shell = (m, sy = 1.02, sz = 1.1) => mesh(new THREE.SphereGeometry(R, 40, 28), m, [0, 0, -0.01], [1, sy, sz]);
const visorCap = (m, a = 1.25, h = 0.85, r = R * 1.02) => mesh(new THREE.SphereGeometry(r, 36, 20, Math.PI - a / 2 + Math.PI, a, Math.PI / 2 - h / 2, h), m, [0, 0, -0.01], [1, 1.02, 1.1]);
export const HELMET_KINDS = ['moto', 'racer', 'ears', 'bubble', 'dome'];
/** beach-snack costume hoods, by roster index (toonkid TOON_SETS.playa) */
export const SNACK_HOOD_OF = { 28: 'sandia', 29: 'pina', 30: 'coco', 31: 'helado', 32: 'solecito', 33: 'nube', 34: 'paleta', 35: 'limon',
  // the 12 kids wear beach hoods too (sea friends and fruit; no squid or octopus)
  0: 'tiburon', 1: 'estrella', 2: 'cangrejo', 3: 'fresa', 4: 'tortuga', 5: 'naranja', 6: 'kiwi', 7: 'uva', 8: 'aguacate', 9: 'concha', 10: 'dona', 11: 'mango' };
const SNACK_HOODS = new Set(Object.values(SNACK_HOOD_OF));
// Three.js sphere: phi measured from +x, so the front (+z) is phi = PI/2; theta from the top (PI/2 = equator).
const win = (m, az, th0, th1, r = R * 1.015, sy = 1.0, sz = 1.16) => mesh(new THREE.SphereGeometry(r, 40, 20, Math.PI / 2 - az / 2, az, th0, th1 - th0), m, [0, 0, -0.01], [0.97, sy, sz]);
const egg = (m) => mesh(new THREE.SphereGeometry(R, 44, 30), m, [0, 0, -0.01], [0.97, 1.0, 1.16]);
const screw = (m, sx, y = 0.02, z = 0.07) => mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), m, [sx * R * 0.97, y, z], null, [0, 0, Math.PI / 2]);

// ---- beach-snack hoods (proposal): a soft costume hood shaped like the snack, the kid's own face shows in the opening
let _sd = 7; const rnd = () => ((_sd = (_sd * 16807) % 2147483647) / 2147483647);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; return t; }
const soft = (o) => new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0, ...o });
const softP = (o) => ({ roughness: 0.62, metalness: 0, ...o });
// hood: one sphere down to the neck with an oval face opening (triangles inside the oval are dropped), padded oval rim
const OV = { ph: 0.6, thc: 1.5, thh: 0.49 };   // half-width (rad of phi), centre and half-height (rad of theta) of the face oval
const inOval = (ph, th, k = 1) => (((ph - Math.PI / 2) / (OV.ph * k)) ** 2 + ((th - OV.thc) / (OV.thh * k)) ** 2) < 1;
function hoodShell(mat, r = R * 1.1, sy = 1.05, sz = 1.12) {
  const geo = new THREE.SphereGeometry(r, 64, 40, 0, Math.PI * 2, 0, 2.45).toNonIndexed(), p = geo.attributes.position, uv = geo.attributes.uv, keep = [];
  for (let i = 0; i < p.count; i += 3) {
    let inside = 0; for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k), th = Math.acos(Math.max(-1, Math.min(1, y / r))); let ph = Math.atan2(z, -x); if (ph < 0) ph += Math.PI * 2; if (inOval(ph, th)) inside++; }
    if (inside < 2) keep.push(i);
  }
  const P = new Float32Array(keep.length * 9), U = new Float32Array(keep.length * 6);
  keep.forEach((i, n) => { for (let k = 0; k < 3; k++) { P.set([p.getX(i + k), p.getY(i + k), p.getZ(i + k)], (n * 3 + k) * 3); U.set([uv.getX(i + k), uv.getY(i + k)], (n * 3 + k) * 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.computeVertexNormals();
  // outside: the snack; inside: a soft dark lining, so the hood reads as fabric round the face, not as the snack's skin
  const out = new THREE.Group();
  out.add(mesh(g, new THREE.MeshStandardMaterial({ ...mat, side: THREE.FrontSide }), [0, 0, -0.01], [1, sy, sz]));
  out.add(mesh(g, LINING, [0, 0, -0.01], [0.985, sy * 0.985, sz * 0.985]));
  return out;
}
const LINING = new THREE.MeshStandardMaterial({ color: 0x8a7470, roughness: 0.95, side: THREE.BackSide });
function faceRim(mat, r = R * 1.1, sy = 1.05, sz = 1.12, t = 0.02, k = 1) {
  const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, ph = Math.PI / 2 + Math.cos(a) * OV.ph * k, th = OV.thc + Math.sin(a) * OV.thh * k; pts.push(new THREE.Vector3(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r * sy, Math.sin(ph) * Math.sin(th) * r * sz - 0.01)); }
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, t, 10, true), mat);
}
function snackHood(g, kind) {
  if (kind === 'sandia') {
    const flesh = softP({ map: canvasTex(512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff5b6b'); gr.addColorStop(1, '#e8293f'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1b1215'; for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) { const cx = (i + (r % 2) * 0.5) / 14 * w, cy = h * (0.22 + r * 0.17); x.beginPath(); x.ellipse(cx, cy, 6, 11, 0, 0, 7); x.fill(); } }) });
    g.add(hoodShell(flesh)); g.add(faceRim(soft({ color: 0xd8f7b0 }))); g.add(faceRim(soft({ color: 0x2f9e57 }), R * 1.12, 1.05, 1.12, 0.026, 1.12));
    g.add(mesh(new THREE.TorusGeometry(R * 1.02, 0.035, 10, 40), soft({ color: 0x2f9e57 }), [0, -R * 0.6, -0.04], [1, 1, 1.05], [Math.PI / 2, 0, 0]));   // green rind collar
  } else if (kind === 'pina') {
    const skin = softP({ map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#f2a52a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8661a'; x.lineWidth = 4;
      for (let i = -20; i < 40; i++) { x.beginPath(); x.moveTo(i * 24, 0); x.lineTo(i * 24 + h, h); x.stroke(); x.beginPath(); x.moveTo(i * 24, h); x.lineTo(i * 24 + h, 0); x.stroke(); }
      x.fillStyle = '#7a4a14'; for (let i = 0; i < 40; i++) for (let j = 0; j < 10; j++) { x.beginPath(); x.arc(i * 24 + 12 + (j % 2) * 12, j * 24 + 12, 3, 0, 7); x.fill(); } }) });
    g.add(hoodShell(skin)); g.add(faceRim(soft({ color: 0xffd54a })));
    const leaf = soft({ color: 0x2f9e57, side: THREE.DoubleSide }), leaf2 = soft({ color: 0x5fc35a, side: THREE.DoubleSide });
    for (const [n, len, tilt] of [[6, 0.2, 0.2], [8, 0.15, 0.6]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = new THREE.ConeGeometry(0.035, len, 10); c.translate(0, len / 2, 0); c.scale(1, 1, 0.35); const m = mesh(c, i % 2 ? leaf : leaf2, [0, R * 1.12, -0.01], null, [tilt, a, 0]); m.rotation.order = 'YXZ'; g.add(m); }
  } else if (kind === 'helado') {
    // strawberry scoop: the sauce and its drips are painted on the hood (uv v runs from the crown down to the neck)
    g.add(hoodShell(softP({ roughness: 0.4, map: canvasTex(512, 256, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd3e0'); gr.addColorStop(1, '#ffb3c7'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ff2f62'; x.beginPath(); x.moveTo(0, 0);
      for (let i = 0; i <= 64; i++) { const u = i / 64, d = Math.max(0, Math.sin(u * Math.PI * 9 + 1.3)) ** 6 * (0.12 + 0.1 * Math.sin(u * 37)); x.lineTo(u * w, h * (0.3 + 0.02 * Math.sin(u * 40) + d)); }
      x.lineTo(w, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse((i + 0.3) / 9 * w, h * 0.16, 10, 18, 0, 0, 7); x.fill(); } }) })));
    g.add(faceRim(soft({ color: 0xffe4ec })));
    g.add(mesh(new THREE.SphereGeometry(0.05, 20, 14), soft({ color: 0xe5202f, roughness: 0.2 }), [0, R * 1.22, -0.01]));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, R * 1.26, -0.01), new THREE.Vector3(0.015, R * 1.42, -0.01), new THREE.Vector3(0.05, R * 1.55, -0.01)]), 10, 0.006, 6), soft({ color: 0x2f9e57 })));
    const cs = [0xffd23f, 0x35d6e8, 0x7ed957, 0xffffff, 0x7a3df0].map((c) => soft({ color: c }));
    for (let i = 0; i < 30; i++) { const th = 0.18 + (i * 0.618 % 1) * 0.5, ph = i * 2.4 + 0.2; if (Math.abs(((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI / 2) < 0.7 && th > 0.6) continue;
      const r = R * 1.1 + 0.006; g.add(mesh(new THREE.CapsuleGeometry(0.008, 0.024, 3, 6), cs[i % 5], [-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r * 1.05, Math.sin(ph) * Math.sin(th) * r * 1.12 - 0.01], null, [i, i * 2, 0])); }
  } else if (kind === 'limon') {
    g.add(hoodShell(softP({ map: canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#f2e23e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = rnd() < 0.6 ? 'rgba(190,170,20,0.4)' : 'rgba(255,255,200,0.55)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1 + rnd() * 2, 0, 7); x.fill(); } }) }), R * 1.1, 1.16, 1.12));
    g.add(faceRim(soft({ color: 0xfff7a8 }), R * 1.1, 1.16, 1.12));
    g.add(mesh(new THREE.SphereGeometry(0.035, 14, 10), soft({ color: 0xc9c23a }), [0, R * 1.32, -0.01]));
    g.add(mesh(new THREE.SphereGeometry(0.075, 20, 10), soft({ color: 0x3fae55, side: THREE.DoubleSide }), [0.06, R * 1.34, 0], [1.6, 0.25, 0.75], [0.2, 0.3, -0.6]));
  } else if (kind === 'coco') {
    g.add(hoodShell(softP({ map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#5a3520'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.strokeStyle = rnd() < 0.5 ? 'rgba(30,15,5,0.5)' : 'rgba(180,130,85,0.4)'; x.lineWidth = 2; const px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 8, py + 20 + rnd() * 30); x.stroke(); } }) })));
    g.add(faceRim(soft({ color: 0xfff8ea })));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.06, R * 0.9, -0.02), new THREE.Vector3(0.08, R * 1.5, -0.04), new THREE.Vector3(0.15, R * 1.75, -0.06)]), 20, 0.012, 8), soft({ color: 0xff4fa3 })));
    const um = new THREE.ConeGeometry(0.14, 0.06, 12); g.add(mesh(um, soft({ color: 0x35d6e8 }), [-0.07, R * 1.75, -0.03], null, [0, 0, 0.3]));
  } else if (kind === 'solecito') {
    g.add(hoodShell(softP({ map: canvasTex(256, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe24d'); gr.addColorStop(1, '#ff9a1f'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }) })));
    g.add(faceRim(soft({ color: 0xfff1a0 })));
    const ray = soft({ color: 0xffb02e }), ray2 = soft({ color: 0xff8a2a });
    for (let i = 0; i < 11; i++) { const a = -1.75 + i * 0.35, long = i % 2 === 0, c = new THREE.ConeGeometry(long ? 0.05 : 0.04, long ? 0.13 : 0.09, 12); c.translate(0, R * 1.12 + (long ? 0.065 : 0.045), 0); c.scale(1, 1, 0.5); g.add(mesh(c, long ? ray : ray2, [0, 0, -0.02], null, [0, 0, a])); }
    g.add(mesh(new THREE.TorusGeometry(R * 0.55, 0.018, 8, 30, Math.PI), soft({ color: 0x1a1a22, roughness: 0.2 }), [0, R * 0.98, R * 0.42], [1, 1, 1], [-1.1, 0, 0]));   // shades pushed up on the hood
    for (const sx of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.06, 18, 12), soft({ color: 0x14141c, roughness: 0.15, metalness: 0.3 }), [sx * 0.075, R * 1.08, R * 0.5], [1.2, 0.8, 0.4], [-0.9, 0, 0]));
  } else if (kind === 'paleta') {
    g.add(hoodShell(softP({ map: canvasTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff3d6e'); gr.addColorStop(0.34, '#ff3d6e'); gr.addColorStop(0.42, '#ff8a2a'); gr.addColorStop(0.66, '#ff8a2a'); gr.addColorStop(0.74, '#ffd23f'); gr.addColorStop(1, '#ffd23f'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }) }), R * 1.1, 1.22, 1.08));
    g.add(faceRim(soft({ color: 0xffe0c2 }), R * 1.1, 1.22, 1.08));
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 12), soft({ color: 0xdcb57c }), [0, R * 1.32 + 0.08, -0.01], [1, 1, 0.45]));   // stick
  } else if (kind === 'tiburon') {   // shark: blue-grey back, white belly, dorsal fin, gill slits
    g.add(hoodShell(softP({ map: canvasTex(512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5b7fa6'); gr.addColorStop(0.62, '#7ea2c6'); gr.addColorStop(0.7, '#f2f6fa'); gr.addColorStop(1, '#f2f6fa'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#3e5f82'; x.lineWidth = 5; for (const cx of [0.08, 0.92]) for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(w * cx + (cx < 0.5 ? i * 14 : -i * 14), h * 0.48); x.quadraticCurveTo(w * cx + (cx < 0.5 ? i * 14 + 8 : -i * 14 - 8), h * 0.56, w * cx + (cx < 0.5 ? i * 14 : -i * 14), h * 0.64); x.stroke(); } }) })));
    g.add(faceRim(soft({ color: 0xf2f6fa })));
    const fin = new THREE.ConeGeometry(0.11, 0.2, 3); fin.scale(0.28, 1, 1.25); g.add(mesh(fin, soft({ color: 0x5b7fa6 }), [0, R * 1.12 + 0.07, -0.08], null, [-0.35, 0, 0]));
  } else if (kind === 'estrella') {   // starfish: coral pink with bumps, a five-armed star on the crown
    g.add(hoodShell(softP({ map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#ff8a7a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd0b8'; for (let i = 0; i < 260; i++) { x.beginPath(); x.arc(rnd() * w, rnd() * h, 3 + rnd() * 3, 0, 7); x.fill(); } }) })));
    g.add(faceRim(soft({ color: 0xffd0b8 })));
    const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.05 : 0.13; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const st = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 3 }); st.center();
    g.add(mesh(st, soft({ color: 0xffb347 }), [0.05, R * 1.16, 0.02], null, [-Math.PI / 2 + 0.3, 0, 0.4]));
  } else if (kind === 'cangrejo') {   // crab: red shell, two eye stalks, little claws at the sides
    const red = soft({ color: 0xe84a3c }), wht = soft({ color: 0xffffff }), blk = soft({ color: 0x111111, roughness: 0.3 });
    g.add(hoodShell(softP({ map: canvasTex(256, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff6a4f'); gr.addColorStop(1, '#c9352a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,200,170,0.4)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(rnd() * w, rnd() * h * 0.6, 2 + rnd() * 3, 0, 7); x.fill(); } }) })));
    g.add(faceRim(soft({ color: 0xffb199 })));
    for (const sx of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.12, 8), red, [sx * 0.08, R * 1.1 + 0.05, 0.04], null, [0.2, 0, -sx * 0.25]));
      g.add(mesh(new THREE.SphereGeometry(0.038, 16, 12), wht, [sx * 0.095, R * 1.1 + 0.115, 0.055])); g.add(mesh(new THREE.SphereGeometry(0.018, 12, 8), blk, [sx * 0.095, R * 1.1 + 0.118, 0.088]));
      g.add(mesh(new THREE.SphereGeometry(0.06, 16, 12), red, [sx * R * 1.18, -R * 0.15, 0.02], [1, 0.75, 0.9])); const cl = new THREE.ConeGeometry(0.035, 0.08, 10); g.add(mesh(cl, red, [sx * R * 1.2, -R * 0.15 + 0.06, 0.05], null, [0.3, 0, -sx * 0.4])); }
  } else if (kind === 'fresa') {   // strawberry: red with golden seeds, leafy green crown and a stem
    g.add(hoodShell(softP({ map: canvasTex(512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff3b4e'); gr.addColorStop(1, '#d81e3a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe07a'; for (let r = 0; r < 8; r++) for (let i = 0; i < 22; i++) { x.beginPath(); x.ellipse((i + (r % 2) * 0.5) / 22 * w, (r + 0.6) / 8 * h, 3, 5, 0, 0, 7); x.fill(); } }) })));
    g.add(faceRim(soft({ color: 0xff8f9e })));
    const lf = soft({ color: 0x3fae55, side: THREE.DoubleSide }); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, c = new THREE.ConeGeometry(0.04, 0.12, 8); c.translate(0, 0.06, 0); c.scale(1, 1, 0.3); const m = mesh(c, lf, [0, R * 1.12, -0.01], null, [1.25, a, 0]); m.rotation.order = 'YXZ'; g.add(m); }
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 8), soft({ color: 0x2f8a45 }), [0, R * 1.12 + 0.04, -0.01]));
  } else if (kind === 'tortuga') {   // sea turtle: green shell plates, tan rim
    g.add(hoodShell(softP({ map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#4e9a52'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f6b35'; x.lineWidth = 6; x.fillStyle = '#62b465';
      for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const cx = (i + (r % 2) * 0.5) / 9 * w, cy = (r + 0.5) / 4 * h * 0.8, s = 26; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; k ? x.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s * 0.8) : x.moveTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s * 0.8); } x.closePath(); x.fill(); x.stroke(); } }) })));
    g.add(faceRim(soft({ color: 0xe8d39a })));
    g.add(mesh(new THREE.TorusGeometry(R * 1.0, 0.03, 10, 40), soft({ color: 0xd9c07a }), [0, -R * 0.62, -0.04], [1, 1, 1.05], [Math.PI / 2, 0, 0]));
  } else if (kind === 'naranja') {   // orange: dimpled peel, a leaf and a stem
    g.add(hoodShell(softP({ roughness: 0.5, map: canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#ff9a1f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(210,110,0,0.35)' : 'rgba(255,200,110,0.45)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1 + rnd() * 2, 0, 7); x.fill(); } }) })));
    g.add(faceRim(soft({ color: 0xffd08a })));
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.05, 8), soft({ color: 0x6b4a2a }), [0, R * 1.18, -0.01]));
    g.add(mesh(new THREE.SphereGeometry(0.07, 18, 10), soft({ color: 0x3fae55, side: THREE.DoubleSide }), [0.06, R * 1.22, 0], [1.6, 0.22, 0.75], [0.2, 0.3, -0.5]));
  } else if (kind === 'kiwi') {   // kiwi: fuzzy brown skin, green flesh rim with a ring of seeds
    g.add(hoodShell(softP({ roughness: 0.95, map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#8a6238'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { x.strokeStyle = rnd() < 0.5 ? 'rgba(70,45,20,0.45)' : 'rgba(190,150,100,0.4)'; x.lineWidth = 1.5; const px = rnd() * w, py = rnd() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (rnd() - 0.5) * 6, py + 6); x.stroke(); } }) })));
    g.add(faceRim(soft({ color: 0x9fd94a }), R * 1.1, 1.05, 1.12, 0.03)); g.add(faceRim(soft({ color: 0x1b1b10 }), R * 1.105, 1.05, 1.12, 0.009, 0.93));
  } else if (kind === 'uva') {   // grapes: a cluster of shiny purple grapes over the hood, stem and leaf
    const pur = soft({ color: 0x7a3fb8, roughness: 0.25 }), pur2 = soft({ color: 0x9455d1, roughness: 0.25 });
    g.add(hoodShell(softP({ color: 0x6a34a0, roughness: 0.4 }))); g.add(faceRim(soft({ color: 0xc9a6f0 })));
    for (let i = 0; i < 34; i++) { const th = 0.15 + (i * 0.618 % 1) * 1.7, ph = i * 2.4; const p = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)]; if (p[2] > 0.25 && th > 0.75) continue; const r = R * 1.1; g.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), i % 3 ? pur : pur2, [p[0] * r, p[1] * r * 1.05, p[2] * r * 1.12 - 0.01])); }
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.07, 8), soft({ color: 0x6b4a2a }), [0, R * 1.2, -0.01]));
    g.add(mesh(new THREE.SphereGeometry(0.08, 18, 10), soft({ color: 0x3fae55, side: THREE.DoubleSide }), [0.07, R * 1.22, -0.02], [1.6, 0.22, 0.9], [0.15, 0.4, -0.45]));
  } else if (kind === 'aguacate') {   // avocado: bumpy dark-green skin, pale green flesh rim
    g.add(hoodShell(softP({ roughness: 0.7, map: canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#2f5a25'; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(20,40,15,0.5)' : 'rgba(90,130,60,0.4)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1.5 + rnd() * 2.5, 0, 7); x.fill(); } }) }), R * 1.1, 1.14, 1.12));
    g.add(faceRim(soft({ color: 0xd7ec8f }), R * 1.1, 1.14, 1.12, 0.032)); g.add(faceRim(soft({ color: 0xa9cf5a }), R * 1.1, 1.14, 1.12, 0.012, 1.1));
  } else if (kind === 'concha') {   // scallop shell: pink ridges fanning from the crown, wavy ribbed rim
    g.add(hoodShell(softP({ roughness: 0.45, map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#ffc2b0'; x.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { const cx = (i + 0.5) / 18 * w; const gr = x.createLinearGradient(cx - 14, 0, cx + 14, 0); gr.addColorStop(0, 'rgba(230,120,110,0)'); gr.addColorStop(0.5, 'rgba(230,120,110,0.55)'); gr.addColorStop(1, 'rgba(230,120,110,0)'); x.fillStyle = gr; x.fillRect(cx - 14, 0, 28, h); } }) })));
    g.add(faceRim(soft({ color: 0xfff0e6 })));
    const rib = soft({ color: 0xf29a8c }); for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; g.add(mesh(new THREE.TorusGeometry(R * 1.12, 0.012, 6, 30, Math.PI * 0.5), rib, [0, 0, -0.01], [1, 1.05, 1.12], [0, -Math.PI / 2 + a * 0.3, Math.PI / 2 - 0.0 + a])); }
  } else if (kind === 'dona') {   // doughnut: golden dough, chocolate icing with drips and sprinkles
    g.add(hoodShell(softP({ roughness: 0.45, map: canvasTex(512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2c27a'); gr.addColorStop(1, '#d9984a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#6b3a22'; x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 64; i++) { const u = i / 64, d = Math.max(0, Math.sin(u * Math.PI * 8 + 0.7)) ** 6 * 0.14; x.lineTo(u * w, h * (0.34 + 0.02 * Math.sin(u * 33) + d)); } x.lineTo(w, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse((i + 0.4) / 8 * w, h * 0.14, 10, 16, 0, 0, 7); x.fill(); } }) })));
    g.add(faceRim(soft({ color: 0xf7d9a0 })));
    const cs = [0xff4fa3, 0xffd23f, 0x35d6e8, 0xffffff, 0x7ed957].map((c) => soft({ color: c }));
    for (let i = 0; i < 30; i++) { const th = 0.15 + (i * 0.618 % 1) * 0.55, ph = i * 2.4 + 0.5; if (Math.abs(((ph % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI / 2) < 0.7 && th > 0.6) continue;
      const r = R * 1.1 + 0.006; g.add(mesh(new THREE.CapsuleGeometry(0.008, 0.024, 3, 6), cs[i % 5], [-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r * 1.05, Math.sin(ph) * Math.sin(th) * r * 1.12 - 0.01], null, [i, i * 2, 0])); }
  } else if (kind === 'mango') {   // mango: sunset gradient from green-yellow to red, a long leaf
    g.add(hoodShell(softP({ roughness: 0.4, map: canvasTex(512, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff4d3a'); gr.addColorStop(0.45, '#ffb02e'); gr.addColorStop(1, '#c8d84a'); x.fillStyle = gr; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(255,240,180,0.35)'; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1 + rnd(), 0, 7); x.fill(); } }) }), R * 1.1, 1.12, 1.15));
    g.add(faceRim(soft({ color: 0xffe08a }), R * 1.1, 1.12, 1.15));
    g.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.05, 8), soft({ color: 0x6b4a2a }), [0, R * 1.24, -0.01]));
    g.add(mesh(new THREE.SphereGeometry(0.08, 18, 10), soft({ color: 0x2f9e57, side: THREE.DoubleSide }), [0.08, R * 1.27, -0.02], [2.0, 0.2, 0.7], [0.1, 0.5, -0.35]));
  } else if (kind === 'nube') {
    const wht = soft({ color: 0xf8fbff, roughness: 0.85 });
    g.add(hoodShell(softP({ roughness: 0.85, map: canvasTex(64, 256, (x, w, hh) => { const gr = x.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#f2f8ff'); gr.addColorStop(1, '#b9d9ff'); x.fillStyle = gr; x.fillRect(0, 0, w, hh); }) }))); g.add(faceRim(soft({ color: 0xcfe6ff })));
    for (const [x, y, z, r] of [[0, 1.12, -0.03, 0.12], [-0.13, 1.0, 0, 0.1], [0.13, 1.02, -0.01, 0.1], [-0.22, 0.75, -0.03, 0.09], [0.22, 0.75, -0.03, 0.09], [0, 0.95, -0.18, 0.12]]) g.add(mesh(new THREE.SphereGeometry(r, 22, 14), wht, [x, y * R, z]));
  }
}


/** Bake a hood group into one mesh per material (5-6 draws instead of up to 50 for sprinkles, seeds and leaves). */
function mergeByMaterial(g) {
  const by = new Map(); g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  g.traverse((o) => { if (!o.isMesh) return; const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()); geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(geo); });
  for (const c of [...g.children]) g.remove(c);
  for (const [m, list] of by) { const mg = mergeGeometries(list, false); list.forEach((x) => x.dispose()); const o = new THREE.Mesh(mg, m); o.castShadow = true; g.add(o); }
}

const _hoodCache = new Map();   // one build per snack (canvas textures + merged meshes); kids share it through clone()
export function buildHelmet(kind, c1 = 0x2f86ff, c2 = 0xffd23c) {
  if (SNACK_HOODS.has(kind) && _hoodCache.has(kind)) return _hoodCache.get(kind).clone();
  const g = new THREE.Group(); g.name = 'helmet:' + kind;
  const body = std(c1), acc = std(c2), dk = std(0x10142a, { roughness: 0.5 });
  if (kind === 'moto') {          // full-face: egg shell, big curved visor, chin bar with vents, side pivots, rear spoiler
    g.add(egg(body));
    g.add(win(glass(0x0b1a33), 1.9, 1.12, 1.62));
    g.add(mesh(new THREE.SphereGeometry(0.16, 28, 18), body, [0, -0.115, 0.14], [1.0, 0.62, 0.95]));            // chin bar
    g.add(mesh(new THREE.BoxGeometry(0.1, 0.02, 0.03), dk, [0, -0.135, 0.285]));                                  // chin vent
    g.add(mesh(new THREE.BoxGeometry(0.05, 0.012, 0.42), acc, [0, R * 1.0, -0.02]));                              // racing stripe
    for (const sx of [-1, 1]) g.add(screw(acc, sx));
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.025, 0.08), body, [0, 0.03, -0.3], null, [-0.35, 0, 0]));             // rear spoiler
  } else if (kind === 'racer') {   // aggressive: wide tinted visor, dorsal fin, side intakes
    g.add(egg(body));
    g.add(win(glass(0x1a0b30), 2.1, 1.2, 1.58));
    g.add(mesh(new THREE.SphereGeometry(0.15, 28, 18), body, [0, -0.1, 0.15], [1.0, 0.55, 0.95]));
    g.add(mesh(new THREE.BoxGeometry(0.03, 0.1, 0.34), acc, [0, R * 0.96, -0.03], null, [0.22, 0, 0]));
    for (const sx of [-1, 1]) { g.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.12), dk, [sx * R * 0.94, -0.03, 0.04])); g.add(screw(dk, sx)); }
  } else if (kind === 'ears') {    // friendly: dark shield with glowing eye-slits and round ears
    g.add(egg(body));
    g.add(win(glass(0x0a0e22), 1.7, 1.15, 1.62));
    for (const sx of [-1, 1]) {
      g.add(mesh(new THREE.BoxGeometry(0.045, 0.02, 0.012), glow(c2), [sx * 0.065, 0.03, R * 1.16 - 0.015]));
      g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 20), body, [sx * 0.16, R * 0.86, -0.02], null, [0, 0, sx * 0.9 + Math.PI / 2]));
      g.add(mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.045, 20), acc, [sx * 0.162, R * 0.865, -0.02], null, [0, 0, sx * 0.9 + Math.PI / 2]));
    }
  } else if (kind === 'bubble') {  // retro open helmet with a big dark bubble visor and a front brim
    g.add(mesh(new THREE.SphereGeometry(R, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.62), body, [0, 0.02, -0.01], [0.97, 1.0, 1.14]));
    g.add(win(glass(0x0b1630), 2.5, 1.0, 1.9, R * 1.02, 0.96, 1.16));
    g.add(mesh(new THREE.TorusGeometry(R * 0.99, 0.014, 8, 48, Math.PI), acc, [0, 0.0, 0.0], [0.97, 1, 1.16], [Math.PI / 2, 0, Math.PI / 2 * 0 + 0]));
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.012, 0.08), body, [0, 0.075, R * 1.12]));
  } else if (!SNACK_HOODS.has(kind)) {   // dome: tinted full bubble on a collar ring
    g.add(mesh(new THREE.SphereGeometry(R * 1.04, 40, 28), glass(0x0e1c3a), [0, 0.0, 0.0], [0.98, 1.0, 1.04]));
    g.add(mesh(new THREE.TorusGeometry(R * 0.86, 0.026, 12, 48), acc, [0, -R * 0.66, 0.0], null, [Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.SphereGeometry(0.035, 14, 10), glow(c2), [0, R * 1.04, 0]));
  }
  if (SNACK_HOODS.has(kind)) { snackHood(g, kind); mergeByMaterial(g); }
  g.scale.setScalar(0.8); g.position.copy(HEAD_C); g.position.y -= 0.03; g.position.z += 0.005;
  if (SNACK_HOODS.has(kind)) { _hoodCache.set(kind, g); return g.clone(); }
  return g;
}
