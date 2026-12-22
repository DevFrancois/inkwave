// Character style catalog. Everything a squidkid can look like: skin tones, hair styles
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
  { shirt: '#14171e', shorts: '#181b24', shoe: '#14171e', sole: '#e9edf5', sock: '#14171e', strap: '#12141a', pattern: 0 },
  { shirt: '#e9edf3', shorts: '#222a3a', shoe: '#1c2030', sole: '#e9edf3', sock: '#222a3a', strap: '#c3cad6', pattern: 1 },
  { shirt: '#8d99ab', shorts: '#181c26', shoe: '#f3f2ee', sole: '#2a2c33', sock: '#181c26', strap: '#2a2c33', pattern: 2 },
  { shirt: '#c9d2dc', shorts: '#2e3f63', shoe: '#2b3040', sole: '#f4f2ec', sock: '#2e3f63', strap: '#3a3f4b', pattern: 3 },
  { shirt: '#f2f4f7', shorts: '#2a2f3a', shoe: '#ece9e0', sole: '#7aa6d8', sock: '#2a2f3a', strap: '#2a3550', pattern: 4 },
  { shirt: '#14161d', shorts: '#2a3040', shoe: '#10131a', sole: '#e4e8ee', sock: '#10131a', strap: '#1b1d22', pattern: 5 },
  { shirt: '#4d5a40', shorts: '#2a2d26', shoe: '#3a352c', sole: '#2b2622', sock: '#2a2d26', strap: '#3b3a2c', pattern: 6 },
  { shirt: '#dde5ee', shorts: '#34507a', shoe: '#f2f1ec', sole: '#b6c4d6', sock: '#34507a', strap: '#39404f', pattern: 7 },
  { shirt: '#f6f7f9', shorts: '#1c2029', shoe: '#1c2029', sole: '#f2f1ec', sock: '#1c2029', strap: '#1c2029', pattern: 8 },
  { shirt: '#18305c', shorts: '#16203a', shoe: '#f2f1ec', sole: '#18305c', sock: '#16203a', strap: '#0e1a33', pattern: 9 },
];
export const OUTFIT_NAMES = ['Basic Ringer', 'Night Pinstripe', 'Raglan Runner', 'Chevron Tee', 'Breton Stripe', 'Splatter Tee', 'Splat Camo', 'Dip-Dye Tee', 'Pro Jersey', 'Track Top'];

// ---- eyes: iris gradient [top, bottom] ---------------------------------------------------------------------------
export const IRIS = [
  ['#7a4a22', '#2e1a0c'], // 0 brown
  ['#4a2e1c', '#150c06'], // 1 dark brown
  ['#9a7a3a', '#4a3412'], // 2 hazel
  ['#6aa070', '#1d4a2c'], // 3 green
  ['#6aa8d8', '#24527f'], // 4 blue
  ['#a8b4bd', '#4d5963'], // 5 grey
  ['#8a5a30', '#3a2210'], // 6 amber brown
  ['#3a2a22', '#0d0907'], // 7 near black
];
export const IRIS_NAMES = ['Brown', 'Dark Brown', 'Hazel', 'Green', 'Blue', 'Grey', 'Amber', 'Black'];

// ---- hair: built by character-geo.js (STYLES, same order). Tentacle hair always takes the team ink colour. ----------
export const HAIR_COLORS = ['#17120f', '#3a2618', '#6a4426', '#a87b45', '#d8b878', '#7d2f1d', '#26262c', '#e6d3a0'];
export const HAIR_STYLE_NAMES = ['Tide', 'Spike', 'Twin', 'Bob', 'Pony', 'Crest', 'Knot', 'Swoop', 'Crop', 'Quiff', 'Long'];
export const HAIR_STYLES = HAIR_STYLE_NAMES.length;

