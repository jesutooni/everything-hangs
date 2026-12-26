export const swayVertex = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = vec2(uv.x, 1.0 - uv.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** Photo coordinates run from the top left. STILL is the number of still ranges. */
export const swayFragment = /* glsl */ `
uniform sampler2D uPhoto;
uniform sampler2D uSprings;   // x: spring, y: age in simulation steps
uniform vec4 uCrop;           // offset and size of the visible part of the photo
uniform vec2 uSize;           // springs, rows of history
uniform vec2 uHang;           // hook, hem
uniform vec3 uStill[STILL];   // from, to, soft
uniform float uEdge;
uniform float uCurve;
uniform float uLag;           // in simulation steps
uniform float uFraction;      // part of a step not yet simulated
uniform float uLight;
uniform float uAlpha;
#ifdef PAINT
uniform sampler2D uPaint;
#endif
varying vec2 vUv;

float spring(float i, float row) {
  return texture2D(uSprings, vec2((clamp(i, 0.0, uSize.x - 1.0) + 0.5) / uSize.x, row)).r;
}

// Cubic B-spline across the springs: x is the shift, y its slope.
// Linear steps between springs would show as vertical bands in the light.
vec2 shiftAt(float x, float age) {
  float row = (clamp(age, 0.0, uSize.y - 1.0) + 0.5) / uSize.y;
  float p = x * uSize.x - 0.5;
  float i = floor(p);
  float f = p - i;
  float g = 1.0 - f;
  vec4 s = vec4(spring(i - 1.0, row), spring(i, row), spring(i + 1.0, row), spring(i + 2.0, row));
  vec4 w = vec4(g * g * g, 3.0 * f * f * f - 6.0 * f * f + 4.0, 3.0 * g * g * g - 6.0 * g * g + 4.0, f * f * f) / 6.0;
  vec4 d = vec4(-g * g, 3.0 * f * f - 4.0 * f, -3.0 * g * g + 4.0 * g, f * f) / 2.0;
  return vec2(dot(s, w), dot(s, d) * uSize.x);
}

float hangMask(vec2 p) {
  float m = pow(clamp((p.y - uHang.x) / (uHang.y - uHang.x), 0.0, 1.0), uCurve);
  m *= smoothstep(0.0, uEdge, p.x) * smoothstep(0.0, uEdge, 1.0 - p.x);
  for (int i = 0; i < STILL; i++) {
    float outside = max(uStill[i].x - p.x, p.x - uStill[i].y);
    m *= smoothstep(0.0, uStill[i].z, outside);
  }
#ifdef PAINT
  m *= texture2D(uPaint, vec2(p.x, 1.0 - p.y)).r;
#endif
  return m;
}

void main() {
  vec2 p = uCrop.xy + vUv * uCrop.zw;
  float mask = hangMask(p);
  float depth = clamp((p.y - uHang.x) / (uHang.y - uHang.x), 0.0, 1.0);
  vec2 shift = shiftAt(p.x, 1.0 - uFraction + uLag * depth) * mask;

  vec3 color = texture2D(uPhoto, vec2(p.x - shift.x, 1.0 - p.y)).rgb;

  color *= clamp(1.0 + uLight * shift.y, 0.65, 1.14);

  gl_FragColor = vec4(color, 1.0) * uAlpha;
}
`;
