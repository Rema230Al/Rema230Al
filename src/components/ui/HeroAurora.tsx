"use client";

import { useRef, type RefObject } from "react";
import { AURORA_GLSL, AURORA_SCALE, auroraBend } from "@/lib/aurora";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { createShader } from "@/lib/shader";

export type AuroraClock = { time: number; speed: number };

const PASS = 9;
const CYCLE = 14;
const FRAME = 0.032;

const FRAGMENT = `${AURORA_GLSL}
uniform vec2 uSeed;
uniform float uLeft, uRight;

vec3 sheet(vec2 uv, float p, float middle, float level, float seed){
  float away = (uv.x - middle) / .3;
  float glow = exp(-away * away) * smoothstep(0., .16, p) * smoothstep(1., .74, p);
  if (glow < .004) return vec3(0.);
  float off = uv.x - .5;
  float base = level - .4 * uBend * off * off;
  return glow * (curtain(uv, seed, base, .24, glow) + .5 * curtain(uv, seed + 4.6, base - .15, .24, glow));
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 light = sheet(uv, uLeft, mix(.14, .36, uLeft), mix(-.12, .78, uLeft), 1.7 + uSeed.x)
             + sheet(uv, uRight, mix(.64, .86, uRight), mix(.78, -.12, uRight), 9.2 + uSeed.y);
  light *= smoothstep(1.02, .72, uv.y);
  light += (hash(gl_FragCoord.xy) - .5) * .012 * light.g;
  light = clamp(light, 0., 1.);
  gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
}`;

export default function HeroAurora({ clock, className }: { clock: RefObject<AuroraClock>; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    const canvas = ref.current!;
    const shader = createShader(canvas, FRAGMENT);
    if (!shader) return;
    const reduce = prefersReducedNow();

    const paint = (time: number) => {
      const late = time + CYCLE / 2;
      shader.set("uTime", time);
      shader.set("uSeed", Math.floor(time / CYCLE) * 4.7, Math.floor(late / CYCLE) * 4.7);
      shader.set("uLeft", Math.min(1, (time % CYCLE) / PASS));
      shader.set("uRight", late < CYCLE ? 0 : Math.min(1, (late % CYCLE) / PASS));
      shader.draw();
    };

    const size = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = canvas;
      shader.resize(w * AURORA_SCALE, h * AURORA_SCALE);
      shader.set("uRes", canvas.width, canvas.height);
      shader.set("uBend", auroraBend(w, h));
      paint(reduce ? CYCLE + 1.5 : clock.current.time);
    });
    size.observe(canvas);

    let waited = 0;
    const tick = (_time: number, delta: number) => {
      if (window.scrollY > window.innerHeight) return;
      clock.current.time += (delta / 1000) * clock.current.speed;
      waited += delta / 1000;
      if (waited < FRAME) return;
      waited = 0;
      paint(clock.current.time);
    };
    if (!reduce) gsap.ticker.add(tick);

    return () => {
      size.disconnect();
      gsap.ticker.remove(tick);
    };
  });

  return <canvas ref={ref} aria-hidden className={className} />;
}
