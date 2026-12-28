import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import {
  ANTIQUITY_BASE,
  ANTIQUITY_SPAN,
  ageHeight,
  BREEDS,
  CLADES,
  CLADE_ORDER,
  BREED_INDEX,
  INITIAL_VIEW,
  breedPosition,
  cloudRadius,
  orbitPosition,
  type Breed,
} from "@/data/breeds";
import { isHidden, isMatch } from "@/components/canis/filter";
import { connected, reachable, visibility } from "@/components/canis/focus";
import { Ancestors } from "@/components/canis/Ancestor";
import { AncientTypes } from "@/components/canis/AncientTypes";
import { DESCENT_COLOR, ancientTypeOf, descendants } from "@/data/ancient-types";
import { MARKS, ancestorFramePoint, ancientAt, markPoint } from "@/components/canis/ancient";
import {
  FRAGMENT_SHADER,
  VERTEX_SHADER,
  createLinkBuffers,
  createParticleField,
  type LinkBuffers,
} from "@/components/canis/geometry";
import { flightStick, hasKey, injectionActive, physicalKeys, setInjectedKeys } from "@/components/canis/input";
import { LabelLayout, ScreenLabel } from "@/components/canis/labels";
import { GENETIC_NEIGHBOURS } from "@/components/canis/catalog";
import { LINKS, isConfirmed, type Link } from "@/components/canis/links";
import { normalizeQuery } from "@/components/canis/search";
import type { ControlsProbe } from "@/components/canis/probe";
import { useCanis } from "@/components/canis/store";
import { breedText, cladeLabel, useLang, useT } from "@/lib/i18n";

/** Tacche dell'altezza, in anni: ogni due tacche l'età si moltiplica per dieci. */
const AXIS_TICKS = [30, 100, 300, 1000, 3000, 10000, 30000, 100000].map((years) => ({ years, antiquity: ageHeight(years) }));

/** Abbastanza lontano da inquadrare due gruppi opposti anche su un telefono in verticale. */
const MAX_RADIUS = 520;
/** Distanza minima con cui si inquadra una razza scelta. */
const MIN_FOCUS = 26;
/** Parenti più lontani di così, in unità del campo, non entrano nell'inquadratura. */
const FOCUS_REACH = 40;
/** Il centro della vista può scendere sotto la base: serve quando la scheda copre la parte bassa dello schermo. */
const MIN_TARGET_Y = -90;

/** Mezzo lato della griglia: contiene tutte le razze, qualunque sia la disposizione. */
const FIELD_HALF =
  Math.ceil(
    BREEDS.reduce((max, breed) => {
      const [x, , z] = breedPosition(breed, 1);
      return Math.max(max, Math.abs(x), Math.abs(z));
    }, 0) /
      5 +
      1,
  ) * 5;
const ALL_BREEDS = BREEDS.map((_, index) => index);

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function angleDelta(target: number, current: number): number {
  let delta = target - current;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function placeOrbit(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  radius: number,
  phi: number,
  theta: number,
): void {
  const sinPhi = Math.sin(phi);
  const cosPhi = Math.cos(phi);
  camera.position.set(
    target.x + radius * sinPhi * Math.sin(theta),
    target.y + radius * cosPhi,
    target.z + radius * sinPhi * Math.cos(theta),
  );
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
}

function hitBreed(
  ray: THREE.Ray,
  antiquityScale: number,
  diversityScale: number,
  skip: (index: number) => boolean,
): number | null {
  let best = -1;
  let bestT = Infinity;
  const origin = ray.origin;
  const dir = ray.direction;
  for (let i = 0; i < BREEDS.length; i++) {
    if (skip(i)) continue;
    const breed = BREEDS[i]!;
    const [cx, cy, cz] = breedPosition(breed, antiquityScale);
    const radius = Math.max(1.35, cloudRadius(breed.diversity) * diversityScale * 1.2);
    const ox = origin.x - cx;
    const oy = origin.y - cy;
    const oz = origin.z - cz;
    const bb = 2 * (ox * dir.x + oy * dir.y + oz * dir.z);
    const cc = ox * ox + oy * oy + oz * oz - radius * radius;
    const disc = bb * bb - 4 * cc;
    if (disc < 0) continue;
    const root = Math.sqrt(disc);
    const t0 = (-bb - root) / 2;
    const t = t0 > 0.25 ? t0 : (-bb + root) / 2;
    if (t > 0.25 && t < bestT) {
      bestT = t;
      best = i;
    }
  }
  return best >= 0 ? best : null;
}

function Particles() {
  const field = useMemo(() => createParticleField(), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDiversity: { value: 1 },
          uAntiquity: { value: 1 },
          uPixel: { value: 1 },
          uMotion: { value: 1 },
          uKeep: { value: field.keepTexture },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [field],
  );
  const reduced = useRef(false);
  // Valori correnti e finali di ogni razza (visibilità, risalto): si passa dagli uni agli altri con gradualità.
  const levels = useRef({ now: new Float32Array(BREEDS.length * 2), goal: new Float32Array(BREEDS.length * 2), key: "" });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      reduced.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(
    () => () => {
      field.geometry.dispose();
      field.keepTexture.dispose();
      material.dispose();
    },
    [field, material],
  );

  useFrame((state, delta) => {
    const snapshot = useCanis.getState();
    const uniforms = material.uniforms;
    uniforms.uTime!.value = state.clock.elapsedTime;
    uniforms.uDiversity!.value = snapshot.diversityScale;
    uniforms.uAntiquity!.value = snapshot.antiquityScale;
    uniforms.uPixel!.value = state.gl.getPixelRatio();
    uniforms.uMotion!.value = reduced.current ? 0 : 1;
    const { now, goal } = levels.current;
    const { selected, hovered } = snapshot;
    const key = [selected, snapshot.ancient, hovered, snapshot.linkMode, snapshot.groups, snapshot.hideOthers, snapshot.query].join("|");
    if (key !== levels.current.key) {
      levels.current.key = key;
      visibility(snapshot).forEach((level, index) => {
        goal[index * 2] = level;
        goal[index * 2 + 1] = index === selected ? 1 : index === hovered ? 0.4 : 0;
      });
    }
    const ease = reduced.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 8);
    let changed = false;
    for (let i = 0; i < now.length; i++) {
      now[i]! += (goal[i]! - now[i]!) * ease;
      if (Math.abs(goal[i]! - now[i]!) < 0.003) now[i] = goal[i]!;
      const next = Math.round(now[i]! * 255);
      if (field.keepData[i] !== next) {
        field.keepData[i] = next;
        changed = true;
      }
    }
    if (changed) field.keepTexture.needsUpdate = true;
  });

  return <points geometry={field.geometry} material={material} frustumCulled={false} />;
}

