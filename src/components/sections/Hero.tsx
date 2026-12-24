"use client";

import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { onIntroDone } from "@/lib/intro";
import { PLANET_COLOR } from "@/lib/planets";
import { scrollToTarget } from "@/lib/scroll";
import { HERO, PROJECTS } from "@/data/content";
import Aurora from "@/components/ui/Aurora";
import s from "./Hero.module.css";

const TURN = Math.PI * 2;
const FRONT = Math.PI / 2;
const SECONDS_PER_TURN = 40;

const MOONS = PROJECTS.items.map((p, i) => ({
  id: p.id,
  title: p.title,
  src: p.image?.src ?? p.video?.poster ?? p.shots![0].src,
  color: PLANET_COLOR[p.planet],
  offset: FRONT - (i / PROJECTS.items.length) * TURN,
}));

const openProject = (id: string) => (e: MouseEvent) => {
  e.preventDefault();
  document.querySelector<HTMLButtonElement>(`#${id} button[aria-expanded="false"]`)?.click();
  requestAnimationFrame(() => scrollToTarget(`#${id}`, 2));
};

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const orbit = useRef({ angle: 0, speed: 1, reach: 1, scroll: 0 });
  const [front, setFront] = useState(0);

  const { contextSafe } = useGSAP(
    () => {
      const o = orbit.current;
      const moons = gsap.utils.toArray<HTMLElement>("[data-moon]");
      const place = () => {
        const depths = MOONS.map(({ offset }) => Math.sin(o.angle + offset));
        moons.forEach((moon, i) => {
          moon.style.setProperty("--x", (Math.cos(o.angle + MOONS[i].offset) * o.reach * (1 + o.scroll)).toFixed(4));
          moon.style.setProperty("--y", (depths[i] * o.reach).toFixed(4));
          moon.style.setProperty("--depth", ((depths[i] + 1) / 2).toFixed(4));
          moon.style.zIndex = depths[i] > 0 ? "3" : "1";
        });
        setFront(depths.indexOf(Math.max(...depths)));
      };
      const reduce = prefersReducedNow();
      gsap.ticker.add(place);
      if (reduce) return () => gsap.ticker.remove(place);

      const turn = (_time: number, delta: number) => {
        o.angle += (delta / 1000 / SECONDS_PER_TURN) * TURN * o.speed;
      };
      gsap.ticker.add(turn);

      gsap.to(o, {
        scroll: 0.9,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      const entrance = gsap
        .timeline({ paused: true })
        .from("[data-letter]", { yPercent: 110, duration: 1.2, stagger: 0.04, ease: "expo.out" })
        .fromTo(o, { reach: 0 }, { reach: 1, duration: 1.8, ease: "expo.out" }, 0.5)
        .from("[data-foot]", { opacity: 0, y: 16, duration: 0.9, stagger: 0.1, ease: "power3.out" }, 0.9);
      const off = onIntroDone(() => entrance.play());

      return () => {
        off();
        gsap.ticker.remove(turn);
        gsap.ticker.remove(place);
      };
    },
    { scope: root },
  );

  const hold = contextSafe(() => gsap.to(orbit.current, { speed: 0, duration: 0.4, overwrite: "auto" }));
  const release = contextSafe(() => gsap.to(orbit.current, { speed: 1, duration: 0.8, overwrite: "auto" }));
  const bringToFront = contextSafe((i: number) => {
    const o = orbit.current;
    const away = gsap.utils.wrap(-Math.PI, Math.PI, FRONT - MOONS[i].offset - o.angle);
    gsap.to(o, { speed: 0, angle: o.angle + away, duration: prefersReducedNow() ? 0 : 0.9, ease: "power3.out", overwrite: "auto" });
  });

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className={s.hero}>
      <Aurora horizon={0.12} className="inset-0 h-full" />

      <div className={s.system}>
        <h1 id="hero-title" className={s.name}>
          <span className="sr-only">{HERO.name.join("")}</span>
          {HERO.name.map((word) => (
            <span key={word} aria-hidden className={s.word}>
              {[...word.trim()].map((letter, i) => (
                <span key={i} data-letter className={s.letter}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </h1>

        {MOONS.map((moon) => (
          <a
            key={moon.id}
            href={`#${moon.id}`}
            data-moon
            aria-hidden
            tabIndex={-1}
            className={s.moon}
            style={{ "--pc": moon.color } as CSSProperties}
            onClick={openProject(moon.id)}
            onPointerEnter={hold}
            onPointerLeave={release}
          >
            <Image src={moon.src} alt="" fill sizes="(max-width: 700px) 40vw, 20vw" loading="eager" />
          </a>
        ))}
      </div>

      <div className={s.foot}>
        <p data-foot className={s.role}>
          {HERO.role}
        </p>
        <p data-foot className={s.quote}>
          {HERO.desc}
        </p>
        <ul data-foot aria-label="Projects" className={s.index}>
          {MOONS.map((moon, i) => (
            <li key={moon.id}>
              <a
                href={`#${moon.id}`}
                data-front={i === front || undefined}
                style={{ "--pc": moon.color } as CSSProperties}
                onClick={openProject(moon.id)}
                onPointerEnter={() => bringToFront(i)}
                onPointerLeave={release}
                onFocus={() => bringToFront(i)}
                onBlur={release}
              >
                {moon.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
