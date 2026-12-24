// Playa Caribe — the first stage made for GUERRILLA (not inherited): a Caribbean beach between two piers.
//   • spawn: the terrace of the turquoise house on the malecón — a row of painted balcony houses is the back wall; a
//     wide stair straight at the sand, a side ramp down to the promenade
//   • centre "La Arena": open sand, the giant sand castle (1.2 m, ramp at the back) and the CARIBE letters as cover, then
//     the lifeguard deck in the middle of the map (2.4 m, a ramp from each side)
//   • right lane (−X for Alpha) "Surf club": a palenque with a roof deck (2.8 m) — stairs from base and from mid
//   • left lane (+X) "El Muelle": a timber pier over the sea with the fruit kiosk in the way; a crosswalk links it to the
//     lifeguard deck. The water between pier and sand can be jumped on a board
import { PATTERN, B, R } from '../../mapkit.js';
import { SURF } from './surfaces.js';

const K = {
  sand: '#f3d9a2', malecon: '#e7c9a6', wood: '#d6a56e', woodDk: '#a9764a', spawn: '#f4ead6', stone: '#e9d8bd',
  yellow: '#ffc83d', pink: '#ff7d8d', turquoise: '#2fc4b8', orange: '#ff8f45', blue: '#4a90f0', white: '#fbf5ea', club: '#ffb347', castle: '#eec583',
};
const sand = (o = {}) => ({ color: K.sand, pattern: SURF.sand, ...o });
const pier = (o = {}) => ({ color: K.wood, pattern: PATTERN.planks, ...o });
const house = (x0, x1, h, c) => B(x0, x1, 0, h, -44, -41.6, { tag: 'house', roof: true, color: c, pattern: PATTERN.render });

