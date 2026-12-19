"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { byScreen } from "@/lib/media";
import { ABOUT } from "@/data/content";
import Hero from "./Hero";
import About from "./About";
import s from "./HeroAbout.module.css";

const PAGES = ABOUT.pages.length;
const SCREENS_PER_STEP = 1.2;

export default function HeroAbout() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(wrap);
      const [hero] = q("#hero");
      const [about] = q("#about");
      const [stage] = q("[data-stage]");
      const loop = wrap.current!.querySelector<SVGPathElement>("[data-hole]")!;
      const stickers = q("[data-sticker]");
      const pages = q("[data-page]");
      const pills = q("[data-pill]");
      const reduce = prefersReducedNow();
      let shown = 0;

      const hole = () => {
        const svg = loop.ownerSVGElement!;
        const box = svg.viewBox.baseVal;
        return {
          x: (Number(loop.dataset.cx) * svg.clientWidth) / box.width,
          y: (Number(loop.dataset.cy) * svg.clientHeight) / box.height,
        };
      };
      const circle = (r: () => number) => () => {
        const c = hole();
        return `circle(${r()}px at ${c.x}px ${c.y}px)`;
      };
      const toPill = (k: number) => {
        const sr = stage.getBoundingClientRect();
        const r = pills[k].getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - (sr.left + sr.width / 2),
          y: r.top + r.height / 2 - (sr.top + sr.height / 2),
          scale: r.width / sr.width,
        };
      };

      return byScreen((mobile) => {
        if (mobile) {
          if (!reduce) gsap.from(about, { opacity: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: about, start: "top 85%" } });
          return;
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap.current,
            start: "top top",
            end: () => "+=" + window.innerHeight * SCREENS_PER_STEP * tl.duration(),
            pin: true,
            scrub: reduce ? true : 0.7,
            invalidateOnRefresh: true,
            snap: reduce ? undefined : { snapTo: "labels", duration: 0.45, delay: 0.12, ease: "power1.inOut" },
            onRefresh: () => {
              const c = hole();
              gsap.set(hero, { transformOrigin: `${c.x}px ${c.y}px` });
            },
            onUpdate: (self) => {
              const k = Math.min(PAGES - 1, Math.max(0, Math.round(self.progress * tl.duration() - 1)));
              if (k !== shown) setActive((shown = k));
            },
          },
        });

        tl.addLabel("hero", 0);
        gsap.set(pages.slice(1), { autoAlpha: 0 });
        if (reduce) {
          gsap.set(about, { autoAlpha: 0 });
          tl.set(about, { autoAlpha: 1 }, 0.5);
        } else {
          gsap.set(about, { clipPath: circle(() => 0)() });
          tl.to(stickers, { autoAlpha: 0, duration: 0.2 }, 0)
            .to(hero, { scale: 14, duration: 1, ease: "power3.in" }, 0)
            .fromTo(
              about,
              { clipPath: circle(() => 0) },
              {
                clipPath: circle(() => Math.hypot(window.innerWidth, window.innerHeight)),
                duration: 0.45,
                ease: "power2.out",
                immediateRender: false,
              },
              0.55,
            );
        }
        tl.addLabel("about", 1);

        pages.forEach((page, i) => {
          tl.addLabel(`page${i}`, 1 + i);
          const next = pages[i + 1];
          if (!next) return;
          if (reduce) {
            tl.set(page, { autoAlpha: 0 }, 1.5 + i).set(next, { autoAlpha: 1 }, 1.5 + i);
            return;
          }
          tl.to(
            page,
            { x: () => toPill(i).x, y: () => toPill(i).y, scale: () => toPill(i).scale, autoAlpha: 0, duration: 0.6, ease: "power2.in" },
            1 + i,
          ).fromTo(
            next,
            { x: () => toPill(i + 1).x, y: () => toPill(i + 1).y, scale: () => toPill(i + 1).scale, autoAlpha: 0 },
            { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: "power2.out", immediateRender: false },
            1.4 + i,
          );
        });
        tl.set({}, {}, PAGES);
      });
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} className={s.wrap}>
      <Hero />
      <About active={active} />
    </div>
  );
}
