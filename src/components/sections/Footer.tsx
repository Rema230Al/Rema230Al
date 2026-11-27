"use client";

import { useId, useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { CONTACT, FOOTER } from "@/data/content";

/*
 * Curtain-reveal footer (from the redesign-v3 reference). It is fixed under the page, a little under
 * one screen tall; a spacer of the same height ends the page, so the content scrolls up off it. While it is
 * uncovered the RA knockout monogram opens from the top down with lime, blue and coral bands under
 * the cut, and a lime ribbon with moving text runs across it.
 */

type Layout = {
  w: number;
  h: number;
  raTop: number; // where RA sits on the stage
  raBox: [number, number]; // RA is as big as fits in this box, keeping its proportions
  tape: (a: number) => string; // the ribbon's path, swaying by a
};

const DESKTOP: Layout = {
  w: 1920,
  h: 1080,
  raTop: 330,
  raBox: [1760, 700],
  tape: (a) => `M -120 ${880 + a} C 420 ${960 - a}, 900 ${760 + a}, 1320 ${720 - a} S 1820 ${600 + a}, 2060 ${560 - a}`,
};
// phones: a portrait stage, so the text stays readable
const MOBILE: Layout = {
  w: 1000,
  h: 1900,
  raTop: 1090,
  raBox: [880, 460],
  tape: (a) => `M -120 ${1700 + a} C 220 ${1780 - a}, 480 ${1620 + a}, 700 ${1580 - a} S 980 ${1500 + a}, 1120 ${1460 - a}`,
};

// RA's colour bands under the cut, top to bottom
const BANDS = ["var(--v3-lime)", "var(--v3-blue)", "var(--v3-coral)"];
const INK = "#26272c";
const SIZE = 0.88; // of the full size: a little shorter than one screen
const TAPE = [
  "Full-Stack Software Engineer",
  "University of Jeddah, Class of 2027",
  "Medixa, Best Project Award",
  "ReceiptVault",
  "Atelier",
  "Backend & OCR",
  "Explore my work",
];
const TAPE_ONCE = TAPE.map((x) => `${x}   ✦   `).join("");

const byLabel = (label: string) => CONTACT.links.find((l) => l.label === label);
const MENU = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];
const ELSEWHERE = [
  { label: "LinkedIn", href: byLabel("LinkedIn")?.href ?? "#" },
  { label: "GitHub", href: byLabel("GitHub")?.href ?? "#" },
  { label: "X", href: "#" }, // no X account in CONTACT yet
  { label: "CV", href: byLabel("Resume")?.href ?? "#" },
];
const isExternal = (href: string) => href.startsWith("http") || href.endsWith(".pdf");

const cl = (x: number) => Math.min(1, Math.max(0, x));
const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/** RA as an SVG: where A overlaps R, the overlap is cut out (painted in the footer's background). */
function Monogram({ id, fill }: { id: string; fill: string }) {
  const text = (ch: string, x: number, color: string) => (
    <text x={x} y={420} fontSize={400} style={{ fill: color }}>
      {ch}
    </text>
  );
  return (
    <svg className="ft-ra-svg">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-50} y={-50} width={1300} height={600}>
          <rect x={-50} y={-50} width={1300} height={600} fill="black" />
          {text("A", 205, "white")}
        </mask>
      </defs>
      {text("R", 0, fill)}
      {text("A", 205, fill)}
      <g mask={`url(#${id})`}>{text("R", 0, "var(--v3-cream)")}</g>
    </svg>
  );
}

