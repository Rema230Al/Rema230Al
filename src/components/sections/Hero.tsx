"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { getLenis } from "@/lib/scroll";
import { loopCenter, loopPath, type Anchor } from "@/lib/loops";
import { BRAND, HERO } from "@/data/content";
import s from "./Hero.module.css";

const wipe = (W: number, H: number): Anchor[] => [
  [-60, H * 0.62, 1, -0.2],
  [W * 0.22, H * 0.5, 1, -0.3, 1],
  [W * 0.5, H * 0.56, 1, 0.2, -1],
  [W * 0.78, H * 0.48, 1, -0.2, 1],
  [W + 60, H * 0.4, 1, -0.3],
];

const frame = (W: number, H: number, narrow: boolean): Anchor[][] =>
  narrow
    ? [
        [
          [-60, H * 0.04, 1, 0.6],
          [W * 0.05, H * 0.17, 0.05, 1, 1],
          [W * 0.04, H * 0.84, -0.05, 1, -1],
          [-50, H * 1.02, -1, 0.4],
        ],
        [
          [W + 60, H * 0.02, -1, 0.5],
          [W * 0.95, H * 0.14, -0.05, 1, -1],
          [W * 0.96, H * 0.86, 0.05, 1, 1],
          [W + 50, H * 1.02, 1, 0.3],
        ],
      ]
    : [
        [
          [-80, H * 0.15, 1, 0.6],
          [W * 0.1, H * 0.42, 0.3, 1, 1],
          [W * 0.06, H * 0.8, -0.4, 1, -1],
          [-60, H * 1.05, -1, 0.4],
        ],
        [
          [W + 80, H * 0.08, -1, 0.5],
          [W * 0.9, H * 0.36, -0.3, 1, -1],
          [W * 0.95, H * 0.7, 0.4, 1, 1],
          [W + 60, H * 0.98, 1, 0.3],
        ],
      ];

const lock = (on: boolean) => {
  document.documentElement.classList.toggle("intro-lock", on);
  if (on) getLenis()?.stop();
  else getLenis()?.start();
};

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const loops = useRef<SVGSVGElement>(null);
  const landing = useRef<HTMLDivElement>(null);
  const wipeSvg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const cover = useRef<HTMLDivElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      const reduce = prefersReducedNow();
      const paths = [line.current!, ...q(`.${s.loop}`)] as SVGPathElement[];
      const drawn = paths.map(() => ({ p: reduce ? 1 : 0 }));
      let lengths: number[] = [];
      const paint = () =>
        paths.forEach((el, i) => {
          el.style.strokeDasharray = `${lengths[i]} ${lengths[i]}`;
          el.style.strokeDashoffset = String(lengths[i] * (1 - drawn[i].p));
        });

      const draw = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        wipeSvg.current!.setAttribute("viewBox", `0 0 ${W} ${H}`);
        line.current!.setAttribute("d", loopPath(wipe(W, H), Math.min(W, H) * 0.11));

        const hw = root.current!.clientWidth;
        const hh = root.current!.clientHeight;
        const narrow = hw <= 760;
        loops.current!.setAttribute("viewBox", `0 0 ${hw} ${hh}`);
        const r = Math.min(hw, hh) * (narrow ? 0.05 : 0.085);
        const sides = frame(hw, hh, narrow);
        sides.forEach((anch, i) => paths[i + 1].setAttribute("d", loopPath(anch, r)));
        const [cx, cy] = loopCenter(sides[0].find((a) => a[4])!, r);
        Object.assign(paths[1].dataset, { cx: String(cx), cy: String(cy) });
        lengths = paths.map((el) => el.getTotalLength());
        paint();
      };
      draw();
      window.addEventListener("resize", draw);
      const stop = () => window.removeEventListener("resize", draw);
      if (reduce) return stop;

      let alive = true;
      const play = contextSafe!(() => {
        if (!alive) return;
        getLenis()?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
        lock(true);
        const nav = document.querySelector(".site-nav");
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .set(nav, { autoAlpha: 0 })
          .to(drawn[0], { p: 1, duration: 1.6, ease: "power2.inOut", onUpdate: paint })
          .to(line.current, { strokeWidth: () => Math.hypot(window.innerWidth, window.innerHeight) * 2, duration: 0.9, ease: "power3.in" })
          .set(wipeSvg.current, { autoAlpha: 0 })
          .set(landing.current, { backgroundColor: "transparent" })
          .set(cover.current, { autoAlpha: 1 })
          .from(q(`.${s.mask} span`), { yPercent: 110, duration: 0.7, stagger: 0.1 })
          .to(cover.current, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "power3.inOut" }, "+=0.5")
          .set(landing.current, { autoAlpha: 0 })
          .call(() => lock(false))
          .addLabel("hero", "-=0.3")
          .to(nav, { autoAlpha: 1, duration: 0.6 }, "hero")
          .to(drawn.slice(1), { p: 1, duration: 1.8, ease: "power2.inOut", stagger: 0.15, onUpdate: paint }, "hero")
          .from(q(`.${s.title}`), { yPercent: 18, opacity: 0, duration: 1 }, "hero+=0.2")
          .from(q(`.${s.sticker}`), { scale: 0, duration: 0.7, ease: "back.out(2.2)", stagger: 0.15 }, "hero+=0.9")
          .from(q(`.${s.lead}`), { opacity: 0, y: 14, duration: 0.7 }, "hero+=1.3");
      });
      document.fonts.ready.then(play);

      return () => {
        alive = false;
        stop();
        lock(false);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hero" aria-label="Introduction" className={s.hero}>
      <svg ref={loops} aria-hidden className={s.loops}>
        <path data-hole className={s.loop} />
        <path className={s.loop} />
      </svg>

      <div className={s.content}>
        <div className={s.headline}>
          <h1 className={s.title}>
            {HERO.title.map((t) => (
              <span key={t}>{t} </span>
            ))}
          </h1>
          <ul className={s.stickers}>
            {HERO.stickers.map((t) => (
              <li key={t} data-sticker className={s.sticker}>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className={s.lead}>{HERO.lead}</p>
      </div>

      <div ref={landing} data-landing aria-hidden className={s.landing}>
        <svg ref={wipeSvg} className={s.wipe}>
          <path ref={line} className={s.line} />
        </svg>
        <div ref={cover} className={s.cover}>
          <p className={s.name}>
            {[BRAND.first, BRAND.last].map((w) => (
              <span key={w} className={s.mask}>
                <span>{w}</span>
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
