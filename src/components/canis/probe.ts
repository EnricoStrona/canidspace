import type { NavMode } from "@/components/canis/store";

export type ControlsProbe = {
  getSpeed: () => number;
  getPos: () => { x: number; y: number; z: number };
  setKeys: (codes: string[]) => void;
  setMode: (mode: NavMode) => void;
  getMode: () => NavMode;
};

declare global {
  interface Window {
    __controlsTest?: ControlsProbe;
  }
}
