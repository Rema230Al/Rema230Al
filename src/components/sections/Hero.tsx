"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { stage, trackNear } from "@/lib/stage";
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
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Full-viewport hero. The focal object is the shared 3D Earth (SpaceCanvas): an invisible DOM
 * placeholder (.focal) sits where the reference's eclipse was, and every frame the Earth is placed
 * on it, so it follows the same scroll parallax, scale and pointer tilt as the orbit rings.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const focal = useRef<HTMLDivElement>(null);

  // keeps the Earth mounted (its textures load) while the hero is within a screen of the viewport
  useGSAP(() => trackNear("earth", root.current!), { scope: root });

  useEffect(() => {
    const el = root.current!;
    const spot = focal.current!;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const earth = stage.earth;
    // a sliver of opacity under the landing makes the GPU upload the textures before the reveal
    const fade = { intro: 0 };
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
      html.style.setProperty("--starfield", clamp01(p * 2.5).toFixed(3)); // no star field behind the hero

      const f = spot.getBoundingClientRect();
      const w = window.innerWidth;
      const h = window.innerHeight;
      earth.x = ((f.left + f.width / 2) / w) * 2 - 1;
      earth.y = -(((f.top + f.height / 2) / h) * 2 - 1);
      earth.size = f.width / h;
      earth.opacity = (0.02 + 0.98 * fade.intro) * (1 - smooth(0.5, 0.92, p));
      earth.spin = 1.5 * p;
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
    const off = onIntroDone(() => {
      el.setAttribute("data-in", "");
      gsap.to(fade, { intro: 1, duration: reduce ? 0 : 1.8, delay: reduce ? 0 : 0.15, ease: "power2.out" });
    });

    return () => {
      off();
      io.disconnect();
      cancelAnimationFrame(raf);
      gsap.killTweensOf(fade);
      window.removeEventListener("pointermove", onPointer);
      html.style.removeProperty("--starfield");
      earth.opacity = 0;
    };
  }, []);

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className={s.hero}>
      {/* deep sky: nebula light and a few small objects at different depths */}
      <div className={s.sky} aria-hidden>
        <span className={`${s.nebula} ${s.nebulaA}`} />
        <span className={`${s.nebula} ${s.nebulaB}`} />
        <span className={`${s.nebula} ${s.nebulaC}`} />
        <span className={`${s.nebula} ${s.nebulaD}`} />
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

      {/* focal stage: far half of the orbits + the Earth's placeholder */}
      <div className={s.stage} aria-hidden>
        <Orbits half="far" />
        <div ref={focal} className={s.focal} />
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

        <a
          className={s.cta}
          href={HERO.cta.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Explore my work on GitHub, opens in new tab"
        >
          <span className={s.ctaOrbit} aria-hidden>
            <span className={s.ctaSat} />
          </span>
          <span className={s.ctaLabel}>{HERO.cta.label}</span>
        </a>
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
