// Game Center link: the same interface as Transport (transport.js), but peer to peer through Apple's GKMatch — no
// server of ours. The native half is ios/App/App/GameCenterPlugin.swift (a Capacitor plugin called "GameCenter").
//
//   · Apple finds the players (its own sheet: automatch + invite friends) and gives us a connected group.
//   · Every phone then says hello with a random short id; once all hellos are in, the lowest id is the host. Each phone
//     works that out by itself, and again when someone leaves, so no server has to elect anyone.
//   · Movement ("t" ticks) goes out UNRELIABLE and in small packets: a lost one is replaced 50 ms later. Everything that
//     must arrive — shots, water on the ground, hits, lobby, results — goes RELIABLE.
//
// ?gcmock=<room> swaps the native half for a BroadcastChannel, so several browser tabs can play each other (tests).
import { PROTO } from './transport.js';

const SMALL = 1000;          // bytes: larger unreliable packets get fragmented and lost more often
const HELLO_MS = 12000;
export const GC_MAX = 4;     // people per match (bots fill the teams)

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
let _native;
export function gcBridge() {
  if (_native !== undefined) return _native;
  if (Q.has('gcmock')) return (_native = mockBridge(Q.get('gcmock') || 'room', +(Q.get('gcn') || 2)));
  const cap = globalThis.Capacitor;
  _native = cap?.isNativePlatform?.() && cap.getPlatform?.() === 'ios' && cap.isPluginAvailable?.('GameCenter')
    ? (cap.Plugins?.GameCenter || cap.registerPlugin?.('GameCenter')) || null : null;
  return _native;
}
export const gameCenterAvailable = () => !!gcBridge();

export class GameCenterTransport {
  constructor() {
    this.id = null; this.hostId = null;
    this.onControl = null; this.onMessage = null; this.onClose = null;
    this.rtt = 0; this.bytesIn = 0; this.bytesOut = 0;
    this.members = new Map();    // short id → { name, key }  (key = the native player key)
    this.byKey = new Map();
    this._off = []; this._open = false; this._pingT = null; this._early = [];
  }

  /** Opens Apple's matchmaking and resolves with the same "welcome" the relay would send. */
  async connect(_code, name) {
    const B = gcBridge();
    if (!B) throw new Error('Game Center is not available');
    let auth;
    try { auth = await B.authenticate(); } catch (e) { throw new Error('Sign in to Game Center to play online'); }
    if (!auth?.ok) throw new Error('Sign in to Game Center to play online');
    if (this._dead) throw new Error('Cancelled');
    this.id = Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, '0');
    this.name = String(auth.name || name || 'Player').slice(0, 16);
    const need = new Set(); let done, fail;
    const all = new Promise((r, j) => { done = r; fail = j; });
    all.catch(() => {});
    const check = () => { if (this._found && [...need].every((k) => this.byKey.has(k))) (need.size ? done() : fail(new Error('Nobody joined — try again'))); };
    const on = async (ev, fn) => { const h = await B.addListener(ev, fn); this._off.push(() => h?.remove?.()); };
    await on('data', ({ from, data }) => {
      this.bytesIn += data.length;
      let o; try { o = JSON.parse(data); } catch { return; }
      if (o.k === '_hi') {
        if (o.v !== PROTO) { fail(new Error('Everyone needs the same version — update the app')); return; }
        const fresh = !this.byKey.has(from);
        this.byKey.set(from, o.id); this.members.set(o.id, { name: String(o.n || 'Player').slice(0, 16), key: from });
        if (fresh) this._hello(from);          // they may have connected after our first hello
        check(); return;
      }
      const id = this.byKey.get(from); if (!id) return;
      if (o.k === '_ping') { this._send(from, { k: '_pong', c: o.c }, false); return; }
      if (o.k === '_pong') { const r = performance.now() - o.c; this.rtt = this.rtt ? this.rtt + (r - this.rtt) * 0.3 : r; return; }
      if (!this._open) { this._early.push([id, o]); return; }
      this.onMessage?.(id, o);
    });
    await on('player', ({ id: key, connected }) => {
      if (connected) return;
      need.delete(key);
      const id = this.byKey.get(key);
      if (id) { this.byKey.delete(key); this.members.delete(id); }
      if (!this._open) { check(); return; }
      if (id) { this._elect(); this.onControl?.({ t: 'leave', id, host: this.hostId }); }
      if (!this.members.size && this._open) { this._open = false; this.onClose?.('Everyone left the match'); }
    });
    await on('closed', () => { fail(new Error('Lost connection')); if (this._open) { this._open = false; this.onClose?.('Disconnected'); } });

