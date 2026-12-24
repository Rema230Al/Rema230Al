"use client";

import { useEffect, useRef } from "react";
import { onIntroDone } from "@/lib/intro";
import { prefersReducedNow } from "@/lib/hooks";

const DELAY = 2.5;
const PASS = 9;
const CYCLE = 18;

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uSeed, uPass, uHorizon, uBend;

const vec3 GREEN = vec3(.27, .92, .6);
const vec3 TEAL = vec3(.1, .5, .56);
const vec3 VIOLET = vec3(.42, .24, .68);

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .29 + noise(p * 4.3 + 19.) * .16; }

vec3 curtain(vec2 uv, float seed, float lift, float tall, float glow){
  float t = uTime * .05 + seed;
  float wide = uv.x * max(uRes.x / uRes.y, .9);
  float x = wide + (fbm(vec2(wide * 1.3 + seed, uv.y * .7 + t)) - .5) * .5;
  float off = uv.x - .5;
  float edge = uHorizon - uBend * off * off + lift + (fbm(vec2(x * 1.1 + seed * 3., t)) - .5) * .5;
  float h = uv.y - edge;
  float rays = .45 + .55 * fbm(vec2(x * 9. + seed, t * 2.5)) + .28 * (noise(vec2(x * 34., t * 4.)) - .5);
  float reach = tall * (.25 + .75 * glow) * (.55 + .9 * fbm(vec2(x * 2.4 + seed, t + 4.)));
  float body = smoothstep(-.07, .05, h) * exp(-max(h, 0.) / reach);
  float patches = .6 + .4 * smoothstep(.28, .68, fbm(vec2(x * 1.2 - t, seed + 2.)));
  vec3 tint = mix(GREEN, TEAL, smoothstep(0., .8 * reach, h));
  tint = mix(tint, VIOLET, smoothstep(.7 * reach, 2.4 * reach, h));
  return tint * body * rays * patches;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float side = mix(uv.x, 1. - uv.x, step(.5, hash(vec2(uSeed, 3.))));
  float away = (side - mix(-.6, 1.6, uPass)) / .32;
  float glow = exp(-away * away);
  vec3 light = curtain(uv, 1.7 + uSeed, .24, .2, glow) + .55 * curtain(uv, 6.3 + uSeed, .08, .22, glow);
  light *= glow * smoothstep(1., .7, uv.y);
  light += (hash(gl_FragCoord.xy) - .5) * .012 * glow;
  light = clamp(light, 0., 1.);
  gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
}`;

/** An aurora that crosses the sky above a planet's horizon, leaves it dark, then returns later in another shape. */
export default function Aurora({ horizon, className, arrive = false }: { horizon: number; className: string; arrive?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const reduce = prefersReducedNow();

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uRes = uniform("uRes");
    const uTime = uniform("uTime");
    const uSeed = uniform("uSeed");
    const uPass = uniform("uPass");
    const uBend = uniform("uBend");
    gl.uniform1f(uniform("uHorizon"), horizon);

    const paint = (time: number, seconds: number) => {
      gl.uniform1f(uTime, time);
      gl.uniform1f(uSeed, Math.floor(seconds / CYCLE) * 4.7);
      gl.uniform1f(uPass, Math.min(1, (seconds % CYCLE) / PASS));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.round(w * 0.6);
      canvas.height = Math.round(h * 0.6);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uBend, (w * w) / (2 * Math.max(w, 800) * h));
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
    let seconds = arrive ? 0 : -DELAY;
    let arrived = !arrive;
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
      paint(time, Math.max(0, seconds));
    };

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const view = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        if (entry.isIntersecting) raf = requestAnimationFrame(draw);
        else if (arrive) {
          last = 0;
          seconds = 0;
          arrived = false;
        }
      },
      { threshold: arrive ? 0 : 0.35 },
    );
    const off = reduce ? undefined : onIntroDone(() => view.observe(canvas));

    return () => {
      off?.();
      size.disconnect();
      view.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [horizon, arrive]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute w-full ${className}`} />;
}
