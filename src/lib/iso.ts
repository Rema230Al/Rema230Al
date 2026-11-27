export type Point = [number, number];
export type StrokeKind = "line" | "thin" | "dash" | "lime";
export type Stroke = { d: string; kind: StrokeKind };

const COS30 = Math.cos(Math.PI / 6);

export const iso = (x: number, y: number, z: number): Point => [640 + (x - y) * COS30, 560 + (x + y) / 2 - z];

const toPath = (points: Point[], close = false) =>
  `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")}${close ? " Z" : ""}`;

export const line = (points: Point[], kind: StrokeKind = "line", close = false): Stroke => ({ d: toPath(points, close), kind });

const arc = (cx: number, cy: number, r: number, z: number, from: number, to: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + (i / steps) * (to - from);
    return iso(cx + Math.cos(t) * r, cy + Math.sin(t) * r, z);
  });

const face = (x: number, y: number, w: number, d: number, z: number): Point[] => [
  iso(x, y, z),
  iso(x + w, y, z),
  iso(x + w, y + d, z),
  iso(x, y + d, z),
];

export const rect = (x: number, y: number, w: number, d: number, z: number, kind: StrokeKind = "thin") =>
  line(face(x, y, w, d, z), kind, true);

export const ellipse = (cx: number, cy: number, r: number, z: number, kind: StrokeKind = "line") =>
  line(arc(cx, cy, r, z, 0, Math.PI * 2, 36), kind);

export const circle = ([cx, cy]: Point, r: number): Stroke => ({
  d: `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0`,
  kind: "thin",
});

export const box = (x: number, y: number, w: number, d: number, z: number, h: number) => [
  toPath(face(x, y, w, d, z + h), true),
  toPath([iso(x, y + d, z + h), iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h)], true),
  toPath([iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, z + h), iso(x + w, y + d, z + h)], true),
];

export const slab = (x: number, y: number, w: number, d: number, z: number, h: number) => ({
  face: box(x, y, w, d, z, h)[0],
  strokes: [
    rect(x, y, w, d, z + h, "line"),
    line([iso(x, y + d, z + h), iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h)]),
    line([iso(x + w, y + d, z), iso(x + w, y, z), iso(x + w, y, z + h)]),
  ],
});

export const cylinder = (cx: number, cy: number, r: number, z: number, h: number): Stroke[] => {
  const k = r * Math.SQRT1_2;
  return [
    ellipse(cx, cy, r, z + h),
    ellipse(cx, cy, r, z + h / 2, "thin"),
    line([iso(cx - k, cy + k, z + h), iso(cx - k, cy + k, z)]),
    line([iso(cx + k, cy - k, z + h), iso(cx + k, cy - k, z)]),
    line(arc(cx, cy, r, z, -Math.PI / 4, (Math.PI * 3) / 4, 18)),
  ];
};
