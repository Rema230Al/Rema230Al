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
        gsap.to("[data-star] g", {
          scale: 1.16,
          svgOrigin: "0 0",
          duration: 1.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          scrollTrigger: { trigger: root.current, toggleActions: "play pause resume pause" },
        });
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
            <radialGradient id="star-body" gradientUnits="userSpaceOnUse" cx="-7" cy="-9" r="115">
              <stop offset="0.22" stopColor="currentColor" />
              <stop offset="1" stopColor="#05070f" />
            </radialGradient>
            <radialGradient id="star-shine" gradientUnits="userSpaceOnUse" cx="-5" cy="-7" r="20">
              <stop stopColor="#fff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <g>
              {["star-body", "star-shine"].map((fill) => (
                <path key={fill} fill={`url(#${fill})`} d="M5-58C7-37 9-21 14-15C21-10 33-10 46-12C33-3 21 3 18 9C18 18 27 35 37 53C21 40 8 25 1 22C-6 23-15 29-25 38C-21 27-16 17-17 9C-20 1-36-9-54-20C-35-18-20-14-15-16C-9-22-1-39 5-58Z" />
              ))}
            </g>
          </svg>
        </div>
        <StarMarks style={{ bottom: 28 }} />
      </div>
    </section>
  );
}
