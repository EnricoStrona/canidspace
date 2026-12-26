export const physicalKeys = new Set<string>();

let injected: Set<string> | null = null;

export const flightStick = {
  x: 0,
  y: 0,
  lift: 0,
  boost: false,
};

export function setInjectedKeys(codes: string[]): void {
  injected = new Set(codes);
}

export function injectionActive(): boolean {
  return injected !== null;
}

export function hasKey(code: string): boolean {
  if (injected) return injected.has(code);
  return physicalKeys.has(code);
}
