// GUERRILLA: on-screen controls for phones and tablets. Left thumb = move stick, right-hand empty area = look,
// buttons = fire / jump / skate / splash bomb / special / pause. Feeds the same Input object the keyboard uses.
import { G } from './ctx.js';

const CSS = `
#touch{--t:calc(min(1vh,.5vw) * var(--tk,1));position:fixed;inset:0;z-index:30;pointer-events:none;display:none;touch-action:none;user-select:none;-webkit-user-select:none}
#touch.on{display:block}
#touch .zone{position:absolute;top:0;bottom:0;pointer-events:auto;touch-action:none}
#touch .zl{left:0;width:42%}
#touch .zr{right:0;width:58%}
#touch .stick{position:absolute;width:min(30vw,150px);height:min(30vw,150px);border-radius:50%;background:rgba(10,30,70,.35);border:2px solid rgba(120,200,255,.55);display:none}
#touch .knob{position:absolute;left:50%;top:50%;width:46%;height:46%;margin:-23% 0 0 -23%;border-radius:50%;background:rgba(25,184,255,.8);box-shadow:0 0 14px rgba(25,184,255,.7)}
#touch .btn{position:absolute;pointer-events:auto;touch-action:none;border-radius:50%;display:grid;place-items:center;font:800 italic 13px 'Guerrilla Display',Arial,sans-serif;color:#fff;background:rgba(10,30,70,.55);border:2px solid rgba(120,200,255,.7);letter-spacing:.5px}
#touch .btn.hot{background:rgba(255,61,127,.85);border-color:#fff}
#touch .fire{--r:calc(var(--t)*3 + var(--sai-r,0px));right:var(--r);bottom:calc(var(--t)*5 + var(--sai-b,0px));width:calc(var(--t)*30);height:calc(var(--t)*30);font-size:18px;background:rgba(255,61,127,.55);border-color:#ff9cc2}
#touch .jump{--r:calc(var(--t)*5 + var(--sai-r,0px));right:var(--r);bottom:calc(var(--t)*37 + var(--sai-b,0px));width:calc(var(--t)*19);height:calc(var(--t)*19)}
#touch .dive{--r:calc(var(--t)*35 + var(--sai-r,0px));right:var(--r);bottom:calc(var(--t)*5 + var(--sai-b,0px));width:calc(var(--t)*21);height:calc(var(--t)*21);background:rgba(25,184,255,.45)}
#touch .sub{--r:calc(var(--t)*35 + var(--sai-r,0px));right:var(--r);bottom:calc(var(--t)*28 + var(--sai-b,0px));width:calc(var(--t)*16);height:calc(var(--t)*16)}
#touch .spec{--r:calc(var(--t)*27 + var(--sai-r,0px));right:var(--r);bottom:calc(var(--t)*46 + var(--sai-b,0px));width:calc(var(--t)*16);height:calc(var(--t)*16)}
#touch .btn,#touch .stick{opacity:var(--to,1)}
#touch.lefty .btn:not(.pause){right:auto;left:var(--r)}
#touch.lefty .pause{left:auto;right:calc(12px + var(--sai-r,0px))}
#touch.lefty .zl{left:auto;right:0;width:42%}
#touch.lefty .zr{right:auto;left:0;width:58%}
#touch .pause{left:calc(12px + var(--sai-l,0px));top:calc(12px + var(--sai-t,0px));width:44px;height:44px;font-size:16px}
`;

