import { iso, line, rect } from "@/lib/iso";
import FaceStrokes from "./FaceStrokes";

const COLUMNS = [
  [24, 48, 72],
  [24, 48],
  [24, 48, 72],
];

export default function WorkflowFace({ top }: { top: number }) {
  const at = (x: number, y: number) => iso(x, y, top);
  return (
    <FaceStrokes
      strokes={[
        rect(12, 12, 130, 106, top, "line"),
        ...COLUMNS.flatMap((cards, c) => cards.map((y) => rect(20 + c * 41, y, 32, 18, top))),
        line([at(168, 16), at(168, 114)]),
        line([at(168, 36), at(184, 50), at(184, 80), at(168, 94)]),
      ]}
    />
  );
}
