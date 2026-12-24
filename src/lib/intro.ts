"use client";

const SEEN_KEY = "intro-seen";

let introDone = false;
const doneListeners = new Set<() => void>();

export const introSeen = () => document.documentElement.classList.contains(SEEN_KEY);

export function markIntroDone() {
  if (introDone) return;
  introDone = true;
  document.documentElement.classList.remove("intro-lock");
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
  doneListeners.forEach((fn) => fn());
  doneListeners.clear();
}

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
