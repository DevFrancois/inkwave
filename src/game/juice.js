// Hit feel: a bigger splash, a damage drop, a "SOAKED!" stamp, camera kick and vibration for the local player's shots.
import * as THREE from 'three';
import { G, on } from '../core/ctx.js';

const FOAM = new THREE.Color('#e9fbff');
const UP = new THREE.Vector3(0, 1, 0);
const v = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3();

// phones: Capacitor Haptics in the app (when the plugin is installed), the Vibration API elsewhere
function buzz(style, ms) {
  const h = window.Capacitor?.Plugins?.Haptics;
  if (h) h.impact({ style }).catch?.(() => {});
  else navigator.vibrate?.(ms);
}

export function initJuice(game) {
  const root = document.getElementById('ui-root');
  const layer = document.createElement('div');
  layer.className = 'wr-juice';
  root.appendChild(layer);
  const live = () => game.match && !game.match.attract;
  const add = (cls, html, ttl) => {
    const el = document.createElement('div');
    el.className = cls; el.innerHTML = html; layer.appendChild(el);
    setTimeout(() => el.remove(), ttl);
    return el;
  };
  const screen = (pos, up) => {
    s.copy(pos); s.y += up; s.project(G.camera);
    return s.z < 1 ? [(s.x * 0.5 + 0.5) * innerWidth, (-s.y * 0.5 + 0.5) * innerHeight] : null;
  };
  let lastBuzz = 0, lastSplash = 0;

  // whoever takes a hit flashes white for a moment (strong when it's your shot), so you can see who is being soaked
  // in a crowd; ?hitflash=off = the old look
  const noFlash = new URLSearchParams(location.search).get('hitflash') === 'off';
  on('hit', ({ attacker, victim, damage }) => {
    if (noFlash || G.noHitFlash || !victim?.character?.flashHit || damage <= 0) return;
    const mine = !!attacker?.isLocal;
    if (!mine && !victim.isLocal && victim._nearCamera && !victim._nearCamera()) return;
    victim.character.flashHit(mine ? Math.min(1, 0.6 + damage / 80) : victim.isLocal ? 0.35 : 0.45);
  });

  on('hit', ({ attacker, victim, damage, killed }) => {
    if (!live() || !attacker?.isLocal || !victim || killed || damage <= 0) return;
    v.copy(victim.pos); v.y += 0.85;
    d.copy(victim.pos).sub(attacker.pos).setY(0).normalize();
    if (G.time - lastSplash > 0.07) {
      lastSplash = G.time;
      G.fx.burst(v, d.clone().negate().add(UP).normalize(), FOAM, { count: 14, speed: 4.5, size: 0.13, spread: 1, sheet: true });
    }
    const p = screen(victim.pos, 1.6);
    if (p) {
      const el = add('wr-dmg' + (damage >= 60 ? ' is-big' : ''), '<b>' + Math.round(damage) + '</b>', 650);
      el.style.left = p[0] + (Math.random() * 30 - 15) + 'px'; el.style.top = p[1] + 'px';
    }
    if (G.time - lastBuzz > 0.12) { lastBuzz = G.time; buzz('LIGHT', 12); }
  });

  on('splatted', ({ victim, attacker }) => {
    if (!live() || !attacker?.isLocal || !victim || victim === attacker) return;
    v.copy(victim.pos); v.y += 0.8;
    G.fx.burst(v, UP, FOAM, { count: 40, speed: 7, size: 0.18, spread: 1, mist: true, ring: true });
    G.fx.burst(v, UP, attacker.color, { count: 26, speed: 6, size: 0.16, spread: 1 });
    add('wr-soak', '<i></i><strong>SOAKED!</strong>', 1100);
    add('wr-edge', '', 600);
    game.rig?.addShake(0.22);
    G.audio?.play('swim_splash', { volume: 0.9 });
    buzz('HEAVY', [30, 40, 60]);
  });
}
