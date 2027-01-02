/**
 * Ponte leggero a 60fps fra la scena Three.js (Field.tsx) e l'overlay SVG
 * delle linee di annotazione verso la barra temporale laterale.
 * Aggiorna i listener senza causare re-render React ad ogni frame.
 */
export type ProjectedPoint = {
  index: number;
  x: number;
  y: number;
  inFront: boolean;
  insideViewport: boolean;
};

export type ProjectionSnapshot = {
  width: number;
  height: number;
  selected: ProjectedPoint | null;
  hovered: ProjectedPoint | null;
  /** Popolazioni del passato attive (scelte, o antenate della razza scelta). */
  past: Record<string, ProjectedPoint>;
};

type Listener = (snapshot: ProjectionSnapshot) => void;

const listeners = new Set<Listener>();
let latest: ProjectionSnapshot = {
  width: 0,
  height: 0,
  selected: null,
  hovered: null,
  past: {},
};

export function publishProjection(snapshot: ProjectionSnapshot): void {
  latest = snapshot;
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function subscribeProjection(listener: Listener): () => void {
  listeners.add(listener);
  listener(latest);
  return () => {
    listeners.delete(listener);
  };
}

export function getLatestProjection(): ProjectionSnapshot {
  return latest;
}
