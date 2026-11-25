"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { pad2 } from "@/lib/format";
import { SKILL_ICONS } from "@/data/skillIcons";

/** A star's spot in the square chart (0–100) and which side its label sat on (labels now sit inside the circles). */
export type Star = { x: number; y: number; side: "left" | "right" };
export type Shape = { stars: Star[]; edges: [number, number][] };

type Props = { index: number; title: string; items: string[]; shape: Shape; tint: string };

/** One constellation: lines draw star to star on scroll while each skill circle lights up in turn. */
export default function Constellation({ index, title, items, shape, tint }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedNow()) return; // markup default is the final, fully drawn state
      const q = gsap.utils.selector(root);
      const stars = q(".cn-star");
      const lines = q(".cn-line");
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: { trigger: root.current, start: "top 75%", toggleActions: "play none none reverse" },
      });
      const unlit = { opacity: 0.15, scale: 0.5, duration: 0.35 };

      // edges form a tree: the first edge's start lights first, then each edge reaches one new star
      tl.from(stars[shape.edges[0][0]], unlit);
      shape.edges.forEach(([, to], i) => {
        tl.fromTo(lines[i], { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: "none" });
        tl.from(stars[to], unlit, "-=0.05");
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} style={{ "--tint": tint } as CSSProperties}>
      <p className="label">
        Const. {pad2(index + 1)} · {title}
      </p>
      <div className="relative mt-8 aspect-square">
        {/* inset by half a circle, so every circle stays inside the chart */}
        <div className="skill-chart absolute">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          {shape.edges.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              className="cn-line"
              x1={shape.stars[a].x}
              y1={shape.stars[a].y}
              x2={shape.stars[b].x}
              y2={shape.stars[b].y}
              pathLength={1}
              stroke="rgb(245 245 240 / 0.28)"
              strokeWidth={0.25}
            />
          ))}
        </svg>

        <ul aria-label={title}>
          {items.map((s, i) => {
            const { x, y } = shape.stars[i];
            const icons = SKILL_ICONS[s] ?? [];
            return (
              <li key={s} className="cn-star absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                <span className="skill-orb">
                  {icons.length > 0 && (
                    <span aria-hidden className={`skill-icons ${icons.length > 1 ? "is-pair" : ""}`}>
                      {icons.map((Icon, k) => (
                        <Icon key={k} />
                      ))}
                    </span>
                  )}
                  <span className="skill-name">{s}</span>
                </span>
              </li>
            );
          })}
        </ul>
        </div>
      </div>
    </div>
  );
}
