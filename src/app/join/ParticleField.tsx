"use client";

import { useEffect, useRef } from "react";
import {
  MAX,
  R1,
  R2,
  R3,
  clamp,
  forms,
  mix,
  smooth,
  type FormName,
  type Palette,
  type RGB,
} from "./fieldForms";
import styles from "./field.module.css";

const VERTEX = `#version 300 es
layout(location=0) in vec2 at;
layout(location=1) in float size;
layout(location=2) in vec4 tint;
uniform vec2 view;
uniform float ratio;
out vec4 color;
out float px;
void main() {
  vec2 p = at / view * 2.0 - 1.0;
  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);
  px = size * ratio + 1.0;
  gl_PointSize = px;
  color = tint.yzwx; // stored as opacity, then red, green, blue
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
in vec4 color;
in float px;
out vec4 paint;
void main() {
  float d = length(gl_PointCoord - 0.5) * px;
  float a = color.a * clamp(px * 0.5 - d, 0.0, 1.0);
  paint = vec4(color.rgb * a, a);
}`;

/** Turns the zine cover into specks of ink: x, y, r, g, b for each particle. */
function readCover(img: HTMLImageElement) {
  const w = 216;
  const h = 324;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const ink: number[] = [];
  for (let k = 0; k < w * h; k++)
    if (data[k * 4] + data[k * 4 + 1] * 0.6 > 105) ink.push(k);
  if (!ink.length) return null;
  const out = new Float32Array(MAX * 5);
  // step through the ink evenly, in an order that never bunches up
  for (let i = 0; i < MAX; i++) {
    const k = ink[Math.floor(((i * 0.6180339887) % 1) * ink.length)];
    out[i * 5] = ((k % w) + R1[i]) / w;
    out[i * 5 + 1] = (Math.floor(k / w) + R2[i]) / h;
    for (let j = 0; j < 3; j++) out[i * 5 + 2 + j] = data[k * 4 + j] / 255;
  }
  return out;
}

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const read = (name: string): RGB => {
    const hex = css.getPropertyValue(name).trim().replace("#", "");
    return [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255) as RGB;
  };
  return {
    cream: read("--color-gray-25"),
    sand: read("--color-gray-200"),
    stone: read("--color-gray-500"),
    teal: read("--color-teal-500"),
    mint: read("--color-teal-100"),
    iris: read("--color-iris-500"),
    ember: read("--field-ember"),
  };
}

