// Character style catalog (owner: appearance stream). Everything a squidkid can look like: skin tones, hair styles
// (built by character-geo.js getHairStyle(i)), outfits, eye colours, headgear, brows and named preset looks. The
// Character constructor resolves a style through resolveStyle(); the locker menu lists the same tables.
//
// APPEND-ONLY: never reorder, remove or restyle an existing entry — saved profiles and bots store indices.
// Every table has a parallel *_NAMES list (same length, same order) for the locker UI.
//
// A style is { hair, skin, outfit, eyes, hat, brows }, all integer indices. Missing fields: the original four derive
// from the character's name seed (so rolled bots vary); the newer optional ones (hat, brows) default to 0 = none /
// classic, so looks saved before those fields existed never change. `randomStyle(rng)` rolls a complete look.

// ---- skin: natural tones with deliberate undertones (the skin shader adds warmth/sheen from the base colour) --------
export const SKIN_TONES = [
  '#ffd9c2', // 0 fair, rosy
  '#eab48e', // 1 light warm (freckled)
  '#b37a52', // 2 tan
  '#6e4429', // 3 deep brown
  '#f9e1d3', // 4 porcelain, cool pink undertone
  '#d9a577', // 5 honey, golden undertone
  '#c29a72', // 6 olive, green-gold undertone
  '#8f5a3a', // 7 chestnut, warm red undertone
  '#4a2c20', // 8 ebony, deep cool undertone
];
export const SKIN_NAMES = ['Rosy', 'Peach', 'Tan', 'Cocoa', 'Porcelain', 'Honey', 'Olive', 'Chestnut', 'Ebony'];

// ---- outfits: tee cut, graphic language (pattern → cloth shader), coordinated colourway. Base colours stay in the
// neutral / earth family so every team ink (orange, cobalt, pink, mint, lemon, grape, aqua, cherry, lime, magenta)
// reads as the accent without clashing.
export const OUTFITS = [
  // surf wardrobe: bright, luminous rash-guards + board shorts + neon sneakers
  { shirt: '#19d3ff', shorts: '#ff3d8b', shoe: '#fff04a', sole: '#ffffff', sock: '#ffffff', strap: '#0b3a7a', pattern: 0 },
  { shirt: '#ff5a3c', shorts: '#14c4ff', shoe: '#ffffff', sole: '#ffd23c', sock: '#ffffff', strap: '#7a1f12', pattern: 1 },
  { shirt: '#b6ff3c', shorts: '#2a5bff', shoe: '#ff4fa8', sole: '#ffffff', sock: '#ffffff', strap: '#1a4a12', pattern: 2 },
  { shirt: '#ffe23c', shorts: '#00b5a5', shoe: '#ff6a2a', sole: '#ffffff', sock: '#ffffff', strap: '#6a5a00', pattern: 3 },
  { shirt: '#ffffff', shorts: '#ff4f9a', shoe: '#19d3ff', sole: '#ffffff', sock: '#ffffff', strap: '#1a3a7a', pattern: 4 },
  { shirt: '#9b5cff', shorts: '#3cffd0', shoe: '#fff04a', sole: '#ffffff', sock: '#ffffff', strap: '#3a1a7a', pattern: 5 },
  { shirt: '#ff9a1f', shorts: '#2f6bff', shoe: '#b6ff3c', sole: '#ffffff', sock: '#ffffff', strap: '#7a3a00', pattern: 6 },
  { shirt: '#3cffb0', shorts: '#ff5a5a', shoe: '#ffffff', sole: '#19d3ff', sock: '#ffffff', strap: '#0a5a4a', pattern: 7 },
  { shirt: '#2a6bff', shorts: '#ffe23c', shoe: '#ff4fa8', sole: '#ffffff', sock: '#ffffff', strap: '#0a1f6a', pattern: 8 },
  { shirt: '#ff4fa8', shorts: '#19e0d0', shoe: '#ffffff', sole: '#ff9a1f', sock: '#ffffff', strap: '#6a0a3a', pattern: 9 },
];
export const OUTFIT_NAMES = ['Aqua Guard', 'Sunset Trunks', 'Lime Rider', 'Banana Boardie', 'Pink Splash', 'Violet Wave', 'Mango Surf', 'Mint Tide', 'Blue Barrel', 'Flamingo Fit'];

// ---- hair colours: natural, sun-bleached. Team identity lives on the rash guard, board and tank ----------------------
export const HAIR_COLORS = ['#f0c36a', '#5a3218', '#1f1a1c', '#b5542a', '#d99a4a', '#8a5a34', '#f3e3bd', '#3a2418'];
export const HAIR_COLOR_NAMES = ['Sandy', 'Brown', 'Black', 'Copper', 'Honey', 'Chestnut', 'Platinum', 'Espresso'];

