import { useSyncExternalStore } from 'react';

/** The plate that was lifted off the table into the dish page: where it was, so it can fly back there. */
/** `shown` turns true once the dish page has drawn its own plate on the same spot: only then the table hides its plate, so nothing blinks. */
export type Lift = { id: string; x: number; y: number; size: number; shown?: boolean } | null;

let lift: Lift = null;
const listeners = new Set<() => void>();

export function setLift(next: Lift) {
  lift = next;
  listeners.forEach((l) => l());
}

export const getLift = () => lift;

export function useLift() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, getLift, getLift);
}

/** Mixes a colour into another, like CSS color-mix. */
export function mix(colour: string, base: string, part: number) {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = rgb(colour), b = rgb(base);
  return '#' + a.map((v, i) => Math.round(v * part + b[i] * (1 - part)).toString(16).padStart(2, '0')).join('');
}
