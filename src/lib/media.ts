import { gsap } from "@/lib/gsap";

export const MEDIA = { desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" };

export const isMobileScreen = () => window.matchMedia(MEDIA.mobile).matches;

export function byScreen(setup: (mobile: boolean) => void | (() => void)) {
  const mm = gsap.matchMedia();
  mm.add(MEDIA, (ctx) => setup(Boolean(ctx.conditions?.mobile)));
  return () => mm.revert();
}
