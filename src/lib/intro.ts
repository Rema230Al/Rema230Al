"use client";

let introDone = false;
const doneListeners = new Set<() => void>();

/** Called when the landing leaves, so sections can start their entrance. */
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
