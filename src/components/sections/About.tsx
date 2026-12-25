"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { DROP_SECONDS } from "@/lib/badgeDrop";
import type { BadgeMotion } from "@/lib/badgeScene";
import { ABOUT } from "@/data/content";
import Badge from "@/components/ui/Badge";
import s from "./About.module.css";

const HOLD = 1;
const STRIDE = HOLD + 1;
const LENGTH = (ABOUT.steps.length - 1) * STRIDE + HOLD;

const snapToStep = (progress: number) => {
  const step = Math.floor((progress * LENGTH) / STRIDE);
  const flip = progress * LENGTH - step * STRIDE - HOLD;
  if (flip <= 0) return progress;
  return (step * STRIDE + (flip < 0.5 ? HOLD : STRIDE)) / LENGTH;
};

export default function About() {
  const root = useRef<HTMLElement>(null);
  const motion = useRef<BadgeMotion>({ drop: 0, step: 0 });

  useGSAP(
    () => {
      const still = prefersReducedNow();
      const slide = still ? 0 : 28;
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
      gsap.set(steps.slice(1), { opacity: 0 });

      const entrance = gsap.timeline({ paused: true });
      if (still) {
        motion.current.drop = DROP_SECONDS;
        entrance.from("[data-scene]", { opacity: 0, duration: 0.6 });
      } else {
        entrance
          .fromTo(motion.current, { drop: 0 }, { drop: DROP_SECONDS, duration: DROP_SECONDS, ease: "none" })
          .from("[data-glow]", { opacity: 0, duration: 1 }, 0.7)
          .from("[data-talk]", { opacity: 0, y: slide, duration: 0.9, ease: "power3.out" }, 0.8);
      }
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 15%",
        onEnter: () => entrance.timeScale(1).play(),
        onLeaveBack: () => entrance.timeScale(2.5).reverse(),
      });

      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: still || 0.5,
          snap: still ? undefined : { snapTo: snapToStep, duration: { min: 0.3, max: 0.8 }, delay: 0.12, inertia: false },
        },
      });
      steps.slice(1).forEach((step, i) => {
        const flip = i * STRIDE + HOLD;
        story
          .to(motion.current, { step: i + 1, duration: 1, ease: "sine.inOut" }, flip)
          .to(steps[i], { opacity: 0, y: -slide, duration: 0.35 }, flip + 0.05)
          .to(root.current, { "--accent": ABOUT.steps[i + 1].accent, duration: 0.7 }, flip + 0.15)
          .fromTo(step, { opacity: 0, y: slide }, { opacity: 1, y: 0, duration: 0.35, immediateRender: false }, flip + 0.6);
        if (still) story.to("[data-badge]", { opacity: 0, duration: 0.45, repeat: 1, yoyo: true, repeatDelay: 0.1 }, flip);
      });
      gsap.utils.toArray<HTMLElement>("[data-fill]").forEach((fill, i) => {
        const from = Math.max(0, i * STRIDE - 0.5);
        const to = Math.min(LENGTH, (i + 1) * STRIDE - 0.5);
        story.from(fill, { scaleX: 0, duration: to - from }, from);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-label="About me section" className={s.about}>
      <div data-scene className={s.stage}>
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
              <div key={id}>
                <span className={s.track}>
                  <span data-fill className={s.fill} />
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
