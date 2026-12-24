"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { onIntroDone } from "@/lib/intro";
import { scrollToTarget } from "@/lib/scroll";
import { HERO } from "@/data/content";
import s from "./Hero.module.css";

const FIRST = HERO.name[0].trim().toUpperCase();
const LAST = HERO.name[1].trim().toUpperCase();

function Letters({ word }: { word: string }) {
  return [...word].map((ch, i) => (
    <span key={i} className={s.char} style={{ "--i": i } as CSSProperties}>
      {ch}
    </span>
  ));
}

/** Three tilted orbit rings with satellites. Rendered twice: far half behind the name, near half in front. */
function Orbits({ half }: { half: "far" | "near" }) {
  return (
    <div className={`${s.orbitWrap} ${half === "far" ? s.orbitFar : s.orbitNear}`}>
      <div className={s.orbitPlane}>
        <span className={`${s.ring} ${s.ringOuter}`} />
        <span className={`${s.ring} ${s.ringMid}`} />
        <span className={`${s.ring} ${s.ringInner}`} />
        <span className={`${s.arm} ${s.armOuter}`}>
          <span className={s.sat} />
        </span>
        <span className={`${s.arm} ${s.armMid}`}>
          <span className={`${s.sat} ${s.satCoral}`} />
        </span>
        <span className={`${s.arm} ${s.armInner}`}>
          <span className={`${s.sat} ${s.satSmall}`} />
        </span>
      </div>
    </div>
  );
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Full-viewport hero: the name inside a set of orbits that follow the scroll and the pointer. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let p = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;

    const sync = () => {
      const r = el.getBoundingClientRect();
      p = clamp01(-r.top / Math.max(1, r.height));
      if (!reduce) {
        mx += (tx - mx) * 0.08;
        my += (ty - my) * 0.08;
        el.style.setProperty("--p", p.toFixed(4));
        el.style.setProperty("--mx", mx.toFixed(4));
        el.style.setProperty("--my", my.toFixed(4));
      }
      html.style.setProperty("--starfield", (0.75 + 0.25 * p).toFixed(3));
    };
    const loop = () => {
      sync();
      raf = requestAnimationFrame(loop);
    };

    // run only while the hero is on screen; pause its CSS loops too
    const io = new IntersectionObserver(([e]) => {
      el.toggleAttribute("data-paused", !e.isIntersecting);
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
      else sync();
    });
    io.observe(el);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });

    // the entrance starts when the landing leaves
    const off = onIntroDone(() => el.setAttribute("data-in", ""));

    return () => {
      off();
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      html.style.removeProperty("--starfield");
    };
  }, []);

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className={s.hero}>
      {/* a few small objects at different depths */}
      <div className={s.sky} aria-hidden>
        <span className={`${s.drift} ${s.driftLens}`} style={{ "--depth": 0.6 } as CSSProperties}>
          <span className={s.lens} />
        </span>
        <span className={`${s.drift} ${s.driftMoon}`} style={{ "--depth": 1.4 } as CSSProperties}>
          <span className={s.moonRing} />
        </span>
        <span className={`${s.drift} ${s.driftSolid}`} style={{ "--depth": 1 } as CSSProperties}>
          <svg className={s.solid} viewBox="0 0 100 100" fill="none">
            <path d="M50 4 L92 50 L50 96 L8 50 Z M50 4 L62 50 L50 96 L38 50 Z M8 50 H92" />
          </svg>
        </span>
      </div>

      {/* far half of the orbits passes behind the name */}
      <div className={s.stage} aria-hidden>
        <Orbits half="far" />
      </div>

      <div className={s.content}>

        <h1 id="hero-title" className={s.name}>
          <span className="sr-only">{`${HERO.name[0].trim()} ${HERO.name[1].trim()}`}</span>
          <span className={s.first} aria-hidden>
            <Letters word={FIRST} />
          </span>
          <span className={s.last} aria-hidden>
            <span className={`${s.lastBody} ${s.lastOutline}`}>
              <Letters word={LAST} />
            </span>
            <span className={`${s.lastBody} ${s.lastSweep}`}>
              <Letters word={LAST} />
            </span>
          </span>
        </h1>

        <p className={s.role}>{HERO.role}</p>

        <figure className={s.quote}>
          <blockquote>
            <p>{HERO.desc}</p>
          </blockquote>
        </figure>

      </div>

      {/* near half of the orbits passes in front of the name */}
      <div className={`${s.stage} ${s.stageFront}`} aria-hidden>
        <Orbits half="near" />
      </div>

      {/* horizon limb rising into About */}
      <div className={s.limb} aria-hidden />
      <a
        className={s.next}
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget("#about", 2);
        }}
      >
        <span className={s.nextTrack} aria-hidden />
        About me
      </a>
    </section>
  );
}