type Tier = "discreto" | "evidente" | "attivo" | "puntato";

/** Continuo = legame confermato dai nostri dati; a tratti, più sottile e tenue = non confermato. */
type Stroke = "continuo" | "tratti";

const TIER_STYLE: Record<Tier, Record<Stroke, { width: number; opacity: number }>> = {
  discreto: { continuo: { width: 1.2, opacity: 0.35 }, tratti: { width: 1, opacity: 0.22 } },
  evidente: { continuo: { width: 1.9, opacity: 0.7 }, tratti: { width: 1.3, opacity: 0.5 } },
  attivo: { continuo: { width: 4, opacity: 1 }, tratti: { width: 2, opacity: 0.6 } },
  puntato: { continuo: { width: 7, opacity: 1 }, tratti: { width: 3, opacity: 0.9 } },
};
const TIERS = Object.keys(TIER_STYLE) as Tier[];
const STROKES: readonly Stroke[] = ["tratti", "continuo"];

/** Distanza dalla camera a cui i tratti hanno la lunghezza indicata nel materiale. */
const DASH_DISTANCE = 40;

type FatLines = LineSegments2 & { material: LineMaterial };

function fatLines(stroke: Stroke): FatLines {
  const material = new LineMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    dashed: stroke === "tratti",
    dashSize: 0.55,
    gapSize: 0.38,
  });
  const line = new LineSegments2(new LineSegmentsGeometry(), material);
  line.frustumCulled = false;
  // Sopra le nubi: i legami in evidenza non devono perdersi fra le particelle.
  line.renderOrder = 1;
  line.visible = false;
  return line as FatLines;
}

function fillFatLines(line: FatLines, buffers: LinkBuffers, opacity: number): void {
  line.visible = buffers.positions.length > 0;
  if (!line.visible) return;
  // La geometria istanziata non si ridimensiona: a ogni cambio se ne crea una nuova.
  line.geometry.dispose();
  line.geometry = new LineSegmentsGeometry();
  line.geometry.setPositions(buffers.positions);
  line.geometry.setColors(buffers.colors);
  line.computeLineDistances();
  line.material.opacity = opacity;
}

/** Tutti i legami, in due stili (confermati e no) e più o meno in evidenza. */
function Links() {
  const fat = useMemo(
    () =>
      TIERS.flatMap((tier) =>
        STROKES.map((stroke) => ({ tier, stroke, line: fatLines(stroke) })),
      ),
    [],
  );
  const signature = useRef("");
  const spot = useRef(new THREE.Vector3());

  useEffect(
    () => () => {
      for (const { line } of fat) {
        line.geometry.dispose();
        line.material.dispose();
      }
    },
    [fat],
  );

  useFrame(({ camera }) => {
    const snapshot = useCanis.getState();
    const pivot = BREEDS[snapshot.selected ?? snapshot.hovered ?? -1];
    if (pivot) spot.current.set(...breedPosition(pivot, snapshot.antiquityScale));
    else spot.current.set(0, ANTIQUITY_BASE + ANTIQUITY_SPAN / 2, 0);
    const distance = Math.max(1, spot.current.distanceTo(camera.position));
    for (const { line, tier, stroke } of fat) {
      // Da lontano i legami in primo piano si assottigliano, per non coprire le razze che uniscono.
      const slim = tier === "attivo" || tier === "puntato" ? clamp(80 / distance, 0.5, 1) : 1;
      line.material.linewidth = TIER_STYLE[tier][stroke].width * slim;
      // I tratti restano distinguibili a ogni zoom.
      line.material.dashScale = DASH_DISTANCE / distance;
    }
    const { selected, hovered, antiquityScale, linkMode } = snapshot;
    const next = [
      linkMode,
      antiquityScale.toFixed(3),
      snapshot.groups.join(","),
      snapshot.hideOthers,
      normalizeQuery(snapshot.query),
      selected,
      snapshot.ancient,
      hovered,
    ].join("|");
    if (next === signature.current) return;
    signature.current = next;

    // Con una razza selezionata, il legame verso quella sotto il puntatore spicca sugli altri.
    const active = selected ?? hovered;
    const pointed = selected != null && hovered !== selected ? hovered : null;
    const tiers: Record<Tier, Link[]> = { discreto: [], evidente: [], attivo: [], puntato: [] };
    // Con un tipo antico aperto si vede solo la sua discendenza (Descent).
    const descent = selected == null && descendants(snapshot.ancient).length > 0;
    if (linkMode !== "nascosti" && !descent) {
      for (const link of LINKS) {
        if (active != null && (link.a === active || link.b === active)) {
          if (isHidden(link.a, snapshot) || isHidden(link.b, snapshot)) continue;
          tiers[pointed != null && (link.a === pointed || link.b === pointed) ? "puntato" : "attivo"].push(link);
        } else if (selected == null && isMatch(link.a, snapshot) && isMatch(link.b, snapshot)) {
          tiers[linkMode === "evidenti" ? "evidente" : "discreto"].push(link);
        }
      }
    }

    for (const { line: target, tier, stroke } of fat) {
      const chosen = tiers[tier].filter((link) => isConfirmed(link) === (stroke === "continuo"));
      const buffers = createLinkBuffers(chosen, antiquityScale, (_, index) => {
        if (tier === "puntato") return "#ffffff";
        return stroke === "continuo" ? "#f3ead6" : CLADES[BREEDS[index]!.clade].color;
      });
      fillFatLines(target, buffers, TIER_STYLE[tier][stroke].opacity);
    }
  });

  return (
    <group>
      {fat.map(({ tier, stroke, line }) => (
        <primitive key={`${tier}-${stroke}`} object={line} />
      ))}
    </group>
  );
}

