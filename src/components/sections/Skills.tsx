"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { revealOnScroll } from "@/lib/reveal";
import { SKILLS } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";
import Constellation, { type Shape } from "./Constellation";

// One hand-placed shape per skill group, in SKILLS.groups order (star i = item i).
// Edges form a tree so every star is reached exactly once; labels sit clear of each other.
const SHAPES: Shape[] = [
  {
    stars: [
      { x: 10, y: 18 },
      { x: 42, y: 40 },
      { x: 16, y: 72 },
      { x: 72, y: 82 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
    ],
  },
  {
    stars: [
      { x: 6, y: 8 },
      { x: 30, y: 26 },
      { x: 10, y: 48 },
      { x: 56, y: 50 },
      { x: 92, y: 14 },
      { x: 86, y: 76 },
      { x: 34, y: 92 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    stars: [
      { x: 8, y: 26 },
      { x: 26, y: 62 },
      { x: 50, y: 36 },
      { x: 66, y: 74 },
      { x: 92, y: 8 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
];

const BEAT = 0.14;

const drawInOrder = (groups: HTMLElement[]) => {
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: groups[0], start: "top 60%", toggleActions: "play none none reverse" },
  });
  let beat = 0;
  groups.forEach((group) => {
    const lines = group.querySelectorAll(".cn-line");
    group.querySelectorAll(".cn-star").forEach((star, i) => {
      const at = beat++ * BEAT;
      timeline.from(star, { opacity: 0, scale: 0.4, duration: 0.4, ease: "back.out(1.8)" }, at);
      if (i) timeline.fromTo(lines[i - 1], { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.2 }, at - 0.08);
    });
  });
};

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      revealOnScroll(root.current!);
      const groups = gsap.utils.toArray<HTMLElement>("[data-group]");
      const media = gsap.matchMedia();
      media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => drawInOrder(groups));
      media.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => groups.forEach((group) => drawInOrder([group])));
      media.add("(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(groups, {
          y: (i) => [-30, -100, -60][i],
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.3,
            snap: { snapTo: [0, 1], duration: { min: 0.5, max: 0.9 }, delay: 0.06, inertia: false, ease: "power2.inOut" },
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" aria-label="Skills section" className="relative -mt-[100svh] rounded-t-[2.5rem] border-t border-ink/15 px-[var(--gutter)] pb-[6svh] pt-[16svh] lg:flex lg:h-svh lg:min-h-[620px] lg:flex-col lg:pt-[13svh]">
      <SectionHeading chapter={SKILLS.chapter} title={SKILLS.title} desc={SKILLS.desc} />

      <div className="relative mt-20 lg:mt-[5svh] lg:min-h-0 lg:flex-1">
        <div aria-hidden className="star-grid pointer-events-none absolute -inset-x-[var(--gutter)] -inset-y-16" />
        <div className="relative mx-auto grid max-w-sm gap-20 lg:h-full lg:max-w-none lg:grid-cols-3 lg:gap-12">
          {SKILLS.groups.map((g, i) => (
            <div key={g.title} data-group className="min-w-0">
              <Constellation index={i} title={g.title} items={g.items} shape={SHAPES[i]} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
