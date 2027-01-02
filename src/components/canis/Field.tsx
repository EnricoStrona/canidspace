import { FADED, FULL, LINKED, LINKED_WEAK, linkedTaxa } from "@/components/canis/focus";
import { ScreenLabel } from "@/components/canis/labels";
import { PastLayer } from "@/components/canis/PastLayer";
import { PrehistoricLayer } from "@/components/canis/PrehistoricLayer";
import { MuttMarker } from "@/components/canis/MuttMarker";
import { casesOf, relatedPast, PAST_BY_ID, activePast, visiblePast } from "@/data/past";
import { HIT_MIN_PX, HIT_RADIUS, pickNearest, type Spot } from "@/components/canis/pick";
import { crossPosition, shareOfA } from "@/data/crosses";
import { SelectionFocus } from "@/components/canis/SelectionFocus";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CLADI_PARKER,
  CLADI_PARKER_ORDER,
  GRUPPI,
  GRUPPI_ORDER,
  INITIAL_VIEW,
  LIGNAGGI_DUTROW,
  LIGNAGGI_DUTROW_ORDER,
  POPOLAZIONI_ANCESTRALI,
  POPOLAZIONI_ANCESTRALI_ORDER,
  TAPPE,
  TAXA,
  isMeasuredApart,
  TAXON_INDEX,
  cloudRadius,
  functionLevel,
  orbitPosition,
  taxonColor,
  taxonGroupId,
  taxonInScope,
  taxonPosition,
  taxonVisible,
  type ColorScheme,
  type FilterState,
} from "@/data/dataset";
import {
  FRAGMENT_SHADER,
  SHELL_FRAGMENT_SHADER,
  SHELL_VERTEX_SHADER,
  VERTEX_SHADER,
  createGroupedLinkBuffers,
  createOrganicShellGeometry,
  createParticleField,
  type LinkLayerData,
} from "@/components/canis/geometry";
import {
  flightStick,
  hasKey,
  injectionActive,
  physicalKeys,
  setInjectedKeys,
} from "@/components/canis/input";
import type { ControlsProbe } from "@/components/canis/probe";
import { publishProjection, type ProjectedPoint } from "@/components/canis/projection";
import { useCanis, type CameraPreset } from "@/components/canis/store";
import type { DatasetScope } from "@/data/types";
import { tr } from "@/i18n/tr";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function presetQuaternion(preset: CameraPreset): THREE.Quaternion {
  const q = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const origin = new THREE.Vector3(0, 0, 0);
  if (preset === "front") {
    m.lookAt(new THREE.Vector3(0, 0, 1), origin, new THREE.Vector3(0, 1, 0));
  } else if (preset === "back") {
    m.lookAt(new THREE.Vector3(0, 0, -1), origin, new THREE.Vector3(0, 1, 0));
  } else if (preset === "right") {
    m.lookAt(new THREE.Vector3(1, 0, 0), origin, new THREE.Vector3(0, 1, 0));
  } else if (preset === "left") {
    m.lookAt(new THREE.Vector3(-1, 0, 0), origin, new THREE.Vector3(0, 1, 0));
  } else if (preset === "top") {
    m.lookAt(new THREE.Vector3(0, 1, 0), origin, new THREE.Vector3(0, 0, -1));
  } else if (preset === "bottom") {
    m.lookAt(new THREE.Vector3(0, -1, 0), origin, new THREE.Vector3(0, 0, 1));
  } else {
    const [ix, iy, iz] = orbitPosition(0, 0, 0, 1, INITIAL_VIEW.phi, INITIAL_VIEW.theta);
    m.lookAt(new THREE.Vector3(ix, iy, iz), origin, new THREE.Vector3(0, 1, 0));
  }
  q.setFromRotationMatrix(m);
  return q;
}

const LOCAL_BACK = new THREE.Vector3(0, 0, 1);
const LOCAL_UP = new THREE.Vector3(0, 1, 0);
const LOCAL_RIGHT = new THREE.Vector3(1, 0, 0);
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function applyQuaternionOrbit(
  camera: THREE.PerspectiveCamera,
  target: THREE.Vector3,
  radius: number,
  orientation: THREE.Quaternion,
  scratchOffset: THREE.Vector3,
  scratchUp: THREE.Vector3,
): void {
  scratchOffset.copy(LOCAL_BACK).applyQuaternion(orientation).multiplyScalar(radius);
  scratchUp.copy(LOCAL_UP).applyQuaternion(orientation);
  camera.position.copy(target).add(scratchOffset);
  camera.up.copy(scratchUp);
  camera.lookAt(target);
}

function getFilterState(): FilterState {
  const s = useCanis.getState();
  const milestone = s.activeMilestoneId
    ? TAPPE.find((t) => t.id === s.activeMilestoneId)
    : undefined;
  return {
    scope: s.datasetScope,
    colorScheme: s.colorScheme,
    groupFilter: s.groupFilter,
    query: s.query,
    functions: s.functionFilter,
    allFunctions: s.allFunctions,
    functionTime: s.functionTime,
    onlyDocumented: s.onlyDocumented,
    categories: s.categories,
    epochFilter: s.activeEpochFilter,
    milestoneTaxa: milestone ? new Set(milestone.taxa_correlati) : null,
  };
}

/** Chi resta in vista con una scelta attiva: la razza scelta, una popolazione del passato, o i genitori di un meticcio. */
function focusMap(): Map<number, boolean> | null {
  const s = useCanis.getState();
  if (s.selected != null) return new Map(linkedTaxa(s.selected).map((l) => [l.index, l.sure]));
  if (s.muttOpen) return new Map([s.muttA, s.muttB].map((id) => [TAXON_INDEX[id]!, true]));
  const past = PAST_BY_ID.get(s.selectedGhostId ?? "");
  return past ? new Map(past.children.map((c) => [c.index, c.sure])) : null;
}

type Hit = { index: number | null; past: string | null };
const NOTHING: Hit = { index: null, past: null };
const pickVec = new THREE.Vector3();

