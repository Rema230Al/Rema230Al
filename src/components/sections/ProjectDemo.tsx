"use client";

import { useEffect, useRef } from "react";
import type { ProjectVideo } from "@/data/content";
import { prefersReducedNow } from "@/lib/hooks";

export default function ProjectDemo({ video, active }: { video: ProjectVideo; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (!active || prefersReducedNow()) return;
    el.play().catch(() => {});
    return () => el.pause();
  }, [active]);

  return (
    <video
      ref={ref}
      src={video.src}
      poster={video.poster}
      width={video.width}
      height={video.height}
      aria-label={video.label}
      preload="none"
      controls
      muted
      loop
      playsInline
    />
  );
}
