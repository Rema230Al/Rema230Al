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
        <p className="rv-fade text-[length:var(--fs-lg)] leading-[1.2] tracking-[-0.03em]">
          {ABOUT.lead} <span className="text-ink/55">{ABOUT.rest}</span>
        </p>
        <dl className="rv-fade mt-20 grid grid-cols-2 gap-x-8 border-t border-ink/20 pt-5">
          {ABOUT.study.map(({ label, value }) => (
            <div key={label} className="flex flex-wrap gap-x-3">
              <dt className="text-ink/55">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
