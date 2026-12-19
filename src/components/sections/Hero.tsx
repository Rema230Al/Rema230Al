"use client";

import PencilSplash, { setupPencilPreview } from "./PencilSplash";
import { Presenter } from "./Character";
import SplashSamples, { walkColors } from "./SplashSamples";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { getLenis } from "@/lib/scroll";
import { loopCenter, loopPath, type Anchor } from "@/lib/loops";
import { isMobileScreen } from "@/lib/media";
import { sheetLines } from "@/lib/sheet";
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
          [W + 40, H * 0.22, -1, -0.3],
          [W * 0.84, H * 0.11, -0.5, -1, 1],
          [W * 0.6, -40, -0.3, -1],
        ],
        [
          [-40, H * 0.78, 1, 0.3],
          [W * 0.16, H * 0.9, 0.5, 1, 1],
          [W * 0.4, H + 40, 0.3, 1],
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

const trace = (el: SVGPathElement, len: number, p: number) => {
  el.style.strokeDasharray = `${len} ${len}`;
  el.style.strokeDashoffset = String(len * (1 - p));
};

const lock = (on: boolean) => {
  document.documentElement.classList.toggle("intro-lock", on);
  if (on) getLenis()?.stop();
  else getLenis()?.start();
};

export default function Hero() {
  const [sample, setSample] = useState({ choice: 0, run: 0 });
  const revealHero = useRef<() => void>(() => {});
  const root = useRef<HTMLElement>(null);
  const loops = useRef<SVGSVGElement>(null);
  const landing = useRef<HTMLDivElement>(null);
  const wipeSvg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const sheet = useRef<SVGSVGElement>(null);
  const samples = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLParagraphElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const q = gsap.utils.selector(root);
      const reduce = prefersReducedNow();
      const panel = samples.current!;
      const character = root.current!.querySelector<SVGSVGElement>(".mascot-hero")!;
      const gesture = character.querySelector<SVGGElement>("[data-gesture]")!;
      const buttons = Array.from(panel.querySelectorAll("button"));
      const preview = new URLSearchParams(window.location.search).get("motion") === "1";
      const animations: Animation[] = [];
      const enter = (index: number) => {
        buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(index === i)));
        animations.splice(0).forEach(animation => animation.cancel());
        const entrances: Keyframe[][] = [
          [
            { transform: "translateY(105%)" },
            { transform: "translateY(52%) rotate(-6deg)", offset: 0.33 },
            { transform: "translateY(52%) rotate(-6deg)", offset: 0.49 },
            { transform: "translateY(-2%) rotate(2deg)", offset: 0.83 },
            { transform: "none" },
          ],
          [
            { transform: "translateX(115%) rotate(18deg)", transformOrigin: "bottom right" },
            { transform: "translateX(-3%) rotate(-4deg)", transformOrigin: "bottom right", offset: 0.68 },
            { transform: "none", transformOrigin: "bottom right" },
          ],
          [
            { clipPath: "circle(0% at 64% 35%)" },
            { clipPath: "circle(22% at 64% 35%)", offset: 0.32 },
            { clipPath: "circle(22% at 64% 35%)", offset: 0.48 },
            { clipPath: "circle(100% at 64% 35%)" },
          ],
        ];
        animations.push(character.animate(entrances[index], { duration: 1550, easing: "ease-in-out" }));
        animations.push(gesture.animate(
          { transform: ["rotate(0deg)", "rotate(16deg)", "rotate(-4deg)", "rotate(9deg)", "rotate(0deg)"] },
          { delay: 1140, duration: 950, easing: "ease-in-out" },
        ));
      };
      const replay = (event: MouseEvent) => enter(buttons.indexOf(event.currentTarget as HTMLButtonElement));
      if (preview && !reduce) buttons.forEach(button => button.addEventListener("click", replay));
      const pencilPreview = new URLSearchParams(location.search).get("splash") === "9" && !reduce;
      let disposePencil: (() => void) | undefined;
      const paths = [line.current!, ...q(`.${s.loop}`)] as SVGPathElement[];
      const drawn = paths.map(() => ({ p: reduce ? 1 : 0 }));
      let lengths: number[] = [];
      const paint = () => paths.forEach((el, i) => trace(el, lengths[i], drawn[i].p));

      const ink = { frame: [] as { p: number }[], marks: [] as { p: number }[] };
      let drafted: { el: SVGPathElement; prog: { p: number } }[] = [];
      const paintSheet = () => drafted.forEach(({ el, prog }) => trace(el, el.getTotalLength(), prog.p));
      const drawSheet = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        const box = name.current!.getBoundingClientRect();
        const lift = Number(gsap.getProperty(name.current, "y"));
        const lines = sheetLines(W, H, new DOMRect(box.x, box.y - lift, box.width, box.height), isMobileScreen());
        drafted = (["frame", "marks"] as const).flatMap((k) =>
          lines[k].map(({ d, w }, i) => {
            const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
            el.setAttribute("d", d);
            el.setAttribute("stroke-width", String(w));
            return { el, prog: (ink[k][i] ??= { p: ink[k][0]?.p ?? (reduce ? 1 : 0) }) };
          }),
        );
        sheet.current!.setAttribute("viewBox", `0 0 ${W} ${H}`);
        sheet.current!.replaceChildren(...drafted.map(({ el }) => el));
        paintSheet();
      };

      const draw = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        wipeSvg.current!.setAttribute("viewBox", `0 0 ${W} ${H}`);
        line.current!.setAttribute("d", loopPath(wipe(W, H), Math.min(W, H) * 0.11));

        const hw = root.current!.clientWidth;
        const hh = root.current!.clientHeight;
        const narrow = isMobileScreen();
        loops.current!.setAttribute("viewBox", `0 0 ${hw} ${hh}`);
        const r = Math.min(hw, hh) * (narrow ? 0.075 : 0.085);
        const sides = frame(hw, hh, narrow && !pencilPreview);
        if (pencilPreview) {
          // Let the pencil touch down on screen and keep both loops inside the frame.
          sides[0][0][0] = 4;
          sides[0][1][0] = Math.max(hw * 0.1, 2 * r + 8);
        }
        sides.forEach((anch, i) => paths[i + 1].setAttribute("d", loopPath(anch, r)));
        const [cx, cy] = loopCenter(sides[0].find((a) => a[4])!, r);
        Object.assign(paths[1].dataset, { cx: String(cx), cy: String(cy) });
        lengths = paths.map((el) => el.getTotalLength());
        paint();
        drawSheet();
      };
      draw();
      window.addEventListener("resize", draw);
      const stop = () => window.removeEventListener("resize", draw);

      let alive = true;
      const play = contextSafe!(() => {
        if (!alive) return;
        getLenis()?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
        lock(true);
        drawSheet();
        const nav = document.querySelector(".site-nav");
        if (reduce) {
          gsap
            .timeline()
            .set(nav, { autoAlpha: 0 })
            .to(landing.current, { autoAlpha: 0, duration: 0.25 }, 0.45)
            .set(nav, { autoAlpha: 1 })
            .call(() => lock(false));
          return;
        }
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .set(nav, { autoAlpha: 0 })
          .to(drawn[0], { p: 1, duration: 1.6, ease: "power2.inOut", onUpdate: paint })
          .to(line.current, { strokeWidth: () => Math.hypot(window.innerWidth, window.innerHeight) * 2, duration: 0.9, ease: "power3.in" })
          .set(wipeSvg.current, { autoAlpha: 0 })
          .set(landing.current, { backgroundColor: "transparent" })
          .set(cover.current, { autoAlpha: 1 })
          .addLabel("sheet")
          .to(ink.frame, { p: 1, duration: 1, ease: "power2.inOut", stagger: 0.015, onUpdate: paintSheet }, "sheet")
          .to(ink.marks, { p: 1, duration: 0.5, ease: "power2.inOut", onUpdate: paintSheet }, "sheet+=0.8")
          .fromTo(name.current, { clipPath: "inset(0 0 100% 0)", y: 12 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.7, ease: "expo.out" }, "sheet+=0.9")
          .fromTo(cover.current, { clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 100% 0)", duration: 0.5, ease: "power2.inOut" }, "+=0.1")
          .set(landing.current, { autoAlpha: 0 })
          .call(() => lock(false))
          .addLabel("hero", "-=0.3")
          .to(nav, { autoAlpha: 1, duration: 0.6 }, "hero")
          .to(drawn.slice(1), { p: 1, duration: 1.8, ease: "power2.inOut", stagger: 0.15, onUpdate: paint }, "hero")
          .set(character, { autoAlpha: 0 }, 0)
          .set(character, { autoAlpha: 1 }, "hero+=0.35")
          .call(() => enter(1), [], "hero+=0.35")
          .from(q(`.${s.title}`), { yPercent: 18, opacity: 0, duration: 1 }, "hero+=0.2")
          .from(q(`.${s.sticker}`), { scale: 0, duration: 0.7, ease: "back.out(2.2)", stagger: 0.15 }, "hero+=0.9")
          .from(q(`.${s.lead}`), { opacity: 0, y: 14, duration: 0.7 }, "hero+=1.3");
      });
      document.fonts.ready.then(() => {
        if (!alive) return;
        const splash = Number(new URLSearchParams(location.search).get("splash"));
        const showSplash = Number.isInteger(splash) && splash >= 1 && splash <= 4 + walkColors.length;
        if (pencilPreview) {
          gsap.set(landing.current, { autoAlpha: 0 });
          gsap.set(character, { autoAlpha: 0 });
          disposePencil = setupPencilPreview(root.current!, paths[1], drawn[1], paint, () => {
            gsap.set(character, { autoAlpha: 1 });
            enter(1);
          }, lock);
          return;
        }
        if ((!showSplash && !preview) || reduce) return play();
        gsap.set(landing.current, { autoAlpha: 0 });
        drawn.forEach(mark => { mark.p = 1; });
        paint();
        if (showSplash) {
          revealHero.current = () => {
            gsap.set(character, { autoAlpha: 1 });
            enter(1);
          };
          gsap.set(character, { autoAlpha: 0 });
          setSample({ choice: splash, run: 1 });
          return;
        }
        panel.hidden = false;
        enter(1);
      });

      return () => {
        alive = false;
        disposePencil?.();
        buttons.forEach(button => button.removeEventListener("click", replay));
        animations.forEach(animation => animation.cancel());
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

      <Presenter />
      <PencilSplash />
      {sample.choice > 0 && (
        <SplashSamples run={sample.run} choice={sample.choice}
          replay={choice => {
            gsap.set(root.current!.querySelector(".mascot-hero"), { autoAlpha: 0 });
            setSample({ choice, run: sample.run + 1 });
          }}
          finish={() => revealHero.current()} />
      )}
      <div ref={samples} hidden className={s.samples} role="group" aria-label="Replay character entrance">
        <button type="button">01 Peek</button>
        <button type="button">02 Slide</button>
        <button type="button">03 Iris</button>
      </div>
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

      <svg aria-hidden="true" className={s.paint} viewBox="0 0 1440 900" preserveAspectRatio="none">
        {["var(--v3-lime)", "var(--v3-bg)"].map(stroke => (
          <path key={stroke} data-paint="" stroke={stroke} pathLength="1"
            d="M-180 660 C250 700 1180 480 1110 246 C1040 20 595 360 860 475 S1430 130 1660 250" />
        ))}
      </svg>
      <div ref={landing} data-landing aria-hidden className={s.landing}>
        <svg ref={wipeSvg} className={s.wipe}>
          <path ref={line} className={s.line} />
        </svg>
        <div ref={cover} className={s.cover}>
          <svg ref={sheet} className={s.sheet} />
          <p ref={name} className={s.name}>
            {[BRAND.first, BRAND.last].map((w) => (
              <span key={w}>{w}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
