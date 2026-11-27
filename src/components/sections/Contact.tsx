"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CONTACT } from "@/data/content";

/*
 * "Find me online": a thick lime line draws itself as you scroll. It passes through each icon steeply,
 * swings across the empty side between items and makes one loop in each gap; each item pops in when
 * the line reaches it. Ported from the redesign-v3 reference (ANCH + buildPath).
 */

// [x, y, tangent x, tangent y, loop?]  (loop: 1 = loop to the right of travel, -1 = to the left)
type Anchor = [number, number, number, number, (1 | -1)?];
type Layout = { w: number; h: number; anch: Anchor[]; items: number[] };

// desktop: the reference's stage and anchors, unchanged
const DESKTOP: Layout = {
  w: 1920,
  h: 2600,
  anch: [
    [2000, 470, -900, 160],
    [1180, 640, 220, 760], // LinkedIn
    [1600, 930, -420, 320, 1], // swing right, loop, head back
    [620, 1080, -220, 760], // CV
    [300, 1370, 420, 320, -1], // swing left, loop
    [1240, 1520, 220, 760], // GitHub
    [1620, 1810, -420, 320, 1], // loop
    [700, 1960, -220, 760], // X
    [320, 2240, 420, 320, -1], // loop
    [1180, 2380, 220, 760], // Email
    [2040, 2560, 900, 120],
  ],
  items: [1, 3, 5, 7, 9],
};

// phones: a narrow stage so the words stay readable; the line runs down the left with a loop in each gap
const MOBILE: Layout = {
  w: 1000,
  h: 3300,
  anch: [
    [1080, 470, -800, 300],
    [200, 700, -60, 760], // LinkedIn
    [210, 980, 0, 760, 1],
    [200, 1260, 0, 760], // CV
    [210, 1540, 0, 760, 1],
    [200, 1820, 0, 760], // GitHub
    [210, 2100, 0, 760, 1],
    [200, 2380, 0, 760], // X
    [210, 2660, 0, 760, 1],
    [200, 2940, 0, 760], // Email
    [200, 3300, 0, 760],
  ],
  items: [1, 3, 5, 7, 9],
};

