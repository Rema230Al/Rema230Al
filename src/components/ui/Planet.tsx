"use client";

import { useRef } from "react";
import { PROJECTS } from "@/data/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { onIntroDone } from "@/lib/intro";
import { createShader } from "@/lib/shader";

const STILL_SECONDS = 3.6;
const TEXTURE = 512;
const FILM = PROJECTS.items.find((p) => p.video)!.video!;
const STILLS = PROJECTS.items.flatMap(({ image, globe }) => (image && globe ? [{ src: image.src, globe }] : []));
const SIDES = STILLS.length + 1;

const FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uTurn, uFloat;
uniform sampler2D uA, uB, uC, uD;
vec3 demo(float k, vec2 at){
  k = mod(k, 4.);
  if (k < .5) return texture2D(uA, at).rgb;
  if (k < 1.5) return texture2D(uB, at).rgb;
  if (k < 2.5) return texture2D(uC, at).rgb;
  return texture2D(uD, at).rgb;
}
float grain(float x){ return fract(sin(floor(x) * 91.7) * 437.5); }
float bands(float x){ float f = fract(x); return mix(grain(x), grain(x + 1.), f * f * (3. - 2. * f)); }
vec4 ice(float r){
  float soft = .012;
  float c = smoothstep(1.24, 1.3, r) * smoothstep(1.53 + soft, 1.53 - soft, r);
  float b = smoothstep(1.53 - soft, 1.53 + soft, r) * smoothstep(1.95 + soft, 1.95 - soft, r);
  float a = smoothstep(2.03 - soft, 2.03 + soft, r) * smoothstep(2.27 + soft, 2.27 - soft, r);
  a *= 1. - .4 * smoothstep(.03, .004, abs(r - 2.214));
  float fine = bands(r * 26.) * .65 + bands(r * 52.) * .35;
  float thick = c * (.1 + .16 * fine) + b * (.5 + .38 * fine) + a * (.34 + .16 * fine) + .03 * step(1.95, r) * step(r, 2.03);
  vec3 tint = c * vec3(.56, .5, .43) + b * mix(vec3(.72, .62, .48), vec3(.93, .87, .74), fine) + a * vec3(.76, .71, .63);
  return vec4(tint, thick);
}
void main(){
  vec2 p = (gl_FragCoord.xy / uSize * 2. - 1.) * 2.4;
  float pixel = 4.8 / uSize.x;
  float r = length(p);
  vec3 n = vec3(p, sqrt(max(0., 1. - r * r)));
  vec3 sun = normalize(vec3(-.5, .5, .72));
  mat2 lean = mat2(.94, -.342, .342, .94);
  vec3 sunward = vec3(lean * sun.xy, sun.z);
  vec3 pole = vec3(0., .966, .26);
  vec3 center = vec3(0., uFloat, 0.);

  float x = atan(n.x, n.z) / 3.14159 + uTurn + .5, y = asin(clamp(n.y, -1., 1.)) / 3.14159 + .5;
  vec3 color = demo(floor(x), vec2(fract(x), 1. - y));
  float day = dot(n, sun);
  color *= mix(.1, 1.04, smoothstep(-.2, .62, day));
  vec3 ground = vec3(lean * n.xy, n.z);
  float reach = dot(center - ground, pole) / dot(sunward, pole);
  color *= 1. - .5 * ice(length(ground + reach * sunward - center)).a * step(0., reach);
  color = min(color, 1.);
  float disc = 1. - smoothstep(1. - pixel, 1. + pixel * .5, r);

  vec2 q = lean * p - center.xy;
  vec3 spot = vec3(q, -q.y / .26 * .966);
  vec4 ring = ice(length(spot));
  vec3 lifted = spot + center;
  float along = dot(lifted, sunward);
  float shade = step(along, 0.) * smoothstep(1.03, .95, length(lifted - along * sunward));
  ring.rgb *= 1. - .92 * shade;
  ring.a *= .82;
  float over = q.y < 0. ? 1. : 1. - disc;
  float veil = ring.a * over;
  gl_FragColor = vec4(mix(color * disc, ring.rgb, veil), disc + veil * (1. - disc));
}`;

export default function Planet({ className }: { className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useGSAP((_context, contextSafe) => {
    const canvas = ref.current!;
    const shader = createShader(canvas, FRAGMENT);
    if (!shader || !contextSafe) return;
    const { gl } = shader;
    const reduce = prefersReducedNow();
    const spin = { turn: 1 };
    const square = document.createElement("canvas").getContext("2d")!;
    square.canvas.width = square.canvas.height = TEXTURE;

    const wrap = (side: number, source: CanvasImageSource, [x, y, size]: readonly [number, number, number]) => {
      square.fillStyle = "#0b0b0d";
      square.fillRect(0, 0, TEXTURE, TEXTURE);
      square.drawImage(source, x, y, size, size, 0, 0, TEXTURE, TEXTURE);
      gl.activeTexture(gl.TEXTURE0 + side);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, square.canvas);
    };
    const film = document.createElement("video");
    const wrapFilm = () => wrap(0, film, [(film.videoWidth - film.videoHeight) * 0.2, 0, film.videoHeight]);

    const paint = (time: number) => {
      if (!film.paused && film.readyState > 1) wrapFilm();
      shader.set("uFloat", reduce ? 0 : Math.sin(time * 1.1) * 0.13);
      shader.set("uTurn", reduce ? 1 : spin.turn + Math.sin(time * 0.53) * 0.035 + window.scrollY / window.innerHeight);
      shader.draw();
    };

    for (let side = 0; side < SIDES; side++) {
      gl.activeTexture(gl.TEXTURE0 + side);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([10, 22, 51]));
      shader.setTexture(`u${"ABCD"[side]}`, side);
    }

    const images = STILLS.map(({ src, globe }, i) => {
      const image = new Image();
      image.onload = () => {
        wrap(i + 1, image, globe);
        if (reduce) paint(0);
      };
      image.src = src;
      return image;
    });

    const face = contextSafe((side: number) => gsap.to(spin, { turn: side, duration: 1.3, ease: "power2.inOut" }));
    const turnTo = contextSafe((side: number) => {
      if (side % SIDES) {
        film.pause();
        face(side);
        gsap.delayedCall(STILL_SECONDS, turnTo, [side + 1]);
        return;
      }
      film.currentTime = 0;
      film.play().then(
        () => face(side),
        () => gsap.delayedCall(STILL_SECONDS, turnTo, [side + 1]),
      );
    });

    film.muted = true;
    film.playsInline = true;
    film.onended = () => turnTo(Math.round(spin.turn) + 1);

    const size = new ResizeObserver(() => {
      const width = canvas.clientWidth * 2;
      shader.resize(width, width);
      shader.set("uSize", canvas.width, canvas.height);
      paint(0);
    });
    size.observe(canvas);

    const tick = (time: number) => {
      if (window.scrollY < window.innerHeight) paint(time);
    };
    if (!reduce) gsap.ticker.add(tick);
    const off = reduce
      ? undefined
      : onIntroDone(() => {
          film.src = FILM.src;
          turnTo(0);
        });

    return () => {
      off?.();
      size.disconnect();
      gsap.ticker.remove(tick);
      images.forEach((image) => (image.onload = null));
      film.onended = null;
      film.pause();
      film.removeAttribute("src");
      film.load();
    };
  });

  return <canvas ref={ref} aria-hidden className={className} />;
}