export class TouchControls {
  constructor(input) {
    this.input = input;
    this.supported = (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints || 0) > 0;
    this.ids = {};   // pointerId → role
    this.stick = { id: null, ox: 0, oy: 0 };
    this.look = { id: null, x: 0, y: 0 };
    this.fireLook = { id: null, x: 0, y: 0 };   // the thumb holding FIRE can also drag to aim
    if (!this.supported) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const root = this.root = document.createElement('div'); root.id = 'touch';
    root.innerHTML = '<div class="zone zl"></div><div class="zone zr"></div><div class="stick"><div class="knob"></div></div>'
      + '<div class="btn fire" data-k="fire">FIRE</div><div class="btn jump" data-k="jump">JUMP</div><div class="btn dive" data-k="dive">SKATE</div>'
      + '<div class="btn sub" data-k="sub">BOMB</div><div class="btn spec" data-k="spec">ULT</div><div class="btn pause" data-k="pause">II</div>';
    document.body.appendChild(root);
    this.stickEl = root.querySelector('.stick'); this.knob = root.querySelector('.knob');
    const lefty = () => !!G.settings?.touchLeft;
    // right-handed: left thumb moves, right side looks. Left-handed mirrors it (zones swap sides in CSS).
    root.querySelector('.zl').addEventListener('pointerdown', (e) => (lefty() ? this._lookDown(e) : this._stickDown(e)));
    root.querySelector('.zr').addEventListener('pointerdown', (e) => (lefty() ? this._stickDown(e) : this._lookDown(e)));
    for (const b of root.querySelectorAll('.btn')) {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ } b.classList.add('hot'); this._btn(b.dataset.k, true); if (b.dataset.k === 'fire') { this.fireLook.id = e.pointerId; this.fireLook.x = e.clientX; this.fireLook.y = e.clientY; } });
      const up = (e) => { b.classList.remove('hot'); this._btn(b.dataset.k, false); if (e.pointerId === this.fireLook.id) this.fireLook.id = null; };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    }
    window.addEventListener('pointermove', (e) => this._move(e), { passive: false });
    const end = (e) => this._end(e);
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    input.touchMove = { x: 0, y: 0 };
  }

  _btn(k, on) {
    const i = this.input;
    const key = (code) => { if (on) { i.keys.add(code); i.pressed.add(code); } else i.keys.delete(code); };
    if (k === 'fire') { i.mouse.left = on; if (on) i.mouse.leftPressed = true; }
    else if (k === 'jump') key('Space');
    else if (k === 'dive') key('ShiftLeft');
    else if (k === 'sub') key('KeyE');
    else if (k === 'spec') key('KeyF');
    else if (k === 'pause' && on) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', bubbles: true }));
    i.lastDevice = 'kbm';
  }
  _stickDown(e) {
    e.preventDefault();   // a stuck old touch never blocks a new one: the newest finger takes over
    this.stick.id = e.pointerId; this.stick.ox = e.clientX; this.stick.oy = e.clientY;
    const s = this.stickEl; s.style.display = 'block';
    const r = s.offsetWidth / 2; s.style.left = (e.clientX - r) + 'px'; s.style.top = (e.clientY - r) + 'px';
    this.knob.style.transform = 'translate(0,0)';
  }
  _lookDown(e) {
    e.preventDefault(); this.look.id = e.pointerId; this.look.x = e.clientX; this.look.y = e.clientY;
  }
  _move(e) {
    if (e.pointerId === this.stick.id) {
      e.preventDefault();
      const R = this.stickEl.offsetWidth / 2;
      let dx = e.clientX - this.stick.ox, dy = e.clientY - this.stick.oy;
      const m = Math.hypot(dx, dy);
      if (m > R) { dx = dx / m * R; dy = dy / m * R; }
      this.knob.style.transform = `translate(${dx}px,${dy}px)`;
      const k = Math.min(1, Math.hypot(dx, dy) / R); const dead = 0.12;
      let mag = k < dead ? 0 : (k - dead) / (1 - dead);
      mag = mag > 0.92 ? 1 : Math.pow(mag, 1.25);   // finer control near the centre, full speed at the rim
      const a = Math.atan2(dy, dx);
      this.input.touchMove.x = Math.cos(a) * mag; this.input.touchMove.y = -Math.sin(a) * mag;
      this.input.lastDevice = 'kbm';
    } else if (e.pointerId === this.look.id || e.pointerId === this.fireLook.id) {
      e.preventDefault();
      const L = e.pointerId === this.look.id ? this.look : this.fireLook;
      // every coalesced touch sample (120 Hz screens) with a light speed curve: slow drags stay precise, fast flicks turn quickly
      const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
      for (const s of (evs.length ? evs : [e])) {
        const ddx = s.clientX - L.x, ddy = s.clientY - L.y;
        const k = (1.25 + Math.min(1.0, Math.hypot(ddx, ddy) * 0.05)) * (G.settings?.touchLookSens ?? 1);
        this.input.mouse.dx += ddx * k; this.input.mouse.dy += ddy * k;
        L.x = s.clientX; L.y = s.clientY;
      }
      this.input.lastDevice = 'kbm';
    }
  }
  _end(e) {
    if (e.pointerId === this.stick.id) { this.stick.id = null; this.stickEl.style.display = 'none'; this.input.touchMove.x = 0; this.input.touchMove.y = 0; }
    if (e.pointerId === this.look.id) this.look.id = null;
    if (e.pointerId === this.fireLook.id) this.fireLook.id = null;
  }
  /** call every frame: show only during a live round. */
  update(show) {
    if (!this.supported) return;
    this.root.classList.toggle('on', !!show);
    const st = G.settings || {}, sig = `${st.touchScale}|${st.touchOpacity}|${st.touchLeft}`;
    if (sig !== this._sig) {   // phone control options from Settings → Controls
      this._sig = sig; const r = this.root;
      r.style.setProperty('--tk', String(st.touchScale ?? 1)); r.style.setProperty('--to', String(st.touchOpacity ?? 1));
      r.classList.toggle('lefty', !!st.touchLeft);
    }
    if (!show && (this.stick.id !== null || this.look.id !== null)) { this.stick.id = this.look.id = this.fireLook.id = null; this.stickEl.style.display = 'none'; this.input.touchMove.x = this.input.touchMove.y = 0; }
  }
}
