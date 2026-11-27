import { STACK, STACK_CAPTION, STACK_SIZE, STACK_SPANS, type StackLayer } from "@/data/stack";
import { circle, cylinder, ellipse, iso, line, rect, slab, type Point, type Stroke } from "@/lib/iso";

type Text = { at: Point; text: string; kind: "label" | "small" | "figure"; anchor?: "middle" | "end" };
type Group = { id: string; at: number; mode: "draw" | "fade"; faces?: string[]; strokes: Stroke[]; texts?: Text[] };

const { w: W, d: D } = STACK_SIZE;

const NODES: Point[] = [
  [70, 60],
  [210, 50],
  [350, 70],
  [120, 170],
  [280, 190],
  [380, 200],
];
const LINKS: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 4],
  [3, 4],
  [2, 5],
  [4, 5],
  [1, 3],
];

const CONTENT: Record<StackLayer["id"], (top: number) => Stroke[]> = {
  data: (top) =>
    [
      [90, 80],
      [210, 80],
      [330, 80],
      [150, 185],
      [270, 185],
    ].flatMap(([x, y]) => cylinder(x, y, 34, top, 52)),
  api: (top) => [
    ...LINKS.map(([a, b]) => line([iso(...NODES[a], top), iso(...NODES[b], top)], "thin")),
    ...NODES.map(([x, y]) => ellipse(x, y, 14, top)),
    rect(170, 110, 90, 34, top, "line"),
  ],
  interface: (top) => [
    line([iso(0, 36, top), iso(W, 36, top)], "thin"),
    ...[24, 46, 68].map((x) => ellipse(x, 18, 7, top, "thin")),
    rect(140, 10, 200, 16, top),
    rect(30, 60, 220, 30, top, "line"),
    ...[
      [104, 340],
      [122, 300],
      [140, 320],
    ].map(([y, w]) => line([iso(30, y, top), iso(30 + w, y, top)], "thin")),
    rect(30, 166, 160, 70, top),
    rect(210, 166, 180, 70, top),
  ],
};

const corners: Point[] = [
  [0, 0],
  [W, 0],
  [W, D],
  [0, D],
];
const dimY = D + 60;
const ticks = [0, 140, 300, W];

const GROUPS: Group[] = [
  ...STACK.map((layer, i): Group => {
    const { face, strokes } = slab(0, 0, W, D, layer.z, layer.h);
    return { id: layer.id, at: 0.2 + i * 0.5, mode: "draw", faces: [face], strokes: [...strokes, ...CONTENT[layer.id](layer.z + layer.h)] };
  }),
  {
    id: "connectors",
    at: 1.6,
    mode: "draw",
    strokes: [
      ...STACK.slice(1).flatMap((layer, i) =>
        corners.map(([x, y]) => line([iso(x, y, STACK[i].z + STACK[i].h), iso(x, y, layer.z)], "dash")),
      ),
      line([iso(210, 80, 74), iso(210, 80, STACK[1].z)], "lime"),
      line([iso(210, 50, STACK[1].z + STACK[1].h), iso(210, 50, STACK[2].z)], "lime"),
    ],
  },
  {
    id: "dims",
    at: 1.9,
    mode: "draw",
    strokes: [
      line([iso(0, dimY, 0), iso(W, dimY, 0)], "thin"),
      ...ticks.map((x) => line([iso(x, D + 20, 0), iso(x, dimY + 30, 0)], "thin")),
      ...ticks.map((x) => circle(iso(x, dimY + 60, 0), 10)),
    ],
    texts: [
      ...ticks.map((x, i): Text => {
        const [bx, by] = iso(x, dimY + 60, 0);
        return { at: [bx, by + 3.5], text: "ABCD"[i], kind: "small", anchor: "middle" };
      }),
      ...STACK_SPANS.map(([x, text]): Text => ({ at: iso(x, dimY - 14, 0), text, kind: "figure", anchor: "middle" })),
    ],
  },
  {
    id: "labels",
    at: 2.1,
    mode: "fade",
    strokes: [
      ...STACK.flatMap((layer) =>
        layer.callouts.map(({ at, dy }) => {
          const [x, y] = iso(...at);
          return line([[x, y], [x - 40, y + dy], [230, y + dy]], "thin");
        }),
      ),
      ...STACK.map((layer) => {
        const [x, y] = iso(W, 0, layer.z + 10);
        return line([[x + 10, y], [1240, y]], "thin");
      }),
    ],
    texts: [
      ...STACK.flatMap((layer) =>
        layer.callouts.map(({ text, at, dy }): Text => ({ at: [222, iso(...at)[1] + dy + 4], text, kind: "label", anchor: "end" })),
      ),
      ...STACK.flatMap((layer): Text[] => {
        const y = iso(W, 0, layer.z + 10)[1] - 6;
        return [
          { at: [1085, y], text: `▽ ${layer.level}`, kind: "small" },
          { at: [1240, y], text: layer.mark, kind: "figure", anchor: "end" },
        ];
      }),
      { at: [1240, 890], text: STACK_CAPTION, kind: "small", anchor: "end" },
    ],
  },
];

const LABEL = `${STACK_CAPTION}. ${STACK.flatMap((l) => l.callouts.map((c) => c.text)).join("; ")}.`;

export default function StackDrawing() {
  return (
    <svg viewBox="0 0 1400 900" role="img" aria-label={LABEL} className="stack">
      {GROUPS.map((g) => (
        <g key={g.id} className={`stack-group stack-${g.id}`} data-at={g.at} data-mode={g.mode}>
          {g.faces?.map((d) => <path key={d} d={d} className="stack-face" />)}
          {g.strokes.map((s, i) => (
            <path
              key={i}
              d={s.d}
              className={`stack-${s.kind}`}
              pathLength={g.mode === "draw" && s.kind !== "dash" && s.kind !== "lime" ? 1 : undefined}
            />
          ))}
          {g.texts?.map((t, i) => (
            <text key={i} x={t.at[0]} y={t.at[1]} textAnchor={t.anchor} className={`stack-${t.kind}`}>
              {t.text}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}
