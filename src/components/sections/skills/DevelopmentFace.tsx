import { ellipse, iso, line, rect } from "@/lib/iso";
import FaceStrokes from "./FaceStrokes";

const CODE: [number, number, number][] = [
  [48, 28, 120],
  [62, 42, 150],
  [76, 42, 104],
  [90, 28, 128],
];

export default function DevelopmentFace({ top }: { top: number }) {
  const at = (x: number, y: number) => iso(x, y, top);
  const mark = [
    line([at(146, 98), at(140, 104), at(146, 110)]),
    line([at(158, 95), at(153, 113)]),
    line([at(165, 98), at(171, 104), at(165, 110)]),
  ];
  return (
    <FaceStrokes
      strokes={[
        rect(14, 12, 172, 106, top, "line"),
        line([at(14, 30), at(186, 30)], "thin"),
        ...[26, 38, 50].map((x) => ellipse(x, 21, 4, top, "thin")),
        ...CODE.map(([y, x1, x2]) => line([at(x1, y), at(x2, y)], "thin")),
        { d: mark.map((m) => m.d).join(" "), kind: "line" },
      ]}
    />
  );
}
