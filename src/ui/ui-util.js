// INKWAVE UI — tiny DOM / colour / motion helpers shared by menus.js and hud.js.
// Pure DOM; no three.js dependency.

// ---------------------------------------------------------------- DOM
export function h(tag, props = null, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') {
        if (typeof v === 'string') el.style.cssText = v;
        else for (const s in v) { if (s.startsWith('--')) el.style.setProperty(s, v[s]); else el.style[s] = v[s]; }
      } else if (k === 'data') { for (const d in v) el.dataset[d] = v[d]; }
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  appendKids(el, kids);
  return el;
}
function appendKids(el, kids) {
  for (const c of kids) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) appendKids(el, c);
    else el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
}
/** Parse an HTML/SVG string into its first element. */
export function frag(markup) {
  const t = document.createElement('template');
  t.innerHTML = String(markup).trim();
  return t.content.firstElementChild;
}
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Restart a CSS animation on an element by toggling a class across a reflow. */
export function restartAnim(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // eslint-disable-line no-void
  el.classList.add(cls);
}

// ---------------------------------------------------------------- maths
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t, s = 1.7) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Critically-under-damped spring (gives the bouncy overshoot used by the focus cursor etc.). */
export class Spring {
  constructor(value = 0, stiffness = 260, damping = 20) {
    this.x = value; this.v = 0; this.target = value; this.k = stiffness; this.c = damping;
  }
  step(dt) {
    const n = Math.min(8, Math.max(1, Math.ceil(dt / (1 / 120))));
    const hh = Math.min(dt, 0.1) / n;
    for (let i = 0; i < n; i++) {
      const a = this.k * (this.target - this.x) - this.c * this.v;
      this.v += a * hh; this.x += this.v * hh;
    }
    return this.x;
  }
  snap(v = this.target) { this.x = this.target = v; this.v = 0; }
  get settled() { return Math.abs(this.target - this.x) < 0.02 && Math.abs(this.v) < 0.02; }
}

// ---------------------------------------------------------------- colour
/** Accepts '#rrggbb', '#rgb', 0xRRGGBB, THREE.Color-like ({r,g,b} 0..1 or getHexString()). */
export function toHex(c, fallback = '#ff8a14') {
  if (c == null) return fallback;
  if (typeof c === 'string') {
    if (c[0] === '#') return c.length === 4 ? '#' + c.slice(1).split('').map((x) => x + x).join('') : c.slice(0, 7);
    return c;
  }
  if (typeof c === 'number') return '#' + (c & 0xffffff).toString(16).padStart(6, '0');
  if (typeof c.getHexString === 'function') return '#' + c.getHexString();
  if (typeof c.r === 'number') return rgbToHex(c.r * 255, c.g * 255, c.b * 255);
  return fallback;
}
export function hexToRgb(hex) {
  let s = toHex(hex).replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex(r, g, b) {
  const f = (v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t));
}
/** t < 0 darkens toward ink-black, t > 0 lightens toward white. */
export const shade = (hex, t) => (t < 0 ? mix(hex, '#120e1c', -t) : mix(hex, '#ffffff', t));
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Text colour to put on top of a fill (black on light inks, white on dark ones). */
export const inkOn = (hex) => (luminance(hex) > 0.36 ? '#15121c' : '#ffffff');
export function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }

/** Writes --name, --name-rgb, --name-dark, --name-deep, --name-light, --name-ink onto an element. */
export function colorVars(el, name, color) {
  const hex = toHex(color);
  const s = el.style;
  s.setProperty(`--${name}`, hex);
  s.setProperty(`--${name}-rgb`, hexToRgb(hex).join(','));
  s.setProperty(`--${name}-dark`, shade(hex, -0.32));
  s.setProperty(`--${name}-deep`, shade(hex, -0.62));
  s.setProperty(`--${name}-light`, shade(hex, 0.45));
  s.setProperty(`--${name}-ink`, inkOn(hex));
  return hex;
}

