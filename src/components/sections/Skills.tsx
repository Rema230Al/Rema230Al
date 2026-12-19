"use client";

import { Coder } from "./Character";
import { useRef, useState, type ComponentType } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { stepPin } from "@/lib/stepPin";
import { byScreen } from "@/lib/media";
import { revealOnScroll } from "@/lib/reveal";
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

const closedShift = (i: number) => (LAST - i - (LAST - 1) / 2) * (GAP - H);

const LAYERS = SKILLS.groups.map((group, i) => {
  const z = (LAST - i) * GAP;
  const [x, y] = iso(W, 0, z + H);
  return { id: group.id, top: z + H, faces: box(0, 0, W, D, z, H), at: [x + 14, y + 4], name: `${pad2(i + 1)} ${group.title}` };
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

      const open = (tl: gsap.core.Timeline, i: number) => {
        const layer = `.sk-layer[data-i="${i}"]`;
        tl.from(q(layer), { y: closedShift(i), duration: 1, ease: "power2.inOut" })
          .from(q(`${layer} .sk-art[pathLength]`), { strokeDashoffset: 1, opacity: 0, duration: 0.8, stagger: 0.04 }, "<0.3")
          .from(q(`${layer} .sk-dash`), { opacity: 0, duration: 0.4 }, "<")
          .from(q(`${layer} text`), { opacity: 0, x: -8, duration: 0.4 });
      };
      const reveal = (tl: gsap.core.Timeline, i: number) => {
        const row = `.sk-row[data-i="${i}"]`;
        tl.from(q(row), { opacity: 0, y: 24, duration: 0.5 }, "<").from(q(`${row} .sk-pills li`), { opacity: 0, y: 8, duration: 0.3, stagger: 0.12 }, "<0.2");
      };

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

        if (mobile) {
          q(".sk-row").forEach((row, i) =>
            gsap.from([row, ...row.querySelectorAll(".sk-pills li")], {
              opacity: 0,
              y: 16,
              duration: 0.5,
              stagger: 0.04,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 85%",
                onEnter: () => setActive(i),
                onLeaveBack: () => setActive(Math.max(0, i - 1)),
              },
            }),
          );
          return;
        }

        const overflow = () => Math.max(0, stage.current!.offsetTop + stage.current!.offsetHeight + 24 - window.innerHeight);
        if (stage.current!.offsetHeight + 96 <= window.innerHeight) {
          const cards = q(".sk-row").map((row, i) => {
            const card = gsap
              .timeline({ paused: true })
              .fromTo(row, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" })
              .fromTo(row.querySelectorAll(".sk-pills li"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out", stagger: 0.04 });
            return card.progress(i === 0 ? 1 : 0);
          });
          let shown = 0;
          const step = (k: number) => {
            setActive(k);
            cards.forEach((card, i) => {
              if (i <= k && i > shown) card.timeScale(1).play(0);
              if (i > k && i <= shown) card.timeScale(card.duration() / 0.2).reverse();
            });
            shown = k;
          };
          const tl = gsap.timeline({
            scrollTrigger: { ...stepPin(root.current!, SKILLS.groups.length, false, step), start: () => `top+=${overflow()} top` },
          });
          SKILLS.groups.slice(1).forEach((_, i) => {
            const step = gsap.timeline({ defaults: { ease: "none" } });
            open(step, i + 1);
            tl.add(step.duration(1), i);
          });
          return;
        }

        SKILLS.groups.forEach((_, i) => {
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: q(`.sk-row[data-i="${i}"]`)[0], start: "top 85%", toggleActions: "play none none reverse" },
            onStart: () => setActive(i),
            onReverseComplete: () => setActive(Math.max(0, i - 1)),
          });
          open(tl, i);
          reveal(tl, i);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="skills" aria-label="Skills section" className="sk-section relative px-[var(--gutter)] py-[16svh]">
      <div ref={stage}>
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
