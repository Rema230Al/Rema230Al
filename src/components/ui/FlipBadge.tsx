"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import SpaceCast from "./SpaceCast";
import s from "./FlipBadge.module.css";

const GESTURE_GAP = 160;
const FLIP_GAP = 650;

export default function FlipBadge() {
  const root = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_context, contextSafe) => {
      if (!contextSafe) return;
      const faces = gsap.utils.toArray<HTMLElement>("[data-face]");
      const turn = { duration: prefersReducedNow() ? 0 : 0.6, ease: "power2.inOut" };
      let current = 0;
      let scrolledAt = 0;
      let flippedAt = 0;

      const flip = contextSafe(() => {
        gsap.fromTo(faces[current], { rotationY: 0 }, { rotationY: 90, autoAlpha: 0, ...turn });
        current = (current + 1) % faces.length;
        gsap.fromTo(faces[current], { rotationY: -90, autoAlpha: 1 }, { rotationY: 0, ...turn });
      });
      const onScroll = () => {
        const now = performance.now();
        if (now - scrolledAt > GESTURE_GAP && now - flippedAt > FLIP_GAP) {
          flippedAt = now;
          flip();
        }
        scrolledAt = now;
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
      <SpaceCast className={s.face} />
    </span>
  );
}
