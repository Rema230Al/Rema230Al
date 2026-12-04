import type { ScrollTrigger } from "@/lib/gsap";

export function stepPin(trigger: Element, steps: number, reduce: boolean, onStep: (k: number) => void): ScrollTrigger.Vars {
  let shown = 0;
  return {
    trigger,
    start: "top top",
    end: () => "+=" + window.innerHeight * (steps - 1) * 0.5,
    pin: true,
    anticipatePin: 1,
    scrub: reduce ? true : 0.3,
    invalidateOnRefresh: true,
    snap: reduce ? undefined : { snapTo: 1 / (steps - 1), duration: 0.45, delay: 0.12, ease: "power1.inOut" },
    onUpdate: (self) => {
      const k = Math.round(self.progress * (steps - 1));
      if (k !== shown) onStep((shown = k));
    },
  };
}
