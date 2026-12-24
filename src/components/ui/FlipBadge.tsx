"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import s from "./FlipBadge.module.css";

const SKY = ["saturn", "moon", "jupiter", "mars", "neptune", "eclipse"];
const SCREENS_PER_FLIP = 0.12;
const FLIP_SECONDS = 0.45;

export default function FlipBadge() {
  const root = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      if (!contextSafe) return;
      const faces = gsap.utils.toArray<HTMLElement>("[data-face]");
      const turn = { duration: prefersReducedNow() ? 0 : FLIP_SECONDS, ease: "power2.inOut" };
      let current = 0;
      let flippedAt = 0;
      let flippedY = window.scrollY;

      const flip = contextSafe(() => {
        gsap.fromTo(faces[current], { rotationY: 0 }, { rotationY: 90, autoAlpha: 0, ...turn });
        current = (current + 1) % faces.length;
        gsap.fromTo(faces[current], { rotationY: -90, autoAlpha: 1 }, { rotationY: 0, ...turn });
      });
      const onScroll = () => {
        const now = performance.now();
        if (now - flippedAt < FLIP_SECONDS * 1000) return;
        if (Math.abs(window.scrollY - flippedY) < window.innerHeight * SCREENS_PER_FLIP) return;
        flippedAt = now;
        flippedY = window.scrollY;
        flip();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    },
    { scope: root },
  );

  return (
    <span ref={root} aria-hidden className={s.badge}>
      <span data-face className={s.face}>
        RA
      </span>
      {SKY.map((name) => (
        <span key={name} data-face className={s.face}>
          <Image src={`/assets/sky/${name}.webp`} alt="" width={56} height={56} loading="eager" unoptimized className={s.body} />
        </span>
      ))}
    </span>
  );
}
