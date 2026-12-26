export type NavMode = "orbit" | "fly";

export type ControlsProbe = {
  getYaw: () => number;
  getPitch: () => number;
  getSpeed: () => number;
  getPos: () => { x: number; y: number; z: number };
  setSteer?: (v: number) => void;
  setKeys: (codes: string[]) => void;
  setMode: (mode: NavMode) => void;
  getMode: () => NavMode;
  setPose: (yaw: number, pitch: number, x: number, y: number, z: number) => void;
};

declare global {
  interface Window {
    __controlsTest?: ControlsProbe;
  }
}
