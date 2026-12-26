import * as THREE from "three";
import { badgeDrop } from "./badgeDrop";
import { createCanvas, type BadgeFonts, type BadgePrints } from "./badgeFaces";

export type BadgeMotion = { fall: number; step: number };

const WIDTH = 2.1;
const HEIGHT = 3;
const DEPTH = 0.04;
const BEVEL = 0.012;
const CLIP_Y = 1.93;
const STRAP_HALF = 0.125;
const STRAP_ROWS = 48;
const MOBILE_TOP = 116;
const MOBILE_TEXT = 460;
const SETTLED = 60;
const SUN = new THREE.Vector3(-3.6, 4.6, 8);

const roundedRect = <T extends THREE.Path>(path: T, width: number, height: number, radius: number, y = 0) => {
  const x = -width / 2;
  const bottom = y - height / 2;
  path.moveTo(x + radius, bottom);
  path.absarc(-x - radius, bottom + radius, radius, -Math.PI / 2, 0);
  path.absarc(-x - radius, bottom + height - radius, radius, 0, Math.PI / 2);
  path.absarc(x + radius, bottom + height - radius, radius, Math.PI / 2, Math.PI);
  path.absarc(x + radius, bottom + radius, radius, Math.PI, Math.PI * 1.5);
  return path;
};

const cardShape = () => {
  const shape = roundedRect(new THREE.Shape(), WIDTH - BEVEL * 2, HEIGHT - BEVEL * 2, 0.15 - BEVEL);
  shape.holes.push(roundedRect(new THREE.Path(), 0.44 + BEVEL * 2, 0.1 + BEVEL * 2, 0.05 + BEVEL, 1.29));
  return shape;
};

const createStudio = (renderer: THREE.WebGLRenderer) => {
  const studio = new THREE.Scene();
  const panels = [
    { size: [5, 8], at: [-9, 5, 5], light: 9 },
    { size: [1.2, 10], at: [9, 1, -3], light: 5 },
    { size: [9, 2], at: [0, -9, 4], light: 0.5 },
    { size: [10, 10], at: [0, 2, 14], light: 0.04 },
  ];
  for (const { size, at, light } of panels) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(light, light, light), side: THREE.DoubleSide });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), material);
    panel.position.set(at[0], at[1], at[2]);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.02);
  generator.dispose();
  return target;
};

const createTexture = (canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
};

const strapPrint = (fonts: BadgeFonts) =>
  createCanvas(2048, 256, (ctx) => {
    ctx.fillStyle = "#e9e9e3";
    ctx.fillRect(0, 0, 2048, 256);
    ctx.fillStyle = "#121214";
    ctx.fontStretch = "expanded";
    ctx.font = `900 118px ${fonts.name}`;
    ctx.textBaseline = "middle";
    ctx.fillText("REMAS ALSULAMI", 230, 134, 1190);
    ctx.globalAlpha = 0.1;
    for (let x = 0; x < 2048; x += 6) ctx.fillRect(x, 0, 2, 256);
    for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 2048, 2);
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, 12, 2048, 3);
    ctx.fillRect(0, 241, 2048, 3);
  });

const createStrand = (material: THREE.Material) => {
  const geometry = new THREE.BufferGeometry();
  const count = (STRAP_ROWS + 1) * 2;
  const uv: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= STRAP_ROWS; row++) {
    uv.push((row / STRAP_ROWS) * 0.85, 0, (row / STRAP_ROWS) * 0.85, 1);
    const a = row * 2;
    if (row < STRAP_ROWS) index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const strand = new THREE.Mesh(geometry, material);
  strand.frustumCulled = false;
  return strand;
};