// ---- headgear (optional, `hat`): built into the hair mesh by character-geo.js (HAT_KINDS, same order). Every style's
// tentacles are re-rooted under the rim so nothing clips; styles whose shape sits on top switch to a hat variant
// (low ponytail, low bun, lower twin ties, back flicks). 0 = none.
export const HATS = ['none', 'cap', 'beanie', 'bucket'];
export const HAT_NAMES = ['None', 'Snapback', 'Beanie', 'Bucket Hat'];

// ---- brows (optional, `brows`): shape of the painted-ink brow strokes. 0 = classic.
export const BROWS = ['classic', 'bold', 'arched', 'straight'];
export const BROW_NAMES = ['Classic', 'Bold', 'Arched', 'Straight'];

// ---- named full looks ("characters") the locker can offer one-click -----------------------------------------------
export const PRESETS = [
  { id: 'dario', art: 'assets/art/chars/dario.jpg', name: 'Dario', blurb: 'Blue crown hoodie, curls and big sneakers.', style: { glb: 10, rigged: 'assets/models/kid-dario.json', riggedTex: 'assets/models/kid-dario.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c3', art: 'assets/art/chars/c3.jpg', name: 'Rafa', blurb: 'Beanie, black hoodie and green shorts.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c8', art: 'assets/art/chars/c8.jpg', name: 'Chuy', blurb: 'Blue cap and jacket, dark cargo pants.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c3-1', art: 'assets/art/chars/c3-1.jpg', name: 'Rafa Azul', blurb: 'Rafa, color azul.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-1.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c3-2', art: 'assets/art/chars/c3-2.jpg', name: 'Rafa Rojo', blurb: 'Rafa, color rojo.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-2.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c3-3', art: 'assets/art/chars/c3-3.jpg', name: 'Rafa Oliva', blurb: 'Rafa, color oliva.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-3.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c3-4', art: 'assets/art/chars/c3-4.jpg', name: 'Rafa Sol', blurb: 'Mustard hoodie, denim shorts, wide-eyed.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-4.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'wow', blush: 1, iris: 0x3a2a1a } } },
  { id: 'c3-5', art: 'assets/art/chars/c3-5.jpg', name: 'Rafa Hielo', blurb: 'Ice-blue hoodie and round glasses.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-5.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'cool', glasses: 1, iris: 0x3a6ea5 } } },
  { id: 'c3-6', art: 'assets/art/chars/c3-6.jpg', name: 'Rafa Fuego', blurb: 'Red hoodie, khaki shorts, grumpy.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-6.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'grumpy', freckles: 1, iris: 0x2a5a2a } } },
  { id: 'c3-7', art: 'assets/art/chars/c3-7.jpg', name: 'Rafa Menta', blurb: 'Mint hoodie, grey shorts and a wink.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-7.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'wink', tooth: 1, iris: 0x4a2a1a } } },
  { id: 'c3-8', art: 'assets/art/chars/c3-8.jpg', name: 'Rafa Varsity', blurb: 'Varsity jacket, navy body and white sleeves.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-8.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'happy', freckles: 1, iris: 0x4a2f1e } } },
  { id: 'c3-9', art: 'assets/art/chars/c3-9.jpg', name: 'Rafa Marinero', blurb: 'Sailor stripes, teal and white.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-9.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'cool', iris: 0x3a6ea5 } } },
  { id: 'c3-10', art: 'assets/art/chars/c3-10.jpg', name: 'Rafa Taxi', blurb: 'Two-tone yellow and green jacket.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-10.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'wink', tooth: 1, iris: 0x2a5a2a } } },
  { id: 'c3-11', art: 'assets/art/chars/c3-11.jpg', name: 'Rafa Camo', blurb: 'Forest camo hoodie.', style: { glb: 10, rigged: 'assets/models/kid-c3.json', riggedTex: 'assets/models/kid-c3-11.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'grumpy', iris: 0x4a2a1a } } },
  { id: 'c8-1', art: 'assets/art/chars/c8-1.jpg', name: 'Chuy Rosa', blurb: 'Chuy, color rosa.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-1.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c8-2', art: 'assets/art/chars/c8-2.jpg', name: 'Chuy Naranja', blurb: 'Chuy, color naranja.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-2.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c8-3', art: 'assets/art/chars/c8-3.jpg', name: 'Chuy Verde', blurb: 'Chuy, color verde.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-3.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'c8-4', art: 'assets/art/chars/c8-4.jpg', name: 'Chuy Rojo', blurb: 'Red jacket and khaki pants.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-4.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'happy', freckles: 1, blush: 1, iris: 0x2a5a8a } } },
  { id: 'c8-5', art: 'assets/art/chars/c8-5.jpg', name: 'Chuy Oro', blurb: 'Gold jacket, navy pants, winking.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-5.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'wink', iris: 0x1a1a1a } } },
  { id: 'c8-6', art: 'assets/art/chars/c8-6.jpg', name: 'Chuy Blanco', blurb: 'White jacket and round glasses.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-6.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'wow', glasses: 1, iris: 0x5a3a1a } } },
  { id: 'c8-7', art: 'assets/art/chars/c8-7.jpg', name: 'Chuy Morado', blurb: 'Purple jacket, black pants, sleepy.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-7.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'sleepy', iris: 0x2a2a2a } } },
  { id: 'c8-8', art: 'assets/art/chars/c8-8.jpg', name: 'Chuy Varsity', blurb: 'Burgundy varsity vest, white sleeves.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-8.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'cool', iris: 0x2a2a2a } } },
  { id: 'c8-9', art: 'assets/art/chars/c8-9.jpg', name: 'Chuy Rayas', blurb: 'Navy and orange striped jacket.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-9.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'happy', blush: 1, iris: 0x2a5a8a } } },
  { id: 'c8-10', art: 'assets/art/chars/c8-10.jpg', name: 'Chuy Dúo', blurb: 'Teal and white two-tone jacket.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-10.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'wow', iris: 0x5a3a1a } } },
  { id: 'c8-11', art: 'assets/art/chars/c8-11.jpg', name: 'Chuy Camo', blurb: 'Urban grey camo jacket.', style: { glb: 10, rigged: 'assets/models/kid-c8.json', riggedTex: 'assets/models/kid-c8-11.jpg', hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2, face: { type: 'sleepy', iris: 0x2a2a2a } } },
  { id: 'kiara', art: 'assets/art/chars/kiara.jpg', name: 'Kiara', blurb: 'Pink cap, curls and cargo pants.', style: { glb: 10, model: 'assets/models/kid-kiara.glb', fit: { cx: 0, cz: 0, tpose: {} }, hair: 8, hairCol: 0, skin: 1, outfit: 0, eyes: 0, hat: 0, brows: 2 } },
  { id: 'raven', art: 'assets/art/chars/raven.jpg', name: 'Raven', blurb: 'Cap, headphones and a black jacket. Quiet and fast.', style: { glb: 7, hair: 8, hairCol: 1, skin: 1, outfit: 0, eyes: 0, hat: 1, acc: 'phones', accCol: '#2b5cff', brows: 2 } },
  { id: 'cash', art: 'assets/art/chars/cash.jpg', name: 'Cash', blurb: 'Curly top, dark shades, grey hoodie.', style: { glb: 1, hood: true, hair: 9, hairCol: 0, skin: 7, outfit: 2, eyes: 1, hat: 0, acc: 'shades', brows: 1 } },
  { id: 'pixie', art: 'assets/art/chars/pixie.jpg', name: 'Pixie', blurb: 'Blonde ponytail, sunglasses, always in front.', style: { glb: 2, hood: true, hair: 10, hairCol: 4, skin: 4, outfit: 1, eyes: 4, hat: 0, acc: 'shades', brows: 2 } },
  { id: 'blitz', art: 'assets/art/chars/blitz.jpg', name: 'Blitz', blurb: 'Yellow cap and an olive jacket.', style: { glb: 3, hood: true, hair: 8, hairCol: 2, skin: 5, outfit: 6, eyes: 2, hat: 1, brows: 3 } },
  { id: 'ryder', art: 'assets/art/chars/blue.jpg', name: 'Ryder', blurb: 'Headphones on, white hoodie.', style: { glb: 4, hood: true, hair: 10, hairCol: 0, skin: 5, outfit: 8, eyes: 1, hat: 0, acc: 'phones', brows: 0 } },
  { id: 'nova', art: 'assets/art/chars/nova.jpg', name: 'Nova', blurb: 'Black beanie, long brown hair, dark jacket.', style: { glb: 5, hair: 10, hairCol: 5, skin: 0, outfit: 5, eyes: 2, hat: 2, brows: 2 } },
  { id: 'zane', art: 'assets/art/chars/zane.jpg', name: 'Zane', blurb: 'Curls, green and black hoodie.', style: { glb: 6, hood: true, hair: 8, hairCol: 0, skin: 3, outfit: 9, eyes: 7, hat: 0, brows: 1 } },
];

const wrap = (v, n) => ((Math.round(v) % n) + n) % n;
/** Normalise a (possibly partial / out-of-range) style to valid indices; unspecified fields derive from the seed. */
export function resolveStyle(st = {}, seed = 0) {
  const hair = wrap(st.hair ?? seed % HAIR_STYLES, HAIR_STYLES);
  const skin = wrap(st.skin ?? (seed >> 3) % SKIN_TONES.length, SKIN_TONES.length);
  const outfit = wrap(st.outfit ?? (hair + skin + (seed >> 6)) % OUTFITS.length, OUTFITS.length);
  const eyes = wrap(st.eyes ?? (seed >> 9) % IRIS.length, IRIS.length);
  const hat = wrap(st.hat ?? 0, HATS.length);
  const brows = wrap(st.brows ?? 0, BROWS.length);
  const hairCol = wrap(st.hairCol ?? (hair * 3 + skin * 5 + (seed >> 4)) % HAIR_COLORS.length, HAIR_COLORS.length);
  const glb = st.glb === -1 ? -1 : st.glb === 7 ? 7 : st.glb === 8 ? 8 : st.glb === 9 ? 9 : st.glb === 10 ? 10 : wrap(st.glb ?? (seed >> 2) % 7, 7);   // GUERRILLA: 0..6 = the GLB kids, -1 = old procedural body
  return { ...st, hair, skin, outfit, eyes, hat, brows, hairCol, glb };
}

/** A complete random look (bots, "shuffle" in the locker). rng() → [0, 1). About a third of rolls wear headgear. */
export function randomStyle(rng = Math.random) {
  const pick = (n) => Math.min(n - 1, (rng() * n) | 0);
  return {
    hair: pick(HAIR_STYLES), skin: pick(SKIN_TONES.length), outfit: pick(OUTFITS.length), eyes: pick(IRIS.length),
    hat: rng() < 0.34 ? 1 + pick(HATS.length - 1) : 0, brows: pick(BROWS.length),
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
 * iris gradient, and the optional face uniforms. The Character constructor calls this.
 */
export function applyStyleUniforms(u, st) {
  const o = OUTFITS[st.outfit] || OUTFITS[0];
  u.uShirt.value.set(o.shirt); u.uShorts.value.set(o.shorts); u.uShoe.value.set(o.shoe);
  u.uSole.value.set(o.sole); u.uSock.value.set(o.sock); u.uStrap.value.set(o.strap); u.uPattern.value = o.pattern;
  const ir = IRIS[st.eyes] || IRIS[0];
  u.uIris.value.set(ir[0]); u.uIris2.value.set(ir[1]);
  if (u.uHairC) u.uHairC.value.set(HAIR_COLORS[st.hairCol ?? 0] || HAIR_COLORS[0]);
}
