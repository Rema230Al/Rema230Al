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
    const scrub = { trigger: about, start: "top bottom", end: "top top", scrub: 0.5 };
    gsap.timeline({ scrollTrigger: scrub })
      .to(hero.querySelector("[data-nod]"), { rotation: -8, svgOrigin: "400 270" }, 0)
      .to(hero.querySelector("[data-presenter]"), { rotate: 8, xPercent: 15, svgOrigin: "300 498" }, 0)
      .from(about.querySelector("[data-portrait]"), { yPercent: 45, rotate: -14, ease: "power2.out" }, 0)
      .from(about.querySelector("h2"), { xPercent: -12, ease: "power2.out" }, 0);

    for (const id of ["about", "skills", "projects", "contact"]) {
      const section = document.getElementById(id)!;
      gsap.fromTo(section, { clipPath: "ellipse(70% 100% at 50% 100%)" },
        { clipPath: "ellipse(155% 140% at 50% 100%)", ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "top 48%", scrub: 0.35 } });
    }
  }, { scope: wrap });
  return (
    <div ref={wrap} className={s.wrap}>
      <Hero />
      <About />
    </div>
  );
}