/** La voce sotto il puntatore (in pixel). Con una selezione rispondono solo quelle che si vedono bene, di ogni tipo. */
function pickEntry(px: number, py: number, camera: THREE.PerspectiveCamera, width: number, height: number): Hit {
  const s = useCanis.getState();
  const near = focusMap();
  const filters = getFilterState();
  const filtered = near == null && (filters.functions !== "" || filters.groupFilter !== "tutti" || filters.query !== "");
  const reachable = near == null ? null : new Set([...(s.selected == null ? [] : [s.selected]), ...near.keys(), ...s.compared]);
  const focal = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  const spots: (Spot & { hit: Hit })[] = [];
  const add = (x: number, y: number, z: number, hit: Hit) => {
    const depth = -pickVec.set(x, y, z).applyMatrix4(camera.matrixWorldInverse).z;
    if (depth <= camera.near) return;
    pickVec.applyMatrix4(camera.projectionMatrix);
    spots.push({ x: (pickVec.x * 0.5 + 0.5) * width, y: (0.5 - pickVec.y * 0.5) * height, depth, reach: Math.max(HIT_MIN_PX, (HIT_RADIUS * focal) / depth), hit });
  };
  TAXA.forEach((taxon, index) => {
    if (reachable && !reachable.has(index)) return;
    if (filtered && !taxonVisible(taxon, filters)) return;
    if (!taxonInScope(taxon, s.datasetScope) || !s.categories[taxon.categoria]) return;
    add(taxon.x, taxon.y, taxon.z, { index, past: null });
  });
  const chosen = PAST_BY_ID.get(s.selectedGhostId ?? "")?.id;
  const ties = chosen ? new Set([chosen, ...relatedPast(chosen).map((r) => r.entity.id)]) : null;
  for (const entity of visiblePast(s)) if (!ties || ties.has(entity.id)) add(...entity.pos, { index: null, past: entity.id });
  return pickNearest(spots, px, py)?.hit ?? NOTHING;
}

/** Il clic sceglie la voce indicata, di qualunque tipo; nel vuoto toglie la scelta. */
function choose(hit: Hit, compare: boolean): void {
  const s = useCanis.getState();
  if (hit.past != null) s.selectGhost(hit.past);
  else if (hit.index != null && compare) s.toggleCompare(hit.index);
  else s.select(hit.index, false);
}

function Particles() {
  const field = useMemo(() => createParticleField(), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDiversity: { value: 1 },
          uHover: { value: -1 },
          uSelected: { value: -1 },
          uPixel: { value: 1 },
          uMotion: { value: 1 },
          uScheme: { value: 3 },
          uTexWidth: { value: field.texWidth },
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
    const filters = getFilterState();
    const uniforms = material.uniforms;
    uniforms.uTime!.value = state.clock.elapsedTime;
    uniforms.uDiversity!.value = snapshot.diversityScale;
    uniforms.uHover!.value = snapshot.hovered ?? -1;
    uniforms.uSelected!.value = snapshot.selected ?? -1;
    uniforms.uPixel!.value = state.gl.getPixelRatio();
    uniforms.uMotion!.value = reduced.current ? 0 : 1;
    uniforms.uScheme!.value =
      snapshot.colorScheme === "dutrow" ? 0 : snapshot.colorScheme === "parker" ? 1 : snapshot.colorScheme === "ancestrale" ? 2 : 3;

    const comparedSet = snapshot.compared.length > 0 ? new Set(snapshot.compared) : null;
    const sel = snapshot.selected;
    const near = focusMap();
    const ease = reduced.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 9);
    let changed = false;
    for (let i = 0; i < TAXA.length; i++) {
      const taxon = TAXA[i]!;
      let next = 0;
      if (taxonInScope(taxon, snapshot.datasetScope) && snapshot.categories[taxon.categoria]) {
        const matches = taxonVisible(taxon, filters) || Boolean(comparedSet?.has(i));
        let level = matches ? (filters.functions && functionLevel(taxon.id, filters.functions, filters.allFunctions, filters.functionTime) === 1 ? 0.45 : FULL) : 30 / 255;
        if (near && i !== sel && !comparedSet?.has(i)) {
          const sure = near.get(i);
          level = Math.min(level, sure === undefined ? FADED : sure ? LINKED : LINKED_WEAK);
        }
        next = i === sel && taxon.categoria === "paleogenomico" ? 0 : Math.round(level * 255); // scelto: resta la sola sagoma
        // gruppi isolati: gli altri restano attenuati, oppure spariscono
        if (snapshot.hideOthers && snapshot.groupFilter !== "tutti" && i !== sel && !matches) next = 0;
      }
      // transizione morbida; le voci nascoste spariscono subito
      const now = field.keepData[i]!;
      if (next > 0 && now > 0 && Math.abs(next - now) > 2) {
        const step = Math.round((next - now) * ease) || Math.sign(next - now);
        next = now + step;
      }
      if (field.keepData[i] !== next) {
        field.keepData[i] = next;
        changed = true;
      }
    }
    if (changed) field.keepTexture.needsUpdate = true;
  });

  return <points geometry={field.geometry} material={material} frustumCulled={false} />;
}

function applyLayer(
  line: THREE.LineSegments | null,
  geometry: THREE.BufferGeometry,
  data: LinkLayerData,
): void {
  if (!line) return;
  if (data.segmentCount === 0) {
    line.visible = false;
    return;
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(data.colors, 3));
  geometry.setDrawRange(0, data.segmentCount * 2);
  geometry.computeBoundingSphere();
  line.visible = true;
}

function Links() {
  const phyloGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const bridgeGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const hybridGeo = useMemo(() => new THREE.BufferGeometry(), []);
  const dashedGeo = useMemo(() => new THREE.BufferGeometry(), []);

  const phyloMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    [],
  );
  const bridgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const hybridMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const dashedMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      }),
    [],
  );

  const phyloRef = useRef<THREE.LineSegments>(null);
  const bridgeRef = useRef<THREE.LineSegments>(null);
  const hybridRef = useRef<THREE.LineSegments>(null);
  const dashedRef = useRef<THREE.LineSegments>(null);
  const signature = useRef("");

  useEffect(
    () => () => {
      phyloGeo.dispose();
      bridgeGeo.dispose();
      hybridGeo.dispose();
      dashedGeo.dispose();
      phyloMat.dispose();
      bridgeMat.dispose();
      hybridMat.dispose();
      dashedMat.dispose();
    },
    [phyloGeo, bridgeGeo, hybridGeo, dashedGeo, phyloMat, bridgeMat, hybridMat, dashedMat],
  );

  useFrame(() => {
    const s = useCanis.getState();
    const catKey = `${s.categories.selvatico ? 1 : 0}${s.categories.paleogenomico ? 1 : 0}${s.categories.villaggio ? 1 : 0}${s.categories["razza-moderna"] ? 1 : 0}${s.categories["ibrido-recente"] ? 1 : 0}`;
    const busy = s.muttOpen || s.selectedGhostId != null;
    const next = `${busy ? 1 : 0}|${s.functionFilter}|${s.allFunctions ? 1 : 0}|${s.functionTime}|${s.onlyDocumented ? 1 : 0}|${s.linkMode}|${s.selected != null ? 1 : 0}|${s.datasetScope}|${s.showPhyloLinks ? 1 : 0}|${s.showBridgeLinks ? 1 : 0}|${s.colorScheme}|${s.groupFilter}|${catKey}|${s.activeEpochFilter ?? ""}|${s.activeMilestoneId ?? ""}|${s.query.trim().toLowerCase()}`;
    if (next === signature.current) return;
    signature.current = next;

    const filters = getFilterState();
    const keep = (index: number) => s.selected == null && !busy && s.linkMode !== "nascosti" && taxonVisible(TAXA[index]!, filters);
    phyloMat.opacity = s.linkMode === "evidenti" ? 0.55 : 0.22;
    const grouped = createGroupedLinkBuffers(s.colorScheme, s.showPhyloLinks, s.showBridgeLinks, keep);
    applyLayer(phyloRef.current, phyloGeo, grouped.phylo);
    applyLayer(bridgeRef.current, bridgeGeo, grouped.bridgesCertain);
    applyLayer(hybridRef.current, hybridGeo, grouped.hybridsCertain);
    applyLayer(dashedRef.current, dashedGeo, grouped.dashedInferred);
  });

  return (
    <group>
      <lineSegments ref={phyloRef} geometry={phyloGeo} material={phyloMat} frustumCulled={false} />
      <lineSegments ref={bridgeRef} geometry={bridgeGeo} material={bridgeMat} frustumCulled={false} />
      <lineSegments ref={hybridRef} geometry={hybridGeo} material={hybridMat} frustumCulled={false} />
      <lineSegments ref={dashedRef} geometry={dashedGeo} material={dashedMat} frustumCulled={false} />
    </group>
  );
}

