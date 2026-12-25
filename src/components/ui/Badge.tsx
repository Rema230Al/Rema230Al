"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { BadgeStep } from "@/data/content";
import type { BadgeMotion } from "@/lib/badgeScene";
import { printBadge } from "@/lib/badgeFaces";
import { prefersReducedNow } from "@/lib/hooks";
import { onIntroDone } from "@/lib/intro";

type BadgeProps = { steps: BadgeStep[]; motion: RefObject<BadgeMotion> };

export default function Badge({ steps, motion }: BadgeProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = prefersReducedNow();
    let raf = 0;
    let cleanup: (() => void) | undefined;
    let mounted = true;

    const start = async () => {
      const [{ createBadge }, prints] = await Promise.all([import("@/lib/badgeScene"), printBadge(steps)]);
      if (!mounted) return;
      const badge = createBadge(canvas, prints, still);
      cleanup = badge.dispose;
      await badge.ready;
      if (!mounted) return;

      let last = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (motion.current.fall > 0) badge.render(motion.current, still || !last ? 0 : Math.min(0.033, (now - last) / 1000));
        last = now;
      };
      const size = new ResizeObserver(() => {
        badge.resize();
        badge.render(motion.current, 0);
      });
      const view = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(raf);
        last = 0;
        if (entry.isIntersecting) raf = requestAnimationFrame(frame);
      });
      size.observe(canvas);
      view.observe(canvas);
      cleanup = () => {
        size.disconnect();
        view.disconnect();
        badge.dispose();
      };
    };
    const off = onIntroDone(start);

    return () => {
      off();
      mounted = false;
      cancelAnimationFrame(raf);
      cleanup?.();
    };
  }, [steps, motion]);

  return <canvas ref={ref} aria-hidden className="h-full w-full" />;
}