export const LAYOUT = {
  id: 'playa',
  bounds: { minX: -26, maxX: 26, minZ: -44, maxZ: 44 },
  spawnPads: [[0, 2.4, -39.6], [0, 2.4, 39.6]],
  spawnBarrier: 4.2,
  intro: { from: [15, 9, 12], lookFrom: [0, 2.5, 0], toBack: 3.0 },
  art: { from: [30, 17, -40], look: [-3, 0, -6], fov: 56 },
  single: [
    // ---- the isthmus + the lifeguard deck in its middle
    B(-10, 10, -2, 0, -8, 8, sand({ tag: 'isthmus' })),
    B(-3.6, 3.6, 0, 2.4, -3.4, 3.4, pier({ tag: 'guard-deck' })),
    B(-1.2, 1.2, 2.4, 4.5, -1.2, 1.2, { tag: 'guard-hut', roof: true, color: K.white, pattern: PATTERN.weatherboard }),
  ],
  half: [
    // ================= ground
    B(-26, 26, -2, 0, -44, -31, { tag: 'malecon', color: K.malecon, pattern: PATTERN.pavers }),
    B(-26, 10, -2, 0, -31, -8, sand({ tag: 'beach' })),
    B(10, 26, -2, 0, -31, -25, sand({ tag: 'beach-east' })),
    // ================= the painted houses (back wall, out of play)
    house(-26, -17.5, 5.2, K.orange), house(-17.5, -8.6, 6.4, K.pink), house(-8.6, 8.6, 7.4, K.turquoise), house(8.6, 17.5, 5.8, K.yellow), house(17.5, 26, 6.6, K.blue),
    // ================= spawn terrace
    B(-7.4, 7.4, 0, 2.2, -41.6, -35.4, { tag: 'terrace-body', color: K.white, pattern: PATTERN.render }),
    B(-7.4, 7.4, 2.2, 2.4, -41.6, -35.4, { tag: 'terrace', color: K.spawn, pattern: PATTERN.spawn }),
    R([0, 0, -29.6], [0, 2.4, -35.4], 6.4, { tag: 'terrace-stair', color: K.stone, pattern: PATTERN.stonestep }),
    R([13.4, 0, -38.4], [7.4, 2.4, -38.4], 3, { tag: 'terrace-ramp', color: K.wood, pattern: PATTERN.rampboard }),
    B(-7.4, -3.6, 2.4, 3.1, -35.9, -35.4, { tag: 'parapet', color: K.white, pattern: PATTERN.render }),
    B(3.6, 7.4, 2.4, 3.1, -35.9, -35.4, { tag: 'parapet', color: K.white, pattern: PATTERN.render }),

    // ================= centre: the sand castle and the ramp onto the lifeguard deck
    B(-3.2, 3.2, 0, 1.2, -23, -17.4, sand({ tag: 'castle', color: K.castle })),
    B(-1.5, 1.5, 1.2, 2.9, -21.3, -19, { tag: 'castle-keep', roof: true, color: K.castle, pattern: SURF.sand }),
    R([0, 0, -26.4], [0, 1.2, -23], 2.6, sand({ tag: 'castle-ramp', color: K.castle })),
    R([0, 0, -9.4], [0, 2.4, -3.4], 2.8, { tag: 'guard-ramp', color: K.wood, pattern: PATTERN.rampboard }),

    // ================= right lane: the surf club with its roof deck
    B(-22.4, -13.4, 0, 2.6, -25.6, -17.2, { tag: 'club', color: K.club, pattern: PATTERN.weatherboard }),
    B(-22.4, -13.4, 2.6, 2.8, -25.6, -17.2, pier({ tag: 'club-deck' })),
    R([-20.6, 0, -32.2], [-20.6, 2.8, -25.6], 2.2, { tag: 'club-stair', color: K.woodDk, pattern: PATTERN.rampboard }),
    R([-15.4, 0, -10.6], [-15.4, 2.8, -17.2], 2.2, { tag: 'club-stair', color: K.woodDk, pattern: PATTERN.rampboard }),
    B(-19.6, -16.4, 2.8, 3.9, -22.2, -20.6, { tag: 'club-bar', color: K.turquoise, pattern: PATTERN.weatherboard }),
    // low sea wall: cover on the way to the far pier
    B(-25, -21.6, 0, 1.1, -12.4, -11.6, { tag: 'sea-wall', color: K.stone, pattern: PATTERN.render }),

    // ================= left lane: El Muelle (runs from this beach to the other team's)
    B(14, 20.6, -0.9, 0, -25, 8, pier({ tag: 'muelle' })),
    B(10, 14, -0.9, 0, -1.7, 1.7, pier({ tag: 'crosswalk' })),
    B(10, 14, -0.9, 0, -16.4, -14.2, pier({ tag: 'crosswalk-near' })),
    B(16.1, 18.5, 0, 2.5, -14.4, -11.4, { tag: 'fruit-kiosk', roof: true, color: K.pink, pattern: PATTERN.weatherboard }),
    // juice bar on the beach by the promenade
    B(9.2, 12.4, 0, 1.1, -28.6, -27.4, { tag: 'juice-bar', color: K.blue, pattern: PATTERN.weatherboard }),
  ],
  zones: {
    center: [{ poly: [[-3.6, -3.4], [3.6, -3.4], [3.6, 3.4], [-3.6, 3.4]], y0: 2.1, y1: 2.7 }],
    side: { poly: [[-22.4, -25.6], [-13.4, -25.6], [-13.4, -17.2], [-22.4, -17.2]], y0: 2.5, y1: 3.1 },
  },
  decor: {
    lamps: [[-24.8, -32], [24.8, -32], [-11, -32], [15.6, -32]],
    palms: [[-24.4, -29], [-10.6, -28.6], [23.6, -28.4], [-24.6, -15.4], [6.6, -29.4], [8.4, -11.4], [-8.6, -13.4], [24.2, -36.6]],
    flags: [[-6.8, 2.4, -36.6], [6.8, 2.4, -36.6]],
  },
};