    let found;
    try { found = await B.findMatch({ min: 2, max: GC_MAX }); } catch (e) { throw new Error(/cancel/i.test(e?.message || '') ? 'Cancelled' : 'Could not find a match'); }
    if (this._dead) { B.disconnect(); throw new Error('Cancelled'); }
    for (const p of found.players) need.add(p.id);
    this._found = true;
    const say = () => { for (const k of need) if (!this.byKey.has(k)) this._hello(k); };
    say(); const again = setInterval(say, 700);
    const timer = setTimeout(() => {           // someone never answered: play with whoever did
      if (this.members.size) done(); else fail(new Error('Could not connect'));
    }, HELLO_MS);
    check();
    try { await all; } finally { clearInterval(again); clearTimeout(timer); }
    this._elect();
    this._open = true;
    this._pingT = setInterval(() => { for (const m of this.members.values()) this._send(m.key, { k: '_ping', c: performance.now() }, false); }, 2000);
    setTimeout(() => { const q = this._early; this._early = []; for (const [id, o] of q) this.onMessage?.(id, o); }, 0);   // after the session has read the welcome
    return { t: 'welcome', id: this.id, host: this.hostId, members: [{ id: this.id, name: this.name }, ...[...this.members].map(([id, m]) => ({ id, name: m.name }))] };
  }

  _hello(key) { this._send(key, { k: '_hi', id: this.id, n: this.name, v: PROTO }, true); }
  _elect() { this.hostId = [this.id, ...this.members.keys()].sort()[0]; }

  _send(to, obj, reliable) {
    const B = gcBridge(); if (!B) return false;
    const data = JSON.stringify(obj);
    this.bytesOut += data.length;
    Promise.resolve(B.send({ to: to || '', data, reliable: reliable || data.length > SMALL * 1.2 })).catch(() => {});
    return true;
  }

  broadcast(o) {
    if (!this._open) return false;
    if (o.k !== 't') return this._send('', o, true);
    // a tick: positions fast and lossy (split small), the things that happened in it guaranteed
    const { a = [], e, B, ...head } = o;
    let part = [], n = 0;
    const flush = (extra) => { this._send('', { ...head, ...extra, a: part }, false); part = []; n = 0; };
    for (const s of a) { const l = JSON.stringify(s).length + 1; if (part.length && n + l > SMALL - 80) flush(); part.push(s); n += l; }
    if (B) { flush(); this._send('', { ...head, a: [], B }, false); } else flush();
    if (e) this._send('', { k: 't', x: 1, ts: o.ts, e }, true);
    return true;
  }
  sendTo(id, o) { const m = this.members.get(id); return !!m && this._open && this._send(m.key, o, true); }
  lock() { return true; }                       // a Game Center group is closed once it has been found
  get open() { return this._open; }
  close() {
    this._dead = true; this._open = false;
    clearInterval(this._pingT);
    for (const f of this._off) f(); this._off = [];
    try { gcBridge()?.disconnect?.(); } catch { /* already gone */ }
  }
}

// ---- several tabs of one browser as "phones" (tests only) -------------------------------------------------------------
function mockBridge(room, size) {
  const me = 'P:_' + Math.random().toString(36).slice(2), ch = new BroadcastChannel('guerrilla-gc-' + room);
  const L = { data: new Set(), player: new Set(), closed: new Set() }, seen = new Set();
  const loss = +(Q.get('gcloss') || 0), lag = +(Q.get('gclag') || 0);
  const fire = (ev, d) => { for (const f of [...L[ev]]) f(d); };
  let want = null, matched = false;
  const tryMatch = () => { if (want && !matched && seen.size >= size - 1) { matched = true; const r = want; want = null; r({ players: [...seen].map((id) => ({ id, name: id })) }); } };
  ch.onmessage = ({ data: m }) => {
    if (m.from === me) return;
    if (m.t === 'here') { if (want || matched) { if (!seen.has(m.from)) { seen.add(m.from); ch.postMessage({ t: 'here', from: me }); } tryMatch(); } }
    else if (m.t === 'bye') { if (seen.delete(m.from)) fire('player', { id: m.from, connected: false }); }
    else if (m.t === 'data' && (!m.to || m.to === me)) {
      if (!m.reliable && Math.random() < loss) return;
      const go = () => fire('data', { from: m.from, data: m.data });
      if (lag) setTimeout(go, m.reliable ? lag * 1.5 : lag + Math.random() * lag * 0.6); else go();
    }
  };
  addEventListener('pagehide', () => ch.postMessage({ t: 'bye', from: me }));
  return {
    authenticate: async () => ({ ok: true, name: Q.get('gcname') || 'Player' }),
    addListener: async (ev, fn) => { L[ev].add(fn); return { remove: () => L[ev].delete(fn) }; },
    findMatch: () => new Promise((r) => { want = r; seen.clear(); matched = false; ch.postMessage({ t: 'here', from: me }); }),
    send: async (o) => ch.postMessage({ t: 'data', from: me, ...o }),
    disconnect: async () => { ch.postMessage({ t: 'bye', from: me }); seen.clear(); want = null; matched = false; },
  };
}
