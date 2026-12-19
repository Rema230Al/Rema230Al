"use client";

import { Coder } from "./Character";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ComponentType } from "react";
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

const samples = ["Slide", "Fold", "Fan"] as const;

function cardEntrance(sample: number, index: number): gsap.TweenVars {
  switch (sample) {
    case 2:
      return { rotationX: -92, transformOrigin: "50% 0%", transformPerspective: 850 };
    case 3:
      return { rotation: index % 2 ? 11 : -11, scale: .82, y: -55, transformOrigin: "8% 50%" };
    default:
      return { xPercent: -30, clipPath: "inset(-14px 100% -14px -14px)" };
  }
}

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
  const [demo, setDemo] = useState({ sample: 0, run: 0 });
  useEffect(() => {
    const sample = Number(new URLSearchParams(location.search).get("skills"));
    if (samples[sample - 1] && Number.isInteger(sample) && !prefersReducedNow()) {
      setDemo({ sample, run: 1 });
    }
  }, []);
  const interactive = useRef(true);
  const select = (index: number) => {
    if (interactive.current) setActive(index);
  };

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

        const track = q(".sk-track")[0];
        const body = q(".sk-body")[0];
        const slide = demo.sample < 2;
        const scrollDistance = () => slide
          ? Math.min(window.innerHeight * .52, 416)
          : Math.min(window.innerHeight * .78, 700);
        const measure = () => {
          const height = window.innerHeight;
          const center = (height - body.offsetHeight) / 2;
          // On narrow screens let the rows scroll into view before holding the stack.
          const top = slide ? height * (window.innerWidth > 860 ? .65 : .32)
            : window.innerWidth > 860 && center > 26 ? center : height * .48;
          const hold = Math.max(0, scrollDistance() - (top - center));
          track.style.setProperty("--hold", hold + "px");
          body.style.top = center + "px";
          return top;
        };
        measure();
        const stack = gsap.timeline({
          defaults: { ease: slide ? "sine.inOut" : "power2.inOut" },
          scrollTrigger: {
            trigger: track,
            start: () => "top " + measure() + "px",
            end: () => "+=" + scrollDistance(),
            scrub: slide ? .36 : .22,
            invalidateOnRefresh: true,
          },
        });

        // SVG groups paint bottom-first. Pair each layer with its own card.
        LAYERS.forEach((_, i) => {
          const layer = q(`.sk-layer[data-i="${i}"]`)[0];
          const row = q(`.sk-row[data-i="${i}"]`)[0];
          const shift = (LAST - i - (LAST - 1) / 2) * (GAP - H);
          const wash = layer.querySelector(".sk-wash");
          stack
            .fromTo(layer, { y: shift }, { y: 0, duration: .78 }, i)
            .fromTo(wash, { clipPath: "inset(0% 100% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: .64 }, i + .06)
            .from(layer.querySelectorAll(".sk-art[pathLength]"), {
              strokeDashoffset: 1, opacity: 0, duration: .55,
            }, i + .24)
            .from(layer.querySelectorAll(".sk-dash, text"), { opacity: 0, duration: .35 }, i + .38)
            .fromTo(row, { autoAlpha: 0, ...cardEntrance(demo.sample, i) },
              {
                autoAlpha: 1, xPercent: 0, y: 0, rotation: 0, rotationX: 0, scale: 1,
                ...(demo.sample < 2 ? { clipPath: "inset(-14px -14px -14px -14px)" } : {}),
                ...(demo.sample === 3 ? { ease: "back.out(1.35)" } : {}),
                duration: slide ? .94 : .78,
              }, i + .06)
            .from(row.querySelectorAll(".sk-pills li"), {
              y: 10, opacity: 0, duration: .3, stagger: { amount: .3 }, ease: "power2.out",
            }, i + .4);
          if (i < LAST) stack.to(wash, { clipPath: "inset(0% 0% 0% 100%)", duration: .48 }, i + 1);
        });

        const sync = () => {
          interactive.current = stack.progress() >= .999;
          body.classList.toggle("is-opening", !interactive.current);
          setActive(Math.min(LAST, Math.max(0, Math.floor(stack.time() - .15))));
        };
        stack.eventCallback("onUpdate", sync);
        sync();

        // Drive the real scroll range for previews. Wheel or touch input takes over.
        let disposed = false;
        let playback: gsap.core.Tween | undefined;
        if (demo.sample) {
          document.fonts.ready.then(() => {
            if (disposed) return;
            ScrollTrigger.refresh();
            const trigger = stack.scrollTrigger!;
            window.scrollTo(0, trigger.start);
            ScrollTrigger.update();
            playback = gsap.to(window, {
              scrollTo: { y: trigger.end, autoKill: true },
              delay: .5, duration: slide ? 3 : 3.6, ease: "none",
            });
          });
        }
        return () => {
          disposed = true;
          playback?.kill();
          interactive.current = true;
          body.classList.remove("is-opening");
          body.style.removeProperty("top");
          track.style.removeProperty("--hold");
        };
      });
    },
    { scope: root, dependencies: [demo], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="skills" aria-label="Skills section" className="sk-section relative px-[var(--gutter)] py-[16svh]">
      {demo.sample > 0 && createPortal(
        <div role="group" aria-label="Replay Skills transitions" className="sk-preview">
          {samples.map((label, i) => (
            <button type="button" key={label} aria-pressed={demo.sample === i + 1}
              onClick={() => {
                const url = new URL(location.href);
                url.searchParams.set("skills", String(i + 1));
                history.replaceState(history.state, "", url);
                setDemo({ sample: i + 1, run: demo.run + 1 });
              }}>
              0{i + 1} {label}
            </button>
          ))}
        </div>, document.body
      )}
      <div>
        <Coder />
        <SectionHeading chapter={SKILLS.chapter} title={SKILLS.title} desc={SKILLS.desc} />

        <div className="sk-track">
          <div className="sk-body">
            <svg viewBox="515 345 525 390" aria-hidden className="sk-drawing">
              {LAYERS.map((layer, i) => {
                const Face = FACES[layer.id];
                return (
                  <g
                    key={layer.name}
                    data-i={i}
                    className={`sk-layer ${i === active ? "is-on" : ""}`}
                    onMouseEnter={() => select(i)}
                    onClick={() => select(i)}
                  >
                    {layer.faces.map((d) => (
                      <path key={d} d={d} className="sk-face" />
                    ))}
                    <g className="sk-wash">
                      {layer.faces.map((d) => <path key={d} d={d} />)}
                    </g>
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
                  onMouseEnter={() => select(i)}
                  onClick={() => select(i)}
                  onFocus={() => select(i)}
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
      </div>
    </section>
  );
}
