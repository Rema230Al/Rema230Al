export const AURORA_GLSL = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uBend;

const vec3 GREEN = vec3(.27, .92, .6);
const vec3 TEAL = vec3(.1, .5, .56);
const vec3 VIOLET = vec3(.42, .24, .68);

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .29 + noise(p * 4.3 + 19.) * .16; }

vec3 curtain(vec2 uv, float seed, float base, float tall, float glow){
  float t = uTime * .05 + seed;
  float wide = uv.x * max(uRes.x / uRes.y, .9);
  float x = wide + (fbm(vec2(wide * 1.3 + seed, uv.y * .7 + t)) - .5) * .5;
  float edge = base + (fbm(vec2(x * 1.1 + seed * 3., t)) - .5) * .5;
  float h = uv.y - edge;
  float rays = .45 + .55 * fbm(vec2(x * 9. + seed, t * 2.5)) + .28 * (noise(vec2(x * 34., t * 4.)) - .5);
  float reach = tall * (.25 + .75 * glow) * (.55 + .9 * fbm(vec2(x * 2.4 + seed, t + 4.)));
  float body = smoothstep(-.07, .05, h) * exp(-max(h, 0.) / reach);
  float patches = .6 + .4 * smoothstep(.28, .68, fbm(vec2(x * 1.2 - t, seed + 2.)));
  vec3 tint = mix(GREEN, TEAL, smoothstep(0., .8 * reach, h));
  tint = mix(tint, VIOLET, smoothstep(.7 * reach, 2.4 * reach, h));
  return tint * body * rays * patches;
}
`;

export const AURORA_SCALE = 0.6;

export const auroraBend = (width: number, height: number) => (width * width) / (2 * Math.max(width, 800) * height);
