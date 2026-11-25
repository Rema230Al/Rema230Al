"use client";

const EVENT = "project:open";

/** Opens a project row in the Projects section (e.g. from a link in Beyond the Code). */
export function openProject(id: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: id }));
}

/** Subscribe to openProject calls. Returns an unsubscribe. */
export function onOpenProject(fn: (id: string) => void) {
  const handler = (e: Event) => fn((e as CustomEvent<string>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
