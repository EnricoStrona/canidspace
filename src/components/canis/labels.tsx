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
}) {
  const key = typeof text === "string" ? text : text.join("\n");
  const map = useMemo(() => drawText(key.split("\n"), color), [key, color]);
  useEffect(() => () => map.dispose(), [map]);
  const sprite = useRef<THREE.Sprite>(null);
  const entry = useRef<Label | null>(null);

  useEffect(() => {
    if (!sprite.current) return;
    const { width, height } = map.image as HTMLCanvasElement;
    entry.current = Object.assign(entry.current ?? { slot: 0, shift: null }, {
      sprite: sprite.current,
      anchor,
      size,
      priority,
      pinned,
      opacity,
      clearance,
      reach,
      aspect: width / height,
      rows: height / FONT,
    });
    labels.add(entry.current);
  }, [map, anchor, size, priority, pinned, opacity, clearance, reach]);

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

/** Da montare dopo la camera e tutte le scritte: ogni quadro assegna a ciascuna un posto libero. */
export function LabelLayout() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const bag = useRef({ world: new THREE.Vector3(), view: new THREE.Vector3() });
  const calm = useRef(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      calm.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useFrame(({ size }, delta) => {
    const ease = calm.current ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 10);
    const { world, view } = bag.current;
    camera.updateMatrixWorld();
    // Pixel occupati da un'unità del campo a distanza 1.
    const focal = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const taken: Box[] = [];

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
      const font = label.size * (0.95 + 0.25 * near);
      const height = font * label.rows;
      const width = height * label.aspect;
      // Accanto alla nube, ma senza uscire dallo schermo quando la nube lo riempie.
      const gap = Math.min((label.clearance / Math.max(depth, 0.1)) * focal, size.height * 0.3) + height / 2 + 2;

      const box: Box = {
        x: label.anchor === "right" ? x + width / 2 + 6 : x,
        y,
        halfX: width / 2 + 3,
        halfY: height / 2 - 2,
      };
      const rest = label.anchor === "right" ? 0 : label.anchor === "above" ? -gap : gap;
      const place = (slot: number) => {
        box.y = y + rest + slot * (height - 2);
        return !taken.some((other) => overlaps(box, other));
      };
      let shown = inView;
      if (inView) {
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
      const shift = rest + label.slot * (height - 2);
      label.shift = label.shift === null ? shift : label.shift + (shift - label.shift) * ease;
      sprite.scale.set(width / focal, height / focal, 1);
      sprite.center.set(label.anchor === "right" ? -6 / width : 0.5, 0.5 + label.shift / height);
    }
  });

  return null;
}
