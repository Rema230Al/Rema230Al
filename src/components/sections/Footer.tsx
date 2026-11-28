"use client";

import { useId, useRef, type CSSProperties } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { CONTACT, FOOTER } from "@/data/content";

/*
 * Curtain-reveal footer (from the redesign-v3 reference). It is fixed under the page, a little under
 * one screen tall; a spacer of the same height ends the page, so the content scrolls up off it. While it is
 * uncovered the RA knockout monogram opens from the top down with lime, blue and coral bands under
 * the cut.
 */

type Layout = {
  w: number;
  h: number;
  raTop: number; // where RA sits on the stage
  raBox: [number, number]; // RA is as big as fits in this box, keeping its proportions
};

const DESKTOP: Layout = {
  w: 1920,
  h: 1080,
  raTop: 330,
  raBox: [1760, 700],
};
// phones: a portrait stage, so the text stays readable
const MOBILE: Layout = {
  w: 1000,
  h: 1900,
  raTop: 1090,
  raBox: [880, 460],
};

// RA's colour bands under the cut, top to bottom
const BANDS = ["var(--v3-lime)", "var(--v3-blue)", "var(--v3-coral)"];
const INK = "#26272c";
const SIZE = 0.88; // of the full size: a little shorter than one screen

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

        const state = { p: 0 };
        const apply = () => {
          const e = io(state.p);
          if (e >= 0.999) cutRA(1.3, 0);
          else cutRA(e * 1.24, 18 * (1 - e) * (e > 0 ? 1 : 0));
        };

        document.fonts
          .load(`900 400px ${getComputedStyle(word).fontFamily}`)
          .catch(() => [])
          .then(() => {
            if (!alive) return;
            fitRA();
            apply();
          });

        // the footer shows only once the end of the page reaches the screen (the sections above are see-through)
        // (hidden with opacity, not visibility, so its links stay in the tab order; focusing one scrolls it into view)
        const show = (on: boolean) => footer.classList.toggle("is-shown", on);
        ScrollTrigger.create({ trigger: space.current, start: "top bottom", end: "bottom top", onToggle: (self) => show(self.isActive) });

        if (reduce) {
          // final state: RA fully open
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

        </div>
      </footer>
    </>
  );
}
