"use client";

import { useEffect, useRef } from "react";
import { AURORA_GLSL, AURORA_SCALE, auroraBend } from "@/lib/aurora";
import { prefersReducedNow } from "@/lib/hooks";
import { onIntroDone } from "@/lib/intro";
import { createShader } from "@/lib/shader";

const PASS = 9;
const CYCLE = 18;

const FRAGMENT = `${AURORA_GLSL}
uniform float uSeed, uPass, uHorizon;

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float side = mix(uv.x, 1. - uv.x, step(.5, hash(vec2(uSeed, 3.))));
  float away = (side - mix(-.6, 1.6, uPass)) / .32;
  float glow = exp(-away * away);
  float off = uv.x - .5;
  float base = uHorizon - uBend * off * off;
  vec3 light = curtain(uv, 1.7 + uSeed, base + .24, .2, glow) + .55 * curtain(uv, 6.3 + uSeed, base + .08, .22, glow);
  light *= glow * smoothstep(1., .7, uv.y);
  light += (hash(gl_FragCoord.xy) - .5) * .012 * glow;
  light = clamp(light, 0., 1.);
  gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
}`;

export default function Aurora({ horizon, className }: { horizon: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const shader = createShader(canvas, FRAGMENT);
    if (!shader) return;
    const reduce = prefersReducedNow();
    shader.set("uHorizon", horizon);

    const paint = (time: number, seconds: number) => {
      shader.set("uTime", time);
      shader.set("uSeed", Math.floor(seconds / CYCLE) * 4.7);
      shader.set("uPass", Math.min(1, (seconds % CYCLE) / PASS));
      shader.draw();
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      shader.resize(w * AURORA_SCALE, h * AURORA_SCALE);
      shader.set("uRes", canvas.width, canvas.height);
      shader.set("uBend", auroraBend(w, h));
      if (reduce) paint(PASS / 2, PASS / 2);
    };

    const scrolled = () => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const left = scrollHeight - clientHeight - window.scrollY;
      return 1 - left / (scrollHeight - window.scrollY - canvas.getBoundingClientRect().top);
    };

    let raf = 0;
    let last = 0;
    let time = 0;
    let seconds = 0;
    let arrived = false;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 32) return;
      const step = last && (now - last) / 1000;
      last = now;
      time += step;
      seconds += step;
      if (!arrived) {
        const middle = PASS / 2;
        const progress = scrolled();
        seconds += Math.max(0, progress * middle - seconds) * Math.min(1, step * 4);
        seconds = Math.min(seconds, middle);
        arrived = progress > 0.98 && seconds > middle * 0.95;
      }
      paint(time, seconds);
    };

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(draw);
      else {
        last = 0;
        seconds = 0;
        arrived = false;
      }
    });
    const off = reduce ? undefined : onIntroDone(() => view.observe(canvas));

    return () => {
      off?.();
      size.disconnect();
      view.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [horizon]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute w-full ${className}`} />;
}
