// Rain streaks for the 'rain' weather (Environment.setTheme(name, 'rain')).
// One draw call: N camera-following quads, each stretched along the fall direction and turned to face the camera
// around that axis. The drops live in a box that wraps around the camera (mod in the vertex shader), so they stay put
// in the world while you move, and nothing is updated on the CPU but two uniforms per frame.
// count: ~700 on phones (touch), ~1800 elsewhere. Depth-tested (rain stops at walls and roofs in front of you), no
// depth write, soft alpha: it never hides a rival, it only veils the far end of the stage a little.
import * as THREE from 'three';

const VERT = /* glsl */`
attribute vec4 aSeed;      // xyz position in the box (0..1), w = random
attribute vec2 aCorner;    // x -1..1 across the streak, y 0..1 along it
uniform vec3 uCam;
uniform vec3 uBox;
uniform float uTime;
uniform vec3 uFall;        // fall velocity (m/s), mostly down with a little wind
uniform float uLen;
uniform float uWidth;
varying float vA;
varying float vAlong;
void main() {
  float speed = 0.85 + 0.3 * aSeed.w;
  vec3 p = aSeed.xyz * uBox + uFall * speed * uTime;
  p = mod(p - uCam + uBox * 0.5, uBox) + uCam - uBox * 0.5;   // wrap around the camera
  vec3 dir = normalize(uFall);
  vec3 toCam = normalize(uCam - p);
  vec3 side = normalize(cross(dir, toCam));
  vec3 w = p + dir * (aCorner.y * uLen * (0.7 + 0.6 * aSeed.w)) + side * aCorner.x * uWidth;
  vec4 mv = modelViewMatrix * vec4(w, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  // fade in from the lens (no streak across the face of the screen) and out toward the box edge
  vA = smoothstep(0.6, 2.2, d) * (1.0 - smoothstep(uBox.x * 0.32, uBox.x * 0.5, d));
  vAlong = aCorner.y;
}
`;

const FRAG = /* glsl */`
uniform vec3 uColor;
uniform float uOpacity;
varying float vA;
varying float vAlong;
void main() {
  float a = vA * uOpacity * sin(vAlong * 3.14159265);   // soft head and tail
  if (a < 0.004) discard;
  gl_FragColor = vec4(uColor, a);
}
`;

export class Rain {
  constructor(scene, { count = 1800 } = {}) {
    const g = new THREE.BufferGeometry();
    const n = count;
    const pos = new Float32Array(n * 4 * 3);   // unused but three wants a position attribute (also for bounds)
    const seed = new Float32Array(n * 4 * 4);
    const corner = new Float32Array(n * 4 * 2);
    const idx = new (n * 4 > 65535 ? Uint32Array : Uint16Array)(n * 6);
    const C = [[-1, 0], [1, 0], [1, 1], [-1, 1]];
    let s = 0x2545f491;
    const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
    for (let i = 0; i < n; i++) {
      const sx = rnd(), sy = rnd(), sz = rnd(), sw = rnd();
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k;
        seed.set([sx, sy, sz, sw], v * 4);
        corner.set(C[k], v * 2);
      }
      idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    g.setAttribute('aCorner', new THREE.BufferAttribute(corner, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.U = {
      uCam: { value: new THREE.Vector3() },
      uBox: { value: new THREE.Vector3(26, 16, 26) },
      uTime: { value: 0 },
      uFall: { value: new THREE.Vector3(1.4, -11.5, 0.6) },
      uLen: { value: 0.75 },
      uWidth: { value: 0.011 },
      uColor: { value: new THREE.Color(0.78, 0.84, 0.92) },
      uOpacity: { value: 0.42 },
    };
    const m = new THREE.ShaderMaterial({ uniforms: this.U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, fog: false });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.name = 'Rain';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.mesh.visible = false;
    this.mesh.matrixAutoUpdate = false;
    scene.add(this.mesh);
  }

  /** k: 0 = off, 1 = rain. color: a lit tint (the sky's horizon colour reads right by day and at dusk). */
  set(k, color) {
    this.mesh.visible = k > 0;
    this.U.uOpacity.value = 0.42 * k;
    if (color) this.U.uColor.value.copy(color).lerp(new THREE.Color(1, 1, 1), 0.35);
  }

  update(time, camera) {
    if (!this.mesh.visible || !camera) return;
    this.U.uTime.value = time;
    this.U.uCam.value.copy(camera.position);
  }

  dispose() {
    this.mesh.parent?.remove(this.mesh);
    this.mesh.geometry.dispose(); this.mesh.material.dispose();
  }
}
