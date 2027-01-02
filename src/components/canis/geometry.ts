import * as THREE from "three";
import {
  EDGES,
  TAXA,
  TAXON_INDEX,
  cloudRadius,
  particlesFor,
  taxonColor,
  taxonInScope,
  taxonPosition,
  type ColorScheme,
} from "@/data/dataset";
import type {
  AncestralPopulationEntry,
  DatasetScope,
  EdgeCertainty,
  EdgeKind,
} from "@/data/types";

export function nextPowerOfTwo(n: number): number {
  let p = 256;
  while (p < n) p *= 2;
  return p;
}

export const KEEP_TEX_WIDTH = nextPowerOfTwo(TAXA.length);

export type ParticleField = {
  geometry: THREE.BufferGeometry;
  keepData: Uint8Array;
  keepTexture: THREE.DataTexture;
  texWidth: number;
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
  for (const taxon of TAXA) count += particlesFor(taxon) + 1;

  const positions = new Float32Array(count * 3);
  const offsets = new Float32Array(count * 3);
  const colorsDutrow = new Float32Array(count * 3);
  const colorsParker = new Float32Array(count * 3);
  const colorsAncestral = new Float32Array(count * 3);
  const colorsGroup = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const taxonIds = new Float32Array(count);
  const seeds = new Float32Array(count);
  const glow = new Float32Array(count);
  const paleo = new Float32Array(count);

  const cDutrow = new THREE.Color();
  const cParker = new THREE.Color();
  const cAncestral = new THREE.Color();
  const cGroup = new THREE.Color();
  let cursor = 0;

  TAXA.forEach((taxon, taxonIndex) => {
    const [cx, cy, cz] = taxonPosition(taxon);
    const isPaleo = taxon.categoria === "paleogenomico";
    const radius = cloudRadius(taxon.diversity, isPaleo);
    const rand = mulberry32(hashString(taxon.id));
    cDutrow.set(taxonColor(taxon, "dutrow"));
    cParker.set(taxonColor(taxon, "parker"));
    cAncestral.set(taxonColor(taxon, "ancestrale"));
    // stessa tinta dei pannelli, un po' più satura: le particelle si sommano e sbiancano
    cGroup.set(taxonColor(taxon, "gruppi"));
    if (taxon.gruppo !== "selvatico") cGroup.offsetHSL(0, 0.18, -0.06);
    const n = particlesFor(taxon);

    const push = (ox: number, oy: number, oz: number, size: number, isGlow: boolean) => {
      const i3 = cursor * 3;
      positions[i3] = cx;
      positions[i3 + 1] = cy;
      positions[i3 + 2] = cz;
      offsets[i3] = ox;
      offsets[i3 + 1] = oy;
      offsets[i3 + 2] = oz;
      const jitter = (rand() - 0.5) * 0.08;
      const hot = isGlow ? 1.18 : 0.78 + rand() * 0.34;
      colorsDutrow[i3] = Math.min(1.4, cDutrow.r * hot + jitter);
      colorsDutrow[i3 + 1] = Math.min(1.4, cDutrow.g * hot + jitter * 0.55);
      colorsDutrow[i3 + 2] = Math.min(1.4, cDutrow.b * hot + jitter);
      colorsParker[i3] = Math.min(1.4, cParker.r * hot + jitter);
      colorsParker[i3 + 1] = Math.min(1.4, cParker.g * hot + jitter * 0.55);
      colorsParker[i3 + 2] = Math.min(1.4, cParker.b * hot + jitter);
      colorsAncestral[i3] = Math.min(1.4, cAncestral.r * hot + jitter);
      colorsAncestral[i3 + 1] = Math.min(1.4, cAncestral.g * hot + jitter * 0.55);
      colorsAncestral[i3 + 2] = Math.min(1.4, cAncestral.b * hot + jitter);
      colorsGroup[i3] = Math.min(1.4, cGroup.r * hot + jitter);
      colorsGroup[i3 + 1] = Math.min(1.4, cGroup.g * hot + jitter * 0.55);
      colorsGroup[i3 + 2] = Math.min(1.4, cGroup.b * hot + jitter);
      sizes[cursor] = size;
      taxonIds[cursor] = taxonIndex;
      seeds[cursor] = rand() * 80;
      glow[cursor] = isGlow ? 1 : 0;
      paleo[cursor] = isPaleo ? 1 : 0;
      cursor += 1;
    };

    // Core luminoso
    push(0, 0, 0, isPaleo ? 13.5 : 15 + taxon.diversity * 4.5, true);

    for (let i = 0; i < n; i++) {
      if (isPaleo) {
        // Guscio spettrale sferico per i campioni antichi / fossili
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const r = radius * (0.72 + rand() * 0.34);
        push(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.sin(theta),
          2.6 + rand() * 1.4,
          false,
        );
      } else {
        const nucleus = i < 7;
        const spread = nucleus ? radius * 0.2 : radius * 0.52;
        push(
          randn(rand) * spread,
          randn(rand) * spread,
          randn(rand) * spread,
          nucleus ? 6.4 + taxon.diversity * 1.8 : 2.5 + taxon.diversity * 2.1 + rand(),
          false,
        );
      }
    }
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aOffset", new THREE.BufferAttribute(offsets, 3));
  geometry.setAttribute("aColorDutrow", new THREE.BufferAttribute(colorsDutrow, 3));
  geometry.setAttribute("aColorParker", new THREE.BufferAttribute(colorsParker, 3));
  geometry.setAttribute("aColorAncestral", new THREE.BufferAttribute(colorsAncestral, 3));
  geometry.setAttribute("aColorGroup", new THREE.BufferAttribute(colorsGroup, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("aTaxon", new THREE.BufferAttribute(taxonIds, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aGlow", new THREE.BufferAttribute(glow, 1));
  geometry.setAttribute("aPaleo", new THREE.BufferAttribute(paleo, 1));
  geometry.computeBoundingSphere();

  const keepData = new Uint8Array(KEEP_TEX_WIDTH);
  keepData.fill(255);
  const keepTexture = new THREE.DataTexture(
    keepData,
    KEEP_TEX_WIDTH,
    1,
    THREE.RedFormat,
    THREE.UnsignedByteType,
  );
  keepTexture.magFilter = THREE.NearestFilter;
  keepTexture.minFilter = THREE.NearestFilter;
  keepTexture.wrapS = THREE.ClampToEdgeWrapping;
  keepTexture.wrapT = THREE.ClampToEdgeWrapping;
  keepTexture.colorSpace = THREE.NoColorSpace;
  keepTexture.needsUpdate = true;

  return { geometry, keepData, keepTexture, texWidth: KEEP_TEX_WIDTH, count };
}

export type LinkLayerData = {
  positions: Float32Array;
  colors: Float32Array;
  segmentCount: number;
};

export type GroupedLinkBuffers = {
  phylo: LinkLayerData;
  bridgesCertain: LinkLayerData;
  hybridsCertain: LinkLayerData;
  dashedInferred: LinkLayerData;
};

const EDGE_INDEX_LIST: { a: number; b: number; kind: EdgeKind; certainty: EdgeCertainty }[] =
  EDGES.flatMap((e) => {
    const a = TAXON_INDEX[e.a];
    const b = TAXON_INDEX[e.b];
    if (a === undefined || b === undefined) return [];
    return [{ a, b, kind: e.kind, certainty: e.certainty }];
  });

function packLayer(posList: number[], colList: number[]): LinkLayerData {
  if (posList.length === 0) {
    return { positions: new Float32Array(6), colors: new Float32Array(6), segmentCount: 0 };
  }
  return {
    positions: new Float32Array(posList),
    colors: new Float32Array(colList),
    segmentCount: posList.length / 6,
  };
}

/** Calcola un punto di controllo 3D per un arco quadratico di Bézier elegante tra pa e pb. */
function arcControlPoint(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  bowScale: number,
  sideTwist = 0,
): [number, number, number] {
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const mz = (az + bz) * 0.5;
  const dist = Math.hypot(bx - ax, by - ay, bz - az) || 1;
  // Direzione radiale uscente dall'origine (o perpendicolare se vicino al centro)
  let rx = mx;
  let ry = my;
  let rz = mz;
  const rLen = Math.hypot(rx, ry, rz);
  if (rLen < 2) {
    rx = -(bz - az);
    ry = dist * 0.4;
    rz = bx - ax;
  }
  const nLen = Math.hypot(rx, ry, rz) || 1;
  rx /= nLen;
  ry /= nLen;
  rz /= nLen;
  const lift = Math.min(14, Math.max(2.4, dist * bowScale));

  // Piccolo offset trasversale per i doppi archi degli ibridi
  let tx = 0;
  let ty = 0;
  let tz = 0;
  if (sideTwist !== 0) {
    const dx = (bx - ax) / dist;
    const dy = (by - ay) / dist;
    const dz = (bz - az) / dist;
    tx = (dy * rz - dz * ry) * sideTwist;
    ty = (dz * rx - dx * rz) * sideTwist;
    tz = (dx * ry - dy * rx) * sideTwist;
  }

  return [mx + rx * lift + tx, my + ry * lift + ty, mz + rz * lift + tz];
}

function pushBezierArc(
  posList: number[],
  colList: number[],
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  cz: number,
  cA: THREE.Color,
  cB: THREE.Color,
  steps: number,
  dashed: boolean,
): void {
  for (let s = 0; s < steps; s++) {
    if (dashed && s % 2 === 1) continue; // tratteggio geometrico nitido su tutte le GPU
    const t0 = s / steps;
    const t1 = (s + 1) / steps;
    const u0 = 1 - t0;
    const u1 = 1 - t1;
    const x0 = u0 * u0 * ax + 2 * u0 * t0 * cx + t0 * t0 * bx;
    const y0 = u0 * u0 * ay + 2 * u0 * t0 * cy + t0 * t0 * by;
    const z0 = u0 * u0 * az + 2 * u0 * t0 * cz + t0 * t0 * bz;
    const x1 = u1 * u1 * ax + 2 * u1 * t1 * cx + t1 * t1 * bx;
    const y1 = u1 * u1 * ay + 2 * u1 * t1 * cy + t1 * t1 * by;
    const z1 = u1 * u1 * az + 2 * u1 * t1 * cz + t1 * t1 * bz;
    posList.push(x0, y0, z0, x1, y1, z1);
    colList.push(
      cA.r * (1 - t0) + cB.r * t0,
      cA.g * (1 - t0) + cB.g * t0,
      cA.b * (1 - t0) + cB.b * t0,
      cA.r * (1 - t1) + cB.r * t1,
      cA.g * (1 - t1) + cB.g * t1,
      cA.b * (1 - t1) + cB.b * t1,
    );
  }
}

export function createGroupedLinkBuffers(
  scheme: ColorScheme,
  showPhylo: boolean,
  showBridges: boolean,
  keep: (index: number) => boolean,
): GroupedLinkBuffers {
  const phyloPos: number[] = [];
  const phyloCol: number[] = [];
  const bridgePos: number[] = [];
  const bridgeCol: number[] = [];
  const hybridPos: number[] = [];
  const hybridCol: number[] = [];
  const dashedPos: number[] = [];
  const dashedCol: number[] = [];

  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const amberStart = new THREE.Color("#f0c070");
  const amberEnd = new THREE.Color("#d69648");
  const hybridStart = new THREE.Color("#f584b8");
  const hybridEnd = new THREE.Color("#c66ce8");
  const paleoCol = new THREE.Color("#84c6dc");
  const hypoCol = new THREE.Color("#d6a46c");

  for (const edge of EDGE_INDEX_LIST) {
    const isPhylo = edge.kind === "filogenesi";
    if (isPhylo && !showPhylo) continue;
    if (!isPhylo && !showBridges) continue;
    if (!keep(edge.a) || !keep(edge.b)) continue;

    const ta = TAXA[edge.a]!;
    const tb = TAXA[edge.b]!;

    if (isPhylo) {
      cA.set(taxonColor(ta, scheme));
      cB.set(taxonColor(tb, scheme));
      phyloPos.push(ta.x, ta.y, ta.z, tb.x, tb.y, tb.z);
      phyloCol.push(cA.r * 0.72, cA.g * 0.72, cA.b * 0.72, cB.r * 0.72, cB.g * 0.72, cB.b * 0.72);
    } else if (edge.kind === "ibridazione-recente") {
      // Doppio arco sinuoso in magenta/viola per gli ibridi recenti (Saarloos, CLC, Labradoodle, American Wolfdog)
      const [c1x, c1y, c1z] = arcControlPoint(ta.x, ta.y, ta.z, tb.x, tb.y, tb.z, 0.24, 0.85);
      const [c2x, c2y, c2z] = arcControlPoint(ta.x, ta.y, ta.z, tb.x, tb.y, tb.z, 0.24, -0.85);
      pushBezierArc(
        hybridPos,
        hybridCol,
        ta.x,
        ta.y,
        ta.z,
        tb.x,
        tb.y,
        tb.z,
        c1x,
        c1y,
        c1z,
        hybridStart,
        hybridEnd,
        20,
        false,
      );
      pushBezierArc(
        hybridPos,
        hybridCol,
        ta.x,
        ta.y,
        ta.z,
        tb.x,
        tb.y,
        tb.z,
        c2x,
        c2y,
        c2z,
        hybridEnd,
        hybridStart,
        20,
        false,
      );
    } else if (edge.kind === "radice-paleogenomica" || edge.certainty === "ipotetico") {
      // Arco curvo tratteggiato per legami paleogenomici (ciano) o flussi antichi/ipotetici (ambra tenue)
      const col = edge.kind === "radice-paleogenomica" || edge.kind === "preistorico" ? paleoCol : hypoCol;
      const [cx, cy, cz] = arcControlPoint(ta.x, ta.y, ta.z, tb.x, tb.y, tb.z, 0.16);
      pushBezierArc(
        dashedPos,
        dashedCol,
        ta.x,
        ta.y,
        ta.z,
        tb.x,
        tb.y,
        tb.z,
        cx,
        cy,
        cz,
        col,
        col,
        24,
        true,
      );
    } else {
      // Ponte aplotipico certo (IBD/Talenti/Parker): arco curvo continuo ambra-oro
      const [cx, cy, cz] = arcControlPoint(ta.x, ta.y, ta.z, tb.x, tb.y, tb.z, 0.2);
      pushBezierArc(
        bridgePos,
        bridgeCol,
        ta.x,
        ta.y,
        ta.z,
        tb.x,
        tb.y,
        tb.z,
        cx,
        cy,
        cz,
        edge.kind === "preistorico" ? paleoCol : amberStart,
        edge.kind === "preistorico" ? paleoCol : amberEnd,
        18,
        false,
      );
    }
  }

  return {
    phylo: packLayer(phyloPos, phyloCol),
    bridgesCertain: packLayer(bridgePos, bridgeCol),
    hybridsCertain: packLayer(hybridPos, hybridCol),
    dashedInferred: packLayer(dashedPos, dashedCol),
  };
}

/**
 * Genera una mesh organica e aderente alla distribuzione reale dei taxa attivi nello scope.
 * Fix C5:
 * - Usa un vero smooth-max (non media pesata!) e NON scarta membri legittimi, così 0 razze
 *   restano fuori dal proprio guscio ancestrale.
 * - Salva direzione radiale e margine nube in `aMargin` così lo shader espande il guscio
 *   in GPU quando cambia `diversityScale` (zero ricostruzione geometria).
 */
export function createOrganicShellGeometry(
  pop: AncestralPopulationEntry,
  scope: DatasetScope,
): { geometry: THREE.BufferGeometry; center: [number, number, number]; empty: boolean } {
  const members = pop.taxa_associati
    .map((id) => {
      const idx = TAXON_INDEX[id];
      return idx !== undefined ? TAXA[idx] : undefined;
    })
    .filter((t): t is NonNullable<typeof t> => t != null && taxonInScope(t, scope));

  if (members.length === 0) {
    return { geometry: new THREE.BufferGeometry(), center: [pop.cx, pop.cy, pop.cz], empty: true };
  }

  const cx = members.reduce((s, m) => s + m.x, 0) / members.length;
  const cy = members.reduce((s, m) => s + m.y, 0) / members.length;
  const cz = members.reduce((s, m) => s + m.z, 0) / members.length;

  const relPts = members.map((m) => ({
    dx: m.x - cx,
    dy: m.y - cy,
    dz: m.z - cz,
    r: cloudRadius(m.diversity, false),
  }));

  const geo = new THREE.IcosahedronGeometry(1, 3);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const marginArr = new Float32Array(posAttr.count * 3);
  const v = new THREE.Vector3();
  const minBase = 3.2 + pop.ampiezza_indice * 1.4;

  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i).normalize();

    // Vero smooth-maximum lungo direzione v: maxSupport + ln(sum(exp((s - max)*k))) / k
    // Garantisce che il guscio racchiuda SEMPRE tutti i membri senza ritirarsi verso il centro!
    let maxSupport = minBase;
    let maxMargin = 1.6;
    const supports: number[] = [];

    for (const p of relPts) {
      const proj = p.dx * v.x + p.dy * v.y + p.dz * v.z;
      const perpSq = Math.max(0, p.dx * p.dx + p.dy * p.dy + p.dz * p.dz - proj * proj);
      const sigma = Math.max(6.5, p.r * 2.4 + 4.5);
      const weight = Math.exp(-perpSq / (2 * sigma * sigma));
      const reach = Math.max(minBase * 0.65, (proj + p.r * 0.9 + 1.5) * weight + minBase * (1 - weight));
      supports.push(reach);
      if (reach > maxSupport) {
        maxSupport = reach;
        maxMargin = p.r * 0.95;
      }
    }

    const kSmooth = 0.42;
    let sumExp = 0;
    for (const s of supports) {
      sumExp += Math.exp((s - maxSupport) * kSmooth);
    }
    // Smooth-max morbido, limitato a non gonfiarsi oltre +2.2u rispetto al massimo reale
    const radial = maxSupport + Math.min(2.2, Math.log(Math.max(1, sumExp)) / kSmooth * 0.35);

    posAttr.setXYZ(i, v.x * radial, v.y * radial, v.z * radial);
    marginArr[i * 3] = v.x * maxMargin;
    marginArr[i * 3 + 1] = v.y * maxMargin;
    marginArr[i * 3 + 2] = v.z * maxMargin;
  }

  geo.setAttribute("aMargin", new THREE.BufferAttribute(marginArr, 3));
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return { geometry: geo, center: [cx, cy, cz], empty: false };
}

export const SHELL_VERTEX_SHADER = /* glsl */ `
attribute vec3 aMargin;
uniform float uDiversity;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  vec3 expanded = position + aMargin * max(0.0, uDiversity - 0.85);
  vec4 mvPos = modelViewMatrix * vec4(expanded, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

export const SHELL_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uRimPower;

varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
  float rim = pow(1.0 - ndotv, uRimPower);
  // Centro quasi invisibile per non offuscare le particelle, bordo morbido e biologico
  float alpha = uOpacity * (0.09 + rim * 0.91);
  vec3 col = uColor * (0.75 + rim * 0.55);
  gl_FragColor = vec4(col, alpha);
}
`;

export const VERTEX_SHADER = /* glsl */ `
attribute vec3 aOffset;
attribute vec3 aColorDutrow;
attribute vec3 aColorParker;
attribute vec3 aColorAncestral;
attribute vec3 aColorGroup;
attribute float aSize;
attribute float aTaxon;
attribute float aSeed;
attribute float aGlow;
attribute float aPaleo;

uniform float uTime;
uniform float uDiversity;
uniform float uHover;
uniform float uSelected;
uniform float uPixel;
uniform float uMotion;
uniform float uScheme;
uniform float uTexWidth;
uniform sampler2D uKeep;

varying vec3 vColor;
varying float vAlpha;
varying float vPaleo;

void main() {
  float rawKeep = texture2D(uKeep, vec2((aTaxon + 0.5) / uTexWidth, 0.5)).r;
  float sel = uSelected >= 0.0 && abs(aTaxon - uSelected) < 0.5 ? 1.0 : 0.0;
  float hov = uHover >= 0.0 && abs(aTaxon - uHover) < 0.5 ? 1.0 : 0.0;

  // rawKeep == 0.0 significa categoria nascosta: nascondi del tutto
  float visibleMask = rawKeep > 0.01 ? 1.0 : 0.0;
  float keep = visibleMask * max(rawKeep, max(sel, hov));

  vec3 wobble = vec3(
    sin(uTime * 0.22 + aSeed),
    cos(uTime * 0.18 + aSeed * 1.37),
    sin(uTime * 0.16 + aSeed * 0.71)
  ) * length(aOffset) * 0.14 * uMotion;

  vec3 displaced = position + (aOffset + wobble) * uDiversity;
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);

  float emphasis = 1.0 + sel * 0.72 + hov * 0.3;
  float sized = aSize * emphasis * mix(0.55, 1.0, keep) * visibleMask;
  gl_PointSize = visibleMask > 0.5
    ? clamp(sized * uPixel * (155.0 / max(1.0, -mv.z)), 1.2, 54.0)
    : 0.0;
  gl_Position = projectionMatrix * mv;

  vec3 baseColor = uScheme < 0.5
    ? aColorDutrow
    : (uScheme < 1.5 ? aColorParker : (uScheme < 2.5 ? aColorAncestral : aColorGroup));
  vColor = baseColor * (0.74 + sel * 0.56 + hov * 0.24);
  float baseAlpha = aGlow > 0.5 ? (aPaleo > 0.5 ? 0.22 : 0.28) : (aPaleo > 0.5 ? 0.72 : 0.84);
  vAlpha = visibleMask * baseAlpha * mix(0.03, 1.0, keep);
  vPaleo = aPaleo * (1.0 - aGlow);
}
`;

export const FRAGMENT_SHADER = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
varying float vPaleo;

void main() {
  if (vAlpha <= 0.005) discard;
  vec2 q = gl_PointCoord - vec2(0.5);
  float d = length(q);
  if (d > 0.5) discard;

  if (vPaleo > 0.5) {
    // Anello spettrale morbido per i nodi paleogenomici/fossili
    float ring = smoothstep(0.5, 0.34, d) * smoothstep(0.12, 0.3, d);
    float center = smoothstep(0.18, 0.0, d) * 0.35;
    vec3 col = vColor * (0.85 + ring * 0.65);
    gl_FragColor = vec4(col, (ring + center) * vAlpha);
  } else {
    float falloff = smoothstep(0.5, 0.12, d);
    float core = smoothstep(0.2, 0.0, d);
    vec3 col = vColor * (0.52 + core * 1.22);
    gl_FragColor = vec4(col, falloff * vAlpha);
  }
}
`;