/** Fix M11: filtra CompareLinks per categorie attive e scope dataset. */
function CompareLinks() {
  const compared = useCanis((s) => s.compared);
  const categories = useCanis((s) => s.categories);
  const scope = useCanis((s) => s.datasetScope);

  const visibleCompared = useMemo(
    () =>
      compared.filter((idx) => {
        const t = TAXA[idx];
        return t != null && taxonInScope(t, scope) && categories[t.categoria];
      }),
    [compared, categories, scope],
  );

  const geometry = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < visibleCompared.length; i++) {
      for (let j = i + 1; j < visibleCompared.length; j++) {
        const a = TAXA[visibleCompared[i]!];
        const b = TAXA[visibleCompared[j]!];
        if (!a || !b) continue;
        const steps = 18;
        for (let s = 0; s < steps; s += 2) {
          const t0 = s / steps;
          const t1 = Math.min(1, (s + 1) / steps);
          pts.push(
            a.x + (b.x - a.x) * t0,
            a.y + (b.y - a.y) * t0,
            a.z + (b.z - a.z) * t0,
            a.x + (b.x - a.x) * t1,
            a.y + (b.y - a.y) * t1,
            a.z + (b.z - a.z) * t1,
          );
        }
      }
    }
    const buf = new THREE.BufferGeometry();
    buf.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return buf;
  }, [visibleCompared]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  if (visibleCompared.length < 2) return null;

  return (
    <lineSegments geometry={geometry} renderOrder={4}>
      <lineBasicMaterial color="#7ce2d4" transparent opacity={0.84} depthWrite={false} />
    </lineSegments>
  );
}

/** Fix Minor 5: raggio sfera riferimento aumentato a 60u per racchiudere tutti i 412 taxa e Aenocyon dirus. */
function PhylogeneticReference() {
  const visible = useCanis((s) => s.showReferenceAxes);

  const ringGeometry = useMemo(() => {
    const pts: number[] = [];
    const r = 60;
    const segs = 96;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      pts.push(Math.cos(a0) * r, 0, Math.sin(a0) * r, Math.cos(a1) * r, 0, Math.sin(a1) * r);
      pts.push(Math.cos(a0) * r, Math.sin(a0) * r, 0, Math.cos(a1) * r, Math.sin(a1) * r, 0);
      pts.push(0, Math.cos(a0) * r, Math.sin(a0) * r, 0, Math.cos(a1) * r, Math.sin(a1) * r);
    }
    pts.push(-r, 0, 0, r, 0, 0);
    pts.push(0, -r, 0, 0, r, 0);
    pts.push(0, 0, -r, 0, 0, r);

    const buf = new THREE.BufferGeometry();
    buf.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return buf;
  }, []);

  useEffect(() => () => ringGeometry.dispose(), [ringGeometry]);

  if (!visible) return null;

  return (
    <group>
      <lineSegments geometry={ringGeometry}>
        <lineBasicMaterial color="#343b4a" transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

/**
 * Fix M8 & C5:
 * - Geometria tenuta montata (toggle via `visible`, zero ricostruzioni on hover!).
 * - Uniform `uDiversity` espande la membrana in GPU insieme allo slider di diversità.
 */
function OrganicShellMesh({
  id,
  scope,
  visible,
  opacity,
  rimPower,
  diversityScale,
}: {
  id: string;
  scope: DatasetScope;
  visible: boolean;
  opacity: number;
  rimPower: number;
  diversityScale: number;
}) {
  const pop = POPOLAZIONI_ANCESTRALI[id]!;
  const built = useMemo(() => createOrganicShellGeometry(pop, scope), [pop, scope]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(pop.color) },
          uOpacity: { value: opacity },
          uRimPower: { value: rimPower },
          uDiversity: { value: diversityScale },
        },
        vertexShader: SHELL_VERTEX_SHADER,
        fragmentShader: SHELL_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [pop.color],
  );

  useEffect(() => {
    material.uniforms.uOpacity!.value = opacity;
    material.uniforms.uRimPower!.value = rimPower;
    material.uniforms.uDiversity!.value = diversityScale;
  }, [material, opacity, rimPower, diversityScale]);

  useEffect(
    () => () => {
      built.geometry.dispose();
    },
    [built],
  );

  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  if (built.empty) return null;

  return (
    <mesh
      position={built.center}
      geometry={built.geometry}
      material={material}
      visible={visible && opacity > 0.004}
      renderOrder={0}
    />
  );
}