/** Discendenza dai tipi antichi: puntini dorati, solo per il tipo aperto o per la razza selezionata. */
function Descent() {
  const scale = useCanis((state) => state.antiquityScale);
  const selected = useCanis((state) => state.selected);
  const ancient = useCanis((state) => state.ancient);
  const groups = useCanis((state) => state.groups);
  const hideOthers = useCanis((state) => state.hideOthers);
  const linkMode = useCanis((state) => state.linkMode);
  const line = useMemo(() => {
    const dotted = fatLines("tratti");
    dotted.material.vertexColors = false;
    dotted.material.color.set(DESCENT_COLOR);
    dotted.material.linewidth = 3;
    dotted.material.dashSize = 0.16;
    dotted.material.gapSize = 0.26;
    return dotted;
  }, []);
  useEffect(
    () => () => {
      line.geometry.dispose();
      line.material.dispose();
    },
    [line],
  );
  useEffect(() => {
    const id = selected == null ? ancient : ancientTypeOf(selected)?.id;
    const mark = id ? MARKS.get(id) : undefined;
    const ends = selected == null ? descendants(ancient) : [selected];
    const positions: number[] = [];
    if (mark && (selected == null || linkMode !== "nascosti")) {
      for (const index of ends) {
        if (isHidden(index, { groups, hideOthers })) continue;
        positions.push(...markPoint(mark, mark.widest, scale).toArray(), ...breedPosition(BREEDS[index]!, scale));
      }
    }
    line.visible = positions.length > 0;
    if (!line.visible) return;
    line.geometry.dispose();
    line.geometry = new LineSegmentsGeometry();
    line.geometry.setPositions(positions);
    line.computeLineDistances();
  }, [line, scale, selected, ancient, groups, hideOthers, linkMode]);
  useFrame(({ camera }) => {
    if (line.visible) line.material.dashScale = DASH_DISTANCE / Math.max(1, camera.position.distanceTo(spotOf(line)));
  });
  return <primitive object={line} />;
}

/** Le voci la cui altezza è la prima testimonianza del tipo: l'inizio è più indietro. Le razze create hanno invece un inizio. */
const EARLIER = BREEDS.flatMap(({ ageKind }, index) => (ageKind === "type" ? [index] : []));
/** Lunghezza uguale per tutte: non indica una data. */
const EARLIER_LENGTH = 7;
/** Sottile e tenue nell'insieme; più larga, diversa dai legami, per la razza scelta o puntata. */
const EARLIER_STYLE = { discreto: { width: 1.3, light: 0.4 }, attivo: { width: 9, light: 0.4 } } as const;

/** "Esisteva già": una luce che sale dalla prima testimonianza e sfuma, senza arrivare a una data. */
function EarlierThanEvidence() {
  const signature = useRef("");
  const lines = useMemo(
    () =>
      (["discreto", "attivo"] as const).map((tier) => {
        const line = fatLines("continuo");
        // I colori si sommano allo sfondo: il nero è trasparente, e la linea sfuma davvero.
        line.material.blending = THREE.AdditiveBlending;
        line.material.linewidth = EARLIER_STYLE[tier].width;
        return { tier, line };
      }),
    [],
  );
  useEffect(
    () => () => {
      for (const { line } of lines) {
        line.geometry.dispose();
        line.material.dispose();
      }
    },
    [lines],
  );
  useFrame(() => {
    const snapshot = useCanis.getState();
    const scale = snapshot.antiquityScale;
    const active = snapshot.selected ?? snapshot.hovered;
    const levels = visibility(snapshot);
    const next = [scale, active, ...EARLIER.map((index) => levels[index])].join("|");
    if (next === signature.current) return;
    signature.current = next;
    for (const { tier, line } of lines) {
      const positions: number[] = [];
      const colors: number[] = [];
      for (const index of EARLIER) {
        const level = levels[index]! * EARLIER_STYLE[tier].light;
        if (level === 0 || scale <= 0.22 || (tier === "attivo") !== (index === active)) continue;
        const breed = BREEDS[index]!;
        const [x, y, z] = breedPosition(breed, scale);
        const color = new THREE.Color(CLADES[breed.clade].color);
        positions.push(x, y, z, x, y + EARLIER_LENGTH * scale, z);
        colors.push(...color.multiplyScalar(level).toArray(), 0, 0, 0);
      }
      fillFatLines(line, { positions: new Float32Array(positions), colors: new Float32Array(colors) }, 1);
    }
  });
  return (
    <group>
      {lines.map(({ tier, line }) => (
        <primitive key={tier} object={line} />
      ))}
    </group>
  );
}

const middle = new THREE.Vector3();
/** Centro delle linee, per dare ai puntini la stessa grandezza a ogni zoom. */
function spotOf(line: FatLines): THREE.Vector3 {
  if (!line.geometry.boundingSphere) line.geometry.computeBoundingSphere();
  return middle.copy(line.geometry.boundingSphere?.center ?? middle.set(0, 0, 0));
}

