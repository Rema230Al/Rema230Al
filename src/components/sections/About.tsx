"use client";

import { useRef } from "react";
import { useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { revealOnScroll } from "@/lib/reveal";
import { ABOUT } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";

export default function About() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!prefersReducedNow()) revealOnScroll(root.current!);
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-label="About me section"
      className="grid gap-x-8 gap-y-14 px-[var(--gutter)] py-[20svh] md:grid-cols-12"
    >
      <div className="md:col-span-4">
        <SectionHeading chapter={ABOUT.chapter} title={ABOUT.title} />
      </div>
      <div className="md:col-span-8">
        <p className="rv-fade text-[clamp(1.25rem,1.7vw,1.75rem)] leading-[1.35] tracking-[-0.02em]">{ABOUT.lead}</p>
        <ul className="rv-fade mt-12 border-b border-ink/20">
          {ABOUT.roles.map(({ title, place, years }) => (
            <li key={title} className="grid gap-x-8 gap-y-1 border-t border-ink/20 py-5 md:grid-cols-[3fr_2fr_auto]">
              <span>{title}</span>
              <span className="text-ink/55">{place}</span>
              <span className="text-ink/55 tabular-nums">{years}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