function start(canvas: HTMLCanvasElement, root: HTMLElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const view = gl.getUniformLocation(program, "view");
  const ratio = gl.getUniformLocation(program, "ratio");
  const data = new Float32Array(MAX * 7);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [
    [0, 2, 0],
    [1, 1, 8],
    [2, 4, 12],
  ].forEach(([slot, count, offset]) => {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, count, gl.FLOAT, false, 28, offset);
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const slots = [...root.querySelectorAll<HTMLElement>("[data-form]")];
  const pin = root.querySelector<HTMLElement>("[data-pin]");
  const needle = root.querySelector<HTMLElement>("[data-needle]");
  const colors = readPalette(root);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: -1e4, y: -1e4, on: 0 };
  let cover: Float32Array | null = null;
  let raf = 0;
  let clean = false;
  let W = 0;
  let H = 0;
  let D = 1;

  const stop = new AbortController();
  const img = new Image();
  img.onload = () => {
    cover = readCover(img);
    wake();
  };
  img.src = root.dataset.cover ?? "";

  function size() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    D = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * D);
    canvas.height = Math.round(H * D);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }

  function frame(now: number) {
    raf = 0;
    const edge = root.getBoundingClientRect();
    if (edge.top > H || edge.bottom < 0) {
      if (!clean) gl!.clear(gl!.COLOR_BUFFER_BIT);
      clean = true;
      return; // asleep until someone scrolls back
    }
    clean = false;
    const quiet = still.matches;
    const t = quiet ? 9 : now / 1000;
    const n = W < 700 ? 8000 : MAX;
    const middle = (H + 68) / 2; // below the site header
    const boxes = slots.map((el) => el.getBoundingClientRect());
    const centers = boxes.map((b) => b.top + b.height / 2);

    // which shape we're in, which comes next, and how far between them
    let a = 0;
    while (a < slots.length - 1 && centers[a + 1] <= middle) a++;
    const b = Math.min(a + 1, slots.length - 1);
    const gap = centers[b] - centers[a];
    const raw =
      a === b || centers[a] > middle ? 0 : (middle - centers[a]) / gap;
    const jump = slots[b].dataset.enter === "fade" || quiet;
    const k = jump ? +(raw > 0.5) : clamp((raw - 0.3) / 0.4);
    const veil = jump && a !== b ? smooth(0.02, 0.2, Math.abs(raw - 0.5)) : 1;

    const make = (j: number) => {
      const box = boxes[j];
      let p = quiet
        ? j === 0
          ? 1
          : 0.85
        : clamp((H - box.top) / (H + box.height));
      if (j === 0 && pin && !quiet) {
        const q = pin.getBoundingClientRect();
        const room = q.height - H;
        p = room > 80 ? clamp(-q.top / room) : clamp(p * 1.7 - 0.45);
        pin.dataset.beat = room > 80 && p < 0.62 ? "0" : "1";
      }
      let aim = 0;
      if (needle && slots[j].dataset.form === "compass") {
        const to = needle.getBoundingClientRect();
        aim = Math.atan2(
          to.top + to.height / 2 - (box.top + box.height / 2),
          to.left + to.width / 2 - (box.left + box.width / 2),
        );
      }
      return forms[slots[j].dataset.form as FormName]({
        w: box.width,
        h: box.height,
        t,
        p,
        n,
        aim,
        colors,
        cover,
      });
    };
    const from = k < 1 ? make(a) : null;
    const to = k > 0 ? make(b) : null;
    const A = new Float32Array(7);
    const B = new Float32Array(7);
    pointer.on *= 0.96;
    for (let i = 0; i < n; i++) {
      const m = from && to ? smooth(0, 1, k * 1.6 - R3[i] * 0.6) : to ? 1 : 0;
      if (from && m < 1) {
        from(i, A);
        A[0] += boxes[a].left;
        A[1] += boxes[a].top;
      }
      if (to && m > 0) {
        to(i, B);
        B[0] += boxes[b].left;
        B[1] += boxes[b].top;
      }
      const at = i * 7;
      const one = m <= 0 ? A : B;
      if (m > 0 && m < 1) {
        const loft = Math.sin(m * Math.PI);
        for (let j = 0; j < 7; j++) data[at + j] = mix(A[j], B[j], m);
        data[at] += loft * (R1[i] - 0.5) * 150;
        data[at + 1] += loft * (R2[i] - 0.5) * 110;
        data[at + 3] *= 1 - 0.55 * loft;
      } else for (let j = 0; j < 7; j++) data[at + j] = one[j];
      data[at + 3] *= veil;
      if (pointer.on > 0.01) {
        const dx = data[at] - pointer.x;
        const dy = data[at + 1] - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 80) {
          const push = (1 - d / 80) ** 2 * 26 * pointer.on;
          data[at] += (dx / d) * push;
          data[at + 1] += (dy / d) * push;
        }
      }
    }
    gl!.uniform2f(view, W, H);
    gl!.uniform1f(ratio, D);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, data, 0, n * 7);
    gl!.drawArrays(gl!.POINTS, 0, n);
    if (!quiet) wake();
  }
  function wake() {
    if (!raf && !document.hidden && !stop.signal.aborted)
      raf = requestAnimationFrame(frame);
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse" || still.matches) return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.on = 1;
  }

  const on = { signal: stop.signal, passive: true };
  addEventListener("scroll", wake, on);
  addEventListener("resize", size, on);
  addEventListener("pointermove", move, on);
  document.addEventListener("visibilitychange", wake, on);
  still.addEventListener("change", wake, on);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      root.dataset.flat = "true";
      stop.abort();
      cancelAnimationFrame(raf);
    },
    on,
  );
  // opening a question moves everything below it
  const layout = new ResizeObserver(wake);
  layout.observe(root);
  size();
  return () => {
    stop.abort();
    layout.disconnect();
    cancelAnimationFrame(raf);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}

/** One field of particles behind everything inside it. Any element with
    data-form becomes a place for it to settle, in page order. */
export default function ParticleField({
  cover,
  children,
}: {
  cover: string;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!root.current || !canvas.current) return;
    const stop = start(canvas.current, root.current);
    // no WebGL: the page closes the gaps and reads as text
    if (!stop) root.current.dataset.flat = "true";
    return stop ?? undefined;
  }, []);
  return (
    <div ref={root} data-cover={cover} className={styles.field}>
      <canvas ref={canvas} aria-hidden="true" className={styles.canvas} />
      {children}
    </div>
  );
}
