// Contact shadows: a soft dark patch on the ground under every kid (ambient-occlusion style).
//
// Phones render the sun's shadow map only for the static world (see main.js, static shadow mode), so the kids cast
// nothing there and look pasted onto the floor. One instanced quad per kid fixes that for the price of a single draw
// call: the patch sits on the surface under the feet, fades and widens as the kid rises (jumps, falls) and disappears
// under water.
import * as THREE from 'three';
import { G } from '../core/ctx.js';

const MAX = 16;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export class ContactShadows {
  constructor(scene) {
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.alpha = new THREE.InstancedBufferAttribute(new Float32Array(MAX), 1);
    this.alpha.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aAlpha', this.alpha);
    const mat = new THREE.ShaderMaterial({
      name: 'ContactShadow',
      // multiply: the patch scales what is under it, so it reads the same on bright HDR sand as on dark planks
      transparent: true, depthWrite: false, blending: THREE.MultiplyBlending, premultipliedAlpha: true,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { uColor: { value: new THREE.Color(0x2a3d66) } },
      vertexShader: /* glsl */`
        attribute float aAlpha; varying vec2 vUv; varying float vA;
        void main(){ vUv = uv; vA = aAlpha; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`
        uniform vec3 uColor; varying vec2 vUv; varying float vA;
        void main(){
          float r = length(vUv - 0.5) * 2.0;
          float a = 1.0 - smoothstep(0.0, 1.0, r); a = sqrt(a) * 0.7 + a * 0.3;   // soft edge, dark wide core
          gl_FragColor = vec4(mix(vec3(1.0), uColor, a * vA), 1.0);
        }`,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, MAX);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    this.mesh.name = 'ContactShadows';
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.enabled = true;
    this._probe = { normal: new THREE.Vector3() };
  }

  update() {
    const list = G.actors || [];
    let n = 0;
    if (this.enabled && G.physics) {
      for (const a of list) {
        if (n >= MAX) break;
        const root = a.character?.root;
        if (!a.alive || !root || !root.visible || a.submerged) continue;
        const o = G.physics.groundProbe(a.pos.x, a.pos.y, a.pos.z, 0.4, 6, 0.05, this._probe, false);
        if (!o.hit) continue;
        const h = Math.max(0, a.pos.y - o.y);
        const k = 1 - Math.min(1, h / 3.2);
        if (k <= 0.02) continue;
        const size = 0.95 + h * 0.35;
        _q.setFromUnitVectors(_up, o.normal);
        _m.compose(_p.set(a.pos.x, o.y + 0.03, a.pos.z), _q, _s.set(size, 1, size));
        this.mesh.setMatrixAt(n, _m);
        this.alpha.array[n] = 0.72 * k;
        n++;
      }
    }
    this.mesh.count = n;
    if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.alpha.needsUpdate = true; }
  }
}
