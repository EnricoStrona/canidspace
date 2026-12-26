import * as THREE from "three";
import {
  ANTIQUITY_BASE,
  BREEDS,
  CLADES,
  breedPosition,
  cloudRadius,
  particlesFor,
} from "@/data/breeds";
import type { Link } from "@/components/canis/links";

export type ParticleField = {
  geometry: THREE.BufferGeometry;
  keepData: Uint8Array;
  keepTexture: THREE.DataTexture;
  count: number;
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function randn(rand: () => number): number {
  const u = Math.max(1e-9, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(Math.PI * 2 * v);
}

export function createParticleField(): ParticleField {
  let count = 0;
  for (const breed of BREEDS) count += particlesFor(breed.diversity) + 1;

  const positions = new Float32Array(count * 3);
  const offsets = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const breedIds = new Float32Array(count);
  const seeds = new Float32Array(count);
  const glow = new Float32Array(count);

  const color = new THREE.Color();
  let cursor = 0;

  BREEDS.forEach((breed, breedIndex) => {
    const [cx, cy, cz] = breedPosition(breed, 1);
    const radius = cloudRadius(breed.diversity);
    const rand = mulberry32(hashString(breed.id));
    color.set(CLADES[breed.clade].color);
    const n = particlesFor(breed.diversity);

    const push = (ox: number, oy: number, oz: number, size: number, isGlow: boolean) => {
      const i3 = cursor * 3;
      positions[i3] = cx;
      positions[i3 + 1] = cy;
      positions[i3 + 2] = cz;
      offsets[i3] = ox;
      offsets[i3 + 1] = oy;
      offsets[i3 + 2] = oz;
      const jitter = (rand() - 0.5) * 0.08;
      const hot = isGlow ? 1.15 : 0.78 + rand() * 0.35;
      colors[i3] = Math.min(1.4, color.r * hot + jitter);
      colors[i3 + 1] = Math.min(1.4, color.g * hot + jitter * 0.55);
      colors[i3 + 2] = Math.min(1.4, color.b * hot + jitter);
      sizes[cursor] = size;
      breedIds[cursor] = breedIndex;
      seeds[cursor] = rand() * 80;
      glow[cursor] = isGlow ? 1 : 0;
      cursor += 1;
    };

    push(0, 0, 0, 14 + breed.antiquity * 6, true);
    for (let i = 0; i < n; i++) {
      const nucleus = i < 7;
      const spread = nucleus ? radius * 0.18 : radius * 0.52;
      push(
        randn(rand) * spread,
        randn(rand) * spread * 0.62,
        randn(rand) * spread,
        nucleus ? 6.2 + breed.antiquity * 2.4 : 2.4 + breed.diversity * 2.1 + rand(),
        false,
      );
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 3));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aBreed", new THREE.BufferAttribute(breedIds, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aGlow", new THREE.BufferAttribute(glow, 1));
  geometry.computeBoundingSphere();

  // Un texel per razza: la larghezza segue il catalogo, senza un tetto fisso.
  const keepData = new Uint8Array(BREEDS.length);
  keepData.fill(255);
  const keepTexture = new THREE.DataTexture(keepData, BREEDS.length, 1, THREE.RedFormat, THREE.UnsignedByteType);
  keepTexture.magFilter = THREE.NearestFilter;
  keepTexture.minFilter = THREE.NearestFilter;
  keepTexture.wrapS = THREE.ClampToEdgeWrapping;
  keepTexture.wrapT = THREE.ClampToEdgeWrapping;
  keepTexture.colorSpace = THREE.NoColorSpace;
  keepTexture.needsUpdate = true;

  return { geometry, keepData, keepTexture, count };
}

export type LinkBuffers = {
  positions: Float32Array;
  colors: Float32Array;
};

export const CATALOG_LINK_COLOR = "#9a958c";

/** `colorOf` sceglie la tinta di un'estremità. */
export function createLinkBuffers(
  links: readonly Link[],
  antiquityScale: number,
  colorOf: (link: Link, index: number) => string,
): LinkBuffers {
  const positions = new Float32Array(links.length * 6);
  const colors = new Float32Array(links.length * 6);
  const tint = new THREE.Color();
  links.forEach((link, order) => {
    [link.a, link.b].forEach((index, end) => {
      const o = order * 6 + end * 3;
      positions.set(breedPosition(BREEDS[index]!, antiquityScale), o);
      tint.set(colorOf(link, index)).toArray(colors, o);
    });
  });
  return { positions, colors };
}

export const VERTEX_SHADER = /* glsl */ `
attribute vec3 aOffset;
attribute vec3 aColor;
attribute float aSize;
attribute float aBreed;
attribute float aSeed;
attribute float aGlow;
uniform float uTime;
uniform float uDiversity;
uniform float uAntiquity;
uniform float uHover;
uniform float uSelected;
uniform float uPixel;
uniform float uMotion;
uniform sampler2D uKeep;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 center = position;
  center.y = ${ANTIQUITY_BASE.toFixed(1)} + (position.y - ${ANTIQUITY_BASE.toFixed(1)}) * uAntiquity;
  float keep = texture2D(uKeep, vec2((aBreed + 0.5) / ${BREEDS.length.toFixed(1)}, 0.5)).r;
  if (keep < 0.01) {
    gl_PointSize = 0.0;
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float sel = uSelected >= 0.0 && abs(aBreed - uSelected) < 0.5 ? 1.0 : 0.0;
  float hov = uHover >= 0.0 && abs(aBreed - uHover) < 0.5 ? 1.0 : 0.0;
  keep = max(keep, max(sel, hov));
  vec3 wobble = vec3(
    sin(uTime * 0.23 + aSeed),
    cos(uTime * 0.19 + aSeed * 1.37),
    sin(uTime * 0.17 + aSeed * 0.71)
  ) * length(aOffset) * 0.16 * uMotion;
  vec3 displaced = center + (aOffset + wobble) * uDiversity;
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
  float emphasis = 1.0 + sel * 0.7 + hov * 0.28;
  float sized = aSize * emphasis * mix(0.72, 1.0, keep);
  gl_PointSize = clamp(sized * uPixel * (150.0 / max(1.0, -mv.z)), 1.15, 52.0);
  gl_Position = projectionMatrix * mv;
  vColor = aColor * (0.72 + sel * 0.55 + hov * 0.22);
  float baseAlpha = aGlow > 0.5 ? 0.28 : 0.82;
  vAlpha = baseAlpha * mix(0.14, 1.0, keep);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 q = gl_PointCoord - vec2(0.5);
  float d = length(q);
  if (d > 0.5) discard;
  float falloff = smoothstep(0.5, 0.12, d);
  float core = smoothstep(0.2, 0.0, d);
  vec3 col = vColor * (0.5 + core * 1.25);
  gl_FragColor = vec4(col, falloff * vAlpha);
}
`;
