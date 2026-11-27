import * as THREE from "three";

/*
 * The hero's 3D scene (ported from the redesign-v3 reference, hero.js).
 * A grid room (floor plane + curved wall), light labels on the grid, and ~20,000 particles.
 * Scroll progress p (0..1) turns the camera around the object and morphs it:
 * REMAS / ALSULAMI → </> → browser window → closed sphere; the sphere opens, the camera flies
 * inside, and the screen fades to the next section's colour.
 * No React and no GSAP in here: Hero.tsx drives render(p, now) and calls dispose() on unmount.
 */

export type HeroColors = {
  bg: string;
  line: string; // grid lines
  label: string; // text printed on the grid
  particles: [string, string, string, string];
  ink: string; // mixed into a few particles
};

/** CSS font-family lists (from next/font), used to draw text into canvases. */
export type HeroFonts = { display: string; text: string; mono: string };

export type HeroOptions = {
  container: HTMLElement; // the pinned full-screen box; the canvas is added to it
  chapters: HTMLElement[]; // the four chapter texts, in order
  fade: HTMLElement; // covers the screen at the very end
  colors: HeroColors;
  fonts: HeroFonts;
  reduce: boolean; // no time-based motion
};

export type HeroScene = {
  /** Resolves once fonts are in and the shapes are built; render() draws nothing before that. */
  ready: Promise<void>;
  render: (p: number, now: number) => void;
  /** When the particles start gathering into the name (ms, performance.now clock). */
  startIntro: (at: number) => void;
  dispose: () => void;
};

// [start, end] of each morph in hero progress
const MORPHS: [number, number][] = [
  [0.15, 0.25],
  [0.39, 0.49],
  [0.61, 0.71],
];
// where each chapter's text is fully shown
const CHAP: [number, number][] = [
  [-1, 0.12],
  [0.26, 0.37],
  [0.5, 0.59],
  [0.72, 0.8],
];
// the object sits right of the text (+) or left of it (-), in world units
const SIDE = [0, 2.6, -2.6, 0];
const WALL_R = 30;