function AncestralShells() {
  const show = useCanis((s) => s.showAncestralShells);
  const baseOpacity = useCanis((s) => s.ancestralOpacity);
  const diversityScale = useCanis((s) => s.diversityScale);
  const scope = useCanis((s) => s.datasetScope);
  const categories = useCanis((s) => s.categories);
  const colorScheme = useCanis((s) => s.colorScheme);
  const groupFilter = useCanis((s) => s.groupFilter);
  const selected = useCanis((s) => s.selected);
  const hovered = useCanis((s) => s.hovered);

  const selectedPop = selected != null ? TAXA[selected]?.popolazione_ancestrale ?? null : null;
  const hoveredPop = hovered != null ? TAXA[hovered]?.popolazione_ancestrale ?? null : null;
  const filteredPop = colorScheme === "ancestrale" && groupFilter !== "tutti" ? groupFilter : null;
  const hasFocus = Boolean(selected != null || selectedPop || filteredPop);

  // Calcola quali popolazioni hanno almeno 1 membro visibile nelle categorie e scope attuali (Fix M8)
  const popHasVisibleMember = useMemo(() => {
    const active = new Set<string>();
    for (const id of POPOLAZIONI_ANCESTRALI_ORDER) {
      const pop = POPOLAZIONI_ANCESTRALI[id];
      if (!pop) continue;
      for (const tid of pop.taxa_associati) {
        const idx = TAXON_INDEX[tid];
        const t = idx !== undefined ? TAXA[idx] : undefined;
        if (t && taxonInScope(t, scope) && categories[t.categoria]) {
          active.add(id);
          break;
        }
      }
    }
    return active;
  }, [scope, categories]);

  return (
    <group>
      {POPOLAZIONI_ANCESTRALI_ORDER.map((id) => {
        const isFocused = id === selectedPop || id === filteredPop;
        const isHovered = id === hoveredPop && !isFocused;
        const factor = isFocused
          ? 0.56
          : isHovered
            ? 0.34
            : colorScheme === "ancestrale"
              ? hasFocus
                ? 0.06
                : 0.24
              : hasFocus
                ? 0.04
                : 0.16;
        const visible = show && baseOpacity > 0.01 && popHasVisibleMember.has(id);
        return (
          <OrganicShellMesh
            key={id}
            id={id}
            scope={scope}
            visible={visible}
            opacity={baseOpacity * factor}
            rimPower={isFocused ? 1.85 : 2.35}
            diversityScale={diversityScale}
          />
        );
      })}
    </group>
  );
}

function groupCentroid(
  groupId: string,
  scheme: ColorScheme,
  filters: FilterState,
): [number, number, number] | null {
  let x = 0;
  let y = 0;
  let z = 0;
  let n = 0;
  for (const t of TAXA) {
    const id = taxonGroupId(t, scheme);
    if (id !== groupId || t.categoria === "paleogenomico") continue; // questi hanno già il loro nome
    if (!taxonVisible(t, filters)) continue;
    x += t.x;
    y += t.y;
    z += t.z;
    n += 1;
  }
  if (n === 0) return null;
  return [x / n, y / n + 4.0, z / n];
}

function GroupLabels() {
  const show = useCanis((s) => s.showCladeLabels);
  const selected = useCanis((s) => s.selected);
  const scope = useCanis((s) => s.datasetScope);
  const colorScheme = useCanis((s) => s.colorScheme);
  const groupFilter = useCanis((s) => s.groupFilter);
  const query = useCanis((s) => s.query);
  const categories = useCanis((s) => s.categories);
  const activeEpochFilter = useCanis((s) => s.activeEpochFilter);
  const activeMilestoneId = useCanis((s) => s.activeMilestoneId);
  const functionFilter = useCanis((s) => s.functionFilter);
  const allFunctions = useCanis((s) => s.allFunctions);
  const functionTime = useCanis((s) => s.functionTime);
  const onlyDocumented = useCanis((s) => s.onlyDocumented);
  const lang = useCanis((s) => s.lang);
  const busy = useCanis((s) => s.muttOpen || s.selectedGhostId != null);

  const items = useMemo(() => {
    if (!show) return [];
    const milestone = activeMilestoneId
      ? TAPPE.find((t) => t.id === activeMilestoneId)
      : undefined;
    const filters: FilterState = {
      functions: functionFilter,
      allFunctions,
      functionTime,
      onlyDocumented,
      scope,
      colorScheme,
      groupFilter,
      query,
      categories,
      epochFilter: activeEpochFilter,
      milestoneTaxa: milestone ? new Set(milestone.taxa_correlati) : null,
    };
    const order: readonly string[] =
      colorScheme === "gruppi"
        ? GRUPPI_ORDER
        : colorScheme === "dutrow"
        ? LIGNAGGI_DUTROW_ORDER
        : colorScheme === "parker"
          ? CLADI_PARKER_ORDER
          : POPOLAZIONI_ANCESTRALI_ORDER;
    const out: { id: string; label: string; color: string; pos: [number, number, number] }[] = [];
    for (const id of order) {
      const pos = groupCentroid(id, colorScheme, filters);
      if (!pos) continue;
      const meta =
        colorScheme === "gruppi"
          ? { nome: lang === "en" ? GRUPPI[id]!.nome_en : GRUPPI[id]!.nome, color: GRUPPI[id]!.color }
          : colorScheme === "dutrow"
          ? LIGNAGGI_DUTROW[id] && { nome: tr(LIGNAGGI_DUTROW[id]!.nome, lang), color: LIGNAGGI_DUTROW[id]!.color }
          : colorScheme === "parker"
            ? CLADI_PARKER[id] && { nome: tr(CLADI_PARKER[id]!.nome, lang), color: CLADI_PARKER[id]!.color }
            : POPOLAZIONI_ANCESTRALI[id] && { nome: tr(POPOLAZIONI_ANCESTRALI[id]!.nome, lang), color: POPOLAZIONI_ANCESTRALI[id]!.color };
      if (!meta) continue;
      const shortLabel =
        colorScheme === "ancestrale" && meta.nome.length > 34
          ? `${meta.nome.slice(0, 32).trim()}…`
          : meta.nome;
      out.push({ id, label: shortLabel, color: meta.color, pos });
    }
    return out;
  }, [show, scope, colorScheme, groupFilter, query, categories, activeEpochFilter, activeMilestoneId, functionFilter, allFunctions, functionTime, onlyDocumented, lang]);

  if (!show || selected != null || busy) return null;

  return (
    <group>
      {items.map((item) => (
<ScreenLabel key={`${colorScheme}-${item.id}`} text={item.label} color={item.color} position={item.pos} size={13} priority={0.6} opacity={0.92} />
      ))}
    </group>
  );
}