// ---- eyes: iris gradient [top, bottom] ---------------------------------------------------------------------------
export const IRIS = [
  ['#ffcf3a', '#ff7a00'], // 0 amber
  ['#4ff0dc', '#0b7fb0'], // 1 lagoon
  ['#c9a2ff', '#5b2ad6'], // 2 violet
  ['#a8f56a', '#1d9a4a'], // 3 lime
  ['#ffa3cf', '#d0246e'], // 4 rose
  ['#e6b36a', '#6b3a14'], // 5 hazel
  ['#e4f4ff', '#4f7fc4'], // 6 frost
  ['#ff8f6b', '#b3121c'], // 7 ember
];
export const IRIS_NAMES = ['Amber', 'Lagoon', 'Violet', 'Lime', 'Rose', 'Hazel', 'Frost', 'Ember'];

// ---- hair: built by character-geo.js (STYLES, same order). Tentacle hair always takes the team ink colour. ----------
export const HAIR_STYLE_NAMES = ['Tide', 'Spike', 'Twin', 'Bob', 'Pony', 'Crest', 'Knot', 'Swoop'];
export const HAIR_STYLES = HAIR_STYLE_NAMES.length;

// ---- headgear (optional, `hat`): built into the hair mesh by character-geo.js (HAT_KINDS, same order). Every style's
// tentacles are re-rooted under the rim so nothing clips; styles whose shape sits on top switch to a hat variant
// (low ponytail, low bun, lower twin ties, back flicks). 0 = none.
export const HATS = ['none', 'cap', 'beanie', 'bucket'];
export const HAT_NAMES = ['None', 'Snapback', 'Beanie', 'Bucket Hat'];

// ---- brows (optional, `brows`): shape of the painted-ink brow strokes. 0 = classic.
export const BROWS = ['classic', 'bold', 'arched', 'straight'];
export const BROW_NAMES = ['Classic', 'Bold', 'Arched', 'Straight'];

// ---- vestidor (locker OUTFIT / WATER GUN tabs) for the 12 surfer kids. The shorts always stay in the team colour
// (that is how you read the sides); a top is worn over them from the waistband up to the chest. 0 = the kid's own look.
// top: { a, b } = colour bands (b alternates with a as stripes when set), kind 'tank' (no sleeves) | 'tee' (short sleeves)
export const TOPS = [
  null,                                                        // 0 bare (shorts only, the original look)
  { kind: 'tank', a: '#f6f4ee' },                               // 1 white tank
  { kind: 'tee', a: '#f6f4ee', b: '#1f3a6b' },                  // 2 sailor stripes
  { kind: 'tee', a: '#ffd23f' },                                // 3 yellow rash guard
  { kind: 'tank', a: '#20263a' },                               // 4 black tank
  { kind: 'tee', a: '#ff6f61', b: '#ffe1d6' },                  // 5 coral stripes
  { kind: 'tee', a: '#3fae79' },                                // 6 palm green tee
  { kind: 'tank', a: '#b9a2ff', b: '#ffffff' },                 // 7 lilac stripes tank
];
export const TOP_NAMES = ['Just Shorts', 'White Tank', 'Sailor Stripes', 'Sun Guard', 'Night Tank', 'Coral Stripes', 'Palm Tee', 'Lilac Tank'];
// shoes: 0 = the kid's own colour
export const SHOE_COLORS = [null, '#ffffff', '#20263a', '#ff3b30', '#ffd23f', '#35d6e8', '#ff4fa8', '#9bff3c'];
export const SHOE_NAMES = ['Own', 'White', 'Black', 'Red', 'Yellow', 'Aqua', 'Pink', 'Lime'];
// water gun skins: the light plastic shell (a) and the dark trim (b); rubber, metal, lenses and lights keep their look.
// The tank of water itself always takes the team colour.
export const GUN_SKINS = [
  null,                                  // 0 classic (cream + charcoal, the original)
  { a: '#ff8a73', b: '#3a1d2a' },        // 1 coral
  { a: '#7fe8c4', b: '#173b38' },        // 2 mint
  { a: '#b9a2ff', b: '#2b2347' },        // 3 lavender
  { a: '#ffe45c', b: '#2a2622' },        // 4 lemon
  { a: '#4a5060', b: '#15171c' },        // 5 midnight
  { a: '#f2c14e', b: '#5a3d12' },        // 6 gold
  { a: '#d8f1ff', b: '#2c4a66' },        // 7 ice
];
export const GUN_SKIN_NAMES = ['Classic', 'Coral', 'Mint', 'Lavender', 'Lemon', 'Midnight', 'Gold', 'Ice'];

