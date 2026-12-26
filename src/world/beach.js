// Beach remodel ("Pueblo Surfero"): every stage reads as a surf town while the gameplay stays exactly the same.
//   • level.js: surfaces are recoloured face by face (low ground → sand, raised decks → boardwalk, walls → painted
//     render, ramps → rampboard). The boxes themselves (lanes, heights, cover) are untouched.
//   • dressing.js: the stage's street furniture and buildings are swapped for the beach kit (beachProps.js). A swapped
//     prop keeps its colliders (`ghost`: collision only) and main.js draws those colliders as beach pieces
//     (beach_stand), so every bit of cover is still there and still visible. Lamps, benches, bins … get a beach prop
//     on the same spot instead (palm, deck chairs, cooler …). Boats, piers, stairs, rails and cranes stay as they are.
//   • environment.js: the far city, port, bridge and ferris wheel give way to open sea and green islands.
// Playa Caribe already is a beach and keeps its own look. ?beach=off shows the old stages (before/after shots).
import { STAGES } from './stages/index.js';
import { HALYARD } from './maps.js';

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export const BEACH_ID = typeof location === 'undefined' || Q.get('beach') === 'off' ? null : 'surf';
const SKIP = new Set(['playa']);

const hash = (n) => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };

// PATTERN ids (mapkit.js): planks 17, render 23, rampboard 26, wood 6; Playa's beach sand 49
export const BEACH = BEACH_ID ? {
  sand: '#f4d9a3', deck: '#d9a56c', ramp: '#c98f55',
  walls: ['#5fd3c8', '#ff8f7a', '#ffd36b', '#7cc8ff', '#ff9ec4', '#fbf5ea', '#a8e06a'],
  wallPat: 23, deckPat: 17, roof: '#ff9f5a',
} : null;
export const beachOn = (layoutId) => !!BEACH && !SKIP.has(layoutId);

let THREE_ = null;
export function setThree(T) { THREE_ = T; }
const _cc = new Map();
function col(h) { let c = _cc.get(h); if (!c) { c = new THREE_.Color(h); _cc.set(h, c); } return c; }

// level.js: recolour one face of a block
export function themeFace(face, b, layoutId) {
  if (!beachOn(layoutId)) return;
  const T = BEACH;
  const top = face.n.y > 0.7;
  const ramp = top && face.n.y < 0.995;
  const y = face.origin.y;
  if (b.tag && /rail|joint/.test(b.tag) && !top) return;
  if (ramp) { face.pattern = 26; face.color = col(T.ramp); face.surf = 'wood'; return; }
  face.mural = -1;
  if (top) {
    if (b.roof) { face.color = col(T.roof); face.pattern = 6; face.surf = 'wood'; return; }
    if (y < 0.6) { face.pattern = 49; face.color = col(T.sand); face.surf = 'sand'; } else { face.pattern = T.deckPat; face.color = col(T.deck); face.surf = 'wood'; }
    return;
  }
  face.pattern = T.wallPat;
  face.color = col(T.walls[Math.floor(hash(b.id + 7) * T.walls.length)]);
}

// ------------------------------------------------------------------------------------------------ set dressing
// stays exactly as it is (boats, structure you walk on, things that already belong on a beach)
const KEEP = /(ship|boat|vessel|hull|tug|ferry|houseboat|dinghy|kayak|tarpboat|pier|quayedge|seaedge|revet|stair|gangway|bridge|gates|sluice|cliff|hillside|track|funicar|backdrop|farside|ponds|flamingos|crane|straddle|gantry|reachstacker|keelblocks|travellift|beacon|channelmarker|searail|rampbal|scaffrail|stopplanks|ladder|lighttower|mast|stagekit|wallcap|cheek|breakwater|pieredge|lifering|lifebuoy|deckchair|cooler|surfrack|bunting|stringlights|cafeset|picnic|buoy|ropecoil|barrel|cone|kayakrack|gull|sailboat|yacht|marina|dock|pontoon|catenary|wire|cable|kerb|drain|border|manhole|samphire|weeds)/;
// a beach prop on the same spot (the original's colliders stay, unseen: the beach prop covers them)
const SUB = [
  [/(lamp|lamppost|tree|olive|fingerpost|lightpole|palm|bollardlight|milepost|telescope|tidegauge|gauge)$/, 'tall'],
  [/(bench|cafe)$/, 'seat'],
  [/(urn|pillarbox|postbox|bollard|rnlibox|barometer|bin|trashbin|planter|potplant|pots|tubs|hydrant|pump|aboard|sign|signboard|enamel|bills|streetsign|streetname|newsbox|shorepower|fuelpump|mapboard|dockbox|well|trough|bed)$/, 'small'],
];
// replaced by a beach landmark of the same size
const TOWER = /_clocktower$/;
const BALUSTRADE = /_balustrade$|_railing$/;
// dressing.js
export function themeDressing(list, layoutId) {
  if (!beachOn(layoutId)) return list;
  const out = [];
  let n = 0;
  for (const it of list) {
    if (KEEP.test(it.type)) { out.push(it); continue; }
    n++;
    const base = { pos: it.pos, rotY: it.rotY || 0, mirror: it.mirror, seed: n, noCol: true };
    if (TOWER.test(it.type)) { out.push({ ...it, ghost: true, stand: false }, { ...base, type: 'beach_tower', size: 3.4, top: 12.5 - it.pos[1], mirror: false }); continue; }
    if (BALUSTRADE.test(it.type) && (it.length ?? 0) > 0) { out.push({ ...it, ghost: true, stand: false }, { ...base, type: 'railing', length: it.length, height: 1.0, color: '#fbf5ea' }); continue; }
    const sub = SUB.find(([re]) => re.test(it.type));
    if (sub) { out.push({ ...it, ghost: true, stand: false }, { ...base, type: 'beach_spot', kind: sub[1] }); continue; }
    out.push({ ...it, ghost: true });   // buildings, stalls, kiosks, crates …: drawn as beach pieces from their colliders
  }
  return out.concat(facadesFor(layoutId));
}