export function createBadge(canvas: HTMLCanvasElement, { fonts, faces }: BadgePrints, still: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 5, 60);
  const studio = createStudio(renderer);
  scene.environment = studio.texture;
  scene.environmentIntensity = 0.8;

  const sun = new THREE.DirectionalLight(0xfffdf8, 3.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.004;
  sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  scene.add(sun, sun.target);

  const rig = new THREE.Group();
  const card = new THREE.Group();
  rig.add(card);
  scene.add(rig);

  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  add(
    card,
    new THREE.ExtrudeGeometry(cardShape(), {
      depth: DEPTH - BEVEL * 2,
      bevelSize: BEVEL,
      bevelThickness: BEVEL,
      bevelSegments: 4,
      curveSegments: 24,
    }).translate(0, 0, BEVEL - DEPTH / 2),
    new THREE.MeshPhysicalMaterial({ color: "#f0f0ec", roughness: 0.4, clearcoat: 0.5 }),
  );

  const prints = faces.map((face) => createTexture(face, renderer));
  prints.forEach((print) => renderer.initTexture(print));
  const sides = [0, Math.PI].map((turn) => {
    const geometry = new THREE.ShapeGeometry(cardShape(), 24);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / WIDTH + 0.5, position.getY(i) / HEIGHT + 0.5);
    const material = new THREE.MeshPhysicalMaterial({ map: prints[0], roughness: 1, specularIntensity: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
    const side = add(card, geometry, material);
    side.castShadow = false;
    side.rotation.y = turn;
    side.position.z = Math.cos(turn) * (DEPTH / 2 + 0.0008);
    return material;
  });

  const steel = new THREE.MeshStandardMaterial({ color: "#c4c4c6", metalness: 1, roughness: 0.24 });
  const ring = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    return new THREE.Vector3(0, 1.47 + Math.sin(angle) * 0.19, Math.cos(angle) * 0.1);
  });
  add(card, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 90, 0.024, 14, true), steel);
  const swivel = [[0, 0], [0.05, 0], [0.062, 0.012], [0.062, 0.05], [0.04, 0.062], [0.04, 0.085], [0.075, 0.097], [0.075, 0.15], [0.06, 0.165], [0, 0.165]];
  add(rig, new THREE.LatheGeometry(swivel.map(([x, y]) => new THREE.Vector2(x, y)), 40), steel).position.y = 1.64;
  add(
    rig,
    new THREE.ExtrudeGeometry(roundedRect(new THREE.Shape(), 0.3, 0.2, 0.035), {
      depth: 0.06,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 4,
    }).translate(0, 1.9, -0.03),
    steel,
  );

  const strapTexture = createTexture(strapPrint(fonts), renderer);
  const strapMaterial = new THREE.MeshStandardMaterial({ map: strapTexture, roughness: 0.88, side: THREE.DoubleSide });
  const strands = [-1, 1].map((side) => {
    const mesh = createStrand(strapMaterial);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return { side, mesh };
  });

  const home = new THREE.Vector3();
  const anchor = new THREE.Vector3();
  const clip = new THREE.Vector3();
  const top = new THREE.Vector3();
  const point = new THREE.Vector3();
  const across = new THREE.Vector3();
  let dropHeight = 0;
  let time = 0;
  let sinceCatch = SETTLED;
  let caught = still;
  let lastYaw = 0;
  let sway = 0;
  let swaySpeed = 0;

  const drawStrand = (mesh: THREE.Mesh, side: number, slack: number) => {
    const position = mesh.geometry.attributes.position as THREE.BufferAttribute;
    clip.set(0, CLIP_Y, side * 0.014).applyMatrix4(rig.matrixWorld);
    top.set(anchor.x + side * 0.42, anchor.y, anchor.z - side * 0.1);
    for (let row = 0; row <= STRAP_ROWS; row++) {
      const t = row / STRAP_ROWS;
      const bow = Math.sin(Math.PI * t);
      point.lerpVectors(clip, top, t);
      point.x += bow * (side * slack - sway * 0.7);
      point.z += bow * slack * side * 0.35;
      const twist = rig.rotation.y * (1 - t) + side * 0.35 * bow + sway * bow * 1.5;
      across.set(Math.cos(twist), Math.sin(rig.rotation.z) * (1 - t) - side * 0.12 * t, -Math.sin(twist)).multiplyScalar(STRAP_HALF);
      position.setXYZ(row * 2, point.x + across.x, point.y + across.y, point.z + across.z);
      position.setXYZ(row * 2 + 1, point.x - across.x, point.y - across.y, point.z - across.z);
    }
    position.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  };

  const render = ({ fall, step }: BadgeMotion, delta: number) => {
    const turn = step - 0.191 * Math.sin(2 * Math.PI * step) + 0.024 * Math.sin(4 * Math.PI * step);
    const from = THREE.MathUtils.clamp(Math.floor(turn), 0, faces.length - 2);
    sides[from % 2].map = prints[from];
    sides[(from + 1) % 2].map = prints[from + 1];

    time += delta;
    sinceCatch = fall === 1 && !caught ? 0 : sinceCatch + delta;
    caught = fall === 1;
    const yaw = (still ? Math.round(step) : turn) * Math.PI;
    if (delta) {
      const push = THREE.MathUtils.clamp((yaw - lastYaw) / delta, -9, 9);
      swaySpeed += (-sway * 34 - swaySpeed * 4.2 + push * 0.42) * delta;
      sway += swaySpeed * delta;
    }
    lastYaw = yaw;

    const { y, swing, roll, pitch } = badgeDrop(fall, sinceCatch, dropHeight);
    const angle = swing + Math.sin(time * 0.6) * 0.012 + sway * 0.12;
    const reach = anchor.y - home.y - CLIP_Y;
    rig.position.set(home.x + Math.sin(angle) * reach, home.y + y + Math.sin(time * 0.8) * 0.025, 0);
    rig.rotation.set(pitch + Math.sin(time * 0.5) * 0.035, sway * 0.5, 0.05 + angle + roll + sway * 0.35);
    card.rotation.y = yaw + Math.sin(time * 0.45) * 0.12;
    rig.updateMatrixWorld();
    sun.target.position.copy(rig.position);
    sun.position.copy(rig.position).add(SUN);

    const slack = 0.03 + Math.min(1.1, 0.8 * Math.sqrt(Math.max(0, y)));
    strands.forEach(({ mesh, side }) => drawStrand(mesh, side, slack));
    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    const wide = width > 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, wide ? 2 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const cardHeight = THREE.MathUtils.clamp(height - MOBILE_TEXT, 100, 330);
    const view = wide ? Math.max(5.35, 7.9 / camera.aspect) : (HEIGHT * height) / cardHeight;
    camera.position.z = view / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix();
    home.set(wide ? -view * camera.aspect * 0.21 : 0, wide ? -0.45 : view * (0.5 - MOBILE_TOP / height) - HEIGHT / 2, 0);
    anchor.set(home.x, view / 2 + 1.2, 0);
    dropHeight = view / 2 - home.y + 1.7;
  };

  const dispose = () => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      object.material.dispose();
    });
    [...prints, strapTexture, studio].forEach((resource) => resource.dispose());
    renderer.dispose();
  };

  const ready = renderer.compileAsync(scene, camera);

  return { ready, render, resize, dispose };
}
