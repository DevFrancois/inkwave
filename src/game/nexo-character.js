/**
 * NEXO Character Kit — original stylized humanoid, procedural Three.js asset
 * Three.js r160+ | ES module
 *
 * API:
 *   const actor = createNexoCharacter({ skin, hair, accent, jacket, pants });
 *   scene.add(actor);
 *   actor.updateAnimation(deltaSeconds, "idle" | "walk" | "run" | "jump");
 *   actor.setPalette({ accent: "#ff6a35" });
 *
 * This is an editable procedural prototype. For production deformation/retargeting,
 * replace the pivot-based animation rig with a Blender-authored skinned GLB.
 */
import * as THREE from "three";

const DEFAULTS = {
  skin: "#a96f50", hair: "#171c2c", accent: "#28d5f2",
  jacket: "#20283a", shirt: "#edf3f8", pants: "#182235",
  shoes: "#101725", sole: "#eaf2fb", eye: "#10131d",
  detail: "#65748c", warm: "#f0a66f"
};

export function createNexoCharacter(options = {}) {
  const palette = { ...DEFAULTS, ...options };
  const materials = {};
  const makeMaterial = (key, color) => new THREE.MeshStandardMaterial({
    color, roughness: key === "accent" ? 0.27 : key === "detail" ? 0.42 : 0.68,
    metalness: key === "accent" ? 0.16 : key === "detail" ? 0.22 : 0,
  });
  Object.entries(palette).forEach(([k, v]) => materials[k] = makeMaterial(k, v));

  const actor = new THREE.Group();
  actor.name = "NEXO_Character";
  actor.userData.asset = { title: "NEXO", version: "1.0.0", style: "original urban toon" };
  const pivots = {};
  const meshByName = {};

  function mesh(name, parent, geometry, material, pos, scale) {
    const o = new THREE.Mesh(geometry, materials[material]);
    o.name = name; o.position.set(...pos);
    if (scale) o.scale.set(...scale);
    o.castShadow = true; o.receiveShadow = true;
    parent.add(o); meshByName[name] = o; return o;
  }
  function ball(name, parent, material, pos, scale, detail = 24) {
    return mesh(name, parent, new THREE.SphereGeometry(1, detail, 18), material, pos, scale);
  }
  function capsule(name, parent, material, pos, radius, length) {
    return mesh(name, parent, new THREE.CapsuleGeometry(radius, length, 6, 14), material, pos);
  }
  function rounded(name, parent, material, pos, size, bevel = 0.06) {
    // Beveled silhouette approximation using a bevelled box-like profile.
    const geo = new THREE.BoxGeometry(...size, 3, 3, 3);
    return mesh(name, parent, geo, material, pos);
  }

  // Root proportions: compact athletic body, larger head, broad sneakers.
  const pelvis = new THREE.Group(); pelvis.name = "Pelvis"; pelvis.position.y = 0.92; actor.add(pelvis); pivots.pelvis = pelvis;
  ball("hip_shell", pelvis, "pants", [0, -0.02, 0], [0.34, 0.22, 0.24]);
  const torso = new THREE.Group(); torso.name = "Torso"; torso.position.y = 0.18; pelvis.add(torso); pivots.torso = torso;
  ball("hoodie_body", torso, "jacket", [0, 0.23, 0], [0.43, 0.47, 0.29]);
  ball("hood_back", torso, "pants", [0, 0.47, -0.12], [0.27, 0.22, 0.18]);
  ball("shirt_panel", torso, "shirt", [0, 0.12, 0.265], [0.20, 0.24, 0.045]);
  rounded("front_zip", torso, "accent", [0, 0.23, 0.295], [0.035, 0.39, 0.025]);
  rounded("chest_patch", torso, "detail", [-0.24, 0.27, 0.20], [0.10, 0.08, 0.035]);
  ball("neck", torso, "skin", [0, 0.67, 0], [0.15, 0.16, 0.15]);

  const headPivot = new THREE.Group(); headPivot.name = "HeadPivot"; headPivot.position.set(0, 0.78, 0.015); torso.add(headPivot); pivots.head = headPivot;
  ball("face", headPivot, "skin", [0, 0, 0.025], [0.39, 0.43, 0.34], 32);
  // Original swept hair: cap + offset geometric locks, not franchise tentacles.
  ball("hair_base", headPivot, "hair", [0, 0.25, -0.005], [0.43, 0.28, 0.36], 28);
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.095;
    ball(`hair_lock_${i}`, headPivot, i === 1 || i === 6 ? "accent" : "hair",
      [x + (i % 2 ? 0.025 : -0.01), 0.34 - Math.abs(i - 3.5) * 0.022, 0.15],
      [0.115, 0.15, 0.14], 18);
  }
  ball("sideburn_L", headPivot, "hair", [-0.29, 0.08, 0.08], [0.10, 0.22, 0.13]);
  ball("sideburn_R", headPivot, "hair", [0.29, 0.08, 0.08], [0.10, 0.22, 0.13]);
  ball("ear_L", headPivot, "skin", [-0.40, -0.02, 0], [0.08, 0.12, 0.08]);
  ball("ear_R", headPivot, "skin", [0.40, -0.02, 0], [0.08, 0.12, 0.08]);
  for (const s of [-1, 1]) {
    ball(`eye_sclera_${s}`, headPivot, "shirt", [s * 0.145, 0.035, 0.315], [0.105, 0.13, 0.035]);
    ball(`eye_iris_${s}`, headPivot, "accent", [s * 0.145 + 0.01, 0.02, 0.348], [0.055, 0.078, 0.02]);
    ball(`eye_pupil_${s}`, headPivot, "eye", [s * 0.145 + 0.01, 0.02, 0.36], [0.027, 0.045, 0.012]);
    ball(`eye_glint_${s}`, headPivot, "shirt", [s * 0.145 + 0.025, 0.052, 0.37], [0.018, 0.022, 0.01]);
    rounded(`brow_${s}`, headPivot, "hair", [s * 0.15, 0.17, 0.31], [0.16, 0.035, 0.035]);
  }
  ball("nose", headPivot, "skin", [0, -0.055, 0.34], [0.05, 0.045, 0.04]);
  rounded("mouth", headPivot, "hair", [0, -0.145, 0.326], [0.09, 0.012, 0.012]);

  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const armPivot = new THREE.Group(); armPivot.name = side < 0 ? "Arm_L" : "Arm_R";
    armPivot.position.set(side * 0.43, 0.58, 0); torso.add(armPivot); arms.push(armPivot); pivots[armPivot.name] = armPivot;
    capsule(`sleeve_${side}`, armPivot, "jacket", [0, -0.20, 0], 0.13, 0.26);
    ball(`sleeve_cuff_${side}`, armPivot, "accent", [0, -0.34, 0.015], [0.13, 0.065, 0.13]);
    capsule(`forearm_${side}`, armPivot, "skin", [0, -0.49, 0.025], 0.085, 0.20);
    ball(`hand_${side}`, armPivot, "skin", [0, -0.64, 0.045], [0.105, 0.11, 0.09]);

    const legPivot = new THREE.Group(); legPivot.name = side < 0 ? "Leg_L" : "Leg_R";
    legPivot.position.set(side * 0.18, -0.12, 0); pelvis.add(legPivot); legs.push(legPivot); pivots[legPivot.name] = legPivot;
    capsule(`pants_thigh_${side}`, legPivot, "pants", [0, -0.22, 0], 0.14, 0.26);
    capsule(`pants_shin_${side}`, legPivot, "pants", [0, -0.52, 0.02], 0.105, 0.30);
    rounded(`utility_pocket_${side}`, legPivot, "jacket", [side * 0.07, -0.30, 0.12], [0.16, 0.17, 0.09]);
    ball(`sneaker_${side}`, legPivot, "shoes", [0, -0.75, 0.13], [0.18, 0.13, 0.29]);
    ball(`sneaker_sole_${side}`, legPivot, "sole", [0, -0.82, 0.15], [0.19, 0.055, 0.30]);
    rounded(`sneaker_stripe_${side}`, legPivot, "accent", [0, -0.72, 0.31], [0.18, 0.035, 0.025]);
  }
  rounded("backpack", actor, "pants", [0, 1.48, -0.31], [0.40, 0.42, 0.18]);
  rounded("backpack_badge", actor, "accent", [0, 1.50, -0.41], [0.14, 0.10, 0.025]);
  ball("ground_shadow_fake", actor, "detail", [0, 0.025, 0], [0.42, 0.025, 0.30]);

  actor.userData.parts = meshByName;
  actor.userData.pivots = pivots;
  actor.userData.setPalette = (changes = {}) => {
    Object.entries(changes).forEach(([key, color]) => {
      if (!materials[key]) return;
      materials[key].color.set(color);
    });
  };
  actor.userData.updateAnimation = (dt, state = "idle") => {
    actor.userData._time = (actor.userData._time || 0) + dt;
    const t = actor.userData._time;
    const speed = state === "run" ? 11 : 7;
    const active = state === "walk" || state === "run";
    if (active) {
      legs[0].rotation.x = Math.sin(t * speed) * (state === "run" ? 0.85 : 0.60);
      legs[1].rotation.x = -Math.sin(t * speed) * (state === "run" ? 0.85 : 0.60);
      arms[0].rotation.x = -Math.sin(t * speed) * 0.48;
      arms[1].rotation.x = Math.sin(t * speed) * 0.48;
      actor.position.y = Math.abs(Math.sin(t * speed)) * (state === "run" ? 0.075 : 0.04);
    } else if (state === "jump") {
      actor.position.y = Math.abs(Math.sin(t * 3)) * 0.5;
      arms[0].rotation.z = 0.45; arms[1].rotation.z = -0.45;
    } else {
      legs.forEach(l => l.rotation.x = 0);
      arms.forEach((a, i) => { a.rotation.x = Math.sin(t * 1.4 + i) * 0.035; a.rotation.z = 0; });
      actor.position.y = 0;
    }
    headPivot.rotation.y = Math.sin(t * 0.65) * 0.055;
    torso.rotation.z = active ? Math.sin(t * speed) * 0.025 : 0;
  };
  return actor;
}
