"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { HERO } from "@/data/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { introSeen, markIntroDone } from "@/lib/intro";
import { scrollToTarget } from "@/lib/scroll";
import HeroAurora, { type AuroraClock } from "@/components/ui/HeroAurora";
import Planet from "@/components/ui/Planet";
import StarMarks from "@/components/ui/StarMarks";
import s from "./Hero.module.css";

const RUSH = 8;
const PACE = 0.6;

const toProjects = (e: MouseEvent) => {
  e.preventDefault();
  scrollToTarget("#projects", 2.4);
};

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
          .to("[data-planet]", { scale: 0.4 }, 0)
          .to("[data-star]", { scale: 0, duration: 0.12, ease: "none" }, 0);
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
        .from("[data-planet]", { y: () => -window.innerHeight * 1.1, rotation: -12, duration: 0.8, ease: "power4.out" }, 0.4)
        .from("[data-star]", { x: () => window.innerWidth * 0.42, y: () => -window.innerHeight * 0.46, rotation: 150, duration: 0.6, ease: "power2.out" }, 0.4)
        .fromTo("[data-planet], [data-star]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07 }, 0.4)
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
            <path d="M4-49C8-30 13-20 19-16C27-12 38-13 49-12C40-3 27 4 24 12C22 20 28 33 31 45C18 40 9 29 1 28C-8 28-19 39-32 43C-28 30-20 19-22 10C-25 2-39-5-48-15C-35-15-24-13-17-18C-10-23-3-36 4-49Z" />
          </svg>
          <a data-planet href="#projects" aria-label="See my projects" className={s.planet} onClick={toProjects}>
            <Planet className={s.globe} />
          </a>
        </div>
        <StarMarks style={{ bottom: 28 }} />
      </div>
    </section>
  );
}
