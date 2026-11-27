"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { signal, when } from "@/lib/intro";
import { createHeroScene } from "@/components/three/particleHero";

// the fourth particle colour (a light grey) is the only hero colour outside the palette
const PEARL = "#e9e9ec";

// reduced motion: no morphing or flying, each chapter shows as a still (progress at the chapter's middle)
const STILLS: [number, number][] = [
  [0.2, 0.06],
  [0.44, 0.315],
  [0.66, 0.545],
  [Infinity, 0.76],
];
const still = (p: number) => STILLS.find(([until]) => p < until)![1];

/**
 * The particle hero: a pinned full-screen canvas over 520vh of scroll. Scroll progress comes from a
 * scrubbed ScrollTrigger; the canvas only renders while the hero is on screen.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const css = getComputedStyle(document.documentElement);
      const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
      const reduce = prefersReducedNow();

      const scene = createHeroScene({
        container: stage.current!,
        chapters: gsap.utils.toArray<HTMLElement>(".hero-chap", section),
        fade: fade.current!,
        reduce,
        colors: {
          bg: v("--v3-bg", "#26272c"),
          line: v("--v3-ink", "#f1f1f3"),
          label: v("--v3-ink", "#f1f1f3"),
          particles: [v("--v3-lime", "#d4f25c"), PEARL, v("--v3-blue", "#7aa2ff"), v("--v3-coral", "#ff8b6b")],
          ink: v("--v3-ink", "#f1f1f3"),
        },
        fonts: {
          display: v("--font-anybody", "sans-serif"),
          text: v("--font-inter-tight", "sans-serif"),
          mono: v("--font-jetbrains", "monospace"),
        },
      });

      // scroll progress: the section pins for 420% of the screen height (100vh + 420vh = 520vh)
      const state = { p: 0 };
      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "+=420%", pin: true, scrub: true },
      });

      // render on GSAP's ticker, only while the hero (its pin spacer) is on screen
      let ready = false;
      let introStarted = false;
      let lastKey = "";
      const tick = () => {
        if (!ready) return;
        const p = reduce ? still(state.p) : state.p;
        if (reduce) {
          // nothing moves over time: draw only when something changed
          const key = `${p}|${introStarted}|${section.clientWidth}x${section.clientHeight}`;
          if (key === lastKey) return;
          lastKey = key;
        }
        scene.render(p, performance.now());
      };
      let running = false;
      const run = (on: boolean) => {
        if (on === running) return;
        running = on;
        if (on) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      };
      const spacer = section.parentElement?.classList.contains("pin-spacer") ? section.parentElement : section;
      const io = new IntersectionObserver(([e]) => run(e.isIntersecting));
      io.observe(spacer);

      // the particles gather into the name once the landing has gone
      const stopIntro = when("landingDone", () => {
        introStarted = true;
        scene.startIntro(performance.now());
      });

      let alive = true;
      scene.ready.then(() => {
        if (!alive) return;
        ready = true;
        scene.render(reduce ? still(state.p) : state.p, performance.now());
        signal("heroReady"); // the landing can uncover the page now
      });

      return () => {
        alive = false;
        stopIntro();
        io.disconnect();
        run(false);
        scene.dispose();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hero" aria-label="Introduction" className="hero">
      <div ref={stage} aria-hidden className="absolute inset-0" />

      <div className="hero-chap hero-c1">
        <h1 className="sr-only">Remas Alsulami</h1>
        <h2>
          <em>Software</em>
          <br />
          engineer
        </h2>
        <p className="hero-sub">Full-stack developer from Jeddah, building products from the database to the last pixel.</p>
      </div>
      <div className="hero-chap hero-c2">
        <span className="hero-tag">What I build</span>
        <h2>
          Code <em>that</em>
          <br />
          ships
        </h2>
        <p className="hero-sub">
          Medixa won Best Project Award. ReceiptVault and Atelier are next, with backend and OCR work behind them.
        </p>
      </div>
      <div className="hero-chap hero-c3">
        <span className="hero-tag">Full-stack</span>
        <h2>
          From the
          <br />
          database <em>to</em>
          <br />
          the interface
        </h2>
        <p className="hero-sub">Frontend, backend and the data underneath, designed to work as one.</p>
      </div>
      <div className="hero-chap hero-c4">
        <h2>
          <em>The important thing is</em>
          <br />
          not to stop questioning
        </h2>
        <p className="hero-sub">Keep scrolling to meet me.</p>
      </div>

      <span aria-hidden className="hero-hint">
        Scroll
      </span>
      <div ref={fade} aria-hidden className="hero-fade" />
    </section>
  );
}
