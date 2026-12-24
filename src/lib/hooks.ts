/** Point-in-time check for ScrollTrigger setup: scroll animations are created once, in page order. */
export const prefersReducedNow = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
