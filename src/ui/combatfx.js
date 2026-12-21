// Combat feedback in the spirit of a fighting-game crossover: hit-stop on every connection, floating damage points,
// a combo counter, a screen flash with speed lines and a comic "K.O.!" on a defeat. All DOM + CSS, nothing paints.
import { G, on } from '../core/ctx.js';
import * as THREE from 'three';

const _v = new THREE.Vector3();
let layer, comboEl, comboN = 0, comboT = 0, flash, lines;

function el(cls, parent = layer) { const d = document.createElement('div'); d.className = cls; parent.appendChild(d); return d; }

function project(pos, up = 1.5) {
  if (!G.camera) return null;
  _v.copy(pos); _v.y += up; _v.project(G.camera);
  if (_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2) return null;
  return { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (-_v.y * 0.5 + 0.5) * innerHeight };
}

function pop(text, p, cls) {
  if (!p) return;
  const n = el('cf-num ' + cls);
  n.textContent = text;
  n.style.left = p.x + (Math.random() - 0.5) * 36 + 'px'; n.style.top = p.y + 'px';
  setTimeout(() => n.remove(), 900);
}

function screenFlash(kind) {
  flash.className = 'cf-flash'; lines.className = 'cf-lines';
  void flash.offsetWidth;
  flash.className = 'cf-flash on-' + kind; lines.className = 'cf-lines on-' + kind;
}

function stop(sec) { G.hitStop = Math.max(G.hitStop || 0, sec); }

export function initCombatFx(app) {
  layer = el('cf-layer', document.body);
  flash = el('cf-flash'); lines = el('cf-lines');
  comboEl = el('cf-combo');

  on('damage', ({ victim, attacker, amount }) => {
    if (!victim || amount <= 0) return;
    const m = app.match; if (!m || m.attract) return;
    if (attacker && attacker.isLocal && victim !== attacker) {
      const big = amount >= 30;
      pop(String(Math.round(amount)), project(victim.pos), big ? 'cf-big' : 'cf-hit');
      stop(big ? 0.06 : 0.03);
      app.rig?.addShake?.(big ? 0.22 : 0.1, victim.pos);
      comboN++; comboT = 1.6;
      if (comboN >= 2) { comboEl.textContent = comboN + ' HITS'; comboEl.className = 'cf-combo show'; void comboEl.offsetWidth; comboEl.className = 'cf-combo show pulse'; }
    } else if (victim.isLocal) {
      screenFlash('hurt');
      app.rig?.addShake?.(Math.min(0.5, amount / 90));
    }
  });

  on('splatted', ({ victim, attacker }) => {
    const m = app.match; if (!m || m.attract || !victim) return;
    const mine = attacker && attacker.isLocal;
    if (mine || victim.isLocal) {
      stop(mine ? 0.14 : 0.09);
      app.rig?.addShake?.(mine ? 0.55 : 0.4);
      screenFlash(mine ? 'ko' : 'down');
      const k = el('cf-ko ' + (mine ? 'win' : 'lose'));
      k.textContent = mine ? 'K.O.!' : 'DOWN!';
      setTimeout(() => k.remove(), 1100);
    }
    if (mine) pop('+100', project(victim.pos, 2.0), 'cf-pts');
  });

  const tick = () => {
    const now = performance.now(), dt = Math.min(0.1, (now - (tick.t || now)) / 1000); tick.t = now;
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) { comboN = 0; comboEl.className = 'cf-combo'; } }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
