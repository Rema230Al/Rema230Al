"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CONTACT } from "@/data/content";
import { loopPath, type Anchor } from "@/lib/loops";
import { MEDIA } from "@/lib/media";

/*
 * "Find me online": a thick lime line draws itself as you scroll. It passes through each icon steeply,
 * swings across the empty side between items and makes one loop in each gap; each item pops in when
 * the line reaches it. Ported from the redesign-v3 reference (ANCH + buildPath).
 */

type Layout = { w: number; h: number; r: number; anch: Anchor[]; items: number[] };

// desktop: the reference's stage and anchors, unchanged
const DESKTOP: Layout = {
  w: 1920,
  h: 2600,
  r: 92,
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

// Keep the path vertical beside each label, then cross in the gap below its pill.
const MOBILE: Layout = {
  w: 1000,
  h: 3300,
  r: 29,
  anch: [
    [1080, 470, -800, 300],
    [80, 700, 0, 1], // LinkedIn
    [80, 832, 0, 1, 1],
    [80, 960, 0, 1],
    [500, 1045, 1, 0],
    [920, 1130, 0, 1],
    [920, 1260, 0, 1], // CV
    [920, 1392, 0, 1, -1],
    [920, 1520, 0, 1],
    [500, 1605, -1, 0],
    [80, 1690, 0, 1],
    [80, 1820, 0, 1], // GitHub
    [80, 1952, 0, 1, 1],
    [80, 2080, 0, 1],
    [500, 2165, 1, 0],
    [920, 2250, 0, 1],
    [920, 2380, 0, 1], // X
    [920, 2512, 0, 1, -1],
    [920, 2640, 0, 1],
    [500, 2725, -1, 0],
    [80, 2810, 0, 1],
    [80, 2940, 0, 1], // Email
    [80, 3300, 0, 1],
  ],
  items: [1, 6, 11, 16, 21],
};

/* ---------- the five items: links and text from CONTACT (content.ts) ---------- */
const byLabel = (label: string) => CONTACT.links.find((l) => l.label === label);
const linkedin = byLabel("LinkedIn");
const resume = byLabel("Resume");
const github = byLabel("GitHub");
const email = byLabel("Email");
const x = byLabel("X");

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
    before: "Follow",
    after: "on X",
    label: "Follow me on X",
    href: x?.href ?? "#",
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
      const queries = { ...MEDIA, reduce: "(prefers-reduced-motion: reduce)" };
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

        const d = loopPath(L.anch, L.r);
        trace.current!.setAttribute("d", d);
        drawn.current!.setAttribute("d", d);
        const path = drawn.current!;
        const LEN = path.getTotalLength();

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
        const head = { distance: 0 };
        const draw = () => {
          const len = head.distance;
          path.style.strokeDashoffset = `${LEN - len}`;
          const p = path.getPointAtLength(len);
          tip.current!.setAttribute("cx", String(p.x));
          tip.current!.setAttribute("cy", String(p.y));
          tip.current!.style.opacity = len > 4 && len < LEN - 4 ? "1" : "0";
          items.forEach((it, i) => it.classList.toggle("is-on", len >= at[i] - 20));
        };
        draw();

        // Each icon marks a scroll checkpoint. Follow arc length between checkpoints
        // so upward turns and crossings still take their full share of scroll time.
        const firstY = L.anch[0][1];
        const lastY = L.anch[L.anch.length - 1][1];
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: () => `top+=${section.offsetHeight * firstY / L.h} 62%`,
            end: () => `clamp(top+=${section.offsetHeight * lastY / L.h} 62%)`,
            scrub: 0.35,
            // Refresh can render the timeline silently when switching breakpoints.
            // Sync the SVG immediately instead of leaving the old tip on screen.
            onRefresh: (trigger) => {
              trigger.getTween()?.progress(1);
              trigger.animation?.totalProgress(trigger.progress, true);
              draw();
            },
          },
          onUpdate: draw,
        });
        let previousY = firstY;
        L.items.forEach((anchor, i) => {
          const y = L.anch[anchor][1];
          timeline.to(head, { distance: at[i], duration: y - previousY });
          previousY = y;
        });
        timeline.to(head, { distance: LEN, duration: lastY - previousY });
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
              <span aria-hidden className="ct-pill">
                {it.pill}
              </span>
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
