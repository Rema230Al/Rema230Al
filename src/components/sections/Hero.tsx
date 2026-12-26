"use client";

import { useRef, type CSSProperties } from "react";
import { HERO } from "@/data/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { introSeen, markIntroDone } from "@/lib/intro";
import HeroAurora, { type AuroraClock } from "@/components/ui/HeroAurora";
import StarMarks from "@/components/ui/StarMarks";
import s from "./Hero.module.css";

const RUSH = 8;
const PACE = 0.6;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const clock = useRef<AuroraClock>({ time: 1.2, speed: 1 });

  useGSAP(
    () => {
      gsap.to("[data-aurora]", {
        "--fade": "35%",
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 65%", scrub: true },
      });
      if (!prefersReducedNow()) {
        gsap
          .timeline({
            defaults: { ease: "power1.in" },
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 20%", scrub: 0.3 },
          })
          .to("[data-line]", { x: (i) => (i ? 1 : -1) * window.innerWidth * 0.55 }, 0)
          .to("[data-star]", { scale: 0.4, rotation: 72 }, 0);
        gsap
          .timeline({
            repeat: -1,
            repeatDelay: 0.4,
            repeatRefresh: true,
            defaults: { svgOrigin: "0 0" },
            scrollTrigger: { trigger: root.current, toggleActions: "play pause resume pause" },
          })
          .to("[data-star] path", { rotation: "+=72", duration: 1.6, ease: "power3.inOut" })
          .to("[data-star] path", { scale: 0.7, duration: 0.8, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
      }
      if (prefersReducedNow() || introSeen()) {
        markIntroDone();
        return;
      }

      const [first] = gsap.utils.toArray<HTMLElement>("[data-word]");
      const intro = gsap
        .timeline({ paused: true })
        .set(document.querySelector("header"), { visibility: "visible", opacity: 1 }, 0.25)
        .fromTo("[data-mark]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, stagger: 0.03 }, 0.25)
        .fromTo(clock.current, { speed: RUSH }, { speed: 1, duration: 1, ease: "sine.inOut" }, 0.5)
        .from("[data-star]", { x: () => window.innerWidth * 0.42, y: () => -window.innerHeight * 0.46, rotation: 150, duration: 0.8, ease: "power3.out" }, 1)
        .fromTo("[data-star]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 1)
        .fromTo("[data-lockup]", { scale: 0.4 }, { scale: 1, duration: 0.8, ease: "power4.inOut" }, 0.65)
        .fromTo(first, { x: () => (first.parentElement!.offsetWidth - first.offsetWidth) / 2 }, { x: 0, duration: 0.7, ease: "power2.inOut" }, 0.9)
        .call(markIntroDone, [], 1.6);

      const skip = () => intro.progress(1);
      window.addEventListener("pointerdown", skip, { once: true });
      window.addEventListener("keydown", skip, { once: true });
      let mounted = true;
      document.fonts.load(`900 1em ${getComputedStyle(first).fontFamily}`).then(() => {
        if (mounted) intro.timeScale(PACE).play();
      });

      return () => {
        mounted = false;
        window.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skip);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className={s.hero}>
      <div data-aurora className={s.aurora}>
        <HeroAurora clock={clock} className="h-full w-full" />
      </div>
      <div className={s.stage}>
        <StarMarks style={{ top: "calc(var(--nav-height) + 14px)" }} />
        <div data-lockup className={s.lockup}>
          <h1 id="hero-title" className={s.name}>
            <span className="sr-only">{HERO.name.join(" ")}</span>
            {HERO.name.map((word, line) => (
              <span key={word} data-line aria-hidden className={s.line}>
                <span data-word className={s.word}>
                  {[...word].map((letter, i) => (
                    <span key={i} className={s.letter} style={{ "--i": line * HERO.name[0].length + i } as CSSProperties}>
                      {letter}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </h1>
          <svg data-star viewBox="-50 -50 100 100" aria-hidden className={s.star}>
            <path d="M4-49C5-28 6-14 9-10C14-7 30-10 49-12C32-5 15 1 12 6C11 11 21 28 31 45C17 31 5 15 0 14C-5 15-17 28-32 43C-23 27-12 11-11 6C-13 2-31-8-48-15C-30-12-14-7-9-9C-6-13 0-30 4-49Z" />
          </svg>
        </div>
        <StarMarks style={{ bottom: 28 }} />
      </div>
    </section>
  );
}
