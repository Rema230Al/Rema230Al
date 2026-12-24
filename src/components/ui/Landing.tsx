"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { getLenis } from "@/lib/scroll";
import { markIntroDone, subscribeLoad } from "@/lib/intro";
import { HERO } from "@/data/content";
import Aurora from "@/components/ui/Aurora";
import Starfield from "@/components/ui/Starfield";

const REVEAL_MS = 2600; // the name reveal always plays out before the landing leaves
const GIVE_UP_MS = 12000; // slow network / no WebGL: let the visitor in anyway
const HOLD_MS = 450; // a beat with the arc fully lit before fading
const LEAVE_MS = 900;
const SEEN_KEY = "intro-seen";

const ARC = "M-20 160 Q500 -40 1020 160";

const letters = (word: string, cls: string) =>
  [...word].map((ch, i) => (
    <span key={i} className={cls} style={{ "--i": i } as CSSProperties}>
      {ch}
    </span>
  ));

type Phase = "intro" | "ready" | "leaving" | "gone";

/**
 * Intro screen shown over the page while the hero's 3D Earth loads underneath.
 * The hero (and the canvas) mount straight away; this only covers them.
 */
export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const clip = useRef<SVGRectElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [srPct, setSrPct] = useState(0);
  const left = useRef(false); // the landing played and left (not skipped because already seen)

  // already seen this session (see the inline script in layout.tsx)
  useEffect(() => {
    if (document.documentElement.classList.contains("intro-seen")) {
      markIntroDone();
      setPhase("gone");
    }
  }, []);

  // lock the page underneath while the landing is up
  const open = phase !== "gone";
  useEffect(() => {
    const html = document.documentElement;
    if (!open || html.classList.contains("intro-seen")) return;
    html.classList.add("intro-lock");
    getLenis()?.stop();
    const others = [...document.body.children].filter((el) => el !== root.current && !el.hasAttribute("inert"));
    others.forEach((el) => el.setAttribute("inert", ""));
    return () => {
      others.forEach((el) => el.removeAttribute("inert"));
      html.classList.remove("intro-lock");
      getLenis()?.start();
    };
  }, [open]);

  // progress: ease the shown value toward the loader's real value; leave once loaded and revealed
  useEffect(() => {
    if (phase !== "intro") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const minMs = reduce ? 0 : REVEAL_MS;
    let target = 0;
    let failed = false;
    let shown = 0;
    let lastSr = -1;
    let raf = 0;

    const unsub = subscribeLoad((l) => {
      target = l.progress;
      failed = l.error;
    });

    const tick = (now: number) => {
      shown = reduce ? target : shown + (target - shown) * 0.08;
      if (target - shown < 0.3) shown = target;
      const n = Math.round(shown);
      clip.current?.setAttribute("width", String((shown / 100) * 1040));
      if (pct.current) pct.current.textContent = String(n);
      const step = Math.floor(n / 25) * 25; // screen readers hear 0/25/50/75/100, not every frame
      if (step !== lastSr) setSrPct((lastSr = step));

      const elapsed = now - start;
      const loaded = shown >= 100;
      if ((loaded && elapsed >= minMs) || ((failed || elapsed >= GIVE_UP_MS) && elapsed >= minMs)) {
        setPhase("ready");
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      unsub();
    };
  }, [phase]);

  const leave = useCallback(() => {
    if (phase === "leaving" || phase === "gone") return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("leaving");
    markIntroDone(); // the hero's entrance plays as the landing fades away

    left.current = true;
    if (reduce) setPhase("gone");
    else window.setTimeout(() => setPhase("gone"), LEAVE_MS + 50);
  }, [phase]);

  // no Enter button: once ready, the landing fades out by itself
  useEffect(() => {
    if (phase !== "ready") return;
    const t = window.setTimeout(leave, HOLD_MS);
    return () => window.clearTimeout(t);
  }, [phase, leave]);

  // after leaving (and after the lock effect has removed `inert`), hand focus to the hero
  useEffect(() => {
    if (phase !== "gone" || !left.current) return;
    const hero = document.getElementById("hero");
    if (!hero) return;
    if (!hero.hasAttribute("tabindex")) hero.setAttribute("tabindex", "-1");
    hero.focus({ preventScroll: true });
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      ref={root}
      className={`landing ${phase === "leaving" ? "is-leaving" : ""}`}
      data-phase={phase}
      role="region"
      aria-label="Intro"
    >
      <Aurora />
      <Starfield />

      <div className="landing-bar">
        <span aria-hidden className="font-display text-[15px] font-semibold tracking-[0.32em]">
          RN
        </span>
        <button type="button" onClick={leave} className="landing-skip link-underline label !text-ink/75 hover:!text-ink">
          Skip intro
        </button>
      </div>

      <div className="landing-center">
        <p className="landing-greet label">{HERO.welcome}</p>
        <h1 className="landing-name">
          <span className="sr-only">Remas Alsulami</span>
          <span aria-hidden className="ln-word ln-remas">
            {letters("REMAS", "ln-ch")}
          </span>
          <span aria-hidden className="ln-word ln-als">
            {letters("ALSULAMI", "ln-ch")}
          </span>
        </h1>
        <p className="landing-role font-mono uppercase">{HERO.role}</p>
      </div>

      <div className="landing-horizon">
        <svg aria-hidden viewBox="0 0 1000 160" preserveAspectRatio="none" className="landing-arc">
          <defs>
            <linearGradient id="ln-grad" gradientUnits="userSpaceOnUse" x1="-20" y1="0" x2="1020" y2="0">
              <stop offset="0" stopColor="#5a86ff" />
              <stop offset="0.5" stopColor="#a8f0f5" />
              <stop offset="1" stopColor="#5a86ff" />
            </linearGradient>
            {/* the solid arc is revealed left to right; a clip (not a dash) keeps the stroke even on narrow screens */}
            <clipPath id="ln-clip">
              <rect ref={clip} x="-20" y="-60" width="0" height="260" />
            </clipPath>
          </defs>
          <path d={ARC} className="ln-track" vectorEffect="non-scaling-stroke" />
          <g clipPath="url(#ln-clip)">
            <path d={ARC} className="ln-line-glow" stroke="url(#ln-grad)" vectorEffect="non-scaling-stroke" />
            <path d={ARC} className="ln-line" stroke="url(#ln-grad)" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        <div role="status" aria-live="polite" className={`landing-status label ${phase !== "intro" ? "is-hidden" : ""}`}>
          <span aria-hidden>
            <span ref={pct} className="text-ink/85">
              0
            </span>
            % loading the 3D Earth
          </span>
          <span className="sr-only">{phase === "intro" ? `${srPct}% loading the 3D Earth` : "Ready"}</span>
        </div>

      </div>
    </div>
  );
}
