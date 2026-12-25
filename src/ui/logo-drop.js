// Water Rumble logo drawn in code: a water drop + the wordmark (no image file). Same 2:1 box as the old logo
// (assets/brand/logo.webp, 1100×550), so it drops into every place that shows the logo.
// The game uses C (drop with the name on a sunset band). ?logo=a | b shows the other two drafts.
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const LOGO = ['a', 'b', 'c'].includes(Q.get('logo')) ? Q.get('logo') : 'c';

const DROP = 'M50 0 C50 0 8 52 8 84 A42 42 0 0 0 92 84 C92 52 50 0 50 0Z';   // point up, 100 × 126
const FONT = `font-family="'WR Display','Baloo 2',sans-serif" font-weight="800"`;
const INK = '#1a0d2e';
let n = 0;

function defs(id) {
  return `<defs>
    <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe4ff"/><stop offset=".55" stop-color="#2fa8ff"/><stop offset="1" stop-color="#1663e0"/></linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb03d"/><stop offset=".5" stop-color="#ff6a4d"/><stop offset="1" stop-color="#ff3f8e"/></linearGradient>
    <clipPath id="${id}c"><path d="${DROP}"/></clipPath>
  </defs>`;
}

// the drop itself: water gradient, a wave through its lower third, a soft shine
function drop(id, x, y, k, { stroke = 7 } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="${DROP}" fill="url(#${id}w)"/>
    <g clip-path="url(#${id}c)"><path d="M-10 86 Q12 76 34 86 T78 86 T122 86 V140 H-10Z" fill="#0f4fc4" opacity=".55"/>
      <path d="M-10 86 Q12 76 34 86 T78 86 T122 86" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".9"/></g>
    <ellipse cx="33" cy="62" rx="8" ry="15" transform="rotate(24 33 62)" fill="#fff" opacity=".8"/>
    <circle cx="40" cy="38" r="3.6" fill="#fff" opacity=".7"/>
    <path d="${DROP}" fill="none" stroke="${INK}" stroke-width="${stroke / k}" stroke-linejoin="round"/>
  </g>`;
}

const word = (txt, x, y, fs, len, fill, { anchor = 'start', sw = 18 } = {}) =>
  `<text x="${x}" y="${y}" ${FONT} font-size="${fs}" textLength="${len}" lengthAdjust="spacingAndGlyphs" text-anchor="${anchor}"
     fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke fill">${txt}</text>`;

const VARIANTS = {
  // A · drop beside a stacked wordmark
  a: (id) => drop(id, 42, 70, 3.2, { stroke: 14 })
    + word('WATER', 392, 262, 214, 640, '#fff')
    + word('RUMBLE', 392, 482, 196, 668, `url(#${id}s)`),
  // B · the A of WATER is the drop (a white crossbar across it), RUMBLE underneath
  b: (id) => word('W', 118, 262, 236, 214, '#fff')
    + drop(id, 336, 28, 1.86, { stroke: 13 })
    + word('TER', 532, 262, 236, 440, '#fff')
    + word('RUMBLE', 550, 492, 206, 790, `url(#${id}s)`, { anchor: 'middle' })
    + `<rect x="352" y="168" width="154" height="34" rx="17" fill="#fff" stroke="${INK}" stroke-width="12" paint-order="stroke fill"/>`,
  // C · one big drop with the name across its middle on a sunset band
  c: (id) => drop(id, 355, 6, 3.9, { stroke: 15 })
    + `<rect x="52" y="304" width="996" height="168" rx="84" fill="${INK}"/>
       <rect x="52" y="304" width="996" height="168" rx="84" fill="none" stroke="url(#${id}s)" stroke-width="12"/>`
    + word('WATER RUMBLE', 550, 434, 132, 880, '#fff', { anchor: 'middle', sw: 0 }),
};

/** SVG markup of the chosen drop logo (v = 'a' | 'b' | 'c'). */
export function dropLogoSVG(v = LOGO, title = 'WATER RUMBLE') {
  const id = `wrl${++n}`;
  return `<svg class="wr-droplogo" viewBox="0 0 1100 550" role="img" aria-label="${title}" style="display:block;width:100%;height:auto;overflow:visible">${defs(id)}${VARIANTS[v](id)}</svg>`;
}
