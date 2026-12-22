// NEXO kid: the user's procedural character (nexo-character.js) re-parented onto the game's skeleton. Every piece is
// baked into kid rest space and rides one bone, exactly like the GLB kids, so the full animation set drives it.
import * as THREE from 'three';
import { createNexoCharacter } from './nexo-character.js';

const S = 0.62;                       // Nexo is ~2.1 units tall; the rig stands ~1.3
const TORSO_X = 0.66, ARM_SHIFT = 0.12, LEG_SHIFT = 0.03;

// mesh-name prefix → [bone base, side-aware?]
function boneFor(name, side) {
  const L = side < 0 ? 'R' : 'L';   // Nexo's -1 side is negative x, the rig's right (-X) side
  if (/^hip_shell/.test(name)) return 'hips';
  if (/^(hoodie_body|hood_back|shirt_panel|front_zip|chest_patch|backpack)/.test(name)) return 'chest';
  if (/^neck/.test(name)) return 'neck';
  if (/^(face|hair_|sideburn|ear_|eye_|brow_|nose|mouth)/.test(name)) return 'head';
  if (/^(sleeve)/.test(name)) return 'uArm' + L;
  if (/^forearm/.test(name)) return 'fArm' + L;
  if (/^hand_/.test(name)) return 'hand' + L;
  if (/^(pants_thigh|utility_pocket)/.test(name)) return 'thigh' + L;
  if (/^pants_shin/.test(name)) return 'shin' + L;
  if (/^(sneaker)/.test(name)) return 'foot' + L;
  return null;
}

export const NEXO_PALETTES = {
  nexo: {},
  ember: { jacket: '#7a2a22', accent: '#ff8a3c', pants: '#2a1a18', hair: '#2a120c', skin: '#c58a63' },
  frost: { jacket: '#dfe9f3', accent: '#7fd8ff', pants: '#3a4a64', hair: '#e9eef5', skin: '#e8b895', shirt: '#ffffff' },
  sky: { jacket: '#1f4f9a', accent: '#ffd23c', pants: '#162a4e', hair: '#3a2410', skin: '#8d5a3c' },
  violet: { jacket: '#4a2a7a', accent: '#d58bff', pants: '#241438', hair: '#150c24', skin: '#f0c6a4' },
  onyx: { jacket: '#15171c', accent: '#35e0a8', pants: '#0e1014', hair: '#0a0a0e', skin: '#6a4430' },
};

/** → { parts: [{ name, bone, geo, mat }], materials } with geometry in kid rest space. */
export function buildNexoParts(rest, paletteKey = 'nexo') {
  const actor = createNexoCharacter(NEXO_PALETTES[paletteKey] || {});
  actor.updateMatrixWorld(true);
  const parts = [];
  actor.traverse((o) => {
    if (!o.isMesh || o.name === 'ground_shadow_fake') return;
    const side = /_(-1|1)$/.test(o.name) ? (o.name.endsWith('_-1') ? -1 : 1) : 0;
    const bone = boneFor(o.name, side);
    if (!bone || !rest[bone]) return;
    const geo = o.geometry.clone();
    const m = new THREE.Matrix4().copy(o.matrixWorld);   // actor space (rest pose)
    // sideways re-fit: Nexo is wider than the rig, so squeeze the core and pull limbs in to the rig's joints
    const sx = side || 0;
    const wx = /^(hoodie_body|hood_back|shirt_panel|front_zip|chest_patch|hip_shell|backpack)/.test(o.name) ? TORSO_X : 1;
    const shift = /^(sleeve|forearm|hand_)/.test(o.name) ? -ARM_SHIFT * sx : /^(pants_|utility|sneaker)/.test(o.name) ? -LEG_SHIFT * sx : 0;
    const fit = new THREE.Matrix4().makeTranslation(shift / S, 0, 0).multiply(new THREE.Matrix4().makeScale(wx, 1, 1));
    // Nexo's -1 side is the rig's right (-X) side, which is also negative x: no mirroring needed
    geo.applyMatrix4(new THREE.Matrix4().makeScale(S, S, S).multiply(fit).multiply(m));
    parts.push({ name: o.name, bone, geo, mat: o.material });
  });
  return { parts };
}
