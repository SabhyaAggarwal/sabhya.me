import { useSyncExternalStore } from "react";
import { Vector3 } from "three";

// Per-frame values live in plain mutable objects (no React re-renders);
// UI-facing values go through a tiny external store.

export const input = { kx: 0, ky: 0, jx: 0, jy: 0, jump: false, reset: false };
export const car = { pos: new Vector3(0, 1, 6), heading: 0, speed: 0 };
// 0..1, kicked by crashes and hard landings, decays in the camera rig
export const shake = { amount: 0 };
export function bump(strength: number) {
  shake.amount = Math.min(1, Math.max(shake.amount, strength));
}

type UI = { started: boolean; zone: string | null; ready: boolean; coins: number; coinsTotal: number };
let ui: UI = { started: false, zone: null, ready: false, coins: 0, coinsTotal: 0 };
const subs = new Set<() => void>();

export function setUI(patch: Partial<UI>) {
  const next = { ...ui, ...patch };
  if ((Object.keys(next) as (keyof UI)[]).every((k) => next[k] === ui[k])) return;
  ui = next;
  subs.forEach((f) => f());
}

export function useUI<T>(sel: (s: UI) => T): T {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => sel(ui),
    () => sel(ui),
  );
}

export const getUI = () => ui;
