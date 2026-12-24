// Tide War ("Marea"): one big wave between the two sand castles. Water shot INTO the wave from behind pushes it toward
// the rival; the team whose wave reaches the rival castle wins (at time up: whoever it is closer to). Online the host
// counts the pushes and records the wave on its timeline; everyone else follows (netEvent).
import * as THREE from 'three';
import { G, clamp } from '../core/ctx.js';

export const TIDE = { mapId: 'playa', duration: 180, end: 20.2, maxV: 1.5, k: 0.07, decay: 1.5, height: 4.6, halfW: 25.8 };
const dirOf = (team) => (team === 0 ? 1 : -1);   // team 0 spawns at -z

const NOISE = `float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float net(vec2 q){vec2 w=vec2(n(q*.9),n(q*.9+9.))*.9;float a=abs(n(q*1.7+w)-n(q.yx*1.7-w+5.)),b=abs(n(q*2.9-w)-n(q.yx*2.9+w+17.));float x=1.-smoothstep(0.,.13,a),y=1.-smoothstep(0.,.11,b);return clamp(x*x*.8+y*y*.45,0.,1.);}`;

function waterMaterial(flat) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { c: { value: new THREE.Color(0x8fdcff) }, cz: { value: 0 }, t: { value: 0 } },
    vertexShader: `varying vec3 w;varying vec3 nn;varying vec2 q;void main(){q=uv;vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;nn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*m;}`,
    fragmentShader: NOISE + `uniform vec3 c;uniform float cz;uniform float t;varying vec3 w;varying vec3 nn;varying vec2 q;void main(){ vec3 V=normalize(cameraPosition-w),Nn=normalize(nn);if(dot(V,Nn)<0.)Nn=-Nn;float a;vec3 k;` + (flat ? `
      float l=net(w.xz*.8+vec2(t*.35,t*.2));float d=abs(w.z-cz);float fo=smoothstep(.62,.3,d/5.+.35*n(w.xz*1.6+t*.4)+.1*n(w.xz*6.));k=c*(.6+.35*n(w.xz*.4))+vec3(.03,.12,.14)+(c*.7+.3)*l*.42;k=mix(k,vec3(.95,.99,1.),fo*.85);a=.55;` : `
      float y=clamp(w.y/4.6,0.,1.);float st=n(vec2(w.x*1.5+n(vec2(w.x*.7,q.y*3.))*1.6,q.y*5.-t));float ln=net(vec2(w.x*.55,q.y*4.5-t*.8));
      k=mix(c*.42,mix(c,vec3(.45,.95,1.),.42)*1.06,smoothstep(.05,.95,y));k+=(c*.6+.4)*ln*.28+st*.1;
      float fr=pow(1.-max(dot(V,Nn),0.),3.);k=mix(k,vec3(.7,.92,1.),fr*.4);
      float cr=smoothstep(.13,.02,abs(q.y-.5)-.05*n(vec2(w.x*2.2+t,q.y*9.))+.04*n(vec2(w.x*7.,q.y*30.))-.02);float ft=smoothstep(.95,.35,w.y+.8*n(vec2(w.x*1.7+t,w.z*2.))-.1);
      k=mix(k,vec3(.95,.99,1.),clamp(max(cr,ft*.92),0.,1.));a=mix(.86,.68,y);`) + `
      gl_FragColor=vec4(k,a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
}

// breaking wave: profile (z, y) travelling +z; uv.y 0 back foot → .5 lip → 1 front foot
function waveGeometry() {
  const curve = (pts) => new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(z, y, 0)), false, 'centripetal').getPoints(24);
  const pr = [...curve([[-4.6, 0], [-3.4, .5], [-2.2, 1.7], [-1.2, 3.1], [-.1, 4.1], [1.1, 4.45], [2.1, 4.05], [2.6, 3.3]]),
    ...curve([[2.45, 3.35], [1.6, 3.55], [.75, 3.05], [.3, 2.1], [.35, 1.1], [1, .35], [2, 0]])];
  const NX = 100, W = TIDE.halfW, P = [], U = [], I = [], R = pr.length;
  for (let i = 0; i <= NX; i++) {
    const x = -W + 2 * W * i / NX, s = .9 + .13 * Math.sin(x * .55) + .07 * Math.sin(x * 1.3 + 2), dz = .9 * Math.sin(x * .28) + .35 * Math.sin(x * .9);
    pr.forEach((q, j) => { P.push(x, q.y * s, q.x * (.92 + .1 * Math.sin(x * .8)) + dz * .5); U.push(i / NX, j / (R - 1)); });
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j; I.push(a, a + R, a + 1, a + 1, a + R, a + R + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}

const CSS = `.tide{position:fixed;z-index:12;left:50%;top:calc(env(safe-area-inset-top,0px) + 46px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none;font:800 12px Rubik,sans-serif;color:#fff;white-space:nowrap}
.tide__row{display:flex;align-items:center;gap:8px}.tide__bar{position:relative;width:min(236px,36vw);height:14px;border-radius:9px;box-shadow:0 0 0 2px #fff,0 0 0 4px #0b1a3a}
.tide__k{position:absolute;top:-6px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#fff;border:3px solid #0b1a3a;box-sizing:border-box}.tide svg{width:26px;height:26px}
.tide__tip{padding:2px 10px;border-radius:10px;font-size:11px;background:#0b1a3acc}
#ui-root:has(.iw-screen) .tide,#ui-root:has(.iw-modal) .tide{display:none}
#ui-root:has(.tide:not([hidden])) .iw-turf{display:none}`;
const castle = (flag) => `<svg viewBox="0 0 32 32"><path d="M3 29V12h3v3h3v-3h3v3h2V5h4v10h2v-3h3v3h3v-3h3v17z" fill="#f2c86f" stroke="#0b1a3a" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 5V1l7 2-7 2" fill="${flag}" stroke="#0b1a3a" stroke-width="1.2"/><path d="M13 29v-6a3 3 0 0 1 6 0v6z" fill="#0b1a3a"/></svg>`;

export class TideRules {
  constructor(match) {
    this.match = match;
    this.z = 0; this.v = 0; this.press = [0, 0]; this.pusher = 0; this.sendT = 0; this.t = 0; this.netZ = 0;
    this.wave = new THREE.Mesh(waveGeometry(), waterMaterial(false)); this.wave.renderOrder = 5; this.wave.frustumCulled = false;
    this.flood = new THREE.Mesh(new THREE.PlaneGeometry(TIDE.halfW * 2, 1).rotateX(-Math.PI / 2), waterMaterial(true)); this.flood.renderOrder = 4; this.flood.visible = false;
    this.spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: 0xf4fcff }), 140); this.spray.frustumCulled = false;
    G.scene.add(this.wave, this.flood, this.spray);
    this._m = new THREE.Matrix4();
    this._hud();
    this._view(0);
  }

  get follower() { return !!this.match.follower; }

  _hud() {
    if (typeof document === 'undefined') return;
    const hex = (t) => '#' + new THREE.Color(G.teamColors[t]).getHexString();
    const el = this.el = document.createElement('div'); el.className = 'tide'; el.hidden = true;
    el.innerHTML = `<style>${CSS}</style><div class="tide__row">${castle(hex(0))}<div class="tide__bar"><i class="tide__k"></i></div>${castle(hex(1))}</div><div class="tide__tip"></div>`;
    (document.getElementById('ui-root') || document.body).appendChild(el);
    this.knob = el.querySelector('.tide__k'); this.bar = el.querySelector('.tide__bar'); this.tip = el.querySelector('.tide__tip');
    this.colors = [hex(0), hex(1)];
  }

  // ---- pushes (host / offline only)
  push(team, amount) { if (!this.follower && this.match.state === 'playing') this.press[team] += amount; }
  _crosses(z0, z1, team) { return (z0 - this.z) * (z1 - this.z) <= 0 && (z1 - z0) * dirOf(team) > 0; }
  // a round in flight: counts once, when it goes into the wave from its own team's side
  shot(p) {
    if (p.tided || p.pos.y > TIDE.height || !this._crosses(p.prev.z, p.pos.z, p.team)) return;
    p.tided = true;
    this.push(p.team, p.type === 'drop' ? 0.35 : p.type === 'slosh' ? 0.5 : p.type === 'blast' ? 2.5 : 1);
  }
  beam(from, dir, len, team, charge) { if (this._crosses(from.z, from.z + dir.z * len, team)) this.push(team, 1 + 4 * charge); }
  blast(at, team) { if (Math.abs(at.z - this.z) < 3.5 && (this.z - at.z) * dirOf(team) > -1) this.push(team, 4); }

  update(dt) {
    const M = this.match;
    if (M.state !== 'playing') return;
    if (this.follower) this.z += (this.netZ + this.v * 0.1 - this.z) * Math.min(1, dt * 6);
    else {
      const k = Math.exp(-dt / TIDE.decay); this.press[0] *= k; this.press[1] *= k;
      const want = clamp((this.press[0] - this.press[1]) * TIDE.k, -TIDE.maxV, TIDE.maxV);
      this.v += (want - this.v) * Math.min(1, dt * 3);
      this.z = clamp(this.z + this.v * dt, -TIDE.end, TIDE.end);
      if ((this.sendT += dt) > 0.2) { this.sendT = 0; G.netm?.recZone?.([Math.round(this.z * 100) / 100, Math.round(this.v * 100) / 100]); }
      if (Math.abs(this.z) >= TIDE.end) { M.setState('finish'); return; }
    }
    // the wave sweeps whoever it runs into on the losing side (only squidkids this device owns)
    if (Math.abs(this.v) > 0.25) {
      const s = Math.sign(this.v), losing = s > 0 ? 1 : 0;
      for (const a of M.actors) if (!a.remote && a.alive && a.team === losing && a.pos.y < 2 && Math.abs(a.pos.z - this.z) < 0.8) a.pos.z = this.z + s * 0.8;
    }
  }

  netEvent(e) { this.netZ = e[0]; this.v = e[1]; }

  // share of the beach team 0 holds (0..1): the end-of-match bar
  share() { return clamp(0.5 + this.z / (2 * TIDE.end), 0, 1); }
  winner() { return this.z > 0.3 ? 0 : this.z < -0.3 ? 1 : null; }

  // visuals + HUD, every frame in every state
  _view(dt) {
    this.t += dt;
    if (Math.abs(this.v) > 0.08) this.pusher = this.v > 0 ? 0 : 1;
    const dir = dirOf(this.pusher), grow = clamp(0.3 + Math.abs(this.v) * 0.4 + Math.abs(this.z) / 22, 0.3, 0.75);
    const col = G.teamColors[this.pusher];
    this.wave.position.z = this.z; this.wave.rotation.y = dir > 0 ? 0 : Math.PI; this.wave.scale.y = grow;
    for (const m of [this.wave.material, this.flood.material]) { m.uniforms.c.value.set(col); m.uniforms.t.value = this.t; }
    // conquered water: from the wave back to the middle line
    const reach = this.z * dir;
    this.flood.visible = reach > 1.5;
    if (this.flood.visible) { this.flood.scale.z = reach - 1; this.flood.position.set(0, 0.12, dir * (reach - 1) / 2); this.flood.material.uniforms.cz.value = this.z; }
    for (let i = 0; i < this.spray.count; i++) {
      const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
      const life = (this.t * (0.7 + r2) + r1) % 1, sz = (0.03 + 0.08 * r2 * r2) * (1 - life) * grow * 1.6;
      this._m.makeScale(sz, sz, sz);
      this._m.setPosition((r1 * 2 - 1) * TIDE.halfW, 4.4 * grow + life * 1.4 - life * life * 2.6, this.z + dir * (0.8 + life * 2.6));
      this.spray.setMatrixAt(i, this._m);
    }
    this.spray.instanceMatrix.needsUpdate = true;
    if (this.el) {
      const M = this.match;
      this.el.hidden = M.state !== 'playing' || M.paused;
      const p = this.share() * 100;
      this.knob.style.left = `${p}%`;
      this.bar.style.background = `linear-gradient(90deg,${this.colors[0]} ${p}%,${this.colors[1]} ${p}%)`;
      const mine = M.local ? M.local.team : 0, lead = this.z * dirOf(mine);
      this.tip.textContent = lead < -3 ? 'Shoot the wave to push it back!' : lead > 3 ? 'Keep pushing!' : 'Shoot the wave!';
    }
  }

  dispose() {
    G.scene.remove(this.wave, this.flood, this.spray);
    for (const o of [this.wave, this.flood, this.spray]) { o.geometry.dispose(); o.material.dispose(); }
    this.el?.remove();
  }
}