const cl = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const smooth = (a: number, b: number, x: number) => {
  const t = cl((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const gridVert = /* glsl */ `varying vec2 vUv; varying vec3 vW;
  void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vUv = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;
const gridFrag = (coord: string, wall: boolean) => /* glsl */ `uniform vec3 uLine; uniform float uAlpha; varying vec3 vW; varying vec2 vUv;
  float grid(vec2 p, float s){ vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s); return 1.0 - min(min(g.x, g.y), 1.0); }
  void main(){
    vec2 p = ${coord};
    float minor = grid(p, 1.0) * 0.55, major = grid(p, 5.0);
    float a = max(minor, major) * uAlpha;
    float d = length(vW.xz);
    a *= 1.0 - smoothstep(26.0, 44.0, d);
    a *= ${wall ? "1.0 - smoothstep(16.0, 30.0, vW.y)" : "1.0"};
    gl_FragColor = vec4(uLine, a);
    #include <colorspace_fragment>
  }`;

const particleVert = /* glsl */ `attribute float aRnd; uniform float uSize; uniform vec3 u0; uniform vec3 u1; uniform vec3 u2; uniform vec3 u3; uniform vec3 uC;
  varying vec3 vCol;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * mv;
    float s = 0.45 + aRnd * aRnd * 1.1;
    gl_PointSize = min(uSize * s / -mv.z, 22.0);
    float k = fract(aRnd * 13.17);
    vCol = k < 0.25 ? u0 : k < 0.5 ? u1 : k < 0.75 ? u2 : u3;
    vCol = mix(vCol, uC, 0.18 * step(0.9, fract(aRnd * 5.3)));
  }`;
const particleFrag = /* glsl */ `varying vec3 vCol; uniform float uFade;
  void main(){
    vec2 p = gl_PointCoord - 0.5; float d = length(p);
    if (d > 0.5) discard;
    float shade = 0.9 + 0.22 * (0.5 - length(p - vec2(-0.14, -0.14)));
    float a = smoothstep(0.5, 0.42, d) * uFade;
    gl_FragColor = vec4(vCol * shade, a);
    #include <colorspace_fragment>
  }`;

export function createHeroScene(opts: HeroOptions): HeroScene {
  const { container, chapters, fade, colors, fonts, reduce } = opts;
  let disposed = false;

  /* ---------------- renderer, scene, camera ---------------- */
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  container.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(colors.bg);
  scene.fog = new THREE.Fog(colors.bg, 22, 60);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 200);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const track = <G extends THREE.BufferGeometry, M extends THREE.Material>(g: G, m: M) => {
    geometries.push(g);
    materials.push(m);
    return new THREE.Mesh(g, m);
  };

  /* ---------- 3D grid room: a floor grid and a curved wall grid around the object ---------- */
  const gridUniforms = { uLine: { value: new THREE.Color(colors.line) }, uAlpha: { value: 0.12 } };
  const floor = track(
    new THREE.PlaneGeometry(120, 120),
    new THREE.ShaderMaterial({ uniforms: gridUniforms, vertexShader: gridVert, fragmentShader: gridFrag("vW.xz", false), transparent: true, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const wall = track(
    new THREE.CylinderGeometry(WALL_R, WALL_R, 40, 128, 1, true),
    new THREE.ShaderMaterial({
      uniforms: gridUniforms,
      vertexShader: gridVert,
      fragmentShader: gridFrag(`vec2(atan(vW.z, vW.x) * ${WALL_R.toFixed(1)}, vW.y)`, true),
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
    }),
  );
  wall.position.y = 20;
  scene.add(wall);

  /* ---------- light labels printed on the grid ---------- */
  type LabelOpts = { size?: number; font?: "display" | "mono"; weight?: number; w?: number; alpha?: number };
  function label(text: string, { size = 64, font = "mono", weight = 600, w = 6, alpha = 0.5 }: LabelOpts = {}) {
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const f = `${weight} ${size}px ${font === "display" ? fonts.display : fonts.mono}`;
    g.font = f;
    c.width = Math.ceil(g.measureText(text).width) + 16;
    c.height = Math.ceil(size * 1.4);
    g.font = f;
    g.fillStyle = "#fff";
    g.textBaseline = "middle";
    g.fillText(text, 8, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textures.push(tex);
    const m = track(
      new THREE.PlaneGeometry(w, (w * c.height) / c.width),
      new THREE.MeshBasicMaterial({ map: tex, color: colors.label, transparent: true, depthWrite: false, opacity: alpha, fog: false }),
    );
    scene.add(m);
    return m;
  }
  const onWall = (m: THREE.Mesh, ang: number, y: number) => {
    m.position.set(Math.cos(ang) * (WALL_R - 0.05), y, Math.sin(ang) * (WALL_R - 0.05));
    m.lookAt(0, y, 0);
  };
  const onFloor = (m: THREE.Mesh, x: number, z: number, rot = 0) => {
    m.rotation.set(-Math.PI / 2, 0, rot);
    m.position.set(x, 0.01, z);
  };
  function placeLabels() {
    onWall(label("REMAS ALSULAMI", { size: 120, font: "display", weight: 800, w: 16, alpha: 0.2 }), Math.PI * 0.5, 9);
    onWall(label("SOFTWARE ENGINEER", { w: 9, alpha: 0.4 }), Math.PI * 1.5 + 0.75, 3.2);
    onWall(label("FULL-STACK", { w: 5.5, alpha: 0.4 }), Math.PI * 0.95, 11.5);
    onWall(label("21.4858° N  39.1925° E", { w: 9, alpha: 0.35 }), Math.PI * 0.35, 4.5);
    onWall(label("UNIVERSITY OF JEDDAH / 2027", { w: 11, alpha: 0.35 }), Math.PI * 2.25, 7.5);
    onWall(label("REMAS ALSULAMI", { size: 120, font: "display", weight: 800, w: 16, alpha: 0.18 }), Math.PI * 0.6, 14);
    onFloor(label("RA / 001", { w: 3.2, alpha: 0.45 }), -7.5, 6, 0.3);
    onFloor(label("SOFTWARE ENGINEER", { w: 7, alpha: 0.3 }), 8, -5, -0.5);
    onFloor(label("BUILD / SHIP / REPEAT", { w: 7, alpha: 0.28 }), -9, -8, 1.2);
    // small crosshairs on the floor
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 9 + (i % 3) * 5;
      onFloor(label("+", { size: 80, w: 0.7, alpha: 0.6 }), Math.cos(a) * r, Math.sin(a) * r);
    }
  }

  /* ---------------- particle shapes ---------------- */
  const N = window.innerWidth < 700 ? 10000 : 20000;
  const rand = (() => {
    let s = 3;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();

  /** Opaque pixels of a drawing, every second pixel: [x0, y0, x1, y1, ...]. */
  function pixels(c: HTMLCanvasElement) {
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    const px: number[] = [];
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 128) px.push(x, y);
    return px;
  }
  const pick = (px: number[]) => Math.floor(rand() * (px.length / 2)) * 2;

  function sampleText(text: string, font: string, width: number, depth = 0.9) {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = 560;
    const g = c.getContext("2d")!;
    g.font = font;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#fff";
    g.fillText(text, 700, 290);
    const px = pixels(c);
    let minX = 1e9;
    let maxX = -1e9;
    for (let i = 0; i < px.length; i += 2) {
      minX = Math.min(minX, px[i]);
      maxX = Math.max(maxX, px[i]);
    }
    const sc = width / (maxX - minX || 1);
    const cx = (minX + maxX) / 2;
    const out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const k = pick(px);
      out[i * 3] = (px[k] - cx + (rand() - 0.5) * 2) * sc;
      out[i * 3 + 1] = -(px[k + 1] - 290 + (rand() - 0.5) * 2) * sc;
      out[i * 3 + 2] = (rand() - 0.5) * depth;
    }
    return out;
  }

  function nameShape() {
    const c = document.createElement("canvas");
    c.width = 1800;
    c.height = 760;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.textBaseline = "alphabetic";
    g.font = `900 300px ${fonts.display}`;
    g.fontStretch = "normal";
    g.textAlign = "left";
    g.fillText("REMAS", 170, 320);
    g.textAlign = "right";
    g.fillText("ALSULAMI", 1630, 575); // second line sits right and tucks up under the first
    const px = pixels(c);
    let minX = 1e9;
    let maxX = -1e9;
    let minY = 1e9;
    let maxY = -1e9;
    for (let i = 0; i < px.length; i += 2) {
      minX = Math.min(minX, px[i]);
      maxX = Math.max(maxX, px[i]);
      minY = Math.min(minY, px[i + 1]);
      maxY = Math.max(maxY, px[i + 1]);
    }
    const sc = 10 / (maxX - minX);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const k = pick(px);
      out[i * 3] = (px[k] - cx + (rand() - 0.5) * 2) * sc;
      out[i * 3 + 1] = -(px[k + 1] - cy + (rand() - 0.5) * 2) * sc;
      // the two words sit on different depths, so they cross through each other as the camera turns
      out[i * 3 + 2] = (px[k + 1] < cy ? -0.15 : 0.15) + (rand() - 0.5) * 0.2;
    }
    return out;
  }

  function sampleDraw(cw: number, ch: number, draw: (g: CanvasRenderingContext2D) => void, width: number, depth: number) {
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.strokeStyle = "#fff";
    draw(g);
    const px = pixels(c);
    const sc = width / cw;
    const out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const k = pick(px);
      out[i * 3] = (px[k] - cw / 2 + (rand() - 0.5) * 2) * sc;
      out[i * 3 + 1] = -(px[k + 1] - ch / 2 + (rand() - 0.5) * 2) * sc;
      out[i * 3 + 2] = (rand() - 0.5) * depth;
    }
    return out;
  }

  // a browser window: frame, three dots, a title, text lines and an image block
  function browser() {
    return sampleDraw(
      1400,
      940,
      (g) => {
        g.lineWidth = 30;
        g.beginPath();
        g.roundRect(160, 80, 1080, 780, 48);
        g.stroke();
        g.fillRect(160, 196, 1080, 22);
        [250, 312, 374].forEach((x) => {
          g.beginPath();
          g.arc(x, 138, 20, 0, 7);
          g.fill();
        });
        const bar = (x: number, y: number, w: number, h: number, r: number) => {
          g.beginPath();
          g.roundRect(x, y, w, h, r);
          g.fill();
        };
        bar(480, 118, 520, 40, 20);
        bar(260, 290, 560, 64, 16);
        bar(260, 400, 840, 22, 11);
        bar(260, 450, 720, 22, 11);
        bar(260, 500, 780, 22, 11);
        bar(260, 580, 380, 200, 22);
        bar(700, 580, 440, 200, 22);
      },
      7.4,
      0.5,
    );
  }

  // a closed ball of particles (a thick shell, no hole)
  function sphere() {
    const out = new Float32Array(N * 3);
    const R = 2.9;
    for (let i = 0; i < N; i++) {
      const u = 2 * rand() - 1;
      const a = rand() * Math.PI * 2;
      const r = R * (0.86 + rand() * 0.14);
      const q = Math.sqrt(1 - u * u);
      out[i * 3] = r * q * Math.cos(a);
      out[i * 3 + 1] = r * q * Math.sin(a);
      out[i * 3 + 2] = r * u;
    }
    return out;
  }

  // where the particles start before they gather into the name
  function scatter() {
    const out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const r = 9 + rand() * 14;
      const a = rand() * 6.28;
      const b = Math.acos(2 * rand() - 1);
      out[i * 3] = r * Math.sin(b) * Math.cos(a);
      out[i * 3 + 1] = Math.abs(r * Math.cos(b)) * 0.6 + 2;
      out[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    }
    return out;
  }

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3);
  const rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) rnd[i] = rand();
  const posAttr = new THREE.BufferAttribute(pos, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", posAttr);
  geo.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
  const [c0, c1, c2, c3] = colors.particles;
  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSize: { value: 30 },
      u0: { value: new THREE.Color(c0) },
      u1: { value: new THREE.Color(c1) },
      u2: { value: new THREE.Color(c2) },
      u3: { value: new THREE.Color(c3) },
      uC: { value: new THREE.Color(colors.ink) },
      uFade: { value: 1 },
    },
    vertexShader: particleVert,
    fragmentShader: particleFrag,
  });
  geometries.push(geo);
  materials.push(pMat);
  const cloud = new THREE.Points(geo, pMat);
  cloud.frustumCulled = false; // positions change every frame; the bounding sphere would be stale
  const holder = new THREE.Group();
  holder.position.set(0, 4.3, 0);
  holder.add(cloud);
  scene.add(holder);

  /* ---------------- build (after fonts) ---------------- */
  let shapes: Float32Array[] | null = null; // [name, </>, browser, sphere]
  const scat = scatter();
  const ready = Promise.all(
    [`900 300px ${fonts.display}`, `800 120px ${fonts.display}`, `600 360px ${fonts.text}`, `600 64px ${fonts.mono}`].map((f) =>
      document.fonts.load(f).catch(() => []),
    ),
  ).then(() => {
    if (disposed) return;
    shapes = [nameShape(), sampleText("</>", `600 360px ${fonts.text}`, 6.6, 1.4), browser(), sphere()];
    placeLabels();
  });

  /* ---------------- size ---------------- */
  let lastW = 0;
  let lastH = 0;
  let baseSize = 60;
  let sideNow = 0;
  let introStart = -1;
  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    baseSize = 88 * renderer.getPixelRatio() * Math.min(1.25, Math.max(0.75, h / 900));
  };

  function stageAt(p: number) {
    let idx = 0;
    let t = 0;
    for (let k = 0; k < MORPHS.length; k++) {
      const [a, b] = MORPHS[k];
      if (p >= b) idx = k + 1;
      else if (p > a) {
        idx = k;
        t = (p - a) / (b - a);
        break;
      }
    }
    return { idx, t: ease(cl(t)) };
  }

  const tmpV = new THREE.Vector3();
  const right = new THREE.Vector3();
  const look = new THREE.Vector3();

  function render(p: number, now: number) {
    if (disposed || !shapes) return;
    resize();
    const time = reduce ? 0 : now / 1000;
    const mobile = lastW < 760;

    /* particles */
    const { idx, t } = stageAt(p);
    const A = shapes[idx];
    const B = shapes[Math.min(idx + 1, shapes.length - 1)];
    const gather = introStart < 0 ? 0 : reduce ? 1 : ease(cl((now - introStart) / 1800));
    const turb = 4 * t * (1 - t);
    const open = idx === 3 ? ease(smooth(0.79, 0.87, p)) : 0;
    pMat.uniforms.uSize.value = baseSize * (idx === 0 ? 0.3 + 0.7 * t : 0.8);
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      const r = rnd[i];
      let x = A[j] + (B[j] - A[j]) * t;
      let y = A[j + 1] + (B[j + 1] - A[j + 1]) * t;
      let z = A[j + 2] + (B[j + 2] - A[j + 2]) * t;
      // swirl while morphing
      const sw = turb * (0.45 + r * 0.9);
      x += Math.sin(r * 40 + time * 1.3) * sw;
      y += Math.cos(r * 33 + time * 1.1) * sw * 0.7;
      z += Math.sin(r * 21 + time) * sw;
      // gentle breathing
      const br = 0.05 + r * 0.05;
      x += Math.sin(time * 0.9 + r * 12) * br;
      y += Math.cos(time * 0.8 + r * 9) * br;
      // intro: from scattered to shape
      if (gather < 1) {
        const g = cl(gather * 1.25 - r * 0.25);
        x = scat[j] + (x - scat[j]) * g;
        y = scat[j + 1] - 4.3 + (y - scat[j + 1] + 4.3) * g;
        z = scat[j + 2] + (z - scat[j + 2]) * g;
      }
      // the sphere opens at the front
      if (open > 0) {
        const rr = Math.hypot(x, y, z) || 1e-6;
        const th = Math.acos(Math.max(-1, Math.min(1, z / rr)));
        const ph = Math.atan2(y, x);
        const alpha = open * 1.35; // how wide the opening is (radians from the front)
        if (th < alpha) {
          const t2 = alpha + (th / alpha) * 0.28;
          const q = rr * Math.sin(t2);
          x = q * Math.cos(ph);
          y = q * Math.sin(ph);
          z = rr * Math.cos(t2);
        }
      }
      pos[j] = x;
      pos[j + 1] = y;
      pos[j + 2] = z;
    }
    posAttr.needsUpdate = true;

    /* camera orbit */
    const theta = -0.35 + p * Math.PI * 1.55;
    const zoom = ease(smooth(0.85, 0.97, p));
    const R = 12.5 * (1 - zoom);
    const camY = (2.3 + Math.sin(p * Math.PI * 2) * 0.5) * (1 - zoom) + 4.3 * zoom;
    camera.position.set(Math.sin(theta) * R, camY, Math.cos(theta) * R);
    // the object faces the camera so letters stay readable, plus a spin while it morphs
    holder.rotation.y = theta + t * Math.PI * 2 * (idx % 2 ? -1 : 1) + Math.sin(time * 0.4) * 0.08;
    holder.rotation.x = Math.sin(time * 0.3) * 0.04;
    holder.position.y = 4.3 + Math.sin(time * 0.7) * 0.12;
    holder.scale.setScalar(mobile ? Math.min(1, Math.max(0.5, camera.aspect * 1.15)) : 1);
    // where to look: shifted so the object sits beside the chapter text
    const c = idx + t;
    const k = Math.floor(c);
    const f = c - k;
    const sideTarget = mobile ? 0 : SIDE[Math.min(k, 3)] + (SIDE[Math.min(k + 1, 3)] - SIDE[Math.min(k, 3)]) * f;
    sideNow += (sideTarget - sideNow) * (reduce ? 1 : 0.08);
    right.set(Math.cos(theta), 0, -Math.sin(theta));
    look.copy(holder.position).addScaledVector(right, -sideNow * (1 - zoom));
    look.y -= 0.9 * (1 - zoom);
    if (zoom > 0) {
      tmpV.set(-Math.sin(theta), 0, -Math.cos(theta)).multiplyScalar(6 * zoom);
      look.add(tmpV);
    }
    camera.lookAt(look);
    camera.fov = 42 + smooth(0.6, 1, zoom) * 30;
    camera.updateProjectionMatrix();

    /* chapter text */
    chapters.forEach((el, i) => {
      const [a, b] = CHAP[i];
      const pad = 0.07;
      let v = p < a ? smooth(a - pad, a, p) : p > b ? 1 - smooth(b, b + pad, p) : 1;
      if (i === 0) v = introStart < 0 ? 0 : Math.min(v, smooth(0.45, 1, gather));
      const dir = p < a ? 1 : -1;
      el.style.opacity = v.toFixed(3);
      el.style.filter = reduce || v > 0.995 ? "none" : `blur(${((1 - v) * 14).toFixed(1)}px)`;
      el.style.transform = reduce ? "none" : `translate3d(0, ${(dir * (1 - v) * 60).toFixed(1)}px, 0) skewY(${(dir * (1 - v) * 4).toFixed(2)}deg)`;
      el.style.visibility = v < 0.01 ? "hidden" : "visible";
    });

    /* fly-through fade into the next section */
    fade.style.opacity = smooth(0.955, 1, p).toFixed(3);

    renderer.render(scene, camera);
  }

  return {
    ready,
    render,
    startIntro: (at) => {
      if (introStart < 0) introStart = at;
    },
    dispose: () => {
      disposed = true;
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