export default function Footer() {
  const uid = `ft${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`; // safe inside url(#...)
  const space = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ra = useRef<HTMLDivElement>(null);
  const bands = useRef<(HTMLDivElement | null)[]>([]);
  const tapeSvg = useRef<SVGSVGElement>(null);
  const tapePath = useRef<SVGPathElement>(null);
  const tapeText = useRef<SVGTextPathElement>(null);

  useGSAP(
    () => {
      const footer = root.current!;
      const word = ra.current!;
      const layers = bands.current.filter((n): n is HTMLDivElement => !!n);
      const all = [word, ...layers];
      const mm = gsap.matchMedia();
      const queries = { desktop: "(min-width: 761px)", mobile: "(max-width: 760px)", reduce: "(prefers-reduced-motion: reduce)" };

      mm.add(queries, (ctx) => {
        const { mobile, reduce } = ctx.conditions as { mobile: boolean; reduce: boolean };
        const L = mobile ? MOBILE : DESKTOP;
        let alive = true;

        stage.current!.style.width = `${L.w}px`;
        stage.current!.style.height = `${L.h}px`;
        tapeSvg.current!.setAttribute("viewBox", `0 0 ${L.w} ${L.h}`);
        all.forEach((n) => (n.style.top = `${L.raTop}px`));

        // a little under one screen tall, so everything in it is visible at the very bottom of the page
        const layout = () => {
          const w = document.documentElement.clientWidth;
          const fs = w / L.w;
          const fh = Math.min(window.innerHeight, L.h * fs) * SIZE;
          footer.style.height = `${fh}px`;
          space.current!.style.height = `${fh}px`;
          stage.current!.style.setProperty("--s", String(Math.min(fs, fh / L.h)));
        };
        layout();
        ScrollTrigger.addEventListener("refreshInit", layout);

        // RA's real proportions come from its glyphs, so measure once the font is in
        const fitRA = () => {
          all.forEach((n) => {
            const svg = n.querySelector("svg")!;
            const bb = svg.getBBox();
            if (!bb.width) return;
            svg.setAttribute("viewBox", `${bb.x - 6} ${bb.y - 6} ${bb.width + 12} ${bb.height + 12}`);
            const ar = (bb.width + 12) / (bb.height + 12);
            const rw = Math.min(L.raBox[0], L.raBox[1] * ar);
            svg.setAttribute("width", String(rw));
            svg.setAttribute("height", String(rw / ar));
          });
        };

        // RA is shown down to the cut; under it, three coloured bands; the cut tilts while it moves
        const cutRA = (cut: number, tilt: number) => {
          const h = word.offsetHeight;
          const w = word.offsetWidth;
          const band = h * 0.075;
          const y = h * cut;
          if (cut <= 0) {
            all.forEach((n) => (n.style.clipPath = "inset(100% 0 0 0)"));
            return;
          }
          const full = cut >= 1.2;
          word.style.clipPath = full ? "none" : `polygon(0 0, ${w}px 0, ${w}px ${y - tilt}px, 0 ${y + tilt}px)`;
          layers.forEach((n, k) => {
            const a = y + k * band;
            const b = a + band;
            n.style.clipPath = full
              ? "inset(100% 0 0 0)"
              : `polygon(0 ${a + tilt}px, ${w}px ${a - tilt}px, ${w}px ${b - tilt}px, 0 ${b + tilt}px)`;
          });
        };

        // the ribbon: its text runs along a gently swaying path
        let tapeUnit = 1;
        const drawTape = (t: number) => {
          tapePath.current!.setAttribute("d", L.tape(Math.sin(t * 0.7) * 22));
          tapeText.current!.setAttribute("startOffset", String(-((t * 90) % tapeUnit)));
        };
        const measureTape = () => {
          const probe = document.createElementNS("http://www.w3.org/2000/svg", "text");
          probe.setAttribute("class", "ft-tape-text");
          probe.textContent = TAPE_ONCE;
          tapeSvg.current!.append(probe);
          tapeUnit = probe.getComputedTextLength() || 1;
          probe.remove();
        };

        const state = { p: 0 };
        const apply = () => {
          const e = io(state.p);
          if (e >= 0.999) cutRA(1.3, 0);
          else cutRA(e * 1.24, 18 * (1 - e) * (e > 0 ? 1 : 0));
          tapeSvg.current!.style.transform = `translateY(${(1 - e) * 260}px)`;
          tapeSvg.current!.style.opacity = String(cl(state.p * 3));
        };

        document.fonts
          .load(`900 400px ${getComputedStyle(word).fontFamily}`)
          .catch(() => [])
          .then(() => {
            if (!alive) return;
            fitRA();
            measureTape();
            drawTape(0);
            apply();
          });

        // the footer shows only once the end of the page reaches the screen (the sections above are see-through)
        // (hidden with opacity, not visibility, so its links stay in the tab order; focusing one scrolls it into view)
        const tick = () => drawTape(performance.now() / 1000);
        const show = (on: boolean) => {
          footer.classList.toggle("is-shown", on);
          if (reduce) return;
          if (on) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        };
        ScrollTrigger.create({ trigger: space.current, start: "top bottom", end: "bottom top", onToggle: (self) => show(self.isActive) });

        if (reduce) {
          // final state: RA fully open, the ribbon in place and still
          state.p = 1;
          apply();
        } else {
          // 0 when the footer starts to be uncovered, 1 just before the bottom of the page.
          // A numeric scrub makes the cut follow the scroll a little behind, so the bands stay in view.
          gsap.to(state, {
            p: 1,
            ease: "none",
            onUpdate: apply,
            scrollTrigger: {
              trigger: space.current,
              start: "top bottom",
              end: () => `+=${space.current!.offsetHeight * 0.92}`,
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          });
        }

        const onFocus = () => {
          const bottom = document.documentElement.scrollHeight - window.innerHeight;
          if (window.scrollY >= bottom - 2) return;
          if (reduce) window.scrollTo(0, bottom);
          else scrollToTarget(bottom, 1);
        };
        footer.addEventListener("focusin", onFocus);

        return () => {
          alive = false;
          footer.removeEventListener("focusin", onFocus);
          ScrollTrigger.removeEventListener("refreshInit", layout);
          gsap.ticker.remove(tick);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToTarget(href === "#hero" ? 0 : href, 2.2);
  };

  return (
    <>
      <div ref={space} aria-hidden className="ft-space" />
      <footer ref={root} className="footer">
        <div aria-hidden className="ft-pattern" />
        <div ref={stage} className="ft-stage">
          <div className="ft-top">
            <div className="ft-lead">
              <h2 className="ft-title">
                That’s me,
                <br />
                for now.
              </h2>
              <a className="ft-talk" href="#contact" onClick={go("#contact")}>
                Let’s talk <i aria-hidden>→</i>
              </a>
            </div>
            <nav className="ft-col" aria-label="Footer menu">
              <h3>Menu</h3>
              {MENU.map((m) => (
                <a key={m.label} href={m.href} onClick={go(m.href)}>
                  {m.label}
                </a>
              ))}
            </nav>
            <div className="ft-col">
              <h3>Elsewhere</h3>
              {ELSEWHERE.map((m) => (
                <a key={m.label} href={m.href} {...(isExternal(m.href) && { target: "_blank", rel: "noopener noreferrer" })}>
                  {m.label} <span aria-hidden>↗</span>
                </a>
              ))}
            </div>
            <div className="ft-meta">
              <p>
                Designed and built by Remas.
                <br />
                Jeddah, Saudi Arabia.
              </p>
              <p>{FOOTER}</p>
            </div>
          </div>

          <div aria-hidden className="ft-ra-wrap">
            {BANDS.map((c, k) => (
              <div
                key={c}
                ref={(n) => {
                  bands.current[k] = n;
                }}
                className="ft-ra"
                style={{ clipPath: "inset(100% 0 0 0)" } as CSSProperties}
              >
                <Monogram id={`${uid}-ko-${k}`} fill={c} />
              </div>
            ))}
            <div ref={ra} className="ft-ra" style={{ clipPath: "inset(100% 0 0 0)" }}>
              <Monogram id={`${uid}-ko`} fill={INK} />
            </div>
          </div>

          <svg ref={tapeSvg} aria-hidden className="ft-tape">
            <defs>
              <path ref={tapePath} id={`${uid}-tape`} d="" />
            </defs>
            <use href={`#${uid}-tape`} className="ft-tape-band" />
            <text className="ft-tape-text" dy="12">
              <textPath ref={tapeText} href={`#${uid}-tape`}>
                {TAPE_ONCE.repeat(6)}
              </textPath>
            </text>
          </svg>
        </div>
      </footer>
    </>
  );
}