// ---- named full looks ("characters") the locker can offer one-click -----------------------------------------------
export const PRESETS = [
  { id: 'kai', name: 'Kai', blurb: 'Shark hood, first in the water.', style: { toon: 0, hair: 1, hairCol: 2, hat: 0, skin: 1, outfit: 0, eyes: 1, brows: 1 } },
  { id: 'luna', name: 'Luna', blurb: 'Starfish hood, always shining.', style: { toon: 1, hair: 2, hairCol: 6, hat: 0, skin: 2, outfit: 4, eyes: 4, brows: 2 } },
  { id: 'rio', name: 'Rio', blurb: 'Crab hood, side-steps every shot.', style: { toon: 2, hair: 0, hairCol: 3, hat: 1, skin: 4, outfit: 1, eyes: 1, brows: 0 } },
  { id: 'maya', name: 'Maya', blurb: 'Strawberry hood, big smile.', style: { toon: 3, hair: 6, hairCol: 1, hat: 0, skin: 3, outfit: 5, eyes: 5, brows: 2 } },
  { id: 'teo', name: 'Teo', blurb: 'Sea-turtle hood, slow and sure.', style: { toon: 4, hair: 7, hairCol: 7, hat: 0, skin: 2, outfit: 3, eyes: 3, brows: 0 } },
  { id: 'sol', name: 'Sol', blurb: 'Orange hood, full of sunshine.', style: { toon: 5, hair: 4, hairCol: 0, hat: 0, skin: 0, outfit: 6, eyes: 0, brows: 2 } },
  { id: 'max', name: 'Max', blurb: 'Kiwi hood, fuzzy and fast.', style: { toon: 6, hair: 5, hairCol: 4, hat: 0, skin: 4, outfit: 7, eyes: 3, brows: 1 } },
  { id: 'zoe', name: 'Zoe', blurb: 'Grape hood, sharp aim.', style: { toon: 7, hair: 3, hairCol: 5, hat: 0, skin: 0, outfit: 9, eyes: 2, brows: 3 } },
  { id: 'nico', name: 'Nico', blurb: 'Avocado hood, calm under fire.', style: { toon: 8, hair: 0, hairCol: 2, hat: 3, skin: 5, outfit: 2, eyes: 6, brows: 0 } },
  { id: 'coral', name: 'Coral', blurb: 'Seashell hood, hears every wave.', style: { toon: 9, hair: 2, hairCol: 3, hat: 0, skin: 1, outfit: 8, eyes: 7, brows: 2 } },
  { id: 'leo', name: 'Leo', blurb: 'Doughnut hood, sweet but sneaky.', style: { toon: 10, hair: 7, hairCol: 6, hat: 2, skin: 3, outfit: 2, eyes: 6, brows: 3 } },
  { id: 'ivy', name: 'Ivy', blurb: 'Mango hood, calm aim.', style: { toon: 11, hair: 0, hairCol: 1, hat: 0, skin: 0, outfit: 5, eyes: 3, brows: 2 } },
  // beach snacks
  ...[['sandia', 'Sandía', 'Fresh slice, seeds and all.'], ['pina', 'Piña', 'Spiky crown, sweet inside.'], ['coco', 'Coco', 'Straw in, umbrella up.'],
    ['helado', 'Helado', 'Strawberry sauce and sprinkles.'], ['solecito', 'Solecito', 'Shades on, always sunny.'], ['nube', 'Nube', 'Soft, puffy, never dry.'],
    ['paleta', 'Paleta', 'Three flavours, one bite missing.'], ['limon', 'Limón', 'A little sour, very fresh.']]
    // snack kids wear a costume hood over the Inkwave-grade body: each gets its own skin, outfit and eyes [skin, outfit, eyes]
    .map(([id, name, blurb], i) => { const [skin, outfit, eyes] = [[0, 7, 3], [1, 3, 5], [5, 9, 1], [4, 4, 4], [0, 6, 0], [4, 8, 6], [1, 1, 2], [0, 2, 3]][i]; return { id, name, blurb, style: { toon: 28 + i, hair: 0, skin, outfit, eyes, hat: 0, brows: 0 } }; }),
];

