// Phone-app screens (held sideways): home with tabs, rooms, ranking and privacy. Mixed into Menus by menus.js.
import { G } from '../core/ctx.js';
import { gcBridge, gameCenterAvailable } from '../net/gamecenter.js';
import { LOGO, dropLogoSVG } from './logo-drop.js';

const ES = typeof navigator !== 'undefined' && /^es/i.test(navigator.language || '');
const T = (en, es) => (ES ? es : en);
export const BOARDS = { total: 'water_rumble_points', best: 'water_rumble_best' };
// A phone held sideways. Decided by the phone's own screen size, not by innerHeight: an in-app browser or a page the
// browser zoomed out can report a taller window than the player sees, and then the phone got the tablet menus.
export const isAppLayout = () => {
  if (!document.documentElement.classList.contains('is-touchui') || innerWidth <= innerHeight) return false;
  const shortSide = Math.min(screen.width || 9999, screen.height || 9999);
  return innerHeight <= 500 || shortSide <= 500;
};

/** After a match: keep the career totals and send them to Game Center (iPhone app only). */
export async function recordScore(profile, gained) {
  profile.points = (profile.points || 0) + gained;
  profile.best = Math.max(profile.best || 0, gained);
  const B = gcBridge();
  if (!B?.submitScore) return;
  try {
    await B.authenticate();
    await B.submitScore({ board: BOARDS.total, score: profile.points });
    await B.submitScore({ board: BOARDS.best, score: profile.best });
  } catch { /* not signed in: the totals stay on the phone and go up after the next match */ }
}

const svg = (d) => `<svg viewBox="-16 -16 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>`;
const ICONS = {
  home: svg('M-12 2 L0 -10 L12 2 M-8 0 V12 H8 V0'),
  gun: svg('M-13 -6 H12 V2 H0 L-3 11 H-9 L-7 2 H-13 Z'),
  surfer: svg('M-6 -11 L-14 -4 L-9 3 L-7 1 V12 H7 V1 L9 3 L14 -4 L6 -11 Q0 -6 -6 -11 Z'),
  rooms: svg('M-6 -9 a4 4 0 1 0 .1 0 M7 -6 a3 3 0 1 0 .1 0 M-14 11 q8 -14 16 0 M5 8 q4 -9 10 1'),
  cup: svg('M-8 -11 H8 V-3 Q7 5 0 5 Q-7 5 -8 -3 Z M0 5 V11 M-6 12 H6'),
};

