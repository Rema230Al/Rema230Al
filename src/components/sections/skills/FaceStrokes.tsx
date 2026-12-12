import type { Stroke } from "@/lib/iso";

export default function FaceStrokes({ strokes }: { strokes: Stroke[] }) {
  return strokes.map((s, i) => (
    <path key={i} d={s.d} className={`sk-art sk-${s.kind}`} pathLength={s.kind === "dash" ? undefined : 1} />
  ));
}
