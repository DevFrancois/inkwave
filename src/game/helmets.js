// GUERRILLA: varied rider helmets that hide the face. Each one is a rigid group built around the head centre (kid space);
// Character parents it to the head bone. All glossy hard-surface parts, tinted by the kid's team/accent colours.
import * as THREE from 'three';
import { HEAD_C } from './character-face.js';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.15, ...o });
const glass = (c = 0x0a1224) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, metalness: 0.75, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2 });
const glow = (c) => new THREE.MeshBasicMaterial({ color: c });
function mesh(g, m, p, s, r) { const o = new THREE.Mesh(g, m); if (p) o.position.set(...p); if (s) o.scale.set(...s); if (r) o.rotation.set(...r); o.castShadow = true; return o; }
const R = 0.255;
const shell = (m, sy = 1.02, sz = 1.1) => mesh(new THREE.SphereGeometry(R, 40, 28), m, [0, 0, -0.01], [1, sy, sz]);
const visorCap = (m, a = 1.25, h = 0.85, r = R * 1.02) => mesh(new THREE.SphereGeometry(r, 36, 20, Math.PI - a / 2 + Math.PI, a, Math.PI / 2 - h / 2, h), m, [0, 0, -0.01], [1, 1.02, 1.1]);
export const HELMET_KINDS = ['moto', 'racer', 'ears', 'bubble', 'dome'];
// Three.js sphere: phi measured from +x, so the front (+z) is phi = PI/2; theta from the top (PI/2 = equator).
const win = (m, az, th0, th1, r = R * 1.015, sy = 1.0, sz = 1.16) => mesh(new THREE.SphereGeometry(r, 40, 20, Math.PI / 2 - az / 2, az, th0, th1 - th0), m, [0, 0, -0.01], [0.97, sy, sz]);
const egg = (m) => mesh(new THREE.SphereGeometry(R, 44, 30), m, [0, 0, -0.01], [0.97, 1.0, 1.16]);
const screw = (m, sx, y = 0.02, z = 0.07) => mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), m, [sx * R * 0.97, y, z], null, [0, 0, Math.PI / 2]);

export function buildHelmet(kind, c1 = 0x2f86ff, c2 = 0xffd23c) {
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
  } else {                         // dome: tinted full bubble on a collar ring
    g.add(mesh(new THREE.SphereGeometry(R * 1.04, 40, 28), glass(0x0e1c3a), [0, 0.0, 0.0], [0.98, 1.0, 1.04]));
    g.add(mesh(new THREE.TorusGeometry(R * 0.86, 0.026, 12, 48), acc, [0, -R * 0.66, 0.0], null, [Math.PI / 2, 0, 0]));
    g.add(mesh(new THREE.SphereGeometry(0.035, 14, 10), glow(c2), [0, R * 1.04, 0]));
  }
  g.scale.setScalar(0.8); g.position.copy(HEAD_C); g.position.y -= 0.03; g.position.z += 0.005;
  return g;
}