function AntiquityAxis() {
  const t = useT();
  const scale = useCanis((state) => state.antiquityScale);
  const faded = useCanis((state) => state.selected != null);
  const geometry = useMemo(() => {
    const y0 = ANTIQUITY_BASE;
    const y1 = ANTIQUITY_BASE + ANTIQUITY_SPAN * Math.max(scale, 0.001);
    const pts = [0, y0, 0, 0, y1, 0];
    if (scale > 0.22) {
      for (const tick of AXIS_TICKS) {
        const y = ANTIQUITY_BASE + tick.antiquity * ANTIQUITY_SPAN * scale;
        pts.push(0, y, 0, 2.4, y, 0);
      }
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return buffer;
  }, [scale]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color="#8d887e" transparent opacity={faded ? 0.3 : 0.85} />
      </lineSegments>
      {scale > 0.22
        ? AXIS_TICKS.map((tick) => {
            const y = ANTIQUITY_BASE + tick.antiquity * ANTIQUITY_SPAN * scale;
            return (
              <ScreenLabel
                key={tick.antiquity}
                text={t.years(tick.years)}
                color="#c8c2b6"
                position={[2.4, y, 0]}
                anchor="right"
                size={12}
                priority={3}
                opacity={faded ? 0.45 : 0.95}
              />
            );
          })
        : null}
    </group>
  );
}

const CLADE_MEMBERS = CLADE_ORDER.map((id) => ({
  id,
  members: BREEDS.filter((breed) => breed.clade === id),
})).sort((a, b) => b.members.length - a.members.length);

function median(values: number[]): number {
  const sorted = values.sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Mediana, non media: nei gruppi poco compatti la media cadrebbe nel vuoto. */
function cladeAnchor(members: readonly Breed[], scale: number): [number, number, number] {
  const points = members.map((breed) => breedPosition(breed, scale));
  return [median(points.map((p) => p[0])), median(points.map((p) => p[1])) + 3, median(points.map((p) => p[2]))];
}

/** Nomi dei gruppi. Se due si coprono sullo schermo resta quello del gruppo più numeroso. */
function CladeLabels() {
  const lang = useLang();
  const scale = useCanis((state) => state.antiquityScale);
  const groups = useCanis((state) => state.groups);
  const query = useCanis((state) => state.query);
  // Con una razza o un tipo antico in primo piano contano i nomi delle razze collegate.
  const idle = useCanis((state) => state.selected == null && descendants(state.ancient).length === 0);
  const visible = new Set(
    BREEDS.filter((_, index) => isMatch(index, { groups, query })).map((breed) => breed.clade),
  );
  return (
    <group>
      {CLADE_MEMBERS.map(({ id, members }) => (
        <ScreenLabel
          key={id}
          text={cladeLabel(id, lang)}
          color={CLADES[id].color}
          position={cladeAnchor(members, scale)}
          priority={2 + members.length / 1000}
          opacity={idle && visible.has(id) ? 0.95 : 0}
        />
      ))}
    </group>
  );
}

/** Distanza dalla camera entro cui compaiono i nomi delle singole razze. */
const NAME_REACH = 70;
const NAME_LIMIT = 28;

/** Senza una selezione, avvicinandosi compaiono i nomi delle razze che si stanno guardando. */
function NearbyNames() {
  const [shown, setShown] = useState<readonly number[]>([]);
  const wait = useRef(0);
  const spot = useRef(new THREE.Vector3());
  const hovered = useCanis((state) => state.hovered);

  useFrame(({ camera }, delta) => {
    wait.current -= delta;
    if (wait.current > 0) return;
    wait.current = 0.2;
    const state = useCanis.getState();
    const near: { index: number; score: number }[] = [];
    if (state.selected == null && descendants(state.ancient).length === 0 && !state.intro) {
      BREEDS.forEach((breed, index) => {
        const point = spot.current.set(...breedPosition(breed, state.antiquityScale));
        const distance = point.distanceTo(camera.position);
        if (distance > NAME_REACH) return;
        const { x, y, z } = point.project(camera);
        if (z > 1 || Math.abs(x) > 1.05 || Math.abs(y) > 1.05 || !isMatch(index, state)) return;
        near.push({ index, score: distance * (1 + Math.hypot(x, y)) });
      });
    }
    const next = near
      .sort((a, b) => a.score - b.score)
      .slice(0, NAME_LIMIT)
      .map(({ index }) => index)
      .sort((a, b) => a - b);
    setShown((current) => (current.join() === next.join() ? current : next));
  });

  return (
    <group>
      {shown
        .filter((index) => index !== hovered)
        .map((index) => (
          <BreedLabel key={index} index={index} level="vicina" />
        ))}
    </group>
  );
}

/** Raggio minimo sullo schermo, in pixel: l'anello si trova anche da lontano. */
const RING_MIN = 13;

/** Anello intorno a una razza, con lo stesso spessore sullo schermo a ogni distanza. */
function Marker({ index, strong }: { index: number; strong: boolean }) {
  const antiquityScale = useCanis((state) => state.antiquityScale);
  const diversityScale = useCanis((state) => state.diversityScale);
  const breed = BREEDS[index]!;
  const ring = useMemo(() => {
    const line = fatLines("continuo");
    const points: number[] = [];
    for (let i = 0; i < 64; i++) {
      for (const step of [i, i + 1]) {
        const angle = (step / 64) * Math.PI * 2;
        points.push(Math.cos(angle), 0, Math.sin(angle));
      }
    }
    line.geometry.setPositions(points);
    line.material.vertexColors = false;
    line.material.color.set(CLADES[breed.clade].color).lerp(new THREE.Color("#ffffff"), strong ? 0.45 : 0);
    line.material.linewidth = strong ? 3.5 : 1.3;
    line.material.opacity = strong ? 1 : 0.5;
    line.visible = true;
    return line;
  }, [breed, strong]);
  useEffect(
    () => () => {
      ring.geometry.dispose();
      ring.material.dispose();
    },
    [ring],
  );
  const radius = Math.max(0.75, cloudRadius(breed.diversity) * diversityScale * 0.95);
  useFrame(({ camera, size }) => {
    const pixel = (2 * Math.tan(THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2))) / size.height;
    ring.scale.setScalar(Math.max(radius, RING_MIN * pixel * camera.position.distanceTo(ring.position)));
  });
  return <primitive object={ring} position={breedPosition(breed, antiquityScale)} />;
}

const NAME_STYLE = {
  selezionata: { size: 20, priority: 10, pinned: true, opacity: 1, reach: null },
  puntata: { size: 17, priority: 9, pinned: true, opacity: 1, reach: null },
  collegata: { size: 14.5, priority: 8, pinned: true, opacity: 0.9, reach: null },
  vicina: { size: 13, priority: 1, pinned: false, opacity: 0.85, reach: NAME_REACH },
} as const;

function BreedLabel({ index, level }: { index: number; level: keyof typeof NAME_STYLE }) {
  const lang = useLang();
  const antiquityScale = useCanis((state) => state.antiquityScale);
  const diversityScale = useCanis((state) => state.diversityScale);
  const breed = BREEDS[index]!;
  return (
    <ScreenLabel
      text={breedText(breed, lang).name}
      color={level === "selezionata" || level === "puntata" ? "#ffffff" : "#e2ded5"}
      position={breedPosition(breed, antiquityScale)}
      clearance={cloudRadius(breed.diversity) * diversityScale * 0.95}
      {...NAME_STYLE[level]}
    />
  );
}

function Markers() {
  const selected = useCanis((state) => state.selected);
  const hovered = useCanis((state) => state.hovered);
  const groups = useCanis((state) => state.groups);
  const hideOthers = useCanis((state) => state.hideOthers);
  const linkMode = useCanis((state) => state.linkMode);
  const ancient = useCanis((state) => state.ancient);
  const names = connected({ selected, ancient, groups, hideOthers, linkMode });
  if (hovered != null && hovered !== selected && !names.includes(hovered)) names.push(hovered);
  return (
    <group>
      {names.map((index) => (
        <group key={index}>
          <Marker index={index} strong={false} />
          <BreedLabel index={index} level={index === hovered ? "puntata" : "collegata"} />
        </group>
      ))}
      {selected != null ? (
        <group key={`selected-${selected}`}>
          <Marker index={selected} strong />
          <BreedLabel index={selected} level="selezionata" />
        </group>
      ) : null}
    </group>
  );
}

function Grid() {
  const ref = useRef<THREE.GridHelper>(null);
  useLayoutEffect(() => {
    const material = ref.current?.material;
    const list = Array.isArray(material) ? material : material ? [material] : [];
    for (const entry of list) {
      entry.transparent = true;
      entry.opacity = 0.28;
      entry.depthWrite = false;
    }
  }, []);
  useFrame((_, delta) => {
    const goal = useCanis.getState().selected == null ? 0.28 : 0.1;
    const material = ref.current?.material as THREE.Material | undefined;
    if (material) material.opacity += (goal - material.opacity) * (1 - Math.exp(-Math.min(delta, 0.05) * 8));
  });
  return <gridHelper ref={ref} args={[FIELD_HALF * 2, (FIELD_HALF * 2) / 5, "#3c4352", "#242833"]} position={[0, 1.35, 0]} />;
}

function CameraRig() {
  const { camera, gl } = useThree();
  const perspective = camera as THREE.PerspectiveCamera;
  const scratch = useRef({
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    desired: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    target: new THREE.Vector3(INITIAL_VIEW.tx, INITIAL_VIEW.ty, INITIAL_VIEW.tz),
    desiredTarget: new THREE.Vector3(INITIAL_VIEW.tx, INITIAL_VIEW.ty, INITIAL_VIEW.tz),
    flyPos: new THREE.Vector3(),
    raycaster: new THREE.Raycaster(),
    ndc: new THREE.Vector2(),
  });
  const theta = useRef(INITIAL_VIEW.theta);
  const phi = useRef(INITIAL_VIEW.phi);
  const radius = useRef(INITIAL_VIEW.radius);
  const desiredTheta = useRef(INITIAL_VIEW.theta);
  const desiredPhi = useRef(INITIAL_VIEW.phi);
  const desiredRadius = useRef(INITIAL_VIEW.radius);
  const yaw = useRef(0);
  const pitch = useRef(0);
  const prevMode = useRef(useCanis.getState().mode);
  const seenFocus = useRef(useCanis.getState().focusToken);
  // null: la prima inquadratura è immediata, senza animazione.
  const seenHome = useRef<number | null>(null);
  /** Razza appena scelta sul campo: si inquadra senza mai avvicinarsi oltre la distanza attuale. */
  const picked = useRef(false);
  const seenFrame = useRef(useCanis.getState().frameToken);
  const skipSync = useRef(false);
  const reduced = useRef(false);
  const pointerInside = useRef(false);
  const dragging = useRef(false);

  useLayoutEffect(() => {
    placeOrbit(perspective, scratch.current.target, radius.current, phi.current, theta.current);
  }, [perspective]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => {
      reduced.current = media.matches;
    };
    applyMotion();
    media.addEventListener("change", applyMotion);

    const element = gl.domElement;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    let dragKind: "none" | "rotate" | "pan" | "pinch" = "none";
    let lastX = 0;
    let lastY = 0;
    let startX = 0;
    let startY = 0;
    let moved = false;

    const ndcFrom = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      scratch.current.ndc.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
    };

    const onPointerDown = (event: PointerEvent) => {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      element.setPointerCapture(event.pointerId);
      pointerInside.current = true;
      ndcFrom(event);
      if (pointers.size >= 2) {
        const pts = [...pointers.values()];
        pinch = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
        dragKind = "pinch";
        moved = true;
        dragging.current = true;
        return;
      }
      if (useCanis.getState().mode !== "orbit") {
        dragKind = "none";
        moved = false;
        startX = event.clientX;
        startY = event.clientY;
        return;
      }
      dragKind = event.button === 2 || event.shiftKey ? "pan" : "rotate";
      lastX = event.clientX;
      lastY = event.clientY;
      startX = event.clientX;
      startY = event.clientY;
      moved = false;
      dragging.current = true;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointers.has(event.pointerId)) {
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }
      pointerInside.current = true;
      ndcFrom(event);
      if (useCanis.getState().mode !== "orbit") return;
      if (pointers.size >= 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
        if (pinch > 0) desiredRadius.current = clamp(desiredRadius.current * (pinch / dist), 3, MAX_RADIUS);
        pinch = dist;
        dragging.current = true;
        return;
      }
      if (dragKind === "rotate") {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > 5) moved = true;
        desiredTheta.current -= dx * 0.005;
        desiredPhi.current = clamp(desiredPhi.current - dy * 0.0045, 0.14, Math.PI - 0.14);
        lastX = event.clientX;
        lastY = event.clientY;
      } else if (dragKind === "pan") {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > 5) moved = true;
        perspective.updateMatrixWorld();
        const right = scratch.current.right.setFromMatrixColumn(perspective.matrixWorld, 0);
        const up = scratch.current.forward.setFromMatrixColumn(perspective.matrixWorld, 1);
        const scale = radius.current * 0.0015;
        scratch.current.desiredTarget.addScaledVector(right, -dx * scale);
        scratch.current.desiredTarget.addScaledVector(up, dy * scale);
        lastX = event.clientX;
        lastY = event.clientY;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = 0;
      const wasMoved = moved;
      if (pointers.size === 0) {
        dragKind = "none";
        dragging.current = false;
        moved = false;
        if (!wasMoved && Math.hypot(event.clientX - startX, event.clientY - startY) < 6) {
          const snapshot = useCanis.getState();
          if (snapshot.mode === "fly") {
            if (document.pointerLockElement !== element) {
              void element.requestPointerLock();
            } else {
              snapshot.select(snapshot.hovered, false);
            }
          } else {
            const rect = element.getBoundingClientRect();
            const ancient = ancientAt(event.clientX - rect.left, event.clientY - rect.top, rect.width, rect.height, perspective, snapshot.antiquityScale, snapshot.selected);
            const hit = ancient ? null : snapshot.hovered;
            snapshot.select(hit, false);
            if (ancient) snapshot.setAncient(ancient);
            if (hit != null) {
              picked.current = true;
            }
          }
        }
      }
    };

    const onLook = (event: MouseEvent) => {
      if (document.pointerLockElement !== element) return;
      if (useCanis.getState().mode !== "fly") return;
      yaw.current -= event.movementX * 0.0022;
      pitch.current = clamp(pitch.current - event.movementY * 0.0022, -1.15, 1.15);
    };

    const onLeave = () => {
      pointerInside.current = false;
      if (document.pointerLockElement !== element) useCanis.getState().setHovered(null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const typing =
        (event.target instanceof HTMLInputElement && event.target.type !== "checkbox") ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement;
      // In orbita Spazio aziona il comando a fuoco; in volo serve a salire.
      const pressing =
        event.code === "Space" &&
        useCanis.getState().mode === "orbit" &&
        event.target instanceof Element &&
        event.target.closest("button, input") != null;
      if (!typing && !pressing && (event.code === "Space" || event.code.startsWith("Arrow"))) event.preventDefault();
      if (typing) return;
      physicalKeys.add(event.code);
      const state = useCanis.getState();
      if (event.code === "Escape") {
        if (state.intro) state.dismissIntro();
        if (document.pointerLockElement) document.exitPointerLock();
        state.select(null, false);
        state.setSheet("none");
        return;
      }
      if (event.code === "Slash" && !event.repeat) {
        event.preventDefault();
        document.getElementById("breed-search")?.focus();
      }
      if (event.code === "KeyF" && !event.repeat) state.frameSelected();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      physicalKeys.delete(event.code);
    };

    const onBlur = () => physicalKeys.clear();
    const onHide = () => {
      if (document.hidden) physicalKeys.clear();
    };
    const onWheel = (event: WheelEvent) => {
      if (useCanis.getState().mode !== "orbit") return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
      desiredRadius.current = clamp(desiredRadius.current * Math.exp(event.deltaY * unit * 0.00105), 3, MAX_RADIUS);
    };
    const onContext = (event: Event) => event.preventDefault();

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", onPointerUp);
    element.addEventListener("pointercancel", onPointerUp);
    element.addEventListener("pointerleave", onLeave);
    element.addEventListener("wheel", onWheel, { passive: false });
    element.addEventListener("contextmenu", onContext);
    window.addEventListener("mousemove", onLook);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onHide);

    const qa =
      import.meta.env.DEV || new URLSearchParams(window.location.search).get("qa") === "1";
    if (qa) {
      const probe: ControlsProbe = {
        getYaw: () => yaw.current,
        getPitch: () => pitch.current,
        getSpeed: () => scratch.current.velocity.length(),
        getPos: () => ({
          x: scratch.current.flyPos.x,
          y: scratch.current.flyPos.y,
          z: scratch.current.flyPos.z,
        }),
        setKeys: (codes) => setInjectedKeys(codes),
        setMode: (mode) => useCanis.getState().setMode(mode),
        getMode: () => useCanis.getState().mode,
        setPose: (nextYaw, nextPitch, x, y, z) => {
          yaw.current = nextYaw;
          pitch.current = nextPitch;
          scratch.current.flyPos.set(x, y, z);
          scratch.current.velocity.set(0, 0, 0);
          skipSync.current = true;
          useCanis.getState().setMode("fly");
        },
      };
      window.__controlsTest = probe;
    }

    return () => {
      media.removeEventListener("change", applyMotion);
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", onPointerUp);
      element.removeEventListener("pointercancel", onPointerUp);
      element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("contextmenu", onContext);
      window.removeEventListener("mousemove", onLook);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onHide);
      if (window.__controlsTest) delete window.__controlsTest;
      physicalKeys.clear();
    };
  }, [gl, perspective]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useCanis.getState();
    const bag = scratch.current;

    if (state.mode !== prevMode.current) {
      if (state.mode === "fly") {
        if (skipSync.current) skipSync.current = false;
        else {
          bag.flyPos.copy(perspective.position);
          perspective.getWorldDirection(bag.forward);
          pitch.current = Math.asin(clamp(bag.forward.y, -1, 1));
          const cp = Math.cos(pitch.current) || 1e-4;
          yaw.current = Math.atan2(-bag.forward.x / cp, -bag.forward.z / cp);
          bag.velocity.set(0, 0, 0);
        }
        if (document.pointerLockElement && document.pointerLockElement !== gl.domElement) {
          document.exitPointerLock();
        }
      } else {
        perspective.getWorldDirection(bag.forward);
        bag.desiredTarget.copy(perspective.position).addScaledVector(bag.forward, 18);
        bag.target.copy(bag.desiredTarget);
        const distance = Math.max(3, perspective.position.distanceTo(bag.target));
        radius.current = distance;
        desiredRadius.current = distance;
        phi.current = Math.acos(clamp((perspective.position.y - bag.target.y) / distance, -1, 1));
        desiredPhi.current = phi.current;
        theta.current = Math.atan2(perspective.position.x - bag.target.x, perspective.position.z - bag.target.z);
        desiredTheta.current = theta.current;
        if (document.pointerLockElement === gl.domElement) document.exitPointerLock();
      }
      prevMode.current = state.mode;
    }

    const frameBreeds = (indices: readonly number[]) => {
      if (indices.length === 0) return;
      const points = indices.map((index) => new THREE.Vector3(...breedPosition(BREEDS[index]!, state.antiquityScale)));
      const ancestor = ancestorFramePoint(indices, state.antiquityScale);
      if (ancestor) points.push(new THREE.Vector3(...ancestor));
      const open = state.ancient ? MARKS.get(state.ancient) : undefined;
      if (open) points.push(markPoint(open, open.high, state.antiquityScale));
      const view = frameView(points, desiredPhi.current, desiredTheta.current, perspective, freeSpan(gl.domElement));
      bag.desiredTarget.copy(view.target);
      desiredRadius.current = Math.min(view.radius, MAX_RADIUS);
    };

    if (state.homeToken !== seenHome.current) {
      const first = seenHome.current === null;
      seenHome.current = state.homeToken;
      desiredPhi.current = INITIAL_VIEW.phi;
      desiredTheta.current = INITIAL_VIEW.theta;
      if (perspective.aspect < 0.8) {
        // Schermo alto e stretto: si guarda più dall'alto e dal lato in cui il campo occupa meno larghezza.
        desiredPhi.current = 0.95;
        const points = ALL_BREEDS.map((index) => new THREE.Vector3(...breedPosition(BREEDS[index]!, state.antiquityScale)));
        const free = freeSpan(gl.domElement);
        let best = Infinity;
        for (let step = 0; step < 12; step++) {
          const angle = INITIAL_VIEW.theta + (step * Math.PI) / 6;
          const { radius: needed } = frameView(points, desiredPhi.current, angle, perspective, free);
          if (needed < best) [best, desiredTheta.current] = [needed, angle];
        }
      }
      frameBreeds(ALL_BREEDS);
      if (first) {
        bag.target.copy(bag.desiredTarget);
        radius.current = desiredRadius.current;
      }
    }

    if (state.focusToken !== seenFocus.current || picked.current) {
      const keepDistance = state.focusToken === seenFocus.current;
      seenFocus.current = state.focusToken;
      picked.current = false;
      if (state.selected != null && state.mode === "orbit") {
        const points = withRelatives(state.selected).map(
          (index) => new THREE.Vector3(...breedPosition(BREEDS[index]!, state.antiquityScale)),
        );
        const least = keepDistance ? Math.max(MIN_FOCUS, desiredRadius.current) : MIN_FOCUS;
        const view = frameView(points, desiredPhi.current, desiredTheta.current, perspective, freeSpan(gl.domElement), least);
        bag.desiredTarget.copy(view.target);
        desiredRadius.current = Math.min(view.radius, MAX_RADIUS);
      }
    }

    if (state.frameToken !== seenFrame.current) {
      seenFrame.current = state.frameToken;
      frameBreeds(state.frameSet);
    }

    if (state.mode === "fly") {
      const cp = Math.cos(pitch.current);
      const sp = Math.sin(pitch.current);
      const sy = Math.sin(yaw.current);
      const cy = Math.cos(yaw.current);
      // yaw 0 looks down -Z; +yaw turns the nose toward -X (left on screen).
      bag.forward.set(-sy * cp, sp, -cy * cp);
      bag.right.set(cy, 0, -sy);
      let forwardAmt = 0;
      let strafeAmt = 0;
      let liftAmt = 0;
      let boost = hasKey("ShiftLeft") || hasKey("ShiftRight");
      if (hasKey("KeyW") || hasKey("ArrowUp")) forwardAmt += 1;
      if (hasKey("KeyS") || hasKey("ArrowDown")) forwardAmt -= 1;
      if (hasKey("KeyD") || hasKey("ArrowRight")) strafeAmt += 1;
      if (hasKey("KeyA") || hasKey("ArrowLeft")) strafeAmt -= 1;
      if (hasKey("Space")) liftAmt += 1;
      if (hasKey("KeyC")) liftAmt -= 1;
      if (!injectionActive()) {
        forwardAmt += flightStick.y;
        strafeAmt += flightStick.x;
        liftAmt += flightStick.lift;
        boost = boost || flightStick.boost;
      }
      forwardAmt = clamp(forwardAmt, -1, 1);
      strafeAmt = clamp(strafeAmt, -1, 1);
      liftAmt = clamp(liftAmt, -1, 1);
      const cruise = boost ? 42 : 16;
      bag.desired.set(0, 0, 0);
      bag.desired.addScaledVector(bag.forward, forwardAmt * cruise);
      bag.desired.addScaledVector(bag.right, strafeAmt * cruise);
      bag.desired.y += liftAmt * cruise;
      const blend = 1 - Math.exp(-dt * 5);
      bag.velocity.lerp(bag.desired, blend);
      bag.flyPos.addScaledVector(bag.velocity, dt);
      bag.flyPos.x = clamp(bag.flyPos.x, -170, 170);
      bag.flyPos.y = clamp(bag.flyPos.y, 0.4, ANTIQUITY_BASE + ANTIQUITY_SPAN + 46);
      bag.flyPos.z = clamp(bag.flyPos.z, -170, 170);
      perspective.position.copy(bag.flyPos);
      bag.target.copy(bag.flyPos).add(bag.forward);
      perspective.up.set(0, 1, 0);
      perspective.lookAt(bag.target);
      elementCursor(gl.domElement, "crosshair");
    } else {
      perspective.updateMatrixWorld();
      const right = bag.right.setFromMatrixColumn(perspective.matrixWorld, 0);
      right.y = 0;
      if (right.lengthSq() > 1e-6) right.normalize();
      perspective.getWorldDirection(bag.forward);
      bag.forward.y = 0;
      if (bag.forward.lengthSq() > 1e-6) bag.forward.normalize();
      let panX = 0;
      let panZ = 0;
      if (hasKey("KeyD")) panX += 1;
      if (hasKey("KeyA")) panX -= 1;
      if (hasKey("KeyW")) panZ += 1;
      if (hasKey("KeyS")) panZ -= 1;
      const pan = radius.current * 0.32 * dt;
      bag.desiredTarget.addScaledVector(right, panX * pan);
      bag.desiredTarget.addScaledVector(bag.forward, panZ * pan);
      if (hasKey("ArrowLeft")) desiredTheta.current += 0.75 * dt;
      if (hasKey("ArrowRight")) desiredTheta.current -= 0.75 * dt;
      if (hasKey("ArrowUp")) desiredPhi.current = clamp(desiredPhi.current - 0.55 * dt, 0.14, Math.PI - 0.14);
      if (hasKey("ArrowDown")) desiredPhi.current = clamp(desiredPhi.current + 0.55 * dt, 0.14, Math.PI - 0.14);
      if (hasKey("KeyQ")) desiredRadius.current = clamp(desiredRadius.current * Math.exp(-dt * 0.85), 3, MAX_RADIUS);
      if (hasKey("KeyE")) desiredRadius.current = clamp(desiredRadius.current * Math.exp(dt * 0.85), 3, MAX_RADIUS);
      if (state.intro && !dragging.current && !reduced.current && panX === 0 && panZ === 0) {
        desiredTheta.current += dt * 0.045;
      }
      bag.desiredTarget.x = clamp(bag.desiredTarget.x, -140, 140);
      bag.desiredTarget.y = clamp(bag.desiredTarget.y, MIN_TARGET_Y, ANTIQUITY_BASE + ANTIQUITY_SPAN + 24);
      bag.desiredTarget.z = clamp(bag.desiredTarget.z, -140, 140);
      const damp = 1 - Math.exp(-dt * (reduced.current ? 14 : 5.5));
      theta.current += angleDelta(desiredTheta.current, theta.current) * damp;
      phi.current += (desiredPhi.current - phi.current) * damp;
      radius.current += (desiredRadius.current - radius.current) * damp;
      bag.target.lerp(bag.desiredTarget, damp);
      placeOrbit(perspective, bag.target, radius.current, phi.current, theta.current);
      elementCursor(gl.domElement, state.hovered != null ? "pointer" : dragging.current ? "grabbing" : "grab");
    }

    const locked = document.pointerLockElement === gl.domElement;
    if (locked) bag.ndc.set(0, 0);
    if (locked || pointerInside.current) {
      bag.raycaster.setFromCamera(bag.ndc, perspective);
      const targets = reachable(state);
      const hit = hitBreed(bag.raycaster.ray, state.antiquityScale, state.diversityScale, (index) =>
        !targets.has(index),
      );
      if (hit !== state.hovered) state.setHovered(hit);
    }
  });

  return null;
}

