"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { revealOnScroll } from "@/lib/reveal";
import { box, iso } from "@/lib/iso";
import { pad2 } from "@/lib/format";
import { SKILLS } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";

const W = 200;
const D = 130;
const H = 12;
const GAP = 95;
const CLOSED = GAP - H - 2;
const LAST = SKILLS.groups.length - 1;

const LAYERS = SKILLS.groups.map((group, i) => {
  const z = (LAST - i) * GAP;
  const [x, y] = iso(W, 0, z + H);
  return { faces: box(0, 0, W, D, z, H), at: [x + 14, y + 4], name: `${pad2(i + 1)} ${group.title}` };
});

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      revealOnScroll(root.current!);
      if (prefersReducedNow()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({
          defaults: { ease: "none", duration: 1 },
          scrollTrigger: {
            trigger: stage.current,
            start: () => (stage.current!.offsetHeight <= window.innerHeight - 160 ? "center center" : "top 80px"),
            end: "+=60%",
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .from(q('.sk-layer[data-i="0"]'), { y: CLOSED }, 0)
        .from(q(`.sk-layer[data-i="${LAST}"]`), { y: -CLOSED }, 0)
        .from(q(".sk-layer text"), { autoAlpha: 0, duration: 0.4 }, 0.3)
        .from(q(".sk-row"), { autoAlpha: 0, y: 24, duration: 0.2, stagger: 0.4 }, 0);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" aria-label="Skills section" className="sk-section relative px-[var(--gutter)] py-[16svh]">
      <div ref={stage}>
        <SectionHeading chapter={SKILLS.chapter} title={SKILLS.title} desc={SKILLS.desc} />

        <div className="sk-body">
          <svg viewBox="515 345 525 390" aria-hidden className="sk-drawing">
            {LAYERS.map((layer, i) => (
              <g
                key={layer.name}
                data-i={i}
                className={`sk-layer ${i === active ? "is-on" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                {layer.faces.map((d) => (
                  <path key={d} d={d} />
                ))}
                <text x={layer.at[0]} y={layer.at[1]}>
                  {layer.name}
                </text>
              </g>
            )).reverse()}
          </svg>

          <ul className="sk-rows" aria-label="Skill groups">
            {SKILLS.groups.map((group, i) => (
              <li
                key={group.title}
                className={`sk-row ${i === active ? "is-on" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <button type="button" className="sk-row-head" aria-pressed={i === active}>
                  {group.title}
                  <small>{pad2(i + 1)}</small>
                </button>
                <ul className="sk-pills" aria-label={group.title}>
                  {group.items.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