// one facade per exposed building wall, roof dressing on big roofs (from the stage's layout boxes)
const BUILDING_SKIP = /rail|joint|tower$|plinth|quay|parapet|screen|steps|stair|flight|ramp|deck|walk|floor|pan|pond|water|sea|trench|canal|lock|dais|slab/;
function layoutOf(id) { return id === 'halyard' ? HALYARD : STAGES[id]?.LAYOUT; }
function facadesFor(layoutId) {
  const L = layoutOf(layoutId);
  if (!L) return [];
  const all = [...(L.single || []).map((d) => [d, true]), ...(L.half || []).map((d) => [d, false])];
  const ok = (d) => d.kind !== 'ramp' && d.solid !== false && !d.rail && !d.grate;
  const solids = [];
  for (const [d, single] of all) if (ok(d)) { solids.push(d); if (!single) solids.push(mirror(d)); }
  const out = [];
  let seed = 0;
  for (const [d, single] of all) {
    if (!ok(d) || (d.tag && BUILDING_SKIP.test(d.tag))) continue;
    const g = geom(d);
    if (!g) continue;
    const y0 = Math.max(g.y0, 0), Ht = g.y1 - y0;
    if (Ht < 2.2 || Ht > 16) continue;
    seed++;
    for (const sd of g.sides) {
      if (sd.w < 1.6) continue;
      const px = sd.c[0] + sd.n[0] * 0.25, pz = sd.c[2] + sd.n[2] * 0.25, py = y0 + Math.min(1.2, Ht / 2);
      if (solids.some((o) => o !== d && inside(o, px, py, pz))) continue;
      out.push({ type: 'beach_facade', pos: [sd.c[0] + sd.n[0] * 0.02, y0, sd.c[2] + sd.n[2] * 0.02], rotY: Math.atan2(sd.n[0], sd.n[2]), width: Math.min(sd.w - 0.1, 30), height: Ht, seed: seed + out.length, noCol: true, mirror: single ? false : undefined });
    }
    if (d.roof && g.area > 10 && Ht >= 2.8) out.push({ type: 'beach_roof', pos: [g.cx, g.y1, g.cz], rotY: g.rot, width: g.w - 1, depth: g.d - 1, seed, noCol: true, mirror: single ? false : undefined });
  }
  return out;
}
function mirror(d) {
  if (d.kind === 'box') return { ...d, min: [-d.max[0], d.min[1], -d.max[2]], max: [-d.min[0], d.max[1], -d.min[2]] };
  if (d.kind === 'obox') return { ...d, center: [-d.center[0], d.center[1], -d.center[2]], rotY: d.rotY + 180 };
  return d;
}
function geom(d) {
  if (d.kind === 'box') {
    const [x0, y0, z0] = d.min, [x1, y1, z1] = d.max, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, dd = z1 - z0;
    return { y0, y1, cx, cz, w, d: dd, rot: 0, area: w * dd, sides: [
      { c: [cx, 0, z1], n: [0, 0, 1], w }, { c: [cx, 0, z0], n: [0, 0, -1], w },
      { c: [x1, 0, cz], n: [1, 0, 0], w: dd }, { c: [x0, 0, cz], n: [-1, 0, 0], w: dd }] };
  }
  if (d.kind === 'obox') {
    const a = (d.rotY * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const [cx, cy, cz] = d.center, [sx, sy, sz] = d.size, ux = [c, 0, -s], uz = [s, 0, c];
    const side = (u, h, w) => ({ c: [cx + u[0] * h, 0, cz + u[2] * h], n: u, w });
    return { y0: cy - sy / 2, y1: cy + sy / 2, cx, cz, w: sx, d: sz, rot: a, area: sx * sz, sides: [
      side(uz, sz / 2, sx), side([-uz[0], 0, -uz[2]], sz / 2, sx), side(ux, sx / 2, sz), side([-ux[0], 0, -ux[2]], sx / 2, sz)] };
  }
  return null;
}
function inside(d, x, y, z) {
  if (d.kind === 'box') return x > d.min[0] && x < d.max[0] && y > d.min[1] && y < d.max[1] && z > d.min[2] && z < d.max[2];
  if (d.kind === 'obox') {
    const a = (d.rotY * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = x - d.center[0], dz = z - d.center[2];
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.abs(lx) < d.size[0] / 2 && Math.abs(lz) < d.size[2] / 2 && Math.abs(y - d.center[1]) < d.size[1] / 2;
  }
  return false;
}
