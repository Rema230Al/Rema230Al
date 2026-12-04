"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/scroll";
import { BRAND } from "@/data/content";

export default function Nav() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const show = (on: boolean) =>
      gsap.to(root.current, { autoAlpha: on ? 1 : 0, y: on ? 0 : -8, pointerEvents: on ? "auto" : "none", duration: 0.25, overwrite: "auto" });
    ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "bottom 10%",
      onLeave: () => show(false),
      onEnterBack: () => show(true),
    });
  });

  return (
    <header ref={root} className="site-nav">
      <a
        href="#hero"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(0, 2.4);
        }}
        className="site-brand"
        aria-label={`${BRAND.first} ${BRAND.last}, home`}
      >
        {BRAND.first[0]}
        {BRAND.last[0]}
      </a>
    </header>
  );
}
