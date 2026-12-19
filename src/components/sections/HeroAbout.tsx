"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import Hero from "./Hero";
import About from "./About";
import s from "./HeroAbout.module.css";

export default function HeroAbout() {
  const wrap = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReducedNow()) return;
    const hero = wrap.current!.querySelector("#hero")!;
    const about = wrap.current!.querySelector("#about")!;
    const scrub = { trigger: about, start: "top bottom", end: "top top", scrub: true };
    const [lime, ink] = hero.querySelectorAll("[data-paint]");
    const transition = gsap.timeline({ scrollTrigger: scrub, defaults: { duration: 1 } })
      .to(hero.querySelector("[data-nod]"), { rotation: -8, svgOrigin: "400 270" }, 0)
      .to(hero.querySelector("[data-presenter]"), { rotate: 8, xPercent: 15, svgOrigin: "300 498" }, 0)
      .from(about.querySelector("[data-portrait]"), { yPercent: 45, rotate: -14, ease: "power2.out" }, 0)
      .from(about.querySelector("h2"), { xPercent: -12, ease: "power2.out" }, 0);

    // A lime leading edge traces the loop before the About background fills it.
    for (const [path, delay] of [[lime, 0], [ink, 0.09]] as const) {
      transition
        .fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.53, ease: "none" }, delay)
        .fromTo(path, { strokeWidth: 0 }, { strokeWidth: 88, duration: 0.32, ease: "power1.out" }, delay)
        .to(path, { strokeWidth: 1600, duration: 0.42, ease: "power2.inOut" }, delay + 0.32);
    }

    // Round both sides of each boundary without changing section measurements.
    let previous = about;
    for (const id of ["skills", "projects", "contact"]) {
      const next = document.getElementById(id)!;
      const edge = gsap.timeline({
        scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        defaults: { ease: "sine.inOut", duration: 0.5 },
      });
      edge.fromTo(previous, { "--exit": 0 }, { "--exit": 1 }, 0)
        .fromTo(next, { "--enter": 1 }, { "--enter": 0 }, 0.5);
      previous = next;
    }
  }, { scope: wrap });
  return (
    <div ref={wrap} className={s.wrap}>
      <Hero />
      <About />
    </div>
  );
}
