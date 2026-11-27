"use client";

/**
 * One-shot signals between the landing and the hero:
 * - "heroReady": the hero's 3D scene has drawn its first frame (the landing waits for it, as a loader)
 * - "landingDone": the landing has removed itself (the hero's particles then gather into the name)
 */
export type IntroSignal = "heroReady" | "landingDone";

const fired: Record<IntroSignal, boolean> = { heroReady: false, landingDone: false };
const listeners: Record<IntroSignal, Set<() => void>> = { heroReady: new Set(), landingDone: new Set() };

export function signal(name: IntroSignal) {
  if (fired[name]) return;
  fired[name] = true;
  listeners[name].forEach((fn) => fn());
  listeners[name].clear();
}

export const hasFired = (name: IntroSignal) => fired[name];

/** Runs `fn` once the signal fires (right away if it already has). Returns an unsubscribe. */
export function when(name: IntroSignal, fn: () => void): () => void {
  if (fired[name]) {
    fn();
    return () => {};
  }
  listeners[name].add(fn);
  return () => listeners[name].delete(fn);
}
