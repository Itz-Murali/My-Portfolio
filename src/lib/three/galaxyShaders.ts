const noise = `
uniform float uDetail;
float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float total = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 8; i++) {
    float amount = clamp(uDetail - float(i), 0.0, 1.0);
    if (amount <= 0.0) break;
    total += weight * mix(0.5, noise(p), amount);
    p = p * 2.07 + 11.3;
    weight *= 0.5;
  }
  return total;
}
`;

export const planetVertex = `
varying vec3 vObject;
varying vec3 vNormalWorld;
varying vec3 vWorld;
void main() {
  vObject = normalize(position);
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const planetFragment = `
uniform float uType;
uniform float uSeed;
uniform float uTime;
uniform float uDim;
varying vec3 vObject;
varying vec3 vNormalWorld;
varying vec3 vWorld;
${noise}
float craters(vec3 p) {
  float n = noise(p);
  return smoothstep(0.62, 0.7, n) * 0.5 - smoothstep(0.7, 0.82, n) * 0.8;
}
void main() {
  vec3 p = vObject + uSeed;
  vec3 color;
  float gloss = 0.0;
  float relief = fbm(p * 5.0);
  float fine = (noise(p * 46.0) - 0.5) * clamp(uDetail - 5.0, 0.0, 1.0) + (noise(p * 105.0) - 0.5) * clamp(uDetail - 6.5, 0.0, 1.0);
  vec3 air = vec3(0.4, 0.65, 1.0);

  if (uType < 0.5) {
    float land = smoothstep(0.49, 0.52, fbm(p * 2.1));
    vec3 ocean = mix(vec3(0.01, 0.06, 0.2), vec3(0.03, 0.22, 0.43), fbm(p * 4.0));
    vec3 ground = mix(vec3(0.07, 0.25, 0.08), vec3(0.45, 0.36, 0.19), smoothstep(0.4, 0.62, relief));
    color = mix(ocean, ground, land);
    float clouds = smoothstep(0.5, 0.76, fbm(p * 3.2 + vec3(uTime * 0.025, 0.0, fbm(p * 6.0) * 0.8)));
    color = mix(color, vec3(0.97), clouds * 0.85);
    gloss = (1.0 - land) * (1.0 - clouds);
  } else if (uType < 1.5) {
    float warp = fbm(p * vec3(3.0, 8.0, 3.0) + uTime * 0.012);
    float band = vObject.y * 13.0 + warp * 3.4;
    color = mix(vec3(0.46, 0.25, 0.14), vec3(0.91, 0.79, 0.6), 0.5 + 0.5 * sin(band));
    color = mix(color, vec3(0.97, 0.92, 0.82), smoothstep(0.55, 0.95, sin(band * 2.3 + 1.4)) * 0.6);
    color *= 0.85 + fbm(p * vec3(8.0, 26.0, 8.0)) * 0.32;
    vec3 spot = (vObject - normalize(vec3(0.45, -0.28, 0.85))) * vec3(1.0, 2.1, 1.0);
    float storm = 1.0 - smoothstep(0.12, 0.3, length(spot) + (warp - 0.5) * 0.12);
    color = mix(color, vec3(0.67, 0.22, 0.1), storm);
    air = vec3(1.0, 0.8, 0.55);
  } else if (uType < 2.5) {
    color = mix(vec3(0.29, 0.09, 0.04), vec3(0.78, 0.38, 0.18), smoothstep(0.25, 0.75, relief));
    color = mix(color, vec3(0.2, 0.08, 0.06), smoothstep(0.52, 0.68, fbm(p * 2.4 + 7.0)) * 0.7);
    color *= 1.0 + craters(p * 7.0) * 0.45 + (fbm(p * 18.0) - 0.5) * 0.45;
    air = vec3(1.0, 0.52, 0.3);
  } else if (uType < 3.5) {
    float flow = fbm(p * vec3(1.5, 6.0, 1.5) + uTime * 0.008);
    color = mix(vec3(0.07, 0.27, 0.62), vec3(0.4, 0.78, 0.88), 0.5 + 0.35 * sin(vObject.y * 8.0 + flow * 3.0));
    color = mix(color, vec3(0.9, 0.97, 1.0), smoothstep(0.62, 0.8, fbm(p * vec3(3.0, 11.0, 3.0))) * 0.6);
    air = vec3(0.45, 0.82, 1.0);
  } else {
    color = vec3(0.36, 0.35, 0.34) * (0.6 + relief * 0.9);
    color *= 1.0 + craters(p * 4.5) * 0.55 + craters(p * 11.0) * 0.35 + (fbm(p * 20.0) - 0.5) * 0.35;
    air = vec3(0.45, 0.45, 0.5);
  }

  color *= 1.0 + fine * (uType > 0.5 && uType < 1.5 || uType > 2.5 && uType < 3.5 ? 0.12 : 0.3);

  vec3 normal = normalize(vNormalWorld);
  vec3 view = normalize(cameraPosition - vWorld);
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), view));
  vec3 light = normalize(view * 0.55 - right * 0.75 + vec3(0.0, 0.35, 0.0));
  float diffuse = smoothstep(-0.12, 1.0, dot(normal, light));
  vec3 lit = color * (0.05 + diffuse * 1.28);
  lit += vec3(0.8, 0.9, 1.0) * pow(max(dot(reflect(-light, normal), view), 0.0), 36.0) * gloss * 0.55;
  float rim = pow(1.0 - max(dot(normal, view), 0.0), 2.6);
  lit += air * rim * (0.12 + diffuse * 0.75);
  gl_FragColor = vec4(lit * uDim, 1.0);
}
`;

export const atmosphereFragment = `
uniform vec3 uColor;
uniform float uDim;
varying vec3 vNormalWorld;
varying vec3 vWorld;
void main() {
  vec3 view = normalize(cameraPosition - vWorld);
  float strength = pow(clamp(-dot(normalize(vNormalWorld), view) * 2.1, 0.0, 1.0), 2.2);
  gl_FragColor = vec4(uColor, strength * 0.55 * uDim);
}
`;

export const ringVertex = `
varying vec2 vPlane;
void main() {
  vPlane = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const ringFragment = `
uniform float uSeed;
uniform float uDim;
varying vec2 vPlane;
${noise}
void main() {
  float t = (length(vPlane) - 0.29) / 0.19;
  float grain = noise(vec3(t * 34.0, uSeed, 0.0)) * 0.65 + noise(vec3(t * 90.0, uSeed, 3.0)) * 0.35;
  float gap = 1.0 - smoothstep(0.0, 0.035, abs(t - 0.62));
  float edge = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.9, 1.0, t));
  vec3 color = mix(vec3(0.45, 0.36, 0.27), vec3(0.95, 0.86, 0.68), grain);
  gl_FragColor = vec4(color * uDim, edge * (0.25 + grain * 0.75) * (1.0 - gap) * uDim);
}
`;

export const starVertex = `
attribute float aSize;
attribute vec3 aColor;
uniform float uHeight;
uniform float uTime;
uniform float uZoom;
uniform float uSharp;
varying vec3 vColor;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * view;
  float size = aSize * uHeight * projectionMatrix[1][1] / (-2.0 * view.z);
  gl_PointSize = clamp(size / mix(1.0, pow(uZoom, 0.75), uSharp), 1.5, 90.0);
  vColor = aColor * mix(1.0 / sqrt(max(uZoom, 1.0)), 1.0, uSharp) * (0.88 + 0.12 * sin(uTime * 1.7 + position.x * 31.0 + position.z * 17.0));
}
`;

export const starFragment = `
uniform float uOpacity;
uniform float uSharp;
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float soft = exp(-d * d * 4.0) * (1.0 - smoothstep(0.8, 1.0, d));
  float crisp = max(1.0 - smoothstep(0.38, 0.58, d), soft * 0.35);
  float alpha = mix(soft, crisp, uSharp);
  gl_FragColor = vec4(vColor, alpha * uOpacity);
}
`;
