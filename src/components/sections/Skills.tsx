"use client";

import { Coder } from "./Character";
import { useRef, useState, type ComponentType } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { byScreen } from "@/lib/media";
import { box, iso } from "@/lib/iso";
import { pad2 } from "@/lib/format";
import { SKILLS, type SkillGroupId } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";
import DevelopmentFace from "./skills/DevelopmentFace";
import TechnologiesFace from "./skills/TechnologiesFace";
import WorkflowFace from "./skills/WorkflowFace";

const W = 200;
const D = 130;
const H = 12;
const GAP = 95;
const LAST = SKILLS.groups.length - 1;

const FACES: Record<SkillGroupId, ComponentType<{ top: number }>> = {
  development: DevelopmentFace,
  technologies: TechnologiesFace,
  workflow: WorkflowFace,
};

const LAYERS = SKILLS.groups.map((group, i) => {
  const z = (LAST - i) * GAP;
  const [x, y] = iso(W, 0, z + H);
  return { id: group.id, top: z + H, faces: box(0, 0, W, D, z, H), at: [x + 14, y + 4], name: `${pad2(i + 1)} ${group.title}` };
});

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      if (prefersReducedNow()) return;
      const q = gsap.utils.selector(root);

      return byScreen((mobile) => {
        const mascot = q(".mascot-skills")[0];
        // Keep the flight in the free space beside the heading at every width.
        const runway = () => Math.min(300, Math.max(0, root.current!.clientWidth * 0.74 - 600));
        const flight = gsap.timeline({
          scrollTrigger: {
            trigger: root.current!,
            start: "top 94%",
            end: "top 0%",
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
          defaults: { ease: "sine.inOut" },
        });
        flight
          .fromTo(mascot, { x: () => mobile ? 18 : -runway(), yPercent: 24, rotation: -9 },
            { x: 0, yPercent: -22, rotation: 5, duration: 0.58 }, 0)
          .to(mascot, { xPercent: mobile ? 6 : 16, yPercent: 0, rotation: 0, duration: 0.42 })
          .fromTo(q("[data-symbol]"), { y: 0, rotation: 0, svgOrigin: "425 115" },
            { y: -104, rotation: 24, duration: 0.35, repeat: 1, yoyo: true }, 0.3);

        // Keep the trigger stationary while its children follow scroll progress.
        // On phones the cards sit below the diagram and enter the viewport later.
        const reveal = (trigger: Element, targets: Element[], x: number) => {
          gsap.fromTo(targets,
            { autoAlpha: 0, x, y: 20 },
            {
              autoAlpha: 1, x: 0, y: 0,
              duration: 0.24,
              stagger: 0.18,
              ease: "power1.out",
              scrollTrigger: { trigger, start: "top 94%", end: "top 64%", scrub: true },
            },
          );
        };
        const body = q(".sk-body")[0];
        reveal(body, q(".sk-layer"), mobile ? 0 : -32);
        reveal(mobile ? q(".sk-rows")[0] : body, q(".sk-row"), mobile ? 0 : 32);

        // Only the highlight follows individual rows. All skills stay readable.
        q(".sk-row").forEach((row, i) => {
          ScrollTrigger.create({
            trigger: row,
            start: "top 55%",
            onEnter: () => setActive(i),
            onLeaveBack: () => setActive(Math.max(0, i - 1)),
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" aria-label="Skills section" className="sk-section relative px-[var(--gutter)] py-[16svh]">
      <div>
        <Coder />
        <SectionHeading chapter={SKILLS.chapter} title={SKILLS.title} desc={SKILLS.desc} />

        <div className="sk-body">
          <svg viewBox="515 345 525 390" aria-hidden className="sk-drawing">
            {LAYERS.map((layer, i) => {
              const Face = FACES[layer.id];
              return (
                <g
                  key={layer.name}
                  data-i={i}
                  className={`sk-layer ${i === active ? "is-on" : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  {layer.faces.map((d) => (
                    <path key={d} d={d} className="sk-face" />
                  ))}
                  <Face top={layer.top} />
                  <text x={layer.at[0]} y={layer.at[1]}>
                    {layer.name}
                  </text>
                </g>
              );
            }).reverse()}
          </svg>

          <ul className="sk-rows" aria-label="Skill groups">
            {SKILLS.groups.map((group, i) => (
              <li
                key={group.title}
                data-i={i}
                className={`sk-row ticks ${i === active ? "is-on" : ""}`}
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