// ---------------------------------------------------------------- shapes
const f1 = (v) => Math.round(v * 10) / 10;
/** Smooth closed curve through points (Catmull-Rom → cubic Bézier) as an SVG path string. */
export function closedCurve(pts, tension = 1) {
  const n = pts.length;
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension;
    d += `C${f1(c1x)} ${f1(c1y)} ${f1(c2x)} ${f1(c2y)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + 'Z';
}
/** Organic wobbly blob. */
export function blobPath(cx, cy, r, { points = 9, wobble = 0.16, seed = 1, sx = 1, sy = 1 } = {}) {
  const R = rng(seed);
  const pts = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 + (R() - 0.5) * (Math.PI / points) * 0.8;
    const rr = r * (1 + (R() * 2 - 1) * wobble);
    pts.push([cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * sy]);
  }
  return closedCurve(pts);
}
/** Water splash: a soft puddle outline (shallow, uneven waves — never arms) + loose droplets. Returns { core, drops:[{x,y,r}] }. */
export function splatShape(cx, cy, r, { arms = 9, seed = 7, armLen = 0.42, drops = 6 } = {}) {
  const R = rng(seed), TAU = Math.PI * 2;
  const p1 = R() * TAU, p2 = R() * TAU, p3 = R() * TAU, k = 0.6 + armLen * 0.6;
  const rad = (a) => r * (1.08 + k * (0.085 * Math.sin(2 * a + p1) + 0.075 * Math.sin(3 * a + p2) + 0.03 * Math.sin(5 * a + p3)));
  const n = 28, pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, d = rad(a); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  const ds = [], a0 = R() * TAU;
  for (let i = 0; i < drops; i++) {
    const a = a0 + (i / drops) * TAU + (R() - 0.5) * 0.7, q = r * (0.05 + R() * 0.11), d = rad(a) + q + r * (0.08 + R() * 0.3);
    ds.push({ x: f1(cx + Math.cos(a) * d), y: f1(cy + Math.sin(a) * d), r: f1(q) });
  }
  return { core: closedCurve(pts, 1), drops: ds };
}
/** SVG markup for a splat filled with `cls` (css class) or explicit fill. */
// Old look: paint splats. Every caller now gets an animated water drop instead (same arguments, same box), so the
// menus, pause screen and HUD banners show a drop that fills and sloshes. ?drops=off brings the splats back.
const SPLATS = typeof location !== 'undefined' && new URLSearchParams(location.search).get('drops') === 'off';
const DROP_D = 'M50 0 C50 0 8 52 8 84 A42 42 0 0 0 92 84 C92 52 50 0 50 0Z';
let dropN = 0;
export function splatSVG({ seed = 7, cls = 'iw-fa', fill = null, viewBox = 200, r = 58, arms = 9, drops = 7, extra = '' } = {}) {
  const c = viewBox / 2;
  const fa = fill ? `fill="${fill}"` : `class="${cls}"`;
  if (SPLATS) {
    const s = splatShape(c, c, r, { seed, arms, drops });
    return `<svg viewBox="0 0 ${viewBox} ${viewBox}" aria-hidden="true" ${extra}><path ${fa} d="${s.core}"/>${s.drops
      .map((d) => `<circle ${fa} cx="${d.x}" cy="${d.y}" r="${d.r}"/>`).join('')}</svg>`;
  }
  return dropSVG({ seed, fa, viewBox, r, extra });
}
/** A water drop that fills up and sloshes (SVG + SMIL, no CSS needed). fa = fill attribute for the water colour. */
export function dropSVG({ seed = 7, fa = 'class="iw-fa"', viewBox = 200, r = 58, extra = '' } = {}) {
  const id = `wd${++dropN}`, c = viewBox / 2, k = (r * 1.55) / 100;
  const x0 = c - 50 * k, y0 = c - 66 * k;
  const R = (n) => { const v = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const fillT = (5 + R(1) * 3).toFixed(2), waveT = (1.4 + R(2) * 0.8).toFixed(2), bobT = (2.6 + R(3) * 1.2).toFixed(2), d0 = (-R(4) * 6).toFixed(2);
  const wave = 'M-120 0 Q-107.5 -7 -95 0 T-70 0 T-45 0 T-20 0 T5 0 T30 0 T55 0 T80 0 T105 0 T130 0 T155 0 T180 0 T205 0 T230 0 V200 H-120Z';
  return `<svg viewBox="0 0 ${viewBox} ${viewBox}" aria-hidden="true" overflow="visible" ${extra}>
  <defs><clipPath id="${id}"><path d="${DROP_D}"/></clipPath></defs>
  <g transform="translate(${x0.toFixed(2)} ${y0.toFixed(2)}) scale(${k.toFixed(4)})">
   <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="${bobT}s" begin="${d0}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
    <path d="${DROP_D}" ${fa} opacity=".28"/>
    <g clip-path="url(#${id})"><g>
      <animateTransform attributeName="transform" type="translate" values="0 104;0 40;0 52;0 40;0 104" keyTimes="0;.45;.6;.8;1" dur="${fillT}s" begin="${d0}s" repeatCount="indefinite" calcMode="spline" keySplines=".4 0 .3 1;.4 0 .6 1;.4 0 .6 1;.6 0 .8 1"/>
      <g><animateTransform attributeName="transform" type="translate" values="0 0;50 0" dur="${waveT}s" repeatCount="indefinite"/>
        <path d="${wave}" ${fa}/><path d="${wave.replace(/V200 H-120Z$/, '')}" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".75" stroke-linecap="round"/></g>
    </g></g>
    <ellipse cx="33" cy="62" rx="7.5" ry="14" transform="rotate(24 33 62)" fill="#fff" opacity=".75"/>
    <circle cx="40" cy="38" r="3.4" fill="#fff" opacity=".65"/>
    <path d="${DROP_D}" fill="none" stroke="#1a0d2e" stroke-width="5" stroke-linejoin="round" opacity=".85"/>
   </g>
  </g></svg>`;
}

// ---------------------------------------------------------------- text
export function fmtTime(s) {
  const t = Math.max(0, Math.ceil(s - 1e-6));
  const m = Math.floor(t / 60), ss = t % 60;
  return `${m}:${ss < 10 ? '0' : ''}${ss}`;
}
export const fmtInt = (n) => Math.round(n).toLocaleString('en-US');
/** Normalises a percentage that may be supplied as 0..1 or 0..100. */
export function pct(a, b) {
  const both = [a, b].map((v) => +v || 0);
  if (both[0] <= 1.0001 && both[1] <= 1.0001) return both.map((v) => v * 100);
  return both;
}

// ---------------------------------------------------------------- misc
export const now = () => performance.now() / 1000;
export function safeCall(fn, ...args) { try { return fn?.(...args); } catch (e) { console.error('[ui]', e); return undefined; } }
export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