/** a surfer's own look (the locker preset for that roster index), for bots and anyone who never opened the locker */
export const presetStyle = (toon) => { const p = PRESETS.find((x) => x.style.toon === toon); return p ? { ...p.style } : null; };
export const TOON_COUNT = 36;   // keep in step with toonkid.js TOONS.length
/** the kids that play: the 12 doodle kids + the 8 beach snacks (toonkid.js TOON_SETS.playa). The other sets stay drawable in the lab only. */
export const ACTIVE_TOONS = [...Array(12).keys(), 28, 29, 30, 31, 32, 33, 34, 35];
const wrap = (v, n) => ((Math.round(v) % n) + n) % n;
/** Normalise a (possibly partial / out-of-range) style to valid indices; unspecified fields derive from the seed. */
export function resolveStyle(st = {}, seed = 0) {
  const hair = wrap(st.hair ?? seed % HAIR_STYLES, HAIR_STYLES);
  const skin = wrap(st.skin ?? (seed >> 3) % SKIN_TONES.length, SKIN_TONES.length);
  const outfit = wrap(st.outfit ?? (hair + skin + (seed >> 6)) % OUTFITS.length, OUTFITS.length);
  const eyes = wrap(st.eyes ?? (seed >> 9) % IRIS.length, IRIS.length);
  const hat = wrap(st.hat ?? ((seed >> 2) % 3 === 0 ? 0 : 1 + ((seed >> 4) % 3)), HATS.length);   // surfers: sun hats / caps / beanies, some bare-headed
  const brows = wrap(st.brows ?? 0, BROWS.length);
  const hairCol = wrap(st.hairCol ?? (st.hair != null ? hair * 3 + skin * 5 : seed >> 5), HAIR_COLORS.length);
  const toon = wrap(st.toon ?? ACTIVE_TOONS[(seed >>> 7) % ACTIVE_TOONS.length], TOON_COUNT);   // which doodle kid (toonkid.js TOONS)
  // vestidor: older saved looks have none of these → 0 = the kid exactly as before
  const top = wrap(st.top ?? 0, TOPS.length), shoe = wrap(st.shoe ?? 0, SHOE_COLORS.length), gun = wrap(st.gun ?? 0, GUN_SKINS.length);
  return { ...st, toon, hairCol, hair, skin, outfit, eyes, hat, brows, top, shoe, gun };
}

/** A complete random look (bots, "shuffle" in the locker). rng() → [0, 1). About a third of rolls wear headgear. */
export function randomStyle(rng = Math.random) {
  const pick = (n) => Math.min(n - 1, (rng() * n) | 0);
  return {
    toon: ACTIVE_TOONS[pick(ACTIVE_TOONS.length)],
    hair: pick(HAIR_STYLES), skin: pick(SKIN_TONES.length), outfit: pick(OUTFITS.length), eyes: pick(IRIS.length),
    hairCol: pick(HAIR_COLORS.length), hat: rng() < 0.34 ? 1 + pick(HATS.length - 1) : 0, brows: pick(BROWS.length),
    // about half the rolls wear a top / own shoes; gun skins are rarer so the classic look stays the common one
    top: rng() < 0.5 ? pick(TOPS.length) : 0, shoe: rng() < 0.5 ? pick(SHOE_COLORS.length) : 0, gun: rng() < 0.35 ? pick(GUN_SKINS.length) : 0,
  };
}

/** Swatch colours for UI chips: { skin, eyes: [a, b], shirt, shorts, ... } of a (resolved) style. */
export function styleSwatch(st) {
  const s = resolveStyle(st);
  const o = OUTFITS[s.outfit];
  return { skin: SKIN_TONES[s.skin], eyes: IRIS[s.eyes], shirt: o.shirt, shorts: o.shorts, shoe: o.shoe, sock: o.sock, strap: o.strap };
}

/**
 * Write a resolved style's colours into a character uniform bundle (makeCharUniforms()): outfit colourway + pattern,
 * iris gradient, and the optional face uniforms. The Character constructor calls this (see docs/HALYARD.md request).
 */
export function applyStyleUniforms(u, st) {
  const o = OUTFITS[st.outfit] || OUTFITS[0];
  u.uShirt.value.set(o.shirt); u.uShorts.value.set(o.shorts); u.uShoe.value.set(o.shoe);
  u.uSole.value.set(o.sole); u.uSock.value.set(o.sock); u.uStrap.value.set(o.strap); u.uPattern.value = o.pattern;
  u.uAccent.value.set(o.shirt); u.uHair.value.set(HAIR_COLORS[st.hairCol ?? 0] || HAIR_COLORS[0]);
  // bare feet in flip-flops: the foot + ankle take the skin tone, sole and strap keep the outfit's colours
  u.uSock.value.set(SKIN_TONES[st.skin] || SKIN_TONES[0]);
  const ir = IRIS[st.eyes] || IRIS[0];
  u.uIris.value.set(ir[0]); u.uIris2.value.set(ir[1]);
}
