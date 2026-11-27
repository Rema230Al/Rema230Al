"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { getLenis, scrollToTarget } from "@/lib/scroll";
import { HERO } from "@/data/content";
import StackDrawing from "@/components/ui/StackDrawing";

const frameWidth = () => Math.max(8, Math.min(18, window.innerWidth * 0.012));

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const drawing = useRef<HTMLDivElement>(null);
  const replay = useRef<() => void>(() => {});

  useGSAP(
    (_, contextSafe) => {
      const html = document.documentElement;
      if (prefersReducedNow()) {
        html.classList.add("intro-ready");
        return;
      }

      const lock = (on: boolean) => {
        html.classList.toggle("intro-lock", on);
        if (on) getLenis()?.stop();
        else getLenis()?.start();
      };
      const toCenter = () => {
        const d = drawing.current!;
        return page.current!.clientHeight / 2 - (d.offsetTop + d.offsetHeight / 2);
      };

      let alive = true;
      let tl: gsap.core.Timeline | null = null;

      const build = contextSafe!(() => {
        html.classList.add("intro-ready");
        const q = gsap.utils.selector(root);
        const nav = document.querySelector(".site-nav");
        tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power2.inOut" },
          onStart: () => lock(true),
          onComplete: () => lock(false),
        });

        const faint = q(".stack-labels text, .stack-dims text");
        tl.set(q(".stack-labels text"), { opacity: 1 }, 0);
        tl.fromTo(drawing.current, { y: toCenter, scale: 0.77 }, { y: toCenter, scale: 0.89, duration: 3.2 }, 0);

        q(".stack-group").forEach((g) => {
          const at = Number(g.dataset.at);
          if (g.dataset.mode === "fade") {
            tl!.fromTo(g, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, at);
            return;
          }
          tl!
            .from(g.querySelectorAll("[pathLength]"), { strokeDashoffset: 1, autoAlpha: 0, duration: 1.3 }, at)
            .from(g.querySelectorAll(".stack-dash, .stack-lime"), { autoAlpha: 0, duration: 1.3 }, at)
            .fromTo(g.querySelectorAll("text"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, at + 0.6)
            .from(g.querySelectorAll(".stack-face"), { autoAlpha: 0, duration: 0.6 }, at + 0.8);
        });

        tl.to(drawing.current, { y: 0, scale: 1, duration: 1.1, clearProps: "transform" }, 3.7)
          .to(faint, { opacity: 0.15, duration: 1.1 }, 3.7)
          .fromTo(
            page.current,
            { clipPath: "inset(0px round 0px)" },
            { clipPath: () => `inset(${frameWidth()}px round 22px)`, duration: 0.7, clearProps: "clipPath" },
            4,
          )
          .from([nav, ...q("[data-intro]")].filter(Boolean), { autoAlpha: 0, y: 18, duration: 0.7, stagger: 0.2 }, 4.2);
      });

      const toTop = () => {
        getLenis()?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      };

      const play = contextSafe!(() => {
        tl?.revert();
        build();
        toTop();
        tl!.play();
      });

      replay.current = () => {
        if (tl && !tl.isActive()) play();
      };

      document.fonts.ready.then(() => alive && play());

      return () => {
        alive = false;
        lock(false);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hero" aria-label="Introduction" className="hero">
      <div ref={page} className="hero-page">
        <div className="hero-copy">
          <h1 data-intro className="hero-title">
            {HERO.title[0]}
            <br />
            {HERO.title[1]}
          </h1>
          <p data-intro className="hero-lead">
            {HERO.lead}
          </p>
          <a
            data-intro
            href={HERO.cta.href}
            className="hero-cta"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget(HERO.cta.href, 2.2);
            }}
          >
            {HERO.cta.label} <i aria-hidden>→</i>
          </a>
        </div>
        <div ref={drawing} className="hero-drawing">
          <StackDrawing />
        </div>
        <button data-intro type="button" className="hero-replay" aria-label="Replay intro" onClick={() => replay.current()}>
          ↻
        </button>
      </div>
    </section>
  );
}
