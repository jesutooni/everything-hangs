export const clothVertex = /* glsl */ `
uniform vec2 uMid;       // how far the middle and the hem trail, in pixels
uniform vec2 uHem;
uniform float uRipple;   // in pixels
uniform float uTime;
uniform float uHeight;
varying vec2 vUv;
varying float vSlope;

void main() {
  vUv = vec2(uv.x, 1.0 - uv.y);
  float d = vUv.y;
  vec4 p = modelMatrix * vec4(position, 1.0);

  p.xy += uMid * 4.0 * d * (1.0 - d) + uHem * d * (2.0 * d - 1.0);

  float phase = d * 7.0 + vUv.x * 2.6 - uTime * 6.0;
  p.z += uRipple * d * sin(phase);
  vSlope = uRipple / uHeight * (sin(phase) + d * 7.0 * cos(phase));

  gl_Position = projectionMatrix * viewMatrix * p;
}
`;

export const clothFragment = /* glsl */ `
uniform sampler2D uPhoto;
uniform vec4 uCrop;
uniform float uAlpha;
uniform float uReveal;   // 0 is rolled up, 1 is fully open
uniform float uTime;
uniform float uLight;
varying vec2 vUv;
varying float vSlope;

void main() {
  vec2 p = uCrop.xy + vUv * uCrop.zw;
  vec3 color = texture2D(uPhoto, vec2(p.x, 1.0 - p.y)).rgb;
  color *= clamp(1.0 + uLight * vSlope, 0.75, 1.15);

  float alpha = 1.0;
  if (uReveal < 1.0) {
    float wave = sin(vUv.x * 7.0 + uTime * 4.0) * 0.022 + sin(vUv.x * 13.0 - uTime * 3.0) * 0.009;
    float edge = uReveal * 1.08 + wave * sin(uReveal * 3.1416);
    float inside = edge - vUv.y;
    alpha = smoothstep(0.0, fwidth(vUv.y) * 1.5, inside);
    color *= mix(0.72, 1.0, smoothstep(0.0, 0.12, inside + max(uReveal - 0.8, 0.0)));
  }
  gl_FragColor = vec4(color, 1.0) * alpha * uAlpha;
}
`;
