"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/scroll";
import { prefersReducedNow } from "@/lib/hooks";
import { signal, when } from "@/lib/intro";

const NAME = "Remas Alsulami";
// bands under the cut, top to bottom
const LAYERS = ["var(--v3-lime)", "var(--v3-coral)", "var(--v3-blue)"];
// stripes of the arc, top to bottom
const STRIPES = ["var(--v3-blue)", "var(--v3-coral)", "var(--v3-lime)"];
const STAGE_W = 1920;
const STAGE_H = 1080;
const NAME_W = 1500; // the name is stretched to this width on the stage
const MAX_WAIT = 4; // seconds the built name may wait for the hero before the page is shown anyway

/** The intro screen. It removes itself from the page once it has played (or been skipped). */
export default function Landing() {
  const [done, setDone] = useState(false);
  return done ? null : <LandingScreen onDone={() => setDone(true)} />;
}

function LandingScreen({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLParagraphElement>(null);
  const layers = useRef<(HTMLParagraphElement | null)[]>([]);
  const stripes = useRef<(SVGPathElement | null)[]>([]);
  const arc = useRef<SVGSVGElement>(null);
  const skip = useRef<() => void>(() => {});

  // Hold the page still and keep keyboard focus out of it while the landing is up.
  // A plain effect, so it runs after SmoothScroll has created Lenis.
  useEffect(() => {
    const html = document.documentElement;
    const behind = [document.getElementById("main"), document.querySelector<HTMLElement>("body > header")];
    html.classList.add("intro-lock");
    getLenis()?.stop();
    behind.forEach((el) => el && (el.inert = true));
    return () => {
      html.classList.remove("intro-lock");
      behind.forEach((el) => el && (el.inert = false));
      getLenis()?.start();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
  }, []);

  useGSAP(
    () => {
      const el = root.current!;
      const word = name.current!;
      const bands = layers.current.filter((n): n is HTMLParagraphElement => !!n);
      const words = [word, ...bands];
      const reduce = prefersReducedNow();
      const p = { cut: 0, s: 0 };
      let alive = true;
      let finished = false;
      let stopWaiting = () => {};

      window.scrollTo(0, 0);

      const fit = () => {
        const w = document.documentElement.clientWidth;
        stage.current!.style.setProperty("--s", String(Math.min(w / STAGE_W, window.innerHeight / STAGE_H)));
        words.forEach((n) => (n.style.transform = `translateX(-50%) scaleX(${NAME_W / (n.offsetWidth || NAME_W)})`));
      };

      // the name is shown down to the cut; under it, three coloured bands
      const drawCut = () => {
        if (!alive) return;
        const h = word.offsetHeight;
        const w = word.offsetWidth;
        const band = h * 0.12;
        const y = h * p.cut;
        if (p.cut <= 0) {
          words.forEach((n) => (n.style.clipPath = "inset(100% 0 0 0)"));
          return;
        }
        const full = p.cut >= 1.2;
        word.style.clipPath = full ? "none" : `polygon(0 0, ${w}px 0, ${w}px ${y}px, 0 ${y}px)`;
        bands.forEach((n, k) => {
          const a = y + k * band;
          const b = a + band;
          n.style.clipPath = full ? "inset(100% 0 0 0)" : `polygon(0 ${a}px, ${w}px ${a}px, ${w}px ${b}px, 0 ${b}px)`;
        });
      };

      // a wide arc rises from below the screen; the landing is cut away beneath it, uncovering the page
      const drawArc = () => {
        if (!alive || !arc.current) return; // reverting on unmount re-renders the tween; nothing left to draw
        const W = window.innerWidth;
        const H = window.innerHeight;
        const base = H + H * 0.28 + 140 - p.s * (H * 1.9);
        const A = H * 0.28;
        const pts: [number, number][] = [];
        for (let i = 0; i <= 40; i++) {
          const u = 2 * (i / 40) - 1;
          pts.push([(i / 40) * W, base - A * (1 - u * u)]);
        }
        const edge = [[0, -10], [W, -10], ...pts.slice().reverse()];
        el.style.clipPath = `polygon(${edge.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
        stripes.current.forEach((path, k) =>
          path?.setAttribute("d", pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y - 17 - (STRIPES.length - 1 - k) * 34}`).join(" ")),
        );
        arc.current!.style.opacity = p.s > 0 && p.s < 1 ? "1" : "0";
      };

      const finish = () => {
        if (finished) return;
        finished = true;
        stopWaiting();
        signal("landingDone");
        onDone();
      };

      const sweep = gsap.timeline({ paused: true, onComplete: finish });
      sweep.to(p, { s: 1, duration: 1, ease: "power2.inOut", onUpdate: drawArc }, 0.6);

      // after the name is built, wait for the hero's 3D (the landing is its loader), but not forever
      let going = false;
      const go = () => {
        if (going) return;
        going = true;
        stopWaiting();
        if (reduce) finish();
        else sweep.play();
      };
      const giveUp = gsap.delayedCall(MAX_WAIT, go).pause();
      const waitForHero = () => {
        giveUp.restart(true);
        const unsub = when("heroReady", go);
        stopWaiting = () => {
          unsub();
          giveUp.kill();
        };
      };

      const build = gsap.timeline({ paused: true, onComplete: waitForHero });
      build
        .to(p, { cut: 1.06, duration: 1.1, ease: "power2.inOut", onUpdate: drawCut }, 0.2)
        .add(() => {
          p.cut = 1.3;
          drawCut();
        });

      skip.current = () => {
        build.kill();
        sweep.kill();
        finish();
      };

      const onResize = () => {
        fit();
        drawCut();
        if (sweep.isActive()) drawArc();
      };
      window.addEventListener("resize", onResize);

      // measure the name in its real font before building it
      document.fonts
        .load(`900 150px ${getComputedStyle(word).fontFamily}`)
        .catch(() => undefined)
        .then(() => {
          if (!alive) return;
          fit();
          if (reduce) {
            // final state right away: the whole name, no sweep
            p.cut = 1.3;
            drawCut();
            waitForHero();
          } else {
            drawCut();
            build.play();
          }
        });

      return () => {
        alive = false;
        stopWaiting();
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: root },
  );

  const hidden: CSSProperties = { clipPath: "inset(100% 0 0 0)" };

  return (
    <div ref={root} className="landing" role="status" aria-label="Loading Remas Alsulami's portfolio">
      <a
        href="#main"
        className="landing-skip"
        onClick={(e) => {
          e.preventDefault();
          skip.current();
        }}
      >
        Skip intro
      </a>
      <div ref={stage} className="landing-stage">
        {LAYERS.map((c, k) => (
          <p
            key={c}
            ref={(n) => {
              layers.current[k] = n;
            }}
            aria-hidden
            className="landing-word"
            style={{ ...hidden, color: c }}
          >
            {NAME}
          </p>
        ))}
        <p ref={name} aria-hidden className="landing-word" style={hidden}>
          {NAME}
        </p>
      </div>
      <svg ref={arc} aria-hidden className="landing-arc">
        {STRIPES.map((c, k) => (
          <path
            key={c}
            ref={(n) => {
              stripes.current[k] = n;
            }}
            fill="none"
            strokeWidth={34}
            style={{ stroke: c }}
          />
        ))}
      </svg>
    </div>
  );
}
