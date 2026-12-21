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
  { shirt: '#202a3a', shorts: '#171d28', shoe: '#f2f2ed', sole: '#ffd12e', sock: '#f7f7f4', strap: '#ffd12e', pattern: 9 },
  { shirt: '#e8e6df', shorts: '#242a36', shoe: '#f2f2ed', sole: '#2478ff', sock: '#f7f7f4', strap: '#202a3a', pattern: 1 },
  { shirt: '#3d4655', shorts: '#151a23', shoe: '#e9edf4', sole: '#e9edf4', sock: '#303746', strap: '#2478ff', pattern: 5 },
  { shirt: '#c6ccd5', shorts: '#26344b', shoe: '#303746', sole: '#ffd12e', sock: '#f7f7f4', strap: '#26344b', pattern: 3 },
  { shirt: '#242a36', shorts: '#b9a98d', shoe: '#f2f2ed', sole: '#2478ff', sock: '#f7f7f4', strap: '#242a36', pattern: 4 },
  { shirt: '#59677b', shorts: '#202a3a', shoe: '#20242d', sole: '#ffd12e', sock: '#f7f7f4', strap: '#171d28', pattern: 2 },
  { shirt: '#5c6658', shorts: '#242a36', shoe: '#6a5238', sole: '#f2f2ed', sock: '#e6e0d0', strap: '#303746', pattern: 6 },
  { shirt: '#e6e3dc', shorts: '#344968', shoe: '#f2f1ec', sole: '#2478ff', sock: '#f7f7f4', strap: '#39404f', pattern: 7 },
  { shirt: '#171d28', shorts: '#303746', shoe: '#f2f2ed', sole: '#ffd12e', sock: '#f7f7f4', strap: '#171d28', pattern: 8 },
  { shirt: '#17243b', shorts: '#17243b', shoe: '#f2f2ed', sole: '#ffd12e', sock: '#f7f7f4', strap: '#111a2a', pattern: 9 },
  
  // GUERRILLA WATERFRONT collection — new vivid athletic colourways (indices appended to preserve saved looks).
  { shirt: '#08c5c8', shorts: '#073b55', shoe: '#f5fbff', sole: '#ff7b55', sock: '#f5fbff', strap: '#ff7b55', pattern: 5 },
  { shirt: '#ff6b61', shorts: '#39234f', shoe: '#fff1e7', sole: '#ffd447', sock: '#fff1e7', strap: '#ffd447', pattern: 7 },
  { shirt: '#a7e83e', shorts: '#183e45', shoe: '#f6fff0', sole: '#09b8b0', sock: '#f6fff0', strap: '#09b8b0', pattern: 3 },
  { shirt: '#6b63f6', shorts: '#20204c', shoe: '#f7f4ff', sole: '#ff6b9a', sock: '#f7f4ff', strap: '#ff6b9a', pattern: 8 },
  { shirt: '#ffad32', shorts: '#174a62', shoe: '#fff8e8', sole: '#16c8c2', sock: '#fff8e8', strap: '#16c8c2', pattern: 2 },
  { shirt: '#19a8ff', shorts: '#172c56', shoe: '#effaff', sole: '#b6ed42', sock: '#effaff', strap: '#b6ed42', pattern: 9 },
  { shirt: '#f05ca8', shorts: '#45244f', shoe: '#fff0f8', sole: '#12c8c0', sock: '#fff0f8', strap: '#12c8c0', pattern: 6 },
  { shirt: '#14b88a', shorts: '#123e3c', shoe: '#f0fff8', sole: '#ffcb3d', sock: '#f0fff8', strap: '#ffcb3d', pattern: 1 },
  { shirt: '#e7f34a', shorts: '#284b76', shoe: '#f8fff0', sole: '#ff785e', sock: '#f8fff0', strap: '#ff785e', pattern: 4 },
  { shirt: '#ff7847', shorts: '#26345f', shoe: '#fff6ed', sole: '#6be5dc', sock: '#fff6ed', strap: '#6be5dc', pattern: 0 },
];
export const OUTFIT_NAMES = ['Raven Hoodie', 'Street Classic', 'Utility Jacket', 'Harbor Windbreaker', 'Night Runner', 'Squad Hoodie', 'Cargo Streetwear', 'Coastal Layer', 'Tactical Jersey', 'Track Jacket', 'Lagoon Sprint', 'Coral Rush', 'Lime Current', 'Neon Reef', 'Sunset Deck', 'Blue Bolt', 'Pink Splash', 'Aqua Pulse', 'Citrus Wave', 'Orange Break'];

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
export const HAIR_STYLE_NAMES = ['Flow', 'Fade', 'Twin', 'Crop', 'Pony', 'Crest', 'Knot', 'Swoop'];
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
  { id: 'raven', name: 'Raven', blurb: 'Squad captain in a dark street hoodie and high-top sneakers.', style: { hair: 0, skin: 3, outfit: 0, eyes: 0, hat: 0, brows: 1 } },
  { id: 'jax', name: 'Jax', blurb: 'Fast flank runner with a blue track jacket.', style: { hair: 1, skin: 5, outfit: 9, eyes: 1, hat: 1, brows: 1 } },
  { id: 'mika', name: 'Mika', blurb: 'Twin-tail street style with a clean coastal layer.', style: { hair: 2, skin: 4, outfit: 4, eyes: 4, hat: 0, brows: 2 } },
  { id: 'sol', name: 'Sol', blurb: 'Utility jacket, cargo fit and calm aim.', style: { hair: 3, skin: 3, outfit: 6, eyes: 5, hat: 0, brows: 0 } },
  { id: 'kai', name: 'Kai', blurb: 'Ponytail, tactical jersey and ready to push.', style: { hair: 4, skin: 1, outfit: 8, eyes: 7, hat: 0, brows: 1 } },
  { id: 'blaze', name: 'Blaze', blurb: 'Bright squad hoodie with a bold crest.', style: { hair: 5, skin: 7, outfit: 5, eyes: 3, hat: 0, brows: 3 } },
  { id: 'nox', name: 'Nox', blurb: 'Bucket hat and layered field gear.', style: { hair: 6, skin: 6, outfit: 2, eyes: 2, hat: 3, brows: 3 } },
  { id: 'aria', name: 'Aria', blurb: 'Side-swept cut and night streetwear.', style: { hair: 7, skin: 8, outfit: 1, eyes: 6, hat: 0, brows: 2 } },
  { id: 'ezra', name: 'Ezra', blurb: 'Beanie, clean sneakers and a cool grey fit.', style: { hair: 3, skin: 2, outfit: 2, eyes: 3, hat: 2, brows: 0 } },
  { id: 'rio', name: 'Rio', blurb: 'Snapback and windbreaker from the waterfront squad.', style: { hair: 0, skin: 5, outfit: 3, eyes: 0, hat: 1, brows: 1 } },

  // New GUERRILLA roster — added after the legacy looks so existing saved indices remain valid.
  { id: 'tidal', name: 'Tidal', blurb: 'Lagoon sprinter in a bright aqua performance jacket.', style: { hair: 5, skin: 3, outfit: 10, eyes: 1, hat: 0, brows: 1 } },
  { id: 'coral', name: 'Coral', blurb: 'Coral street-athlete with a sunset colourway.', style: { hair: 2, skin: 4, outfit: 11, eyes: 4, hat: 3, brows: 2 } },
  { id: 'volt', name: 'Volt', blurb: 'Lime-accented speed specialist.', style: { hair: 1, skin: 7, outfit: 12, eyes: 3, hat: 1, brows: 1 } },
  { id: 'reef', name: 'Reef', blurb: 'Violet reef runner with a bold silhouette.', style: { hair: 6, skin: 8, outfit: 13, eyes: 2, hat: 2, brows: 3 } },
  { id: 'splash', name: 'Splash', blurb: 'Orange-and-teal trick-shot competitor.', style: { hair: 4, skin: 5, outfit: 14, eyes: 0, hat: 0, brows: 2 } },
  { id: 'nova', name: 'Nova', blurb: 'Electric-blue all-rounder with a sharp track fit.', style: { hair: 7, skin: 1, outfit: 15, eyes: 6, hat: 1, brows: 1 } },
  { id: 'drift', name: 'Drift', blurb: 'Pink current freestyle look with a bucket hat.', style: { hair: 3, skin: 6, outfit: 16, eyes: 4, hat: 3, brows: 0 } },
  { id: 'wave', name: 'Wave', blurb: 'Teal-and-gold waterfront defender.', style: { hair: 0, skin: 2, outfit: 17, eyes: 5, hat: 0, brows: 3 } },
  { id: 'koi', name: 'Koi', blurb: 'Citrus wave racer in a crisp blue kit.', style: { hair: 2, skin: 5, outfit: 18, eyes: 3, hat: 2, brows: 2 } },
  { id: 'surge', name: 'Surge', blurb: 'Sunset orange powerhouse with aqua details.', style: { hair: 5, skin: 0, outfit: 19, eyes: 7, hat: 1, brows: 1 } },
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
  return { ...st, hair, skin, outfit, eyes, hat, brows };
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
}
