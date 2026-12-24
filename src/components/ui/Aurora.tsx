"use client";

import { useEffect, useRef } from "react";

const COLORS = {
  uTop: [5, 14, 30],
  uBottom: [5, 28, 34],
  uLow: [64, 214, 150],
  uMid: [28, 140, 158],
  uHigh: [104, 70, 176],
};

const VERTEX = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uScroll, uPower;
uniform vec3 uTop, uBottom, uLow, uMid, uHigh;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .29 + noise(p * 4.3 + 19.) * .16; }

vec3 curtain(vec2 uv, float seed, float base, float slope, float tall){
  float t = uTime * .03 + seed;
  float x = uv.x + (fbm(vec2(uv.x * 1.3 + seed, uv.y * .7 + t)) - .5) * .5;
  float edge = base + slope * uv.x + (fbm(vec2(x * 1.1 + seed * 3., t)) - .5) * .62;
  float h = uv.y - edge;
  float rays = .45 + .55 * fbm(vec2(x * 9. + seed, t * 2.5)) + .28 * (noise(vec2(x * 34., t * 4.)) - .5);
  float reach = tall * (.55 + .9 * fbm(vec2(x * 2.4 + seed, t + 4.)));
  float body = smoothstep(-.07, .05, h) * exp(-max(h, 0.) / reach);
  float patches = smoothstep(.3, .72, fbm(vec2(x * 1.2 - t, seed + 2.)));
  vec3 tint = mix(uLow, uMid, smoothstep(0., .8 * reach, h));
  tint = mix(tint, uHigh, smoothstep(.7 * reach, 2.4 * reach, h));
  return tint * body * rays * patches;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 q = vec2(uv.x * max(uRes.x / uRes.y, .9), uv.y);
  q.y += .14 * sin(uScroll * .8);
  vec3 col = mix(uBottom, uTop, smoothstep(0., .9, uv.y));
  vec3 light = curtain(q, 1.7 + uScroll * .15, .5, .1, .2) + .6 * curtain(q * 1.15, 6.3 + uScroll * .2, .22, -.05, .26);
  light += uMid * .16 * fbm(q * 1.4 + 3.) + uHigh * .1 * fbm(q * 1.1 + vec2(9., uTime * .01));
  col = 1. - (1. - col) * (1. - light * uPower);
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .014;
  gl_FragColor = vec4(col, 1.);
}`;

export default function Aurora() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    for (const [name, color] of Object.entries(COLORS)) {
      gl.uniform3fv(uniform(name), color.map((c) => c / 255));
    }
    const uRes = uniform("uRes");
    const uTime = uniform("uTime");
    const uScroll = uniform("uScroll");
    const uPower = uniform("uPower");

    const resize = () => {
      canvas.width = Math.round(window.innerWidth * 0.6);
      canvas.height = Math.round(window.innerHeight * 0.6);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };

    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 32) return;
      last = now;
      const screens = window.scrollY / window.innerHeight;
      gl.uniform1f(uTime, reduce ? 0 : now / 1000);
      gl.uniform1f(uScroll, reduce ? 0 : screens);
      gl.uniform1f(uPower, 0.8 - 0.3 * Math.min(1, screens));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
