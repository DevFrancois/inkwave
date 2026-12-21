// Daily challenges (retos del día): 3 goals derived from today's date, progress kept in localStorage. Completing all
// three opens the daily chest (surprise XP). Pure data module — main.js feeds it the match result, menus.js draws it.
const KEY = 'inkwave.daily';
const POOL = [
  { id: 'win', text: 'Gana {n} partida{s}', unit: 'wins', min: 1, max: 2, xp: 220 },
  { id: 'splats', text: 'Derrota a {n} rivales', unit: 'splats', min: 8, max: 20, xp: 180 },
  { id: 'turf', text: 'Pinta {n} puntos de territorio', unit: 'turf', min: 250, max: 600, xp: 160 },
  { id: 'play', text: 'Juega {n} partidas', unit: 'matches', min: 2, max: 4, xp: 140 },
];
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const seeded = (s) => { let a = 0; for (const c of s) a = (a * 31 + c.charCodeAt(0)) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
  const day = dayKey();
  if (d && d.day === day && Array.isArray(d.goals)) return d;
  const r = seeded(day);
  const picks = [...POOL].sort(() => r() - 0.5).slice(0, 3);
  d = { day, chest: false, goals: picks.map((g) => {
    let n = Math.round(g.min + r() * (g.max - g.min)); if (g.unit === 'turf') n = Math.round(n / 50) * 50;
    return { id: g.id, unit: g.unit, target: n, text: g.text.replace('{n}', n).replace('{s}', n > 1 ? 's' : ''), xp: g.xp, have: 0, done: false };
  }) };
  save(d);
  return d;
}
function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } }

export function getDaily() { return load(); }

/** Feed one finished match; returns { newlyDone: [goal], bonusXp, chest: null | { xp } }. */
export function recordMatch({ won, splats, turf }) {
  const d = load();
  const add = { wins: won ? 1 : 0, splats: splats | 0, turf: turf | 0, matches: 1 };
  const newlyDone = []; let bonusXp = 0;
  for (const g of d.goals) {
    if (g.done) continue;
    g.have = Math.min(g.target, g.have + (add[g.unit] || 0));
    if (g.have >= g.target) { g.done = true; newlyDone.push(g); bonusXp += g.xp; }
  }
  let chest = null;
  if (!d.chest && d.goals.every((g) => g.done)) { d.chest = true; chest = { xp: 150 + Math.floor(Math.random() * 450) }; bonusXp += chest.xp; }
  save(d);
  return { newlyDone, bonusXp, chest };
}