/** La razza e, fra le cinque più simili nel DNA, quelle abbastanza vicine sulla mappa. */
function withRelatives(index: number): number[] {
  const breed = BREEDS[index]!;
  const from = new THREE.Vector3(...breedPosition(breed, 1));
  const near = (GENETIC_NEIGHBOURS?.[breed.id] ?? []).slice(0, 5).flatMap(({ id }) => {
    const other = BREED_INDEX[id];
    if (other === undefined) return [];
    return from.distanceTo(new THREE.Vector3(...breedPosition(BREEDS[other]!, 1))) <= FOCUS_REACH ? [other] : [];
  });
  return [index, ...near];
}

type FreeArea = { centerX: number; centerY: number; width: number; height: number };

/** Parte del canvas non coperta dai pannelli: centro (−1…1) e dimensioni (0…1). */
function freeSpan(canvas: HTMLElement): FreeArea {
  const stage = canvas.getBoundingClientRect();
  let left = stage.left;
  let right = stage.right;
  let sheetTop = stage.bottom;
  for (const panel of document.querySelectorAll(".panel-atlas, .panel-dossier, .ancient-card")) {
    const rect = panel.getBoundingClientRect();
    if (rect.width === 0) continue;
    if (rect.width > stage.width * 0.6) {
      // Foglio a tutta larghezza, sul telefono: resta libera la parte sopra.
      sheetTop = Math.min(sheetTop, rect.top);
      continue;
    }
    if (rect.left + rect.width / 2 < stage.left + stage.width / 2) left = Math.max(left, rect.right);
    else right = Math.min(right, rect.left);
  }
  const area: FreeArea = { centerX: 0, centerY: 0, width: 1, height: 0.8 };
  if (right - left >= stage.width * 0.2) {
    // Mezza etichetta per lato, senza togliere più di un terzo dello spazio.
    const inset = Math.min(56, (right - left) / 6);
    area.centerX = (left + right - stage.left - stage.right) / stage.width;
    area.width = (right - left - inset * 2) / stage.width;
  }
  if (sheetTop < stage.bottom) {
    const bar = document.querySelector(".topbar")?.getBoundingClientRect().bottom ?? stage.top;
    const top = Math.max(stage.top, bar);
    const inset = Math.min(24, (sheetTop - top) / 6);
    if (sheetTop - top >= stage.height * 0.15) {
      area.centerY = (stage.top + stage.bottom - top - sheetTop) / stage.height;
      area.height = (sheetTop - top - inset * 2) / stage.height;
    }
  }
  return area;
}

