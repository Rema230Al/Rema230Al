import type { BadgeStep } from "@/data/content";

const WIDTH = 1470;
const HEIGHT = 2100;
const LEFT = 95;
const INK = "#f5f5f0";
const LOGO = { x: LEFT, y: 330, width: 620, height: 300 };

const loadImage = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

const fontFamily = (variable: string) => getComputedStyle(document.documentElement).getPropertyValue(variable);

async function loadFonts() {
  const fonts = { name: fontFamily("--font-anybody"), text: fontFamily("--font-inter-tight"), label: fontFamily("--font-jetbrains") };
  await Promise.all([
    document.fonts.load(`900 100px ${fonts.name}`),
    document.fonts.load(`500 100px ${fonts.text}`),
    document.fonts.load(`500 100px ${fonts.label}`),
  ]);
  return fonts;
}

export type BadgeFonts = Awaited<ReturnType<typeof loadFonts>>;

export function createCanvas(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  return canvas;
}

function drawLogo(ctx: CanvasRenderingContext2D, name: string, image: HTMLImageElement | undefined, fonts: BadgeFonts) {
  const { x, y, width, height } = LOGO;
  if (image) {
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    ctx.drawImage(image, x, y, image.naturalWidth * scale, image.naturalHeight * scale);
    return;
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.setLineDash([22, 16]);
  ctx.strokeRect(x, y, width, height);
  ctx.textAlign = "center";
  ctx.font = `500 56px ${fonts.label}`;
  ctx.fillText(name, x + width / 2, y + height / 2 - 14);
  ctx.fillText("logo to add", x + width / 2, y + height / 2 + 62);
  ctx.textAlign = "left";
}

async function drawFace({ id, title, small, logo }: BadgeStep, fonts: BadgeFonts) {
  const [scene, logoImage] = await Promise.all([
    loadImage(`/assets/badge/${id}.webp`),
    logo?.src ? loadImage(logo.src) : undefined,
  ]);

  return createCanvas(WIDTH, HEIGHT, (ctx) => {
    ctx.drawImage(scene, 0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = INK;
    if (logo) drawLogo(ctx, logo.name, logoImage, fonts);

    let y = HEIGHT - 105;
    ctx.font = `500 84px ${fonts.text}`;
    ctx.letterSpacing = "-2px";
    for (const line of small.toReversed()) {
      ctx.fillText(line, LEFT, y);
      y -= 104;
    }
    y -= small.length ? 26 : 0;

    let size = 218;
    if (id === "name") {
      ctx.letterSpacing = "0px";
      ctx.fontStretch = "expanded";
      ctx.font = `900 100px ${fonts.name}`;
      const widest = Math.max(...title.map((line) => ctx.measureText(line).width));
      size = (100 * (WIDTH - LEFT * 2)) / widest;
      ctx.font = `900 ${size}px ${fonts.name}`;
    } else {
      ctx.letterSpacing = "-10px";
      ctx.font = `500 ${size}px ${fonts.text}`;
    }
    for (const line of title.toReversed()) {
      ctx.fillText(line, LEFT, y);
      y -= size * (id === "name" ? 0.84 : 1.02);
    }
  });
}

export async function printBadge(steps: BadgeStep[]) {
  const fonts = await loadFonts();
  return { fonts, faces: await Promise.all(steps.map((step) => drawFace(step, fonts))) };
}

export type BadgePrints = Awaited<ReturnType<typeof printBadge>>;
