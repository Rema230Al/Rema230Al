type Callout = { text: string; at: [number, number, number]; dy: number };

export type StackLayer = {
  id: "data" | "api" | "interface";
  z: number;
  h: number;
  level: string;
  mark: string;
  callouts: Callout[];
};

export const STACK_SIZE = { w: 420, d: 260 };

export const STACK: StackLayer[] = [
  {
    id: "data",
    z: 0,
    h: 22,
    level: "Data",
    mark: "+01",
    callouts: [{ text: "Data, SQL & MongoDB", at: [90, 80, 74], dy: 0 }],
  },
  {
    id: "api",
    z: 200,
    h: 18,
    level: "Backend",
    mark: "+02",
    callouts: [
      { text: "API, Node.js / Express", at: [70, 60, 218], dy: -10 },
      { text: "OCR, Tesseract.js", at: [170, 128, 218], dy: 24 },
    ],
  },
  {
    id: "interface",
    z: 400,
    h: 14,
    level: "Frontend",
    mark: "+03",
    callouts: [
      { text: "Interface, React / Next.js", at: [30, 60, 414], dy: -10 },
      { text: "Accessible UI", at: [0, 130, 414], dy: 22 },
    ],
  },
];

export const STACK_SPANS: [number, string][] = [
  [70, "2023"],
  [220, "Full-stack"],
  [360, "2027"],
];

export const STACK_CAPTION = "Remas Alsulami, full-stack: exploded view, 1 : 1";
