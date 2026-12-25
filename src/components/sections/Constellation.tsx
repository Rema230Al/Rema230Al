"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { pad2 } from "@/lib/format";
import { SKILL_ICONS } from "@/data/skillIcons";

/** A star's spot in the square chart (0–100) and which side its label sat on (labels now sit inside the circles). */
export type Star = { x: number; y: number };
export type Shape = { stars: Star[]; edges: [number, number][] };

type Props = { index: number; title: string; items: string[]; shape: Shape };

/** One constellation: the icons pop in together and the lines draw between them. */
export default function Constellation({ index, title, items, shape }: Props) {
  const root = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState<number | null>(null);

  useGSAP(
    () => {
      if (prefersReducedNow()) return; // markup default is the final, fully drawn state
      const q = gsap.utils.selector(root);
      const stars = q(".cn-star");
      const lines = q(".cn-line");
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top 90%", toggleActions: "play none none reverse" } })
        .from(stars, { opacity: 0, scale: 0.4, duration: 0.5, stagger: 0.05, ease: "back.out(1.8)" })
        .fromTo(
          lines,
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.45, stagger: 0.05, ease: "power2.out" },
          0.15,
        );
    },
    { scope: root },
  );

  return (
    <div ref={root} className="flex h-full min-w-0 flex-col">
      <p className="label">
        Const. {pad2(index + 1)} · {title}
      </p>
      <div className="relative mt-8 w-full aspect-square min-h-[420px] lg:aspect-auto lg:min-h-0 lg:flex-1">
        {/* inset by half a circle, so every circle stays inside the chart */}
        <div className="skill-chart absolute">
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {shape.edges.map(([a, b]) => (
              <line
                key={`${a}-${b}`}
                className="cn-line"
                data-lit={active === a || active === b}
                x1={shape.stars[a].x}
                y1={shape.stars[a].y}
                x2={shape.stars[b].x}
                y2={shape.stars[b].y}
                pathLength={1}
                stroke="rgb(255 206 145 / 0.65)"
                strokeWidth={0.25}
              />
            ))}
          </svg>

          <ul aria-label={title}>
            {items.map((s, i) => {
              const { x, y } = shape.stars[i];
              const icons = SKILL_ICONS[s] ?? [];
              return (
                <li
                  key={s}
                  className="cn-star absolute"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <button
                    type="button"
                    className="skill-star"
                    data-lit={active === i}
                    onPointerEnter={() => setActive(i)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive(i)}
                  >
                    {icons.length > 0 && (
                      <span aria-hidden className="skill-icons">
                        {icons.map((Icon, k) => (
                          <Icon key={k} />
                        ))}
                      </span>
                    )}
                    <span>{s}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
