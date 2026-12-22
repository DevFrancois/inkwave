// Cartoon faces for the pre-rigged kids: smooth canvas-drawn eyes, brows, mouth, nose and extras,
// placed on small planes parented to the head bone. The painted face of the model is erased from the texture.
import * as THREE from 'three';

export const FACES = ['happy', 'cool', 'wow', 'wink', 'grumpy', 'sleepy'];
const css = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0');
const texCache = new Map();

function canvasTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; draw(g, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  texCache.set(key, t); return t;
}
function plane(tex, w, h, x, y, z, rz = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.set(x, y, z); m.rotation.z = rz; m.renderOrder = 5; return m;
}
const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };

function eyeTex(type, iris, side, big) {
  return canvasTex(`eye|${type}|${iris}|${side}|${big}`, 256, 256, (g) => {
    const cx = 128, cy = 132, R = big ? 112 : 100;
    if (type === 'wink' && side > 0) { // closed happy eye
      g.strokeStyle = '#1a1420'; g.lineWidth = 20; g.beginPath(); g.arc(cx, cy + 34, 84, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.lineWidth = 9; g.beginPath(); g.moveTo(cx + 54, cy - 12); g.lineTo(cx + 74, cy - 28); g.stroke(); return;
    }
    const sleepy = type === 'sleepy', ry = sleepy ? R * 0.62 : R * 1.08;
    g.fillStyle = '#fbf8f4'; ell(g, cx, cy, R, ry); g.fill();
    g.save(); ell(g, cx, cy, R, ry); g.clip();
    const ir = R * (type === 'wow' ? 0.6 : 0.72), ix = cx - side * 6, iy = cy + (sleepy ? 8 : 6);
    const gr = g.createRadialGradient(ix, iy - ir * 0.25, ir * 0.1, ix, iy, ir);
    gr.addColorStop(0, css(iris)); gr.addColorStop(0.65, css(iris)); gr.addColorStop(1, '#101018');
    g.fillStyle = gr; ell(g, ix, iy, ir, ir * 1.05); g.fill();
    g.fillStyle = '#0b0910'; ell(g, ix, iy, ir * 0.42, ir * 0.46); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.rect(0, 0, 256, cy - ry * 0.5); g.fill();
    g.fillStyle = '#fff'; ell(g, ix + ir * 0.34, iy - ir * 0.38, ir * 0.24, ir * 0.24); g.fill(); ell(g, ix - ir * 0.3, iy + ir * 0.34, ir * 0.1, ir * 0.1); g.fill();
    g.restore();
    g.strokeStyle = '#1a1420'; g.lineWidth = 11; ell(g, cx, cy, R, ry); g.stroke();
    g.lineWidth = 15; g.beginPath(); g.ellipse(cx, cy, R, ry, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    if (sleepy) { g.lineWidth = 16; g.beginPath(); g.moveTo(cx - R, cy - ry * 0.35); g.lineTo(cx + R, cy - ry * 0.35); g.stroke(); }
    // lashes
    g.lineWidth = 8; g.beginPath(); g.moveTo(cx + side * R * 0.9, cy - ry * 0.55); g.lineTo(cx + side * (R + 18), cy - ry * 0.85); g.stroke();
  });
}
function browTex(type, col, side) {
  return canvasTex(`brow|${type}|${col}|${side}`, 256, 96, (g) => {
    g.strokeStyle = css(col); g.lineWidth = type === 'cool' || type === 'grumpy' ? 24 : 18;
    const t = { grumpy: [-22, 26], cool: [-8, 8], wow: [16, -12], sleepy: [10, 4], happy: [6, -6], wink: [6, -6] }[type] || [4, -4];
    const a = side > 0 ? t[1] : t[0], b = side > 0 ? t[0] : t[1];
    g.beginPath(); g.moveTo(26, 52 - a * 0.9); g.quadraticCurveTo(128, 30 - (a + b) * 0.2, 230, 52 - b * 0.9); g.stroke();
  });
}
function mouthTex(type, tooth) {
  return canvasTex(`mouth|${type}|${tooth}`, 256, 128, (g) => {
    g.strokeStyle = '#3a1a1c'; g.fillStyle = '#5a1a24'; g.lineWidth = 11;
    if (type === 'happy') { g.beginPath(); g.moveTo(40, 34); g.quadraticCurveTo(128, 120, 216, 34); g.stroke(); }
    else if (type === 'wow') { g.beginPath(); g.ellipse(128, 66, 36, 46, 0, 0, 7); g.fill(); g.fillStyle = '#d0485a'; g.beginPath(); g.ellipse(128, 88, 22, 14, 0, 0, 7); g.fill(); g.stroke(); }
    else if (type === 'cool') { g.beginPath(); g.moveTo(52, 62); g.quadraticCurveTo(128, 96, 210, 40); g.stroke(); }
    else if (type === 'wink') { g.beginPath(); g.moveTo(34, 30); g.quadraticCurveTo(128, 130, 222, 30); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(60, 24, 136, 26); g.fillStyle = '#d0485a'; g.beginPath(); g.ellipse(128, 100, 40, 22, 0, 0, 7); g.fill(); g.restore(); }
    else if (type === 'grumpy') { g.beginPath(); g.moveTo(48, 92); g.quadraticCurveTo(128, 28, 208, 92); g.stroke(); }
    else { g.beginPath(); g.moveTo(66, 66); g.quadraticCurveTo(128, 78, 190, 62); g.stroke(); }
    if (tooth && type !== 'wink') { g.fillStyle = '#fff'; g.strokeStyle = '#3a1a1c'; g.lineWidth = 5; g.fillRect(112, 64, 30, 28); g.strokeRect(112, 64, 30, 28); }
  });
}
const noseTex = (col) => canvasTex('nose|' + col, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 56, 4, 64, 64, 46); gr.addColorStop(0, css(col)); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = css(col); g.globalAlpha = 0.9; ell(g, 64, 70, 24, 20); g.fill(); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.28)'; ell(g, 54, 78, 5, 4); g.fill(); ell(g, 74, 78, 5, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; ell(g, 56, 58, 8, 5); g.fill();
});
const blushTex = canvasTex('blush', 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(240,100,110,.75)'); gr.addColorStop(1, 'rgba(240,100,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const frecTex = canvasTex('frec', 128, 64, (g) => { g.fillStyle = 'rgba(150,80,40,.8)'; for (const [x, y] of [[24, 20], [52, 36], [80, 18], [104, 38], [66, 50]]) { ell(g, x, y, 5, 5); g.fill(); } });
const glassTex = canvasTex('glass', 256, 256, (g) => { g.strokeStyle = '#17161f'; g.lineWidth = 14; ell(g, 128, 128, 106, 106); g.stroke(); g.fillStyle = 'rgba(190,225,255,.14)'; ell(g, 128, 128, 100, 100); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 78, Math.PI * 1.1, Math.PI * 1.4); g.stroke(); });
const bridgeTex = canvasTex('bridge', 64, 32, (g) => { g.strokeStyle = '#17161f'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(32, 0, 64, 20); g.stroke(); });

/** a = anchors from the model json {y,x,z,my,mz,u}; spec = {type, iris, brow, glasses, freckles, blush, tooth}. Group in rig space. */
export function buildFace(a, spec = {}) {
  const g = new THREE.Group(), u = a.u || 1, t = spec.type || 'happy', iris = spec.iris ?? 0x4a2a1a, bc = spec.brow ?? 0x1a1420;
  const big = t === 'wow', E = 0.066 * u * (big ? 1.15 : 1), ez = a.z + 0.016;
  for (const sd of [-1, 1]) {
    const x = sd * a.x;
    g.add(plane(eyeTex(t, iris, sd, big), E, E, x, a.y, ez));
    g.add(plane(browTex(t, bc, sd), E * 1.1, E * 0.5, x, a.y + E * (big ? 0.66 : 0.56), ez + 0.004));
    if (spec.blush) g.add(plane(blushTex, 0.05 * u, 0.05 * u, x + sd * 0.014, a.y - 0.034 * u, a.z + 0.006));
    if (spec.freckles) g.add(plane(frecTex, 0.034 * u, 0.017 * u, x + sd * 0.004, a.y - 0.026 * u, a.z + 0.01));
    if (spec.glasses) g.add(plane(glassTex, E * 1.42, E * 1.42, x, a.y + 0.001, ez + 0.012));
  }
  if (spec.glasses) g.add(plane(bridgeTex, a.x * 0.55, 0.01, 0, a.y + 0.006, ez + 0.012));
  g.add(plane(noseTex(spec.noseCol ?? 0xa4704c), 0.034 * u, 0.034 * u, 0, a.y - 0.033 * u, a.z + 0.02));
  g.add(plane(mouthTex(t, spec.tooth), 0.1 * u, 0.05 * u, 0, a.my, a.mz + 0.01));
  return g;
}
