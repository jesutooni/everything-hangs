export const screenVertex = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
`;

export const silkFragment = /* glsl */ `
uniform vec2 uSize;      // canvas, in CSS pixels
uniform float uTop;      // page position of the canvas's top edge
uniform float uScale;
uniform float uTime;
uniform vec4 uDent;      // page x, page y, radius, depth
uniform vec3 uLook;      // highlight, shadow, tint
uniform vec3 uYellow;
uniform vec3 uPink;
varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float cloth(vec2 page) {
  vec2 p = page / uSize.x * uScale;
#ifdef WARP
  p += 0.55 * vec2(noise(p * 0.9 + uTime), noise(p * 0.9 + 7.3 - uTime * 0.8));
#endif
  float h = noise(vec2(p.x * 1.5 + p.y * 0.7, p.y * 0.55 - p.x * 0.25) + vec2(uTime * 0.6, 0.0));
  h += 0.35 * noise(vec2(p.x * 3.1 + p.y * 1.2, p.y * 0.9) + 11.0 - uTime);
  vec2 d = (page - uDent.xy) / uDent.z;
  return h - uDent.w * exp(-dot(d, d));
}

void main() {
  vec2 page = vec2(vUv.x * uSize.x, uTop + (1.0 - vUv.y) * uSize.y);
  float e = 6.0;
  float h = cloth(page);
  vec2 slope = vec2(cloth(page + vec2(e, 0.0)) - h, cloth(page + vec2(0.0, e)) - h) / e * uSize.x / uScale;
  float light = dot(slope, vec2(-0.5, -0.35));

  float up = smoothstep(0.0, 1.1, light) * uLook.x;
  float down = smoothstep(0.0, 1.1, -light) * uLook.y;
  vec2 q = page / uSize.x;
  float warm = smoothstep(0.35, 0.65, noise(q * 1.7 + 3.0 + uTime * 0.5));
  vec3 tint = mix(uYellow, uPink, warm);
  float tinted = uLook.z * smoothstep(0.45, 0.85, noise(q * 1.3 + 20.0 - uTime * 0.4));

  vec4 c = vec4(tint, 1.0) * tinted;
  c = vec4(vec3(0.62, 0.52, 0.46), 1.0) * down + c * (1.0 - down);
  c = vec4(1.0) * up + c * (1.0 - up);
  gl_FragColor = c;
}
`;

export const copyFragment = /* glsl */ `
uniform sampler2D uSilk;
uniform float uFade;
varying vec2 vUv;

void main() {
  // A grain below what the eye can see, which stops these soft gradients from banding.
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  vec4 c = texture2D(uSilk, vUv) * uFade;
  gl_FragColor = max(c + grain / 255.0 * step(0.004, c.a), 0.0);
}
`;
