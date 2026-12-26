"use client";

import { useRef } from "react";
import { gsap, useGSAP, type ScrollTrigger } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import type { BadgeMotion } from "@/lib/badgeScene";
import { ABOUT } from "@/data/content";
import Badge from "@/components/ui/Badge";
import s from "./About.module.css";

const ENTRY = 1.6;
const HOLD = 1;
const STRIDE = HOLD + 1;
const STORY = (ABOUT.steps.length - 1) * STRIDE + HOLD;
const LENGTH = ENTRY + STORY + ENTRY;
const REST = HOLD / 2 / STRIDE;

const snapToStep = (progress: number, self?: ScrollTrigger) => {
  const time = progress * LENGTH;
  const forward = self?.direction === 1;
  if (time < ENTRY) return forward ? ENTRY / LENGTH : 0;
  if (time > ENTRY + STORY) return forward ? 1 : (ENTRY + STORY) / LENGTH;
  const start = ENTRY + Math.floor((time - ENTRY) / STRIDE) * STRIDE;
  if (time - start <= HOLD) return progress;
  return (start + (forward ? STRIDE : HOLD)) / LENGTH;
};

export default function About() {
  const root = useRef<HTMLElement>(null);
  const motion = useRef<BadgeMotion>({ fall: 0, step: 0 });

  useGSAP(
    () => {
      const still = prefersReducedNow();
      const slide = still ? 0 : window.innerWidth > 760 ? 28 : 10;
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
      gsap.set(steps.slice(1), { opacity: 0 });
      gsap.set("[data-stage]", { visibility: "visible" });

      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: still || 0.8,
          snap: still ? undefined : { snapTo: snapToStep, duration: { min: 0.6, max: 1.2 }, delay: 0.1, inertia: false, ease: "sine.inOut" },
        },
      });

      story
        .from("[data-glow]", { opacity: 0, duration: 0.5 }, ENTRY - 0.6)
        .from("[data-talk]", { opacity: 0, y: slide * 3, duration: 0.6 }, ENTRY - 0.7)
        .fromTo(motion.current, { step: -REST }, { step: ABOUT.steps.length - 1 + REST, duration: STORY }, ENTRY);
      steps.forEach((step, i) => story.fromTo(step, { y: slide }, { y: -slide, duration: HOLD + 0.8 }, ENTRY + i * STRIDE - 0.4));
      if (still) {
        motion.current.fall = 1;
        story.from("[data-badge]", { opacity: 0, duration: 0.6 }, ENTRY - 0.7);
      } else {
        story
          .to(motion.current, { fall: 1, duration: ENTRY - 0.15 }, 0)
          .fromTo(motion.current, { fall: 1 }, { fall: 0.6, duration: ENTRY, ease: "power1.in", immediateRender: false }, ENTRY + STORY)
          .fromTo("[data-talk]", { opacity: 1, y: 0 }, { opacity: 0, y: -120, duration: ENTRY, immediateRender: false }, ENTRY + STORY);
      }

      steps.slice(1).forEach((step, i) => {
        const flip = ENTRY + i * STRIDE + HOLD;
        story
          .to(steps[i], { opacity: 0, duration: 0.35 }, flip + 0.05)
          .to(root.current, { "--accent": ABOUT.steps[i + 1].accent, duration: 0.7 }, flip + 0.15)
          .to(step, { opacity: 1, duration: 0.35 }, flip + 0.6);
        if (still) story.fromTo("[data-badge]", { opacity: 1 }, { opacity: 0, duration: 0.45, repeat: 1, yoyo: true, repeatDelay: 0.1, immediateRender: false }, flip);
      });
      gsap.utils.toArray<HTMLElement>("[data-tab]").forEach((tab, i) => {
        const arrival = ENTRY + i * STRIDE - 0.6;
        story
          .from(tab, { opacity: 0, y: slide / 2, duration: 0.3 }, arrival)
          .from(tab.firstElementChild!.firstElementChild, { scaleX: 0, duration: HOLD + 0.6 }, arrival);
      });
      story.set({}, {}, LENGTH);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-label="About me section" className={s.about}>
      <div data-stage className={s.stage}>
        <div data-glow aria-hidden className={s.glow} />
        <div data-badge className={s.badge}>
          <Badge steps={ABOUT.steps} motion={motion} />
        </div>
        <div data-talk className={s.talk}>
          <h2 className="label">
            {ABOUT.chapter} / {ABOUT.title}
          </h2>
          <div className={s.steps}>
            {ABOUT.steps.map(({ id, heading, meta, text }) => (
              <div key={id} data-step className={s.step}>
                <h3 className={`display ${s.heading}`}>{heading}</h3>
                <p className={s.meta}>{meta}</p>
                {text.map((paragraph) => (
                  <p key={paragraph} className={s.text}>
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>
          <div aria-hidden className={s.tabs}>
            {ABOUT.steps.map(({ id, tab }) => (
              <div key={id} data-tab>
                <span className={s.track}>
                  <span className={s.fill} />
                </span>
                {tab}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
