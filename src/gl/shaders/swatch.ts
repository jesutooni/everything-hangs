export const swatchVertex = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;

void main() {
  vUv = vec2(uv.x, 1.0 - uv.y);
  vNormal = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const swatchFragment = /* glsl */ `
uniform sampler2D uPhoto;
uniform vec4 uCrop;
uniform float uAlpha;
uniform float uShade;
uniform float uSheen;
uniform float uOpacity;
varying vec2 vUv;
varying vec3 vNormal;

const vec3 light = normalize(vec3(-0.55, 0.35, 0.75));

void main() {
  vec3 n = normalize(vNormal);
  if (n.z < 0.0) n = -n;
  vec2 p = uCrop.xy + vUv * uCrop.zw;
  vec3 color = texture2D(uPhoto, vec2(p.x, 1.0 - p.y)).rgb;

  color *= clamp(1.0 + uShade * (dot(n, light) - light.z), 0.45, 1.3);
  color += uSheen * pow(max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 40.0) * 0.5;

  // Looking through sheer cloth at an angle means looking through more of it.
  float alpha = mix(1.0, clamp(uOpacity / max(n.z, 0.3), 0.0, 0.96), step(uOpacity, 0.99));
  gl_FragColor = vec4(min(color, 1.0), 1.0) * alpha * uAlpha;
}
`;
