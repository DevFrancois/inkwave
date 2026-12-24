// Match surprises: a giant wave that sweeps the stage, and life rings that drop with a short power.
// Offline matches only (turf / zones): online play is host-authoritative and these are not synced yet.
import * as THREE from 'three';
import { G, on } from '../core/ctx.js';
import { PLAYER } from '../config.js';
import { GroundHit } from './physics.js';

// waves come at fixed points of the clock, so every match has at least two and they never pile up
const waveTimes = (duration) => (duration <= 120 ? [0.25, 0.62] : [0.2, 0.5, 0.78]).map((k) => duration * k);
const WAVE = { warn: 3, speed: 15, height: 5 };
const RING = { first: 12, every: 22, max: 2, radius: 1.3 };
const KINDS = [
  { id: 'triple', label: 'TRIPLE SPLASH', color: '#27b6ff', time: 8 },
  { id: 'shield', label: 'BUBBLE SHIELD', color: '#2fd9b4', time: 6 },
  { id: 'jump', label: 'SUPER JUMP', color: '#ffb020', time: 10 },
];
const UP = new THREE.Vector3(0, 1, 0);
const FOAM = new THREE.Color('#eafcff');
const v = new THREE.Vector3();
const gh = new GroundHit();
// is there floor a little way ahead? (the wave must never wash anyone off the stage into the sea)
const floorAhead = (a, dir) => [1.2, 2.2].every((d) => G.physics.groundProbe(a.pos.x + dir * d, a.pos.y + 0.6, a.pos.z, 0.5, 2.2, PLAYER.footRadius, gh, false).hit);

