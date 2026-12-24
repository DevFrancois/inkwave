// Playa Caribe — stage surface materials. sand: wind-rippled beach sand with footprints of coarse grain and shell bits.
export const SURF = { sand: 49 };
const GRID = 1;
export const SURFACES = [
  {
    slot: 49, name: 'beachsand',
    mat: {
      detail: 0.5, scale: 3.2, tint: true, mask: true, alpha: false, mode: GRID, sym: 1, hr: [-0.008, 0.006], ao: 0.35,
      prep: `f[0] = FB(uv, ivec2(3), 4, 0.55, 911u); f[1] = FB(uv, ivec2(20), 3, 0.5, 913u); f[2] = FB(uv, ivec2(110), 2, 0.5, 917u);
  w[0] = WO(uv, ivec2(26), 1.0, 919u);`,
      surf: /* glsl */`
  // soft wind ripples that fade in and out, grain sparkle, a few pale shell chips (the layer's own colour)
  float big = n[0], mid = n[1], grit = n[2];
  float ph = TAU * (9.0 * uv.y + 2.0 * uv.x) + 2.6 * big + 0.8 * mid;
  float rip = 0.5 + 0.5 * sin(ph); rip = rip * rip * (3.0 - 2.0 * rip);
  float amt = smoothstep(-0.35, 0.35, big + 0.3 * mid);
  float damp = smoothstep(0.15, 0.6, -big);
  float L = 0.86 * (1.0 + 0.05 * mid + 0.07 * grit) * (1.0 + 0.07 * (rip - 0.5) * amt) * (1.0 - 0.06 * damp);
  vec4 sc = c[0];
  float shell = step(0.965, fract(sc.z * 17.3)) * (1.0 - aa(0.011, sc.x * (3.2 / 26.0)));
  s.alb = lin(vec3(0.97, 0.93, 0.88)) * shell; s.a = (1.0 - shell) * L;
  s.h = 0.0042 * (rip - 0.5) * amt + 0.0006 * mid + 0.0003 * grit + 0.0008 * shell;
  s.rough = mix(0.95, 0.55, shell);
  s.cav = 1.0 - 0.12 * (1.0 - rip) * amt;`,
    },
  },
];
