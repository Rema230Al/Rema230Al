export type Anchor = [number, number, number, number, (1 | -1)?];

type Point = [number, number];

const herm = (p0: Point, m0: Point, p1: Point, m1: Point, t: number): Point => {
  const t2 = t * t;
  const t3 = t2 * t;
  const a = 2 * t3 - 3 * t2 + 1;
  const b = t3 - 2 * t2 + t;
  const c = -2 * t3 + 3 * t2;
  const d = t3 - t2;
  return [a * p0[0] + b * m0[0] + c * p1[0] + d * m1[0], a * p0[1] + b * m0[1] + c * p1[1] + d * m1[1]];
};

export const loopCenter = (B: Anchor, r: number): Point => {
  const nb = Math.hypot(B[2], B[3]);
  const side = B[4] ?? 0;
  return [B[0] - (B[3] / nb) * side * r, B[1] + (B[2] / nb) * side * r];
};

export function loopPath(anch: Anchor[], r: number) {
  const pts: Point[] = [];
  for (let i = 0; i < anch.length - 1; i++) {
    const A = anch[i];
    const B = anch[i + 1];
    const k = Math.hypot(B[0] - A[0], B[1] - A[1]) * 1.15;
    const na = Math.hypot(A[2], A[3]);
    const nb = Math.hypot(B[2], B[3]);
    const m0: Point = [(A[2] / na) * k, (A[3] / na) * k];
    const m1: Point = [(B[2] / nb) * k, (B[3] / nb) * k];
    for (let j = 0; j < 80; j++) pts.push(herm([A[0], A[1]], m0, [B[0], B[1]], m1, j / 80));
    const side = B[4];
    if (side) {
      const [cx, cy] = loopCenter(B, r);
      const a0 = Math.atan2(B[1] - cy, B[0] - cx);
      for (let j = 0; j < 60; j++) {
        const a = a0 + side * (j / 60) * Math.PI * 2;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    }
  }
  const last = anch[anch.length - 1];
  pts.push([last[0], last[1]]);
  return "M " + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ");
}
