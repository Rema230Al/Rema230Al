import { gsap } from "@/lib/gsap";

/** SOL's section entrance: masked title words rise, `.rv-fade` elements fade up. Call inside useGSAP. */
export function revealOnScroll(trigger: HTMLElement) {
  const q = gsap.utils.selector(trigger);
  gsap.from(q(".rv-title .mask-inner"), {
    yPercent: 115,
    stagger: 0.15,
    ease: "power2.out",
    scrollTrigger: { trigger, start: "top 95%", end: "top 45%", scrub: 0.3 },
  });
  gsap.from(q(".rv-fade"), {
    opacity: 0,
    y: 20,
    stagger: 0.05,
    duration: 0.6,
    ease: "power3.out",
    scrollTrigger: { trigger, start: "top 75%", toggleActions: "play none none reverse" },
  });
}