export function installApp(Menus, { h, GLYPHS, fmtInt }) {
  const APP_MODES = () => [['turf', 'Soak War · 4 vs 4'], ['zones', 'Zone Control · 4 vs 4'], ['tide', 'Tide War · 4 vs 4'], ['boss', 'Boss Battle · co-op']];
  Object.assign(Menus.prototype, {
    _appShell(active, ...body) {
      const tab = (id, icon, label, to) => this._btn({ id: 'tab-' + id, label, icon, cls: 'wr-tab' + (active === id ? ' is-on' : ''), accept: () => { if (active !== id) { if (to === 'main') this.show('main', { back: true }); else this._go(to); } } });
      return [
        h('nav', { class: 'wr-tabs' },
          tab('home', ICONS.home, T('HOME', 'INICIO'), 'main'),
          tab('weapons', ICONS.gun, T('WEAPONS', 'ARMAS'), 'loadout'),
          tab('surfer', ICONS.surfer, T('SURFER', 'SURFISTA'), 'locker'),
          tab('rooms', ICONS.rooms, T('ROOMS', 'SALAS'), 'rooms'),
          tab('ranking', ICONS.cup, T('RANKING', 'RANKING'), 'ranking')),
        ...body,
      ];
    },

    _appHome() {
      const prof = this._profile();
      const st = this._setup || (this._setup = { times: {} });
      const modes = APP_MODES();
      let i = Math.max(0, modes.findIndex(([id]) => id === (st.mode || this._settings().lastMode)));
      const modeName = h('b', null, modes[i][1]);
      const mode = h('button', { class: 'wr-mode' }, h('small', null, T('MODE · tap to change', 'MODO · toca para cambiar')), modeName);
      this._bind(mode, { id: 'appmode', accept: () => { i = (i + 1) % modes.length; st.mode = modes[i][0]; this._setSetting('lastMode', st.mode); modeName.textContent = modes[i][1]; this._sfx('ui_click'); } });
      const play = this._btn({ id: 'play', label: T('PLAY!', '¡JUGAR!'), cls: 'wr-play', sound: 'ui_confirm', accept: () => { st.mode = modes[i][0]; this._go('setup'); } });
      const t = Math.max(0, Math.min(1, prof.xp / Math.max(1, prof.xpToNext)));
      const chip = h('div', { class: 'wr-me' }, h('em', null, String(prof.level)), h('div', null, h('b', null, prof.name), h('span', null, h('i', { style: `width:${(t * 100).toFixed(0)}%` }))));
      const top = h('div', { class: 'wr-top' },
        this._btn({ id: 'settings', label: T('Settings', 'Ajustes'), icon: GLYPHS.gear, cls: 'wr-pill', accept: () => this._go('settings') }),
        this._btn({ id: 'privacy', label: T('Privacy', 'Privacidad'), cls: 'wr-pill', accept: () => this._go('privacy') }),
        this._btn({ id: 'credits', label: T('Credits', 'Créditos'), cls: 'wr-pill', accept: () => this._go('credits') }));
      const logo = LOGO ? h('div', { class: 'wr-logo', html: dropLogoSVG(LOGO) }) : h('img', { class: 'wr-logo', src: 'assets/brand/logo.webp', alt: 'Water Rumble' });
      const el = h('div', { class: 'iw-screen iw-main wr-app' }, this._appShell('home', chip, top, logo, h('div', { class: 'wr-go' }, mode, play)));
      // your surfer stands on the stage behind the menu
      const sc = G.game?.showcase;
      if (sc) setTimeout(() => { if (this.current === 'main') { try { sc.showLocker(G.game.profile.style, G.teamColors[0], this._loadout().weapon); } catch (e) { console.warn('[app] surfer', e); } } }, 60);
      return {
        el, wrap: true, initial: play,
        onBack: () => {},
        destroy: () => { if (sc && !['main', 'loadout', 'locker'].includes(this.current) && sc.mode === 'locker') sc.hide(); },
      };
    },

    _scr_rooms() {
      const native = gameCenterAvailable();
      const go = native ? this._btn({ id: 'gc', label: T('CREATE OR JOIN A ROOM', 'CREAR O ENTRAR A UNA SALA'), cls: 'wr-play wr-play--wide', sound: 'ui_confirm', accept: () => this._go('versus') }) : null;
      const back = this._btn({ id: 'back', label: T('BACK', 'VOLVER'), cls: 'wr-pill', accept: () => this.show('main', { back: true }) });
      const card = h('div', { class: 'wr-card' },
        h('h2', null, T('ONLINE ROOMS', 'SALAS ONLINE')),
        h('p', null, native
          ? T('Apple Game Center opens: invite your friends or let it find players. Up to 4 people, bots fill the teams.', 'Se abre Game Center de Apple: invita a tus amigos o deja que busque jugadores. Hasta 4 personas; los bots completan los equipos.')
          : T('Online rooms are played in the iPhone app.', 'Las salas online se juegan en la app de iPhone.')),
        go);
      const el = h('div', { class: 'iw-screen wr-app wr-sub' }, this._appShell('rooms', h('div', { class: 'wr-top' }, back), card));
      return { el, wrap: true, initial: go || back, onBack: () => this.show('main', { back: true }) };
    },

    _scr_ranking() {
      const prof = G.game?.profile || {};
      const list = h('div', { class: 'wr-list' });
      let alive = true, req = 0;
      const msg = (text) => { list.innerHTML = ''; list.appendChild(h('p', null, text)); };
      const row = (rank, name, score, me) => h('div', { class: 'wr-row' + (me ? ' is-me' : '') }, h('em', null, String(rank)), h('b', null, name), h('span', null, fmtInt(score) + ' pts'));
      const load = async (board, scope) => {
        const mine = ++req;
        const B = gcBridge();
        if (!B?.loadScores) {
          list.innerHTML = '';
          list.append(row('·', prof.name || 'Player', (board === BOARDS.best ? prof.best : prof.points) || 0, true),
            h('p', null, T('The world ranking is in the iPhone app.', 'El ranking mundial está en la app de iPhone.')));
          return;
        }
        msg(T('Loading…', 'Cargando…'));
        try {
          await B.authenticate();
          const r = await B.loadScores({ board, scope });
          if (!alive || mine !== req) return;
          if (!r?.entries?.length) { msg(T('No scores yet. Play a match!', 'Aún no hay puntos. ¡Juega una partida!')); return; }
          list.innerHTML = '';
          for (const e of r.entries) list.appendChild(row(e.rank, e.name, e.score, e.me));
          if (r.me && !r.entries.some((e) => e.me)) list.appendChild(row(r.me.rank, r.me.name, r.me.score, true));
        } catch { if (alive && mine === req) msg(T('Sign in to Game Center to see the ranking.', 'Inicia sesión en Game Center para ver el ranking.')); }
      };
      const chips = [['total', T('TOTAL', 'TOTAL'), BOARDS.total, 'all'], ['best', T('BEST MATCH', 'MEJOR PARTIDA'), BOARDS.best, 'all'], ['friends', T('FRIENDS', 'AMIGOS'), BOARDS.total, 'friends']]
        .map(([id, label, board, scope]) => {
          const b = this._btn({ id: 'rk-' + id, label, cls: 'wr-pill', accept: () => { chips.forEach((c) => c.classList.toggle('is-on', c === b)); load(board, scope); } });
          return b;
        });
      chips[0].classList.add('is-on');
      const back = this._btn({ id: 'back', label: T('BACK', 'VOLVER'), cls: 'wr-pill', accept: () => this.show('main', { back: true }) });
      const card = h('div', { class: 'wr-card' }, h('div', { class: 'wr-head' }, h('h2', null, T('TOP PLAYERS', 'MEJORES JUGADORES')), h('div', { class: 'wr-chips' }, chips)), list);
      const el = h('div', { class: 'iw-screen wr-app wr-sub' }, this._appShell('ranking', h('div', { class: 'wr-top' }, back), card));
      load(BOARDS.total, 'all');
      return { el, wrap: true, initial: chips[0], onBack: () => this.show('main', { back: true }), destroy: () => { alive = false; } };
    },

    _scr_privacy() {
      const back = this._btn({ id: 'back', label: T('BACK', 'VOLVER'), cls: 'wr-pill', accept: () => this.show('main', { back: true }) });
      const p = (en, es) => h('p', null, T(en, es));
      const el = h('div', { class: 'iw-screen wr-app wr-sub wr-privacy' }, h('div', { class: 'wr-top' }, back),
        h('div', { class: 'wr-card' }, h('h2', null, T('PRIVACY', 'PRIVACIDAD')),
          p('Water Rumble has no accounts of its own, no ads and no tracking.', 'Water Rumble no tiene cuentas propias, anuncios ni rastreo.'),
          p('Your settings and progress are saved on your device.', 'Tus ajustes y tu progreso se guardan en tu dispositivo.'),
          p('If you use Apple Game Center, your nickname and scores are shown to other players and Apple handles that data.', 'Si usas Game Center de Apple, tu apodo y tus puntos se muestran a otros jugadores y Apple gestiona esos datos.'),
          p('Contact: heyligermedia@gmail.com', 'Contacto: heyligermedia@gmail.com')));
      return { el, initial: back, onBack: () => this.show('main', { back: true }) };
    },
  });
}
