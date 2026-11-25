"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@/lib/gsap";
import { revealOnScroll } from "@/lib/reveal";
import { ABOUT } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";

export default function About() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  useGSAP(() => revealOnScroll(root.current!), { scope: root });

  // the timeline dot travels from the first year down to the end of the line: measure that distance
  // (from the first dot, ~6px below the first item's top, to the list's bottom; it changes with width)
  useEffect(() => {
    const ol = list.current!;
    const measure = () => {
      const first = ol.querySelector<HTMLLIElement>(":scope > li")!;
      const dist = ol.clientHeight - first.offsetTop - 6;
      ol.style.setProperty("--tl-dist", `${dist}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, []);

  return (
    <section
      ref={root}
      id="about"
      aria-label="About me section"
      className="about-bg relative grid gap-16 px-[var(--gutter)] py-[16svh] md:grid-cols-12"
    >
      <div className="md:col-span-6">
        <SectionHeading chapter={ABOUT.chapter} title={ABOUT.title} desc={ABOUT.desc} />
      </div>

      <ol ref={list} aria-label="Study timeline" className="relative space-y-14 border-l border-line pl-8 md:col-span-5 md:col-start-8 md:self-center md:pl-12">
        {ABOUT.timeline.map((t, i) => (
          <li key={t.year} className="rv-fade relative">
            {i === 0 && (
              // lit line from the first year to the end of the timeline, with a dot travelling up and down it
              <span aria-hidden className="tl-track absolute -left-[calc(2rem+1px)] top-[calc(0.25rem+2px)] md:-left-[calc(3rem+1px)]">
                <span className="tl-pulse" />
              </span>
            )}
            <span aria-hidden className="absolute -left-[calc(2rem+3px)] top-1 z-[1] h-[5px] w-[5px] rounded-full bg-ink md:-left-[calc(3rem+3px)]" />
            <p className="label">{t.label}</p>
            <p className="display mt-3 text-[length:var(--fs-huge)]">{t.year}</p>
            <p className="mt-4 font-light text-ink/70">{t.subtitle}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
