// Human-looking stylised faces for the pre-rigged kids: almond eyes with iris and lids, tapered brows,
// shaded nose and lips, drawn on small planes parented to the head bone (the model's painted face is erased).
import * as THREE from 'three';

export const FACES = ['happy', 'cool', 'wow', 'wink', 'grumpy', 'sleepy'];
const css = (c, a = 1) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;
const cache = new Map();
function ctex(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache.set(key, t); return t;
}
let SURF = null;   // (x, y) → front-most skin z of the head mesh (or null); set by buildFace so planes hug the skin
function plane(tex, w, h, x, y, z, rz = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  if (SURF) {   // glue to the skin: a subdivided plane whose every vertex sits on the head mesh, so it bends round the cheek
    const zc = SURF(x, y);
    if (zc != null) {
      const g = new THREE.PlaneGeometry(w, h, 10, 5), P = g.attributes.position; let last = zc;
      for (let i = 0; i < P.count; i++) { const zv = SURF(x + P.getX(i), y + P.getY(i)); if (zv != null) last = zv; P.setZ(i, (zv ?? last) - zc + 0.0025); }
      g.computeVertexNormals(); m.geometry.dispose(); m.geometry = g;
      m.position.set(x, y, zc); m.rotation.z = rz; m.renderOrder = 5; return m;
    }
  }
  m.position.set(x, y, z); m.rotation.z = rz; m.renderOrder = 5; return m;
}
// almond eye path, canvas 256x128, inner corner toward the nose (side: -1 left eye, +1 right eye)
function almond(g, side, open, tilt) {
  const ix = 128 - side * 104, ox = 128 + side * 104, iy = 70 + tilt, oy = 62 - tilt;
  g.beginPath(); g.moveTo(ix, iy);
  g.bezierCurveTo(ix + side * 40, iy - open * 1.0, ox - side * 56, oy - open * 1.15, ox, oy);
  g.bezierCurveTo(ox - side * 50, oy + open * 0.55, ix + side * 50, iy + open * 0.7, ix, iy); g.closePath();
}
function eyeTex(type, iris, side, lid) {
  return ctex(`eye|${type}|${iris}|${side}|${lid}`, 256, 128, (g) => {
    const lash = '#1c1618';
    if (type === 'wink' && side > 0) { // closed, relaxed
      g.strokeStyle = lash; g.lineWidth = 11; almond(g, side, 0, 0); g.beginPath(); g.moveTo(24, 66); g.quadraticCurveTo(128, 104, 232, 60); g.stroke();
      g.lineWidth = 6; g.strokeStyle = 'rgba(40,20,20,.5)'; g.beginPath(); g.moveTo(40, 46); g.quadraticCurveTo(128, 24, 222, 42); g.stroke(); return;
    }
    const open = type === 'wow' ? 78 : type === 'sleepy' ? 34 : type === 'grumpy' ? 50 : 62, tilt = type === 'grumpy' ? side * 5 : type === 'happy' ? -side * 2 : 0;
    g.save(); almond(g, side, open, tilt); g.clip();
    g.fillStyle = '#f2eeea'; g.fillRect(0, 0, 256, 128);
    const sh = g.createLinearGradient(0, 0, 0, 128); sh.addColorStop(0, 'rgba(60,40,40,.35)'); sh.addColorStop(0.4, 'rgba(60,40,40,0)'); g.fillStyle = sh; g.fillRect(0, 0, 256, 128);
    const cx = 128 - side * 4, cy = 66, r = type === 'wow' ? 40 : 46;
    const gr = g.createRadialGradient(cx, cy, r * 0.25, cx, cy, r); gr.addColorStop(0, css(iris)); gr.addColorStop(0.75, css(iris)); gr.addColorStop(1, '#14100f');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#0a0808'; g.beginPath(); g.arc(cx, cy, r * 0.42, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(cx + r * 0.32, cy - r * 0.32, r * 0.2, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(cx - r * 0.3, cy + r * 0.35, r * 0.1, 0, 7); g.fill();
    if (type === 'sleepy' || lid) { g.fillStyle = 'rgba(200,150,120,.0)'; }
    g.restore();
    // lids
    g.strokeStyle = lash; g.lineWidth = 13; g.beginPath();
    const ix = 128 - side * 104, ox = 128 + side * 104, iy = 70 + tilt, oy = 62 - tilt;
    g.moveTo(ix, iy); g.bezierCurveTo(ix + side * 40, iy - open * 1.0, ox - side * 56, oy - open * 1.15, ox, oy); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(ox - side * 4, oy); g.lineTo(ox + side * 14, oy - 9); g.stroke(); // outer lash flick
    g.strokeStyle = 'rgba(70,40,35,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(ix + side * 50, iy - open * 1.25); g.bezierCurveTo(ix + side * 80, iy - open * 1.45, ox - side * 70, oy - open * 1.5, ox - side * 14, oy - open * 0.7); g.stroke(); // crease
    g.strokeStyle = 'rgba(70,40,35,.4)'; g.lineWidth = 5; g.beginPath(); g.moveTo(ix + side * 44, iy + open * 0.55); g.bezierCurveTo(ix + side * 90, iy + open * 0.75, ox - side * 70, oy + open * 0.6, ox - side * 22, oy + open * 0.25); g.stroke(); // lower lid
  });
}
function browTex(type, col, side) {
  return ctex(`brow|${type}|${col}|${side}`, 256, 96, (g) => {
    const inner = { grumpy: 70, cool: 46, wow: 26, sleepy: 54, happy: 40, wink: 40 }[type] ?? 44, outer = { grumpy: 52, cool: 52, wow: 34, sleepy: 58, happy: 36, wink: 36 }[type] ?? 44;
    const ix = 128 - side * 112, ox = 128 + side * 112, peak = 128 + side * 30;
    g.fillStyle = css(col, 0.95); g.beginPath(); g.moveTo(ix, inner); g.quadraticCurveTo(peak, Math.min(inner, outer) - 26, ox, outer + 6);
    g.quadraticCurveTo(peak, Math.min(inner, outer) - 6, ix, inner + 20); g.closePath(); g.fill();
  });
}
function mouthTex(type, lip, tooth) {
  return ctex(`mouth|${type}|${lip}|${tooth}`, 256, 128, (g) => {
    const dark = '#3a1618', top = css(lip), bot = css(lip, 0.82);
    const line = (a, b, c, d, e, f) => { g.strokeStyle = dark; g.lineWidth = 7; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); };
    const lips = (cx, w, up, lo, curve) => { // closed lips shape
      g.fillStyle = top; g.beginPath(); g.moveTo(cx - w, 62 - curve); g.quadraticCurveTo(cx - w * 0.35, 62 - up - curve * 0.2, cx, 60 - up * 0.5); g.quadraticCurveTo(cx + w * 0.35, 62 - up - curve * 0.2, cx + w, 62 - curve); g.quadraticCurveTo(cx, 64, cx - w, 62 - curve); g.fill();
      g.fillStyle = bot; g.beginPath(); g.moveTo(cx - w, 62 - curve); g.quadraticCurveTo(cx, 64 + lo * 0.4, cx + w, 62 - curve); g.quadraticCurveTo(cx, 64 + lo * 1.4, cx - w, 62 - curve); g.fill();
      line(cx - w, 62 - curve, cx, 68 + curve * 0.3, cx + w, 62 - curve);
    };
    if (type === 'happy') { lips(128, 78, 16, 22, -8); g.fillStyle = 'rgba(255,255,255,.0)'; }
    else if (type === 'wow') { g.fillStyle = '#4a1a22'; g.beginPath(); g.ellipse(128, 64, 36, 32, 0, 0, 7); g.fill(); g.strokeStyle = top; g.lineWidth = 9; g.stroke(); }
    else if (type === 'cool') { lips(128, 72, 14, 18, 2); g.strokeStyle = 'rgba(60,30,30,.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(206, 56); g.quadraticCurveTo(214, 50, 218, 42); g.stroke(); }
    else if (type === 'wink') { g.fillStyle = '#4a1a22'; g.beginPath(); g.moveTo(46, 50); g.quadraticCurveTo(128, 56, 210, 50); g.quadraticCurveTo(190, 112, 128, 112); g.quadraticCurveTo(66, 112, 46, 50); g.fill(); g.save(); g.clip(); g.fillStyle = '#f4f0ec'; g.fillRect(40, 44, 180, 22); g.fillStyle = '#c4505e'; g.beginPath(); g.ellipse(128, 112, 46, 22, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = top; g.lineWidth = 9; g.beginPath(); g.moveTo(46, 50); g.quadraticCurveTo(128, 56, 210, 50); g.stroke(); line(46, 50, 128, 150, 210, 50); }
    else if (type === 'grumpy') { lips(128, 66, 10, 16, 8); }
    else { lips(128, 62, 12, 18, 0); }
    if (tooth && type !== 'wink' && type !== 'wow') { g.fillStyle = '#f4f0ec'; g.fillRect(118, 64, 22, 20); g.strokeStyle = dark; g.lineWidth = 4; g.strokeRect(118, 64, 22, 20); }
  });
}
const noseTex = (col) => ctex('nose|' + col, 128, 160, (g) => {
  g.strokeStyle = 'rgba(60,30,20,.30)'; g.lineWidth = 9; g.beginPath(); g.moveTo(44, 10); g.quadraticCurveTo(38, 70, 30, 108); g.stroke(); g.beginPath(); g.moveTo(84, 10); g.quadraticCurveTo(90, 70, 98, 108); g.stroke();
  g.fillStyle = css(col, 0.35); g.beginPath(); g.ellipse(64, 108, 38, 24, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(40,16,12,.7)'; g.beginPath(); g.ellipse(46, 122, 9, 6, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(82, 122, 9, 6, -0.4, 0, 7); g.fill();
  g.strokeStyle = 'rgba(50,25,18,.45)'; g.lineWidth = 6; g.beginPath(); g.moveTo(26, 112); g.quadraticCurveTo(64, 134, 102, 112); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(64, 70, 10, 30, 0, 0, 7); g.fill();
});
const freckTex = ctex('freck', 128, 64, (g) => { g.fillStyle = 'rgba(140,76,40,.55)'; for (const [x, y, r] of [[22, 20, 4], [50, 34, 4], [78, 16, 3], [104, 36, 4], [64, 50, 3], [34, 48, 3], [92, 52, 3]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const blushTex = ctex('blush2', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(225,110,100,.32)'); gr.addColorStop(1, 'rgba(225,110,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const glassTex = ctex('glass2', 256, 192, (g) => { g.strokeStyle = '#1b1a22'; g.lineWidth = 12; g.beginPath(); g.roundRect(14, 14, 228, 164, 58); g.stroke(); g.fillStyle = 'rgba(200,230,255,.12)'; g.beginPath(); g.roundRect(14, 14, 228, 164, 58); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 7; g.beginPath(); g.moveTo(54, 40); g.lineTo(100, 36); g.stroke(); });
const bridgeTex = ctex('bridge2', 64, 32, (g) => { g.strokeStyle = '#1b1a22'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 22); g.quadraticCurveTo(32, 2, 64, 22); g.stroke(); });

/** a = anchors from the model json {y,x,z,my,mz,u}; spec = {type, iris, brow, lip, glasses, freckles, blush, tooth}. Group in rig space. */
export function buildFace(a, spec = {}, surf = null) {
  SURF = surf;
  const g = new THREE.Group(), u = a.u || 1, t = spec.type || 'happy', iris = spec.iris ?? 0x4a2f1e, bc = spec.brow ?? 0x2a1c16, lip = spec.lip ?? 0xb2605c;
  const EW = 0.05 * u, EH = EW / 2, ez = a.z + 0.016;
  for (const sd of [-1, 1]) {
    const x = sd * a.x * 0.92;
    g.add(plane(eyeTex(t, iris, sd, 0), EW, EH, x, a.y, ez));
    g.add(plane(browTex(t, bc, sd), EW * 1.15, EW * 0.43, x, a.y + EH * 0.95, ez + 0.004));
    if (spec.blush) g.add(plane(blushTex, 0.045 * u, 0.045 * u, x - sd * 0.004, a.y - 0.034 * u, a.z + 0.006));
    if (spec.freckles) g.add(plane(freckTex, 0.034 * u, 0.017 * u, x + sd * 0.004, a.y - 0.026 * u, a.z + 0.01));
    if (spec.glasses) g.add(plane(glassTex, EW * 1.5, EW * 1.5 * 0.75, x, a.y + 0.002, ez + 0.012));
  }
  if (spec.glasses) g.add(plane(bridgeTex, a.x * 0.5, 0.01, 0, a.y + 0.006, ez + 0.012));
  g.add(plane(noseTex(spec.noseCol ?? 0xa4704c), 0.026 * u, 0.032 * u, 0, a.y - 0.032 * u, a.z + 0.02));
  g.add(plane(mouthTex(t, lip, spec.tooth), 0.07 * u, 0.035 * u, 0, a.my, a.mz + 0.01));
  SURF = null;
  return g;
}

/** Front-most skin z over (x, y) for a skinned/plain mesh geometry in rig space (head region only; triangle soup or indexed). */
export function headSurface(geo, y0 = 1.0, y1 = 1.4) {
  const P = geo.attributes.position, I = geo.index, tris = [];
  const nt = I ? I.count / 3 : P.count / 3;
  for (let t = 0; t < nt; t++) {
    const i = I ? [I.getX(3 * t), I.getX(3 * t + 1), I.getX(3 * t + 2)] : [3 * t, 3 * t + 1, 3 * t + 2];
    const v = i.map((k) => [P.getX(k), P.getY(k), P.getZ(k)]);
    if (v.every((q) => q[1] < y0 || q[1] > y1) || v.every((q) => q[2] < 0.02)) continue;
    tris.push(v);
  }
  return (x, y) => {
    let best = null;
    for (const [a, b, c] of tris) {
      const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-12) continue;
      const l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, l3 = 1 - l1 - l2;
      if (l1 < 0 || l2 < 0 || l3 < 0) continue;
      const z = l1 * a[2] + l2 * b[2] + l3 * c[2]; if (best == null || z > best) best = z;
    }
    return best;
  };
}