function buildPath(anch: Anchor[]) {
  const pts: [number, number][] = [];
  const herm = (p0: number[], m0: number[], p1: number[], m1: number[], t: number): [number, number] => {
    const t2 = t * t;
    const t3 = t2 * t;
    const a = 2 * t3 - 3 * t2 + 1;
    const b = t3 - 2 * t2 + t;
    const c = -2 * t3 + 3 * t2;
    const d = t3 - t2;
    return [a * p0[0] + b * m0[0] + c * p1[0] + d * m1[0], a * p0[1] + b * m0[1] + c * p1[1] + d * m1[1]];
  };
  for (let i = 0; i < anch.length - 1; i++) {
    const A = anch[i];
    const B = anch[i + 1];
    const k = Math.hypot(B[0] - A[0], B[1] - A[1]) * 1.15;
    const na = Math.hypot(A[2], A[3]);
    const nb = Math.hypot(B[2], B[3]);
    const m0 = [(A[2] / na) * k, (A[3] / na) * k];
    const m1 = [(B[2] / nb) * k, (B[3] / nb) * k];
    for (let j = 0; j < 80; j++) pts.push(herm([A[0], A[1]], m0, [B[0], B[1]], m1, j / 80));
    const side = B[4];
    if (side) {
      // a full circle that leaves and rejoins the line in the same direction
      const r = 92;
      const dx = B[2] / nb;
      const dy = B[3] / nb;
      const cx = B[0] - dy * side * r;
      const cy = B[1] + dx * side * r;
      const a0 = Math.atan2(B[1] - cy, B[0] - cx);
      for (let j = 0; j < 60; j++) {
        const a = a0 + side * (j / 60) * Math.PI * 2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    }
  }
  const last = anch[anch.length - 1];
  pts.push([last[0], last[1]]);
  return "M " + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ");
}

/* ---------- the five items: links and text from CONTACT (content.ts) ---------- */
const byLabel = (label: string) => CONTACT.links.find((l) => l.label === label);
const linkedin = byLabel("LinkedIn");
const resume = byLabel("Resume");
const github = byLabel("GitHub");
const email = byLabel("Email");

type Item = {
  before: string; // words left of the icon
  after: string; // words right of it
  label: string;
  href: string;
  pill: ReactNode;
  color: string;
  icon: ReactNode;
};

const ITEMS: Item[] = [
  {
    before: "Connect",
    after: "on LinkedIn",
    label: "Connect on LinkedIn",
    href: linkedin?.href ?? "#",
    pill: linkedin?.value,
    color: "var(--v3-coral)",
    icon: (
      <>
        <rect x="8" y="20" width="48" height="34" rx="6" />
        <path d="M24 20v-6a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6M8 34h48" />
      </>
    ),
  },
  {
    before: "Download",
    after: "my CV",
    label: "Download my CV",
    href: resume?.href ?? "#",
    pill: resume?.value,
    color: "var(--v3-lime)",
    icon: (
      <>
        <path d="M16 6h22l12 12v40H16z" />
        <path d="M38 6v12h12M24 32h18M24 42h18" />
      </>
    ),
  },
  {
    before: "My code",
    after: "on GitHub",
    label: "My code on GitHub",
    href: github?.href ?? "#",
    pill: github?.value,
    color: "var(--v3-blue)",
    icon: <path d="M22 20 10 32l12 12M42 20l12 12-12 12M36 14 28 50" />,
  },
  {
    // no X account in CONTACT yet: the link stays "#" until there is one
    before: "Follow",
    after: "on X",
    label: "Follow me on X",
    href: "#",
    pill: "Notes on what I’m building and learning.",
    color: "var(--v3-coral)",
    icon: (
      <>
        <circle cx="32" cy="32" r="10" />
        <path d="M42 32v4a7 7 0 0 0 14 0v-4a24 24 0 1 0-9 18.7" />
      </>
    ),
  },
  {
    before: "Say",
    after: "hello",
    label: "Send me an email",
    href: email?.href ?? "#",
    pill: (
      <>
        {email?.value}
        {email?.sub && <span className="ct-pill-sub">{email.sub}</span>}
      </>
    ),
    color: "var(--v3-lime)",
    icon: (
      <>
        <rect x="8" y="14" width="48" height="36" rx="6" />
        <path d="m10 18 22 17 22-17" />
      </>
    ),
  },
];

const isExternal = (href: string) => href.startsWith("http") || href.endsWith(".pdf");

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const trace = useRef<SVGPathElement>(null);
  const drawn = useRef<SVGPathElement>(null);
  const tip = useRef<SVGCircleElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const items = gsap.utils.toArray<HTMLElement>(".ct-item", section);
      const mm = gsap.matchMedia();

      // a handler only runs while one of its queries matches, so desktop needs its own
      const queries = { desktop: "(min-width: 761px)", mobile: "(max-width: 760px)", reduce: "(prefers-reduced-motion: reduce)" };
      mm.add(queries, (ctx) => {
        const { mobile, reduce } = ctx.conditions as { mobile: boolean; reduce: boolean };
        const L = mobile ? MOBILE : DESKTOP;

        // the stage is drawn at L.w × L.h and scaled to the section's width
        const fit = () => {
          const s = section.offsetWidth / L.w;
          stage.current!.style.setProperty("--s", String(s));
          section.style.height = `${L.h * s}px`;
        };
        stage.current!.style.width = `${L.w}px`;
        stage.current!.style.height = `${L.h}px`;
        svg.current!.setAttribute("viewBox", `0 0 ${L.w} ${L.h}`);
        fit();

        const d = buildPath(L.anch);
        trace.current!.setAttribute("d", d);
        drawn.current!.setAttribute("d", d);
        const path = drawn.current!;
        const LEN = path.getTotalLength();

        // for each length along the line, the lowest point reached so far: the head follows the scroll down
        const LUT: [number, number][] = [];
        let ymax = -1e9;
        for (let i = 0; i <= 600; i++) {
          const l = (i / 600) * LEN;
          ymax = Math.max(ymax, path.getPointAtLength(l).y);
          LUT.push([l, ymax]);
        }

        // place the items on their anchors and find how far along the line each one sits
        const at = items.map((it, i) => {
          const [x, y] = L.anch[L.items[i]];
          it.style.left = `${x}px`;
          it.style.top = `${y}px`;
          let best = 0;
          let bd = Infinity;
          for (let l = 0; l <= LEN; l += 6) {
            const p = path.getPointAtLength(l);
            const dd = (p.x - x) ** 2 + (p.y - y) ** 2;
            if (dd < bd) {
              bd = dd;
              best = l;
            }
          }
          return best;
        });

        // resize the section before ScrollTrigger measures anything (it changes every trigger below it)
        ScrollTrigger.addEventListener("refreshInit", fit);
        const stopFit = () => ScrollTrigger.removeEventListener("refreshInit", fit);

        if (reduce) {
          // final state: the whole line, every item shown
          path.style.strokeDasharray = "none";
          path.style.strokeDashoffset = "0";
          tip.current!.style.opacity = "0";
          items.forEach((it) => it.classList.add("is-on"));
          return stopFit;
        }

        path.style.strokeDasharray = `${LEN} ${LEN}`;
        const head = { y: 0 };
        const draw = () => {
          let len = 0;
          for (const [l, y] of LUT) {
            len = l;
            if (y >= head.y) break;
          }
          if (head.y < LUT[0][1]) len = 0; // still above the start
          len = Math.min(LEN, Math.max(0, len));
          path.style.strokeDashoffset = `${LEN - len}`;
          const p = path.getPointAtLength(Math.max(1, len));
          tip.current!.setAttribute("cx", String(p.x));
          tip.current!.setAttribute("cy", String(p.y));
          tip.current!.style.opacity = len > 4 && len < LEN - 4 ? "1" : "0";
          items.forEach((it, i) => it.classList.toggle("is-on", len >= at[i] - 20));
        };
        draw();

        // the head sits on the 62% line of the screen: 0 when the section's top reaches it, L.h at its bottom
        gsap.to(head, {
          y: L.h,
          ease: "none",
          onUpdate: draw,
          scrollTrigger: {
            trigger: section,
            start: "top 62%",
            end: "clamp(bottom 62%)", // reach the end even if the page stops scrolling first
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        return stopFit;
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" aria-labelledby="contact-title" className="contact">
      <div ref={stage} className="ct-stage">
        <div className="ct-head">
          <small>Contact</small>
          <h2 id="contact-title">
            Find me
            <br />
            online
          </h2>
        </div>
        <svg ref={svg} aria-hidden className="ct-svg">
          <path ref={trace} className="ct-trace" />
          <path ref={drawn} className="ct-drawn" />
          <circle ref={tip} className="ct-tip" r="22" />
        </svg>
        {ITEMS.map((it, i) => (
          <div key={it.label} className={`ct-item ${i % 2 ? "is-left" : ""}`} style={{ "--k": it.color } as CSSProperties}>
            <a href={it.href} aria-label={it.label} {...(isExternal(it.href) && { target: "_blank", rel: "noopener noreferrer" })}>
              <span aria-hidden className="ct-lw">
                {it.before}
              </span>
              <span aria-hidden className="ct-ic">
                <svg viewBox="0 0 64 64">{it.icon}</svg>
              </span>
              <span aria-hidden className="ct-rw">
                {it.after}
              </span>
            </a>
            <p className="ct-pill">{it.pill}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
