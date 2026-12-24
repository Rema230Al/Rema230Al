"use client";

import { useEffect, useRef } from "react";
import type { ProjectVideo } from "@/data/content";
import { prefersReducedNow } from "@/lib/hooks";

export default function ProjectDemo({ video }: { video: ProjectVideo }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (prefersReducedNow()) {
      el.controls = true;
      return;
    }
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    view.observe(el);
    return () => view.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={video.src}
      poster={video.poster}
      width={video.width}
      height={video.height}
      aria-label={video.label}
      preload="none"
      muted
      loop
      playsInline
    />
  );
}
