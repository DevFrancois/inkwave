// Weapon models (baked-colour toy water guns). Each is a compact JSON mesh + a 512² JPEG; Character swaps its procedural
// weapon shell for one of these while keeping the kind's grips, animation and muzzle logic.
import * as THREE from 'three';

const SCALE = 0.3;
const cache = new Map();
const b64 = (s, T) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); };
const url = (f) => new URL('../../assets/models/weapons/' + f, import.meta.url).href;

export function weaponSkin(id) { const e = cache.get(id); return e && e.skin ? e.skin : null; }

/** Start loading (idempotent); resolves with the skin or null when the weapon has no model. */
export function loadWeaponSkin(id) {
  let e = cache.get(id);
  if (e) return e.promise;
  e = { skin: null };
  e.promise = Promise.all([fetch(url(id + '.json')).then((r) => r.json()), new THREE.TextureLoader().loadAsync(url(id + '.jpg'))]).then(([j, tex]) => {
    tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(b64(j.pos, Float32Array), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(b64(j.nrm, Float32Array), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(b64(j.uv, Float32Array), 2));
    geo.setIndex(new THREE.BufferAttribute(b64(j.idx, Uint16Array), 1));
    const g = j.meta.grip, m = j.meta.muzzle;
    geo.translate(-g[0], -g[1], -g[2]); geo.scale(SCALE, SCALE, SCALE);
    geo.computeBoundingSphere();
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
    e.skin = { geo, mat, muzzle: new THREE.Vector3((m[0] - g[0]) * SCALE, (m[1] - g[1]) * SCALE, (m[2] - g[2]) * SCALE) };
    return e.skin;
  }).catch((err) => { console.warn('[guerrilla] weapon model', id, err); return null; });
  cache.set(id, e);
  return e.promise;
}