/** Bersaglio e distanza con cui tutti i punti cadono nella parte libera, senza cambiare angolo di vista. */
function frameView(
  points: THREE.Vector3[],
  phi: number,
  theta: number,
  camera: THREE.PerspectiveCamera,
  free: FreeArea,
  least = 12,
): { target: THREE.Vector3; radius: number } {
  // Margine per le nubi e le etichette, in unità del campo.
  const pad = 6;
  const back = new THREE.Vector3(
    Math.sin(phi) * Math.sin(theta),
    Math.cos(phi),
    Math.sin(phi) * Math.cos(theta),
  );
  const right = new THREE.Vector3(Math.cos(theta), 0, -Math.sin(theta));
  const up = new THREE.Vector3().crossVectors(back, right);
  const box = new THREE.Box3().setFromPoints(
    points.map((point) => new THREE.Vector3(point.dot(right), point.dot(up), point.dot(back))),
  );
  const middle = box.getCenter(new THREE.Vector3());
  const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const tanX = tanY * camera.aspect;
  // half.z: i punti più vicini alla camera sono quelli che occupano più schermo.
  const radius = Math.max(
    least,
    half.z + Math.max((half.x + pad) / (tanX * free.width), (half.y + pad) / (tanY * free.height)),
  );
  // Il centro va spostato quanto basta per cadere nella parte libera.
  const shiftX = free.centerX * tanX * radius;
  const shiftY = free.centerY * tanY * radius;
  const target = new THREE.Vector3()
    .addScaledVector(right, middle.x - shiftX)
    .addScaledVector(up, middle.y - shiftY)
    .addScaledVector(back, middle.z);
  return { target, radius };
}

function elementCursor(element: HTMLElement, cursor: string): void {
  if (element.style.cursor !== cursor) element.style.cursor = cursor;
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#090a0c"]} />
      <CameraRig />
      <Grid />
      <Links />
      <Particles />
      <AntiquityAxis />
      <Ancestors />
      <AncientTypes />
      <Descent />
      <EarlierThanEvidence />
      <CladeLabels />
      <NearbyNames />
      <Markers />
      <LabelLayout />
    </>
  );
}

export function Field() {
  const [x, y, z] = orbitPosition(
    INITIAL_VIEW.tx,
    INITIAL_VIEW.ty,
    INITIAL_VIEW.tz,
    INITIAL_VIEW.radius,
    INITIAL_VIEW.phi,
    INITIAL_VIEW.theta,
  );
  return (
    <Canvas
      camera={{ position: [x, y, z], fov: 48, near: 0.08, far: 1200 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
      onCreated={({ gl: renderer }) => {
        renderer.toneMapping = THREE.NoToneMapping;
        renderer.setClearColor("#090a0c", 1);
      }}
    >
      <Scene />
    </Canvas>
  );
}
