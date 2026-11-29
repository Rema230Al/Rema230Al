"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { ABOUT } from "@/data/content";
import s from "./About.module.css";

const [first, last] = ABOUT.timeline;
const words = ABOUT.desc.split(" ");
const span = Number(last.year) - Number(first.year);

const progressToday = () => {
  const from = Date.parse(first.date);
  const to = Date.parse(last.date);
  return Math.min(1, Math.max(0, (Date.now() - from) / (to - from)));
};

const loopPath = (cx: number, cy: number, rx: number, ry: number) => {
  const points = Array.from({ length: 61 }, (_, i) => {
    const t = -0.4 + (i / 60) * Math.PI * 2.2;
    const r = 1 + 0.05 * Math.sin(t * 3);
    return `${(cx + Math.cos(t) * rx * r).toFixed(1)} ${(cy + Math.sin(t) * ry * r).toFixed(1)}`;
  });
  return `M ${points.join(" L ")}`;
};

type Box = { x: number; y: number; w: number; h: number };

export default function About() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLDivElement>(null);
  const firstYear = useRef<HTMLElement>(null);
  const lastYear = useRef<HTMLElement>(null);
  const line = useRef<SVGPathElement>(null);
  const topEnd = useRef<SVGPathElement>(null);
  const bottomEnd = useRef<SVGPathElement>(null);
  const check = useRef<SVGPathElement>(null);
  const loop = useRef<SVGPathElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const yearsLabel = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const geo = { top: 0, now: 0 };

      const layout = () => {
        const box = time.current!.getBoundingClientRect();
        const rel = (el: HTMLElement): Box => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
        };
        const a = rel(firstYear.current!);
        const b = rel(lastYear.current!);
        const x = 8;
        const top = a.y + a.h / 2;
        const bottom = b.y + b.h / 2;
        geo.top = top;
        geo.now = top + (bottom - top) * progressToday();

        line.current!.setAttribute("d", `M ${x} ${top} V ${bottom}`);
        topEnd.current!.setAttribute("d", `M ${x - 10} ${top} H ${x + 10} M ${x} ${top} l -5 13 h 10 z`);
        bottomEnd.current!.setAttribute("d", `M ${x - 10} ${bottom} H ${x + 10} M ${x} ${bottom} l -5 -13 h 10 z`);
        const k = parseFloat(getComputedStyle(firstYear.current!).fontSize) / 112;
        check.current!.setAttribute(
          "d",
          `M ${a.x + a.w + 20 * k} ${a.y + a.h * 0.52} q ${7 * k} ${6 * k} ${13 * k} ${16 * k} q ${10 * k} ${-26 * k} ${32 * k} ${-44 * k}`,
        );
        loop.current!.setAttribute("d", loopPath(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 + 30 * k, b.h / 2 + 18 * k));
        yearsLabel.current!.style.top = `${(top + bottom) / 2}px`;
        dot.current!.style.top = `${geo.now}px`;
      };

      layout();
      ScrollTrigger.addEventListener("refreshInit", layout);
      if (prefersReducedNow()) return () => ScrollTrigger.removeEventListener("refreshInit", layout);

      const q = gsap.utils.selector(root);

      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true } })
        .fromTo(panel.current, { yPercent: 100 }, { yPercent: 0, ease: "power2.out", duration: 1 })
        .fromTo(
          panel.current,
          { borderTopLeftRadius: 44, borderTopRightRadius: 44 },
          { borderTopLeftRadius: 0, borderTopRightRadius: 0, ease: "none", duration: 0.35 },
          0.65,
        );

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=230%",
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        })
        .from(q("[data-head]"), { yPercent: 105, stagger: 0.04, duration: 0.12, ease: "power3.out" }, 0)
        .fromTo(q("[data-word]"), { opacity: 0.18 }, { opacity: 1, stagger: 0.5 / words.length, duration: 0.02 }, 0.06)
        .from(topEnd.current, { strokeDashoffset: 1, duration: 0.04 }, 0.1)
        .from(line.current, { strokeDashoffset: 1, duration: 0.33 }, 0.12)
        .from(bottomEnd.current, { strokeDashoffset: 1, duration: 0.04 }, 0.43)
        .from(check.current, { strokeDashoffset: 1, duration: 0.12 }, 0.3)
        .fromTo(dot.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.34)
        .fromTo(dot.current, { top: () => geo.top }, { top: () => geo.now, duration: 0.33, ease: "power2.inOut" }, 0.36)
        .from(loop.current, { strokeDashoffset: 1, duration: 0.24 }, 0.62)
        .to({}, { duration: 0.14 });

      return () => ScrollTrigger.removeEventListener("refreshInit", layout);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className={s.about}>
      <div ref={panel} className={s.panel}>
        <div className={s.copy}>
          <p className={s.label}>{ABOUT.chapter}</p>
          <h2 id="about-title" className={s.title}>
            {ABOUT.title.split(" ").map((w) => (
              <span key={w} className={s.mask}>
                <span data-head className={s.head}>
                  {w}
                </span>
              </span>
            ))}
          </h2>
          <p className={s.para}>
            {words.map((w, i) => (
              <span key={i} data-word>
                {w}{" "}
              </span>
            ))}
          </p>
        </div>

        <div ref={time} className={s.time}>
          <svg aria-hidden className={s.drawing}>
            <path ref={line} pathLength={1} className={s.dim} />
            <path ref={topEnd} pathLength={1} className={s.dim} />
            <path ref={bottomEnd} pathLength={1} className={s.dim} />
            <path ref={check} pathLength={1} className={s.check} />
            <path ref={loop} pathLength={1} className={s.loop} />
          </svg>
          <span ref={yearsLabel} className={s.span}>
            {span} years
          </span>
          <ol className={s.years}>
            {ABOUT.timeline.map((t, i) => (
              <li key={t.year} className={s.year}>
                <small>{t.label}</small>
                <b ref={i === 0 ? firstYear : lastYear}>{t.year}</b>
                <span>{t.subtitle}</span>
              </li>
            ))}
          </ol>
          <span ref={dot} aria-hidden className={s.dot} />
        </div>
      </div>
    </section>
  );
}
