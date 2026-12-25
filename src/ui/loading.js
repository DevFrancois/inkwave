// Loading screen: a water balloon fills up while the game loads and bursts at 100 % (styles/sunset.css, .px-*).
// ?introp=0..1 pins the progress (screenshots).
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const PIN = Q.has('introp') ? Math.max(0, Math.min(1, +Q.get('introp'))) : null;

const BALLOON = 'M50 4 C78 4 96 28 96 56 C96 86 74 110 54 116 L58 124 L42 124 L46 116 C26 110 4 86 4 56 C4 28 22 4 50 4 Z';

export function installLoading(Menus, { h, logoMarkup, richText, TIPS }) {
  Object.assign(Menus.prototype, {
    _scr_loading() {
      const label = h('div', { class: 'px-label' }, this._loading.label);
      const tipText = h('div', { class: 'px-tip__text' });
      const pct = h('b', { class: 'px-pct' }, '0%');
      const svg = `<svg viewBox="0 0 100 126" overflow="visible"><defs><clipPath id="pxBal"><path d="${BALLOON}"/></clipPath></defs>
        <path d="${BALLOON}" fill="rgba(225,244,255,.82)"/>
        <g clip-path="url(#pxBal)"><g class="px-bal__lvl"><path class="px-bal__wv2" d="M-100 7 Q-87.5 13 -75 7 T-50 7 T-25 7 T0 7 T25 7 T50 7 T75 7 T100 7 T125 7 T150 7 T175 7 T200 7 V200 H-100Z"/><path class="px-bal__wv" d="M-100 8 Q-87.5 -1 -75 8 T-50 8 T-25 8 T0 8 T25 8 T50 8 T75 8 T100 8 T125 8 T150 8 T175 8 T200 8 V200 H-100Z"/>${[[30,3.2,0],[58,2.2,.7],[44,2.8,1.3],[70,1.8,.4],[38,1.6,1.8],[62,2.6,2.2]].map(([x,r,d])=>`<circle class="px-bal__bub" cx="${x}" cy="128" r="${r}" style="animation-delay:-${d}s"/>`).join('')}</g></g>
        <path d="${BALLOON}" fill="none" stroke="#1d2340" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
      const bal = h('div', { class: 'px-bal' },
        h('div', { class: 'px-bal__shape', html: svg }),
        h('i', { class: 'px-bal__shine' }),
        h('div', { class: 'px-bal__string', html: '<svg viewBox="0 0 40 120"><path d="M20 0 C6 20 34 40 20 60 S6 100 20 120"/></svg>' }),
        h('div', { class: 'px-bal__tag' }, pct));
      const drops = Array.from({ length: 14 }, (_, i) => h('i', { class: 'px-drop', style: `--a:${(i / 14) * 360}deg;--d:${0.6 + (i % 4) * 0.18}` }));
      const el = h('div', { class: 'iw-screen px-load px-load--balloon' },
        h('i', { class: 'px-sunglow' }), h('div', { class: 'px-dots' }), h('div', { class: 'px-sand' }),
        bal, h('div', { class: 'px-pop' }, ...drops), label,
        h('div', { class: 'px-tip px-tip--towel' }, h('span', { class: 'px-tip__tag' }, 'TIP'), tipText),
        h('div', { class: 'px-ver' }, `v${this._version()}`));
      let lvl = null, tipIdx = 0, tipT = 0, last = -1;
      const order = TIPS.map((t) => [Math.random(), t]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); // a new shuffled run each load
      const setTip = () => { tipText.innerHTML = richText(order[tipIdx % order.length]); };
      setTip();
      return {
        el, noCursor: true,
        setLabel: (t) => { label.textContent = t; },
        tick: (dt) => {
          const p = PIN ?? this._loading.shown;
          lvl = lvl || bal.querySelector('.px-bal__lvl');
          if (lvl) lvl.setAttribute('transform', `translate(0 ${(2 + (1 - p) * 116).toFixed(1)})`);
          bal.style.setProperty('--fill', p.toFixed(3));
          el.classList.toggle('is-pop', p >= 0.999);
          const pr = Math.round(p * 100);
          if (pr !== last) { pct.textContent = pr + '%'; last = pr; }
          tipT += dt; if (tipT > 4.8 && PIN == null) { tipT = 0; tipIdx++; setTip(); }
        },
      };
    },
  });
}
