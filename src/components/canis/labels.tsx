import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Corpo del testo nella texture: più grande di quello a schermo, così resta nitido. */
const FONT = 64;
const LINE = 78;
const MARGIN = 14;

type Anchor = "below" | "above" | "right";

type Label = {
  sprite: THREE.Sprite;
  anchor: Anchor;
  /** Corpo in pixel a distanza media. */
  size: number;
  /** A parità di spazio vince la priorità più alta. */
  priority: number;
  /** Mai nascosta dalle altre. */
  pinned: boolean;
  opacity: number;
  /** Raggio, in unità del campo, dell'oggetto a cui sta accanto. */
  clearance: number;
  /** Oltre questa distanza dalla camera la scritta sfuma; null = sempre visibile. */
  reach: number | null;
  aspect: number;
  rows: number;
  slot: number;
  shift: number | null;
  /** Se non c'è posto accanto, il nome si allontana e una linea sottile lo tiene unito al suo punto. */
  leader: boolean;
  color: string;
  side: number;
};

const labels = new Set<Label>();

function drawText(lines: readonly string[], color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D non disponibile");
  const font = (row: number) => `${row === 0 ? 600 : 400} ${row === 0 ? FONT : FONT * 0.84}px system-ui, "Segoe UI", sans-serif`;
  const widths = lines.map((line, row) => {
    ctx.font = font(row);
    return ctx.measureText(line).width;
  });
  canvas.width = Math.ceil(Math.max(...widths)) + MARGIN * 2;
  canvas.height = LINE * lines.length + MARGIN;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  // Contorno scuro: il nome resta leggibile sopra le particelle.
  ctx.lineWidth = 20;
  ctx.strokeStyle = "rgba(9, 10, 12, 0.88)";
  lines.forEach((line, row) => {
    ctx.font = font(row);
    ctx.fillStyle = row === 0 ? color : "#c8c2b6";
    const y = MARGIN / 2 + LINE * (row + 0.5);
    ctx.strokeText(line, canvas.width / 2, y);
    ctx.fillText(line, canvas.width / 2, y);
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/**
 * Scritta con grandezza quasi costante sullo schermo: cresce appena
 * avvicinandosi. Grandezza, posto e opacità li decide `LabelLayout`.
 */
export function ScreenLabel({
  text,
  color,
  position,
  size = 14,
  priority = 1,
  pinned = false,
  opacity = 1,
  anchor = "below",
  clearance = 0,
  reach = null,
  leader = false,
}: {
  text: string | readonly string[];
  color: string;
  position: [number, number, number];
  size?: number;
  priority?: number;
  pinned?: boolean;
  opacity?: number;
  anchor?: Anchor;
  clearance?: number;
  reach?: number | null;
  leader?: boolean;
}) {
  const key = typeof text === "string" ? text : text.join("\n");
  const map = useMemo(() => drawText(key.split("\n"), color), [key, color]);
  useEffect(() => () => map.dispose(), [map]);
  const sprite = useRef<THREE.Sprite>(null);
  const entry = useRef<Label | null>(null);

  useEffect(() => {
    if (!sprite.current) return;
    const { width, height } = map.image as HTMLCanvasElement;
    entry.current = Object.assign(entry.current ?? { slot: 0, shift: null, side: 0 }, {
      sprite: sprite.current,
      anchor,
      size,
      priority,
      pinned,
      opacity,
      clearance,
      reach,
      leader,
      color,
      aspect: width / height,
      rows: height / FONT,
    });
    labels.add(entry.current);
  }, [map, anchor, size, priority, pinned, opacity, clearance, reach, leader, color]);

  useEffect(
    () => () => {
      if (entry.current) labels.delete(entry.current);
    },
    [],
  );

  return (
    <sprite ref={sprite} position={position} renderOrder={5} visible={false}>
      <spriteMaterial map={map} transparent opacity={0} depthWrite={false} depthTest={false} sizeAttenuation={false} />
    </sprite>
  );
}

type Box = { x: number; y: number; halfX: number; halfY: number };

function overlaps(a: Box, b: Box): boolean {
  return Math.abs(a.x - b.x) < a.halfX + b.halfX && Math.abs(a.y - b.y) < a.halfY + b.halfY;
}

/** Posti da provare, in righe: il proprio, poi via via più lontani. */
const SLOTS = [0, 1, -1, 2, -2, 3];
/** Posti per i nomi con la linea: [di lato in larghezze del nome, in righe], dal più vicino al più lontano. */
const AROUND: readonly (readonly [number, number])[] = [-1.3, -0.65, 0, 0.65, 1.3]
  .flatMap((x) => [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7].map((y) => [x, y] as const))
  .sort((a, b) => Math.hypot(a[0] * 4, a[1]) - Math.hypot(b[0] * 4, b[1]));
const MAX_LEADERS = 24;

/** Da montare dopo la camera e tutte le scritte: ogni quadro assegna a ciascuna un posto libero. */
export function LabelLayout() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const bag = useRef({ world: new THREE.Vector3(), view: new THREE.Vector3(), tint: new THREE.Color() });
  const calm = useRef(false);
  const dates = useRef<{ tick: number; boxes: Box[] }>({ tick: 0, boxes: [] });
  const lines = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    for (const name of ["position", "color"]) geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(MAX_LEADERS * 6), 3).setUsage(THREE.DynamicDrawUsage));
    const object = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, depthTest: false }));
    object.frustumCulled = false;
    object.renderOrder = 4;
    return object;
  }, []);
  useEffect(() => () => { lines.geometry.dispose(); (lines.material as THREE.Material).dispose(); }, [lines]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      calm.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useFrame(({ size, gl }, delta) => {
    const ease = calm.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 10);
    const { world, view, tint } = bag.current;
    camera.updateMatrixWorld();
    // Pixel occupati da un'unità del campo a distanza 1.
    const focal = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    // le date accanto alla banda del tempo occupano già il loro posto: i nomi le evitano
    if (dates.current.tick++ % 15 === 0) {
      const area = gl.domElement.getBoundingClientRect();
      dates.current.boxes = [...document.querySelectorAll(".annotation-svg rect")].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0)
        .map((r) => ({ x: r.left - area.left + r.width / 2, y: r.top - area.top + r.height / 2, halfX: r.width / 2 + 2, halfY: r.height / 2 + 2 }));
    }
    const shiftX = camera.view?.offsetX ?? 0, shiftY = camera.view?.offsetY ?? 0;
    const taken: Box[] = dates.current.boxes.map((b) => ({ ...b, x: b.x + shiftX, y: b.y + shiftY }));
    const narrow = size.width < 600;
    const ends = lines.geometry.getAttribute("position") as THREE.BufferAttribute, tints = lines.geometry.getAttribute("color") as THREE.BufferAttribute;
    let drawn = 0;

    for (const label of [...labels].sort((a, b) => b.priority - a.priority)) {
      const { sprite } = label;
      sprite.getWorldPosition(world);
      view.copy(world).applyMatrix4(camera.matrixWorldInverse);
      const depth = -view.z;
      const x = size.width / 2 + (view.x / depth) * focal;
      const y = size.height / 2 - (view.y / depth) * focal;
      const inView = depth > camera.near && x > -40 && x < size.width + 40 && y > -20 && y < size.height + 20;

      // Da 1,2 volte (molto vicino) a 0,95 (tutto il campo), senza scatti.
      const near = 1 - THREE.MathUtils.smoothstep(Math.log(Math.max(depth, 1)), Math.log(10), Math.log(220));
      const font = label.size * (0.95 + 0.25 * near) * (narrow ? 0.76 : 1);
      const height = font * label.rows;
      const width = height * label.aspect;
      // Accanto alla nube, ma senza uscire dallo schermo quando la nube lo riempie.
      const gap = Math.min((label.clearance / Math.max(depth, 0.1)) * focal, size.height * 0.3) + height / 2 + 2;

      // sul telefono un nome vicino al bordo rientra, invece di restare tagliato
      const inset = narrow && label.anchor !== "right" && x > 0 && x < size.width ? THREE.MathUtils.clamp(x, width / 2 + 4, Math.max(size.width - width / 2 - 4, width / 2 + 4)) - x : 0;
      const box: Box = {
        x: label.anchor === "right" ? x + width / 2 + 6 : x + inset,
        y,
        halfX: width / 2 + 3,
        halfY: height / 2 - 2,
      };
      const rest = label.anchor === "right" ? 0 : label.anchor === "above" ? -gap : gap;
      const place = (slot: number) => {
        box.y = y + rest + slot * (height - 2);
        return !taken.some((other) => overlaps(box, other));
      };
      // con la linea il nome può andare anche di lato
      const around = (slot: number, room = 0) => {
        const [sx, sy] = AROUND[slot]!;
        const probe = { ...box, x: box.x + sx * width, y: y + rest + sy * (height - 2), halfX: box.halfX + room, halfY: box.halfY + room };
        return taken.some((other) => overlaps(probe, other)) ? null : probe;
      };
      let shown = inView, side = 0, line = false;
      if (inView && label.leader) {
        // resta dov'è finché può; torna accanto al suo punto appena c'è spazio in abbondanza
        const slot = around(0, 6) ? 0 : around(label.slot) ? label.slot : AROUND.findIndex((_, k) => around(k));
        label.slot = Math.max(slot, 0); // se è tutto pieno il nome si vede lo stesso
        side = AROUND[label.slot]![0] * width;
        line = label.slot !== 0;
        const spot = around(label.slot);
        if (spot) taken.push(spot);
      } else if (inView) {
        // Solo i nomi in primo piano cambiano riga; prima si riprova quella attuale.
        const choices = label.pinned ? [label.slot, ...SLOTS] : [0];
        const slot = choices.find(place);
        shown = slot !== undefined;
        if (slot !== undefined) {
          label.slot = slot;
          place(slot);
          taken.push({ ...box });
        }
      }

      const goal = shown
        ? label.opacity *
          (label.reach === null ? 1 : 1 - THREE.MathUtils.smoothstep(depth, label.reach * 0.65, label.reach))
        : 0;
      const material = sprite.material;
      material.opacity += (goal - material.opacity) * ease;
      if (Math.abs(goal - material.opacity) < 0.004) material.opacity = goal;
      sprite.visible = depth > camera.near && material.opacity > 0.01;
      const shift = rest + (label.leader ? AROUND[label.slot]![1] : label.slot) * (height - 2);
      label.side = label.shift === null ? side : label.side + (side - label.side) * ease;
      label.shift = label.shift === null ? shift : label.shift + (shift - label.shift) * ease;
      sprite.scale.set(width / focal, height / focal, 1);
      sprite.center.set(label.anchor === "right" ? -6 / width : 0.5 - (inset + label.side) / width, 0.5 + label.shift / height);
      if (line && sprite.visible && drawn < MAX_LEADERS) {
        // dal punto al bordo più vicino della scritta
        const px = inset + label.side, py = label.shift;
        const ex = THREE.MathUtils.clamp(0, px - width / 2, px + width / 2), ey = py > 0 ? Math.max(py - height / 2 + 3, 0) : Math.min(py + height / 2 - 3, 0);
        tint.set(label.color).multiplyScalar(material.opacity);
        ends.setXYZ(drawn * 2, world.x, world.y, world.z);
        view.set(view.x + (ex * depth) / focal, view.y - (ey * depth) / focal, view.z).applyMatrix4(camera.matrixWorld);
        ends.setXYZ(drawn * 2 + 1, view.x, view.y, view.z);
        for (const k of [0, 1]) tints.setXYZ(drawn * 2 + k, tint.r, tint.g, tint.b);
        drawn++;
      }
    }
    lines.geometry.setDrawRange(0, drawn * 2);
    ends.needsUpdate = tints.needsUpdate = true;
  });

  return <primitive object={lines} />;
}
