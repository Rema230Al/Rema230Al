"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { ABOUT } from "@/data/content";
import TerminalPage from "./about/TerminalPage";
import AboutIcon from "./about/AboutIcon";
import s from "./About.module.css";

const TOTAL = ABOUT.pages.length;

export default function About() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const pages = q(`.${s.page}`);
      const pills = q(`.${s.pill}`);
      const reduce = prefersReducedNow();
      let shown = 0;

      const toPill = (k: number) => {
        const sr = stage.current!.getBoundingClientRect();
        const r = pills[k].getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - (sr.left + sr.width / 2),
          y: r.top + r.height / 2 - (sr.top + sr.height / 2),
          scale: r.width / sr.width,
        };
      };

      gsap.set(pages.slice(1), { autoAlpha: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => "+=" + window.innerHeight * (TOTAL - 1) * 1.2,
          pin: true,
          scrub: reduce ? true : 0.6,
          invalidateOnRefresh: true,
          snap: reduce ? undefined : { snapTo: 1 / (TOTAL - 1), duration: 0.45, delay: 0.12, ease: "power1.inOut" },
          onUpdate: (self) => {
            const k = Math.round(self.progress * (TOTAL - 1));
            if (k !== shown) setActive((shown = k));
          },
        },
      });

      pages.slice(0, -1).forEach((page, i) => {
        const next = pages[i + 1];
        if (reduce) {
          tl.set(page, { autoAlpha: 0 }, i + 0.5).set(next, { autoAlpha: 1 }, i + 0.5);
          return;
        }
        tl.to(
          page,
          { x: () => toPill(i).x, y: () => toPill(i).y, scale: () => toPill(i).scale, autoAlpha: 0, duration: 0.6, ease: "power2.in" },
          i,
        ).fromTo(
          next,
          { x: () => toPill(i + 1).x, y: () => toPill(i + 1).y, scale: () => toPill(i + 1).scale, autoAlpha: 0 },
          { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: "power2.out", immediateRender: false },
          i + 0.4,
        );
      });
      tl.set({}, {}, TOTAL - 1);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className={s.about}>
      <div>
        <p className={s.label}>{ABOUT.chapter}</p>
        <h2 id="about-title" className={s.title}>
          {ABOUT.title}
        </h2>
        <p className={s.bio}>{ABOUT.desc}</p>
      </div>

      <div>
        <div ref={stage} className={s.stage}>
          {ABOUT.pages.map((page, i) => (
            <TerminalPage key={page.file} page={page} index={i} total={TOTAL} />
          ))}
        </div>
        <ul className={s.pills}>
          {ABOUT.pages.map((page, i) => (
            <li key={page.file} className={`${s.pill} ${i === active ? s.on : ""}`}>
              <AboutIcon name={page.icon} className={s.pillIcon} />
              {page.tab}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
