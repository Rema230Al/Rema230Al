"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { byScreen } from "@/lib/media";
import { scrollToTarget } from "@/lib/scroll";
import { BRAND } from "@/data/content";

export default function Nav() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() =>
    byScreen((mobile) => {
      if (!mobile) return;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) =>
          gsap.to(root.current, {
            yPercent: self.direction > 0 && self.scroll() > 80 ? -220 : 0,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          }),
      });
    }),
  );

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
