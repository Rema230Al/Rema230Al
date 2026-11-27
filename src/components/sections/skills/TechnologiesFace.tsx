import { cylinder, iso, line, type Point } from "@/lib/iso";
import FaceStrokes from "./FaceStrokes";

const R = 13;
const NODES: Point[] = [
  [40, 32],
  [150, 28],
  [52, 98],
  [160, 96],
];
const LINKS: [number, number, boolean][] = [
  [0, 1, false],
  [0, 2, false],
  [1, 3, false],
  [2, 3, true],
];

const edge = ([ax, ay]: Point, [bx, by]: Point): [Point, Point] => {
  const len = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [((bx - ax) / len) * R, ((by - ay) / len) * R];
  return [
    [ax + ux, ay + uy],
    [bx - ux, by - uy],
  ];
};

export default function TechnologiesFace({ top }: { top: number }) {
  return (
    <FaceStrokes
      strokes={[
        ...LINKS.map(([a, b, dashed]) => line(edge(NODES[a], NODES[b]).map(([x, y]) => iso(x, y, top)), dashed ? "dash" : "thin")),
        ...NODES.flatMap(([x, y]) => cylinder(x, y, R, top, 12)),
      ]}
    />
  );
}