export function initEvents(game) {
  const root = document.getElementById('ui-root');
  const banner = document.createElement('div');
  banner.className = 'wr-event';
  root.appendChild(banner);
  let bannerT = 0;
  const say = (title, sub, color, secs = 2.4) => {
    banner.innerHTML = `<b style="color:${color}">${title}</b><span>${sub}</span>`;
    banner.style.borderColor = color;
    banner.classList.add('is-on');
    bannerT = secs;
  };

  // Triple splash: the gun's own shot, plus two more from the same muzzle (no extra water cost)
  const P = G.projectiles;
  for (const name of ['fireShooter', 'fireBlaster', 'fireDualies', 'fireSplatling', 'fireStream', 'fireTwin']) {
    const orig = P[name].bind(P);
    const spreadAt = name === 'fireStream' ? 3 : 2;
    P[name] = (...args) => {
      const out = orig(...args);
      if (args[0].buffs?.triple > 0) {
        const extra = args.slice();
        extra[spreadAt] = (extra[spreadAt] || 0) + 9;
        orig(...extra); orig(...extra);
      }
      return out;
    };
  }

  // ---- the wave: a curling ribbon, extruded along z, travelling along x (both teams are hit the same way)
  const waveGroup = new THREE.Group();
  const prof = [[-4.6, 0], [-3.1, 0.55], [-1.9, 1.5], [-0.9, 2.55], [0.1, 3.05], [1.0, 2.95], [1.6, 2.45], [1.5, 1.95], [0.95, 2.15], [0.45, 1.8], [0.6, 0.9], [1.3, 0]];
  const cLow = new THREE.Color('#043d8f'), cMid = new THREE.Color('#0892d8'), cTop = new THREE.Color('#7ff0ff');
  const buildWave = (len) => {
    waveGroup.clear();
    const SEG = 40, pos = [], col = [], idx = [], c = new THREE.Color();
    for (let j = 0; j <= SEG; j++) {
      const z = (j / SEG - 0.5) * len;
      prof.forEach(([x, y], i) => {
        const k = 1 + Math.sin(j * 1.1) * 0.11 + Math.sin(j * 2.6 + i * 0.6) * 0.06;
        pos.push(x, y * k, z);
        const h = y / 3.05;
        c.copy(cLow).lerp(cMid, Math.min(1, h * 1.8));
        if (h > 0.62) c.lerp(cTop, Math.min(1, (h - 0.62) * 2.4));
        if (i > 1 && i < 8 && Math.sin(j * 3.1 + i * 0.4) > 0.8) c.lerp(cTop, 0.55);   // streaks down the face
        col.push(c.r, c.g, c.b);
      });
    }
    const n = prof.length;
    for (let j = 0; j < SEG; j++) for (let i = 0; i < n - 1; i++) {
      const a = j * n + i, b = a + n;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    const body = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    body.renderOrder = 3;
    body.scale.set(1.25, 1.6, 1);
    waveGroup.add(body);
    const crest = [];
    for (let j = 0; j <= SEG; j++) crest.push(new THREE.Vector3(1.55, 2.5 * (1 + Math.sin(j * 1.1) * 0.11) + Math.sin(j * 2.3) * 0.14, (j / SEG - 0.5) * len));
    const foam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crest), 160, 0.2, 6), new THREE.MeshBasicMaterial({ color: FOAM }));
    foam.position.set(0.4, 1.6, 0);
    waveGroup.add(foam);
    const froth = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), foam.material, 130);
    const mx = new THREE.Matrix4();
    for (let i = 0; i < 130; i++) {
      const s = 0.16 + Math.random() * 0.34, j = (i + Math.random()) / 130 * SEG;
      const top = 1.6 * (2.95 * (1 + Math.sin(j * 1.1) * 0.11));
      mx.makeScale(s, s, s).setPosition(1.3 + Math.random() * 1.1, top - 0.1 - Math.random() * 0.7, (j / SEG - 0.5) * len);
      froth.setMatrixAt(i, mx);
    }
    waveGroup.add(froth);
  };

  // ---- life rings
  const ringGeo = (() => {
    const g = new THREE.TorusGeometry(0.52, 0.19, 12, 48).toNonIndexed();
    const p = g.attributes.position, col = [], red = new THREE.Color('#ff4a40'), white = new THREE.Color('#ffffff');
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const c = Math.floor((Math.atan2(y, x) + Math.PI) / (Math.PI / 4)) % 2 ? red : white;
      for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return g;
  })();
  const ringMat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const rings = [];
  const dropRing = (match) => {
    const nodes = G.nav?.nodes;
    if (!nodes?.length || rings.length >= RING.max) return;
    const alive = match.actors.filter((a) => a.alive);
    if (!alive.length) return;
    // somewhere a player can actually walk to, a short run from someone
    const who = match.local?.alive && Math.random() < 0.5 ? match.local : alive[(Math.random() * alive.length) | 0];
    let node = null;
    for (let i = 0; i < 60; i++) {
      const n = nodes[(Math.random() * nodes.length) | 0];
      const d = Math.hypot(n.x - who.pos.x, n.z - who.pos.z);
      if (d > 6 && d < 16 && Math.abs(n.y - who.pos.y) < 1.5 && n.nb.length >= 4) { node = n; break; }
    }
    if (!node) return;
    const kind = KINDS[(Math.random() * KINDS.length) | 0];
    const g = new THREE.Group();
    const ring = new THREE.Mesh(ringGeo, ringMat);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), new THREE.MeshBasicMaterial({ color: kind.color }));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.6, 5, 16, 1, true), new THREE.MeshBasicMaterial({ color: kind.color, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 1.5;
    const float = new THREE.Group(); float.add(ring, core);
    g.add(float, beam);
    g.position.set(node.x, node.y, node.z);
    G.scene.add(g);
    rings.push({ g, float, kind, age: 0 });
    say('LIFE RING!', kind.label + ' is on the map', kind.color, 2);
  };
  const removeRing = (i) => {
    const r = rings[i];
    G.scene.remove(r.g);
    r.g.traverse((o) => { if (o.material && o.material !== ringMat) o.material.dispose(); if (o.geometry && o.geometry !== ringGeo) o.geometry.dispose(); });
    rings.splice(i, 1);
  };
  const take = (a, r) => {
    const k = r.kind;
    if (k.id === 'shield') G.specials.giveShield(a, k.time, false);
    else a.buffs[k.id] = k.time;
    v.copy(r.g.position); v.y += 1;
    G.fx.burst(v, UP, new THREE.Color(k.color), { count: 30, speed: 6, size: 0.15, spread: 1, ring: true });
    if (a.isLocal) { say(k.label, `for ${k.time} seconds`, k.color); G.audio?.play('swim_splash', { volume: 0.9 }); navigator.vibrate?.(40); }
  };

  let match = null, wave = null, waves = [], nextRing = 0, dir = 1, base = 0, ext = null;
  const clear = () => {
    while (rings.length) removeRing(0);
    if (wave) { G.scene.remove(waveGroup); wave = null; }
    banner.classList.remove('is-on'); bannerT = 0;
  };
  const start = (m) => {
    clear();
    match = m; waves = waveTimes(m.duration); nextRing = RING.first;
    const nodes = G.nav?.nodes || [];
    ext = null;
    if (!nodes.length) return;
    ext = { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity };
    const ys = [];
    for (const n of nodes) { ext.minX = Math.min(ext.minX, n.x); ext.maxX = Math.max(ext.maxX, n.x); ext.minZ = Math.min(ext.minZ, n.z); ext.maxZ = Math.max(ext.maxZ, n.z); ys.push(n.y); }
    ys.sort((a, b) => a - b);
    base = ys[(ys.length * 0.2) | 0] - 0.1;
    buildWave(ext.maxZ - ext.minZ + 6);
  };

  on('splatted', ({ victim }) => { if (victim?.buffs) victim.buffs = { triple: 0, jump: 0, boost: 0, push: 0, dir: 0 }; });

  return {
    get wave() { return wave; },
    update(dt) {
      if (bannerT > 0 && (bannerT -= dt) <= 0) banner.classList.remove('is-on');
      const m = game.match;
      const wanted = m && !m.attract && !m.practice && !G.netm && (m.mode === 'turf' || m.mode === 'zones');
      if (!wanted) { if (match) { clear(); match = null; } return; }
      if (m !== match) start(m);
      if (m.state !== 'playing') { if (m.state !== 'intro') clear(); return; }
      if (m.paused || !ext) return;
      const t = m.duration - m.time;

      for (const a of m.actors) {
        const b = (a.buffs ||= { triple: 0, jump: 0, boost: 0, push: 0, dir: 0 });
        b.triple = Math.max(0, b.triple - dt); b.jump = Math.max(0, b.jump - dt); b.boost = Math.max(0, b.boost - dt);
        if (b.triple > 0) a.ink = PLAYER.inkMax;
        if (b.push > 0 && a.alive) { b.push -= dt; a.vel.x = floorAhead(a, b.dir) ? b.dir * 7 : 0; }
      }

      // wave
      if (!wave && waves.length && t >= waves[0] - WAVE.warn) {
        waves.shift();
        dir = -dir;
        wave = { x: dir > 0 ? ext.minX - 8 : ext.maxX + 8, warn: WAVE.warn, hit: new Set() };
        say('BIG WAVE!', 'Surf it or jump over it', '#ffd23f', WAVE.warn);
        G.audio?.play('swim_splash', { volume: 1, pitch: 0.6 });
      }
      if (wave) {
        const prev = wave.x;
        if (wave.warn > 0) {
          wave.warn -= dt;
          if (wave.warn <= 0) { waveGroup.scale.set(dir, 1, 1); G.scene.add(waveGroup); }
        } else {
          wave.x += dir * WAVE.speed * dt;
          waveGroup.position.set(wave.x, base, (ext.minZ + ext.maxZ) / 2);
          for (let i = 0; i < 4; i++) {
            v.set(wave.x + dir * 1.5, base + 4, ext.minZ + Math.random() * (ext.maxZ - ext.minZ));
            G.fx.burst(v, UP, FOAM, { count: 3, speed: 3, size: 0.16, spread: 1 });
          }
          for (const a of m.actors) {
            if (!a.alive || wave.hit.has(a) || a.pos.y > base + WAVE.height) continue;
            const front = wave.x + dir * 0.8;
            if ((a.pos.x - (prev - dir * 2)) * dir < 0 || (a.pos.x - front) * dir > 0) continue;
            wave.hit.add(a);
            const rides = a.surfing || a.form === 'squid' || !a.grounded || (!a.isLocal && Math.random() < 0.4);
            v.copy(a.pos); v.y += 0.5;
            G.fx.burst(v, UP, FOAM, { count: 26, speed: 6, size: 0.17, spread: 1 });
            if (rides) {
              a.vel.y = 11; a.grounded = false; a.buffs.boost = 5;
              if (a.isLocal) say('NICE RIDE!', 'Speed up for 5 seconds', '#2fd9b4');
            } else {
              a.vel.y = 3.5; a.grounded = false; a.buffs.push = 0.45; a.buffs.dir = dir;
              if (a.isLocal) { say('WIPEOUT!', 'Jump next time', '#ff8a6a', 1.8); game.rig?.addShake(0.3); navigator.vibrate?.(80); }
            }
          }
          if (dir > 0 ? wave.x > ext.maxX + 8 : wave.x < ext.minX - 8) { G.scene.remove(waveGroup); wave = null; }
        }
      }

      // life rings
      if (t >= nextRing) { nextRing = t + RING.every; dropRing(m); }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += dt;
        r.float.position.y = 1 + Math.sin(r.age * 3) * 0.14;
        r.float.rotation.y += dt * 1.8;
        const a = m.actors.find((o) => o.alive && Math.hypot(o.pos.x - r.g.position.x, o.pos.z - r.g.position.z) < RING.radius && Math.abs(o.pos.y - r.g.position.y) < 1.8);
        if (a) { take(a, r); removeRing(i); }
        else if (r.age > 30) removeRing(i);
      }
    },
  };
}
