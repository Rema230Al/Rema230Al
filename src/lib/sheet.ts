export type Line = { d: string; w: number };

const box = (m: number, W: number, H: number) => `M${m} ${m}H${W - m}V${H - m}H${m}Z`;

const split = (n: number) => Array.from({ length: n - 1 }, (_, i) => (i + 1) / n);

export function sheetLines(W: number, H: number, name: DOMRect, mobile: boolean) {
  const m = mobile ? 16 : 28;
  const [across, down] = mobile ? [4, 4] : [8, 6];
  const tick = (d: string): Line => ({ d, w: 1.25 });
  const frame: Line[] = [
    { d: box(m, W, H), w: 2.5 },
    { d: box(m + 8, W, H), w: 1.25 },
    ...split(across).flatMap((t) => {
      const x = m + (W - 2 * m) * t;
      return [tick(`M${x} ${m}v8`), tick(`M${x} ${H - m}v-8`)];
    }),
    ...split(down).flatMap((t) => {
      const y = m + (H - 2 * m) * t;
      return [tick(`M${m} ${y}h8`), tick(`M${W - m} ${y}h-8`)];
    }),
  ];
  const cx = name.left + name.width / 2;
  const cy = name.top + name.height / 2;
  const marks: Line[] = [
    `M${name.left - 30} ${cy}h20`,
    `M${name.right + 30} ${cy}h-20`,
    `M${cx} ${name.top - 30}v20`,
    `M${cx} ${name.bottom + 30}v-20`,
  ].map(tick);
  return { frame, marks };
}