function Marker({
  index,
  kind,
}: {
  index: number;
  kind: "selected" | "compared" | "hovered";
}) {
  const diversityScale = useCanis((s) => s.diversityScale);
  const scheme = useCanis((s) => s.colorScheme);
  const categories = useCanis((s) => s.categories);
  const scope = useCanis((s) => s.datasetScope);
  const taxon = TAXA[index];
  if (!taxon || !taxonInScope(taxon, scope) || !categories[taxon.categoria]) return null;
  const isPaleo = taxon.categoria === "paleogenomico";
  const [x, y, z] = taxonPosition(taxon);
  const radius = Math.max(0.9, cloudRadius(taxon.diversity, isPaleo) * diversityScale * 0.98);
  const color = kind === "compared" ? "#7ce2d4" : taxonColor(taxon, scheme);

  return (
    <group position={[x, y, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry
          args={[radius, kind === "selected" ? 0.06 : kind === "compared" ? 0.045 : 0.025, 10, 64]}
        />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={kind === "selected" ? 0.96 : kind === "compared" ? 0.85 : 0.48}
        />
      </mesh>
      {kind !== "hovered" ? (
        <mesh>
          <torusGeometry args={[radius * 1.06, 0.032, 8, 64]} />
          <meshBasicMaterial
            color={kind === "compared" ? "#7ce2d4" : "#f3f1ec"}
            transparent
            opacity={kind === "selected" ? 0.48 : 0.36}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function Markers() {
  const selected = useCanis((s) => s.selected);
  const compared = useCanis((s) => s.compared);
  const hovered = useCanis((s) => s.hovered);
  return (
    <group>
      {selected != null ? <Marker index={selected} kind="selected" /> : null}
      {compared
        .filter((idx) => idx !== selected)
        .map((idx) => (
          <Marker key={`cmp-${idx}`} index={idx} kind="compared" />
        ))}
      {hovered != null && hovered !== selected && !compared.includes(hovered) ? (
        <Marker index={hovered} kind="hovered" />
      ) : null}
    </group>
  );
}

function projectTaxonToScreen(
  index: number,
  camera: THREE.PerspectiveCamera,
  width: number,
  height: number,
  scratchVec: THREE.Vector3,
): ProjectedPoint | null {
  const taxon = TAXA[index];
  return taxon ? projectPoint([taxon.x, taxon.y, taxon.z], index, camera, width, height, scratchVec) : null;
}

function projectPoint(pos: readonly [number, number, number], index: number, camera: THREE.PerspectiveCamera, width: number, height: number, scratchVec: THREE.Vector3): ProjectedPoint {
  scratchVec.set(...pos).project(camera);
  const inFront = scratchVec.z >= -1 && scratchVec.z <= 1;
  const sx = (scratchVec.x * 0.5 + 0.5) * width;
  const sy = (-scratchVec.y * 0.5 + 0.5) * height;
  const insideViewport = inFront && sx >= 0 && sx <= width && sy >= 0 && sy <= height;
  return { index, x: sx, y: sy, inFront, insideViewport };
}

function CameraRig() {
  const { camera, gl, size } = useThree();
  const perspective = camera as THREE.PerspectiveCamera;
  const scratch = useRef({
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    offset: new THREE.Vector3(),
    desired: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    target: new THREE.Vector3(INITIAL_VIEW.tx, INITIAL_VIEW.ty, INITIAL_VIEW.tz),
    desiredTarget: new THREE.Vector3(INITIAL_VIEW.tx, INITIAL_VIEW.ty, INITIAL_VIEW.tz),
    flyPos: new THREE.Vector3(),
    qYaw: new THREE.Quaternion(),
    qPitch: new THREE.Quaternion(),
    qRoll: new THREE.Quaternion(),
    ndc: new THREE.Vector2(),
    projVec: new THREE.Vector3(),
  });

  const orientation = useRef(presetQuaternion("iso"));
  const desiredOrientation = useRef(presetQuaternion("iso"));
  const radius = useRef(INITIAL_VIEW.radius);
  const desiredRadius = useRef(INITIAL_VIEW.radius);
  const flyQuat = useRef(new THREE.Quaternion());
  const prevMode = useRef(useCanis.getState().navMode);
  const seenFocus = useRef(useCanis.getState().focusToken);
  const seenFrame = useRef(useCanis.getState().frameLinksToken);
  const seenPast = useRef(useCanis.getState().pastToken);
  const seenFound = useRef(useCanis.getState().foundToken);
  const seenMutt = useRef(useCanis.getState().muttToken);
  const seenHome = useRef(useCanis.getState().homeToken);
  const seenPreset = useRef(useCanis.getState().presetToken);
  const reduced = useRef(false);
  const pointerInside = useRef(false);
  const dragging = useRef(false);

  // Fix Minor 3: useLayoutEffect per posizionamento iniziale senza snap al primo frame
  useLayoutEffect(() => {
    applyQuaternionOrbit(
      perspective,
      scratch.current.target,
      radius.current,
      orientation.current,
      scratch.current.offset,
      scratch.current.up,
    );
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
      if (useCanis.getState().navMode !== "orbit") {
        dragKind = "none";
        moved = false;
        startX = event.clientX;
        startY = event.clientY;
        return;
      }
      dragKind = event.button === 2 || event.altKey ? "pan" : "rotate";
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
      if (useCanis.getState().navMode !== "orbit") return;
      if (pointers.size >= 2) {
        const pts = [...pointers.values()];
        const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
        if (pinch > 0) desiredRadius.current = clamp(desiredRadius.current * (pinch / dist), 5, 240);
        pinch = dist;
        dragging.current = true;
        return;
      }
      if (dragKind === "rotate") {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > 5) {
          moved = true;
          // Fix Minor 1: rimuovi evidenziazione del piano canonico quando si ruota a mano
          useCanis.getState().clearCameraPreset();
        }
        const bag = scratch.current;
        bag.qYaw.setFromAxisAngle(LOCAL_UP, -dx * 0.0052);
        bag.qPitch.setFromAxisAngle(LOCAL_RIGHT, -dy * 0.0052);
        desiredOrientation.current.multiply(bag.qYaw).multiply(bag.qPitch).normalize();
        lastX = event.clientX;
        lastY = event.clientY;
      } else if (dragKind === "pan") {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (Math.hypot(event.clientX - startX, event.clientY - startY) > 5) moved = true;
        perspective.updateMatrixWorld();
        const right = scratch.current.right.setFromMatrixColumn(perspective.matrixWorld, 0);
        const up = scratch.current.up.setFromMatrixColumn(perspective.matrixWorld, 1);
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
          if (snapshot.navMode === "fly") {
            if (document.pointerLockElement !== element) {
              void element.requestPointerLock();
            } else if (snapshot.hovered != null || snapshot.hoveredPast != null) {
              choose({ index: snapshot.hovered, past: snapshot.hoveredPast }, event.shiftKey);
            }
          } else {
            // il bersaglio si calcola al momento del clic: un tocco rapido può arrivare prima dell'aggiornamento della scena
            const box = element.getBoundingClientRect();
            perspective.updateMatrixWorld();
            const hit = pickEntry(event.clientX - box.left, event.clientY - box.top, perspective, box.width, box.height);
            choose(hit, event.shiftKey);
            if (hit.index != null && !event.shiftKey) {
              const t = TAXA[hit.index]!;
              scratch.current.desiredTarget.set(t.x, t.y, t.z);
            }
          }
        }
      }
    };

    const onLook = (event: MouseEvent) => {
      if (document.pointerLockElement !== element) return;
      if (useCanis.getState().navMode !== "fly") return;
      const bag = scratch.current;
      bag.qYaw.setFromAxisAngle(LOCAL_UP, -event.movementX * 0.0022);
      bag.qPitch.setFromAxisAngle(LOCAL_RIGHT, -event.movementY * 0.0022);
      flyQuat.current.multiply(bag.qYaw).multiply(bag.qPitch).normalize();
    };

    const onLeave = () => {
      pointerInside.current = false;
      if (document.pointerLockElement !== element) useCanis.getState().setHovered(null);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement;
      if (!typing && (event.code === "Space" || event.code.startsWith("Arrow"))) event.preventDefault();
      if (typing) return;
      physicalKeys.add(event.code);
      const state = useCanis.getState();
      if (event.code === "Escape") {
        if (state.intro) state.dismissIntro();
        if (document.pointerLockElement) document.exitPointerLock();
        if (state.selected != null || state.selectedGhostId != null || state.muttOpen) {
          state.select(null, false);
        } else if (state.compared.length > 0) {
          // Fix M11: Esc chiude anche il pannello Confronto se aperto
          state.clearCompare();
        }
        state.setMobileSheet("none");
        return;
      }
      if (event.code === "Slash" && !event.repeat) {
        event.preventDefault();
        document.getElementById("taxon-search")?.focus();
      }
      if (event.code === "KeyF" && !event.repeat) state.frameSelected();
      if (!event.repeat) {
        if (event.code === "Digit1") state.setCameraPreset("front");
        else if (event.code === "Digit2") state.setCameraPreset("back");
        else if (event.code === "Digit3") state.setCameraPreset("right");
        else if (event.code === "Digit4") state.setCameraPreset("left");
        else if (event.code === "Digit5") state.setCameraPreset("top");
        else if (event.code === "Digit6") state.setCameraPreset("bottom");
        else if (event.code === "Digit0") state.home();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => physicalKeys.delete(event.code);
    const onBlur = () => physicalKeys.clear();
    const onHide = () => {
      if (document.hidden) physicalKeys.clear();
    };
    const onWheel = (event: WheelEvent) => {
      if (useCanis.getState().navMode !== "orbit") return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
      desiredRadius.current = clamp(
        desiredRadius.current * Math.exp(event.deltaY * unit * 0.00105),
        5,
        240,
      );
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

    // Fix M5: ripristina QA probe per test automatici (?qa=1 o DEV)
    const qa =
      import.meta.env.DEV || new URLSearchParams(window.location.search).get("qa") === "1";
    if (qa) {
      const probe: ControlsProbe = {
        getSpeed: () => scratch.current.velocity.length(),
        getPos: () => ({
          x: perspective.position.x,
          y: perspective.position.y,
          z: perspective.position.z,
        }),
        setKeys: (codes) => setInjectedKeys(codes),
        setMode: (mode) => useCanis.getState().setNavMode(mode),
        getMode: () => useCanis.getState().navMode,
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

  // Il centro della scena sta al centro dello spazio libero fra i pannelli, non sotto di loro.
  const free = useRef({ tick: 0, x: 0, y: 0, goalX: 0, goalY: 0, zoom: 1, narrow: 1, fit: 0, home: INITIAL_VIEW.radius });
  const fitted = () => clamp(free.current.fit * free.current.narrow, 14, 240);
  /** Inquadra da questa distanza, più lontano se lo spazio libero fra i pannelli è più stretto che alto. */
  const fit = (distance: number) => { free.current.fit = distance; desiredRadius.current = fitted(); };
  const centre = () => {
    const f = free.current;
    if (f.tick++ % 15 === 0) {
      const edge = (selector: string) => {
        const r = document.querySelector(selector)?.getBoundingClientRect();
        return r && r.width > 0 && r.height > 0 ? r : null;
      };
      if (window.innerWidth >= 900) {
        const left = edge(".panel-atlas")?.right ?? 0;
        const right = edge(".timeline-rail")?.left ?? size.width;
        f.goalX = size.width / 2 - (left + right) / 2;
        // la vista generale deve stare fra i pannelli
        f.zoom = clamp((size.height * INITIAL_VIEW.aspect) / Math.max(right - left, 200), 1, 1.7);
        // la scheda che si apre stringe lo spazio: l'inquadratura si allarga, se nessuno l'ha toccata
        const held = f.fit > 0 && desiredRadius.current === fitted();
        f.narrow = clamp(size.height / Math.max(right - left, 200), 1, 2.5);
        if (held) desiredRadius.current = fitted();
        f.goalY = 0;
      } else {
        f.narrow = 1;
        f.goalX = 0;
        f.zoom = clamp((size.height * INITIAL_VIEW.aspect) / Math.max(size.width, 200), 1, 2.5);
        const sheet = edge(".panel-dossier.is-open");
        f.goalY = sheet ? size.height / 2 - (sheet.top + 60) / 2 : 0;
      }
    }
    f.x += (f.goalX - f.x) * 0.12;
    f.y += (f.goalY - f.y) * 0.12;
    // nella vista generale, finché nessuno la tocca, lo spazio resta intero fra i pannelli anche quando questi compaiono o cambiano
    if (desiredRadius.current === f.home && f.home !== INITIAL_VIEW.radius * f.zoom) desiredRadius.current = f.home = INITIAL_VIEW.radius * f.zoom;
    if (f.tick === 1) radius.current = desiredRadius.current = f.home = INITIAL_VIEW.radius * f.zoom;
    perspective.setViewOffset(size.width, size.height, f.x, f.y, size.width, size.height);
  };

  useFrame((_, delta) => {
    centre();
    const dt = Math.min(delta, 0.05);
    const state = useCanis.getState();
    const bag = scratch.current;

    if (state.navMode !== prevMode.current) {
      if (state.navMode === "fly") {
        bag.flyPos.copy(perspective.position);
        flyQuat.current.copy(perspective.quaternion);
        bag.velocity.set(0, 0, 0);
        if (document.pointerLockElement && document.pointerLockElement !== gl.domElement) {
          document.exitPointerLock();
        }
      } else {
        perspective.getWorldDirection(bag.forward);
        bag.desiredTarget.copy(perspective.position).addScaledVector(bag.forward, 24);
        bag.target.copy(bag.desiredTarget);
        const distance = Math.max(5, perspective.position.distanceTo(bag.target));
        radius.current = distance;
        desiredRadius.current = distance;
        orientation.current.copy(perspective.quaternion);
        desiredOrientation.current.copy(perspective.quaternion);
        if (document.pointerLockElement === gl.domElement) document.exitPointerLock();
      }
      prevMode.current = state.navMode;
    }

    if (state.homeToken !== seenHome.current) {
      seenHome.current = state.homeToken;
      bag.desiredTarget.set(INITIAL_VIEW.tx, INITIAL_VIEW.ty, INITIAL_VIEW.tz);
      desiredRadius.current = free.current.home = INITIAL_VIEW.radius * free.current.zoom;
      desiredOrientation.current.copy(presetQuaternion("iso"));
    }

    if (state.presetToken !== seenPreset.current) {
      seenPreset.current = state.presetToken;
      bag.desiredTarget.set(0, 0, 0);
      desiredRadius.current = 114;
      desiredOrientation.current.copy(presetQuaternion(state.cameraPreset ?? "iso"));
    }

    if (state.frameLinksToken !== seenFrame.current) {
      seenFrame.current = state.frameLinksToken;
      if (state.selected != null) {
        const group = [state.selected, ...linkedTaxa(state.selected).map((l) => l.index)].map((i) => TAXA[i]!);
        const mean = (k: "x" | "y" | "z") => group.reduce((s, t) => s + t[k], 0) / group.length;
        const c = { x: mean("x"), y: mean("y"), z: mean("z") };
        const far = Math.max(...group.map((t) => Math.hypot(t.x - c.x, t.y - c.y, t.z - c.z)));
        bag.desiredTarget.set(c.x, c.y, c.z);
        fit(far * 2.8 + 10);
      }
    }

    // una popolazione del passato o un meticcio: si inquadrano insieme alle razze a cui sono legati
    const frame = (points: (readonly [number, number, number])[], wider = 1) => {
      const c = [0, 1, 2].map((d) => points.reduce((s, p) => s + p[d]!, 0) / points.length);
      const far = Math.max(...points.map((p) => Math.hypot(p[0] - c[0]!, p[1] - c[1]!, p[2] - c[2]!)));
      bag.desiredTarget.set(c[0]!, c[1]!, c[2]!);
      // sul telefono la scheda copre metà schermo: si guarda da più lontano
      fit(Math.max((far * 2.6 + 16) * wider * (window.innerWidth < 900 ? 1.7 : 1), 26));
    };
    // scelta per funzione: si inquadrano i cani trovati, lasciando fuori i pochi più lontani
    if (state.foundToken !== seenFound.current) {
      seenFound.current = state.foundToken;
      const filters = getFilterState();
      const found = state.functionFilter ? TAXA.filter((t) => taxonVisible(t, filters)) : [];
      if (found.length) {
        const middle = (k: "x" | "y" | "z") => found.map((t) => t[k]).sort((a, b) => a - b)[Math.floor(found.length / 2)]!;
        const c = [middle("x"), middle("y"), middle("z")] as const;
        const far = found.map((t) => Math.hypot(t.x - c[0], t.y - c[1], t.z - c[2])).sort((a, b) => a - b)[Math.floor((found.length - 1) * 0.9)]!;
        bag.desiredTarget.set(...c);
        desiredRadius.current = clamp((far * 2.2 + 14) * (window.innerWidth < 900 ? 1.5 : 1), 30, 170);
      }
    }
    if (state.pastToken !== seenPast.current) {
      seenPast.current = state.pastToken;
      const past = activePast(state)[0]?.entity;
      if (past) frame([past.pos, ...relatedPast(past.id).map((r) => r.entity.pos), ...[...past.children.map((c) => c.index), ...casesOf(past.id)].map((i): [number, number, number] => [TAXA[i]!.x, TAXA[i]!.y, TAXA[i]!.z])]);
    }
    if (state.muttOpen && state.muttToken !== seenMutt.current) {
      const at = crossPosition(state.muttA, state.muttB, shareOfA(state.muttSteps));
      if (at) {
        seenMutt.current = state.muttToken;
        frame([at, ...[state.muttA, state.muttB].map((id): [number, number, number] => { const t = TAXA[TAXON_INDEX[id]!]!; return [t.x, t.y, t.z]; })]);
      }
    }

    if (state.focusToken !== seenFocus.current) {
      seenFocus.current = state.focusToken;
      if (state.selected != null) {
        const taxon = TAXA[state.selected];
        const ties = taxon && taxon.scientific_coords.kind !== "calculated" ? linkedTaxa(state.selected).map((l) => TAXA[l.index]!) : [];
        // una voce fuori dalla mappa comune si inquadra insieme alle voci a cui è legato, così si vede dove arrivano le linee
        if (taxon && ties.length) frame([taxon, ...ties].map((t): [number, number, number] => [t.x, t.y, t.z]), 1.45);
        else if (taxon) {
          bag.desiredTarget.set(taxon.x, taxon.y, taxon.z);
          const r = cloudRadius(taxon.diversity, taxon.categoria === "paleogenomico");
          desiredRadius.current = clamp(12 + r * state.diversityScale * 4.5, 9, 44);
        }
      }
    }

    if (state.navMode === "fly") {
      bag.forward.set(0, 0, -1).applyQuaternion(flyQuat.current);
      bag.right.set(1, 0, 0).applyQuaternion(flyQuat.current);
      bag.up.set(0, 1, 0).applyQuaternion(flyQuat.current);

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
      const cruise = boost ? 48 : 20;
      bag.desired.set(0, 0, 0);
      bag.desired.addScaledVector(bag.forward, forwardAmt * cruise);
      bag.desired.addScaledVector(bag.right, strafeAmt * cruise);
      bag.desired.addScaledVector(bag.up, liftAmt * cruise);
      const blend = 1 - Math.exp(-dt * 5);
      bag.velocity.lerp(bag.desired, blend);
      bag.flyPos.addScaledVector(bag.velocity, dt);
      bag.flyPos.x = clamp(bag.flyPos.x, -180, 180);
      bag.flyPos.y = clamp(bag.flyPos.y, -180, 180);
      bag.flyPos.z = clamp(bag.flyPos.z, -180, 180);
      perspective.position.copy(bag.flyPos);
      perspective.quaternion.copy(flyQuat.current);
      elementCursor(gl.domElement, "crosshair");
    } else {
      perspective.updateMatrixWorld();
      const right = bag.right.setFromMatrixColumn(perspective.matrixWorld, 0).normalize();
      const up = bag.up.setFromMatrixColumn(perspective.matrixWorld, 1).normalize();
      const forward = bag.forward.setFromMatrixColumn(perspective.matrixWorld, 2).negate().normalize();

      let panX = 0;
      let panZ = 0;
      let panY = 0;
      if (hasKey("KeyD")) panX += 1;
      if (hasKey("KeyA")) panX -= 1;
      if (hasKey("KeyW")) panZ += 1;
      if (hasKey("KeyS")) panZ -= 1;
      if (hasKey("Space")) panY += 1;
      if (hasKey("KeyC")) panY -= 1;
      const pan = radius.current * 0.34 * dt;
      bag.desiredTarget.addScaledVector(right, panX * pan);
      bag.desiredTarget.addScaledVector(forward, panZ * pan);
      bag.desiredTarget.addScaledVector(up, panY * pan);

      let yawStep = 0;
      let pitchStep = 0;
      let rollStep = 0;
      if (hasKey("ArrowLeft")) yawStep += 0.9 * dt;
      if (hasKey("ArrowRight")) yawStep -= 0.9 * dt;
      if (hasKey("ArrowUp")) pitchStep += 0.85 * dt;
      if (hasKey("ArrowDown")) pitchStep -= 0.85 * dt;
      if (hasKey("KeyZ")) rollStep += 0.9 * dt;
      if (hasKey("KeyX")) rollStep -= 0.9 * dt;

      // Fix Minor 2: turntable intro attorno all'asse Y mondiale (niente precessione)
      if (state.intro && !dragging.current && !reduced.current && panX === 0 && panZ === 0) {
        bag.qYaw.setFromAxisAngle(WORLD_UP, dt * 0.045);
        desiredOrientation.current.premultiply(bag.qYaw).normalize();
      }
      if (yawStep !== 0 || pitchStep !== 0 || rollStep !== 0) {
        state.clearCameraPreset();
        if (yawStep !== 0) {
          bag.qYaw.setFromAxisAngle(LOCAL_UP, yawStep);
          desiredOrientation.current.multiply(bag.qYaw);
        }
        if (pitchStep !== 0) {
          bag.qPitch.setFromAxisAngle(LOCAL_RIGHT, pitchStep);
          desiredOrientation.current.multiply(bag.qPitch);
        }
        if (rollStep !== 0) {
          bag.qRoll.setFromAxisAngle(LOCAL_BACK, rollStep);
          desiredOrientation.current.multiply(bag.qRoll);
        }
        desiredOrientation.current.normalize();
      }

      if (hasKey("KeyQ")) desiredRadius.current = clamp(desiredRadius.current * Math.exp(-dt * 0.85), 5, 240);
      if (hasKey("KeyE")) desiredRadius.current = clamp(desiredRadius.current * Math.exp(dt * 0.85), 5, 240);

      bag.desiredTarget.x = clamp(bag.desiredTarget.x, -140, 140);
      bag.desiredTarget.y = clamp(bag.desiredTarget.y, -140, 140);
      bag.desiredTarget.z = clamp(bag.desiredTarget.z, -140, 140);

      const damp = 1 - Math.exp(-dt * (reduced.current ? 16 : 6.2));
      orientation.current.slerp(desiredOrientation.current, damp);
      radius.current += (desiredRadius.current - radius.current) * damp;
      bag.target.lerp(bag.desiredTarget, damp);

      applyQuaternionOrbit(
        perspective,
        bag.target,
        radius.current,
        orientation.current,
        bag.offset,
        bag.up,
      );
      elementCursor(
        gl.domElement,
        state.hovered != null || state.hoveredPast != null ? "pointer" : dragging.current ? "grabbing" : "grab",
      );
    }

    const locked = document.pointerLockElement === gl.domElement;
    if (locked) bag.ndc.set(0, 0);
    if (locked || pointerInside.current) {
      perspective.updateMatrixWorld();
      const hit = pickEntry((bag.ndc.x * 0.5 + 0.5) * size.width, (0.5 - bag.ndc.y * 0.5) * size.height, perspective, size.width, size.height);
      if (hit.index !== state.hovered || hit.past !== state.hoveredPast) state.setHovered(hit.index, hit.past);
    }

    perspective.updateMatrixWorld();
    const selProj =
      state.selected != null
        ? projectTaxonToScreen(state.selected, perspective, size.width, size.height, bag.projVec)
        : null;
    const hovProj =
      state.hovered != null && state.hovered !== state.selected
        ? projectTaxonToScreen(state.hovered, perspective, size.width, size.height, bag.projVec)
        : null;
    publishProjection({
      width: size.width,
      height: size.height,
      selected: selProj,
      hovered: hovProj,
      past: Object.fromEntries(activePast(state).map(({ entity }) => [entity.id, projectPoint(entity.pos, -1, perspective, size.width, size.height, bag.projVec)])),
    });
  });

  return null;
}

function elementCursor(element: HTMLElement, cursor: string): void {
  if (element.style.cursor !== cursor) element.style.cursor = cursor;
}

/**
 * Indicatore visivo per distinguere coordinate calcolate da coordinate interpolate / grafiche (Flusso 2 §4).
 * Disegna un contorno tratteggiato attorno ai taxa non calcolati quando sono visibili nello scope esteso.
 */
function NonCalculatedMarkers() {
  const scope = useCanis((s) => s.datasetScope);
  const categories = useCanis((s) => s.categories);
  const busy = useCanis((s) => s.selected != null || s.selectedGhostId != null || s.muttOpen);

  const ringGeometry = useMemo(() => {
    const pts: number[] = [], rings: number[][] = [[], []];
    const segs = 12;
    for (const t of TAXA) {
      if (t.scientific_coords.kind === "calculated" || t.categoria === "paleogenomico" || isMeasuredApart(t)) continue;
      if (!taxonInScope(t, scope) || !categories[t.categoria]) continue;
      const r = t.scientific_coords.kind === "interpolated" ? 1.55 : 1.25;
      // tre anelli incrociati: il tratteggio si vede da ogni lato, non solo dall'alto
      // estremi dei trattini: metà cerchio se stimato, un quarto (puntini) se solo grafico
      const dots = t.graphical_coords.posto === "grafica", n = dots ? 48 : segs * 2;
      for (let i = 0; i < n; i++) {
        if (dots && i % 4 > 1) continue;
        const a = (i / n) * Math.PI * 2, c = Math.cos(a) * r, d = Math.sin(a) * r;
        pts.push(t.x + c, t.y, t.z + d);
        rings[0]!.push(t.x + c, t.y + d, t.z);
        rings[1]!.push(t.x, t.y + c, t.z + d);
      }
    }
    for (const ring of rings) pts.push(...ring);
    const buf = new THREE.BufferGeometry();
    buf.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return buf;
  }, [scope, categories]);

  useEffect(() => () => ringGeometry.dispose(), [ringGeometry]);

  if (scope === "plink-170") return null;

  return (
    <lineSegments geometry={ringGeometry} renderOrder={3}>
      <lineBasicMaterial color="#e0b870" transparent opacity={busy ? 0.12 : 0.72} depthWrite={false} />
    </lineSegments>
  );
}

function SelectionLayer() {
  const categories = useCanis((s) => s.categories);
  const scope = useCanis((s) => s.datasetScope);
  return <SelectionFocus shown={(i) => taxonInScope(TAXA[i]!, scope) && categories[TAXA[i]!.categoria]} />;
}

function Scene() {
  return (
    <>
      <color attach="background" args={["#090a0c"]} />
      <CameraRig />
      <PhylogeneticReference />
      <AncestralShells />
      <PastLayer />
      <PrehistoricLayer />
      <MuttMarker />
      <NonCalculatedMarkers />
      <Links />
      <CompareLinks />
      <Particles />
      <GroupLabels />
      <Markers />
      <SelectionLayer />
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
      dpr={[1, 2]}
      camera={{ fov: 46, near: 0.25, far: 620, position: [x, y, z] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <Scene />
    </Canvas>
  );
}
