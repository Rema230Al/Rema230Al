"use client";

/**
 * Shared state between the landing screen, the 3D loader and the hero:
 * - `reportLoad` is fed by the 3D canvas (drei's loading manager progress)
 * - `onIntroDone` lets sections start their entrance once the landing leaves
 */

type Load = { progress: number; error: boolean };

let load: Load = { progress: 0, error: false };
const loadListeners = new Set<(l: Load) => void>();

export const getLoad = () => load;

export function reportLoad(progress: number, error = false) {
  load = { progress: Math.max(load.progress, progress), error: load.error || error };
  loadListeners.forEach((fn) => fn(load));
}

export function subscribeLoad(fn: (l: Load) => void) {
  loadListeners.add(fn);
  fn(load);
  return () => {
    loadListeners.delete(fn);
  };
}

let introDone = false;
const doneListeners = new Set<() => void>();

export const isIntroDone = () => introDone;

export function markIntroDone() {
  if (introDone) return;
  introDone = true;
  doneListeners.forEach((fn) => fn());
  doneListeners.clear();
}

/** Runs `fn` once the landing has left (immediately if it already has, or was skipped). Returns an unsubscribe. */
export function onIntroDone(fn: () => void) {
  if (introDone) {
    fn();
    return () => {};
  }
  doneListeners.add(fn);
  return () => {
    doneListeners.delete(fn);
  };
}
