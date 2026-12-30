"use client";
// Gradient-descent background (style guide 06 → "Gradient descent"):
// thin level curves of a random loss landscape — a bowl with one deep goal
// basin, a couple of small traps and some bumps — in one flat line color.
// On interactive surfaces a maroon ball descends with momentum
// (overshooting and swinging) from a random start; click anywhere in the
// upper part of the section to drop a new one.
import { useEffect, useRef } from "react";
import styles from "./LossLandscape.module.css";

const GRID = 10; // px between field samples for marching squares
const LEVELS = 22; // number of contour levels
// Region the intro ball's whole path must stay inside (fractions of w/h),
// so it plays out on the right, clear of the hero text.
const PATH_BOX = { x0: 0.5, x1: 0.98, y0: 0.2, y1: 0.5 };
// Clicks below this fraction of the section height are ignored (the
// landscape is kept clear of the bottom of the section).
const REACH = 0.8 * 1.05 - 0.025 - 0.03;

const rand = (a, b) => a + Math.random() * (b - a);
const randAngle = () => rand(0, Math.PI);

// Random landscape, in units where y ∈ [0, 1] and x is scaled by aspect.
function makeLandscape() {
  const goal = {
    fx: rand(0.82, 0.9),
    y: rand(0.33, 0.4),
    depth: rand(0.9, 1.15),
    size: rand(0.04, 0.06),
    stretch: rand(1.2, 2.2),
    angle: randAngle(),
  };
  const start = { fx: rand(0.6, 0.7), fy: rand(0.27, 0.35) };

  // Small local minima on the way from start to goal.
  const traps = [];
  for (let i = 0, n = Math.random() < 0.5 ? 1 : 2; i < n; i++) {
    const t = rand(0.3, 0.7);
    traps.push({
      fx: start.fx + (goal.fx - start.fx) * t + rand(-0.015, 0.015),
      y: start.fy + (goal.y - start.fy) * t + rand(-0.03, 0.03),
      depth: rand(0.18, 0.32),
      size: 0.01,
      stretch: rand(1, 1.6),
      angle: randAngle(),
    });
  }

  const bumps = [];
  // A few sharp bumps near the action…
  for (let i = 0, n = Math.random() < 0.5 ? 1 : 2; i < n; i++) {
    const b = {
      fx: rand(0.55, 0.95),
      y: rand(0.1, 0.5),
      height: rand(0.15, 0.27),
      size: rand(0.012, 0.024),
      stretch: rand(1, 2),
      angle: randAngle(),
    };
    if (Math.abs(b.fx - goal.fx) > 0.06 || Math.abs(b.y - goal.y) > 0.12) bumps.push(b);
  }
  // …and broad hills/dips anywhere for texture.
  for (let i = 0, n = 3 + Math.floor(3 * Math.random()); i < n; i++) {
    const b = {
      fx: rand(0, 1),
      y: rand(-0.05, 1),
      height: rand(0.06, 0.18) * (Math.random() < 0.5 ? -1 : 1),
      size: rand(0.04, 0.14),
      stretch: rand(1, 2.5),
      angle: randAngle(),
    };
    if (Math.abs(b.fx - goal.fx) > 0.12 || Math.abs(b.y - goal.y) > 0.2) bumps.push(b);
  }
  return { goal, traps, bumps, start };
}

// Rotated, stretched Gaussian.
function gaussian(x, y, cx, cy, size, stretch = 1, angle = 0) {
  const dx = x - cx;
  const dy = y - cy;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const u = (dx * c + dy * s) / stretch;
  const v = (-dx * s + dy * c) * Math.sqrt(stretch);
  return Math.exp(-(u * u + v * v) / size);
}

// Loss function f(x, y) for a landscape at a given aspect ratio.
function lossField(aspect, land) {
  const wells = [land.goal, ...land.traps].map((p) => ({ ...p, x: p.fx * aspect }));
  const bumps = land.bumps.map((p) => ({ ...p, x: p.fx * aspect }));
  const goal = wells[0];
  return (x, y) => {
    let v = 0.3 * (((x - goal.x) / aspect) ** 2 + (y - goal.y) ** 2);
    for (const p of wells) v -= p.depth * gaussian(x, y, p.x, p.y, p.size, p.stretch, p.angle);
    for (const p of bumps) v += p.height * gaussian(x, y, p.x, p.y, p.size, p.stretch, p.angle);
    return v;
  };
}

// Marching squares: line segments where the sampled field crosses `level`.
const CASES = {
  1: [["W", "S"]], 2: [["S", "E"]], 3: [["W", "E"]], 4: [["N", "E"]],
  5: [["W", "N"], ["S", "E"]], 6: [["N", "S"]], 7: [["W", "N"]], 8: [["W", "N"]],
  9: [["N", "S"]], 10: [["W", "S"], ["N", "E"]], 11: [["N", "E"]], 12: [["W", "E"]],
  13: [["S", "E"]], 14: [["W", "S"]],
};
function contourSegments(field, cols, rows, level) {
  const segs = [];
  const t = (a, b) => (level - a) / (b - a);
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const tl = field[j * cols + i];
      const tr = field[j * cols + i + 1];
      const br = field[(j + 1) * cols + i + 1];
      const bl = field[(j + 1) * cols + i];
      const idx = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
      if (idx === 0 || idx === 15) continue;
      const x = GRID * i;
      const y = GRID * j;
      const pts = {
        N: [x + GRID * t(tl, tr), y],
        E: [x + GRID, y + GRID * t(tr, br)],
        S: [x + GRID * t(bl, br), y + GRID],
        W: [x, y + GRID * t(tl, bl)],
      };
      for (const [a, b] of CASES[idx]) segs.push([pts[a], pts[b]]);
    }
  }
  return segs;
}

// Group segments into connected curves (segments sharing an endpoint).
// Each curve is returned as a flat list of segment endpoints [a, b, a, b, …].
function curves(segs) {
  const parent = segs.map((_, n) => n);
  const find = (n) => (parent[n] === n ? n : (parent[n] = find(parent[n])));
  const byPoint = new Map();
  segs.forEach((seg, n) => {
    for (const [x, y] of seg) {
      const key = `${Math.round(x * 100)},${Math.round(y * 100)}`;
      if (byPoint.has(key)) parent[find(n)] = find(byPoint.get(key));
      else byPoint.set(key, n);
    }
  });
  const groups = new Map();
  segs.forEach((seg, n) => {
    const root = find(n);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(seg[0], seg[1]);
  });
  return groups.values();
}

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export default function LossLandscape({
  interactive = true,
  outcome = "random", // "random" | "stuck" (ball settles in a trap)
  tone = "paper", // "paper" | "maroon" (white lines on a maroon section)
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const host = canvas.parentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let land = null;
    let f = null; // loss function in normalized units
    let contours = null; // offscreen canvas with the level curves
    let path = []; // ball path in px
    let cumLen = []; // cumulative path length
    let drop = null; // last drop point (fractions)
    let showBall = false;
    let elapsed = 0;
    let duration = 0;
    let travelled = 0;
    let raf = 0;
    let lastTs = 0;
    let resizeTimer = 0;

    const readPalette = () => {
      const root = getComputedStyle(document.documentElement);
      const dark = document.documentElement.dataset.theme === "dark";
      const maroon = root.getPropertyValue("--maroon-rgb").trim() || "128,0,0";
      if (tone === "maroon") {
        return { background: null, line: [255, 255, 255], alpha: 0.13, maroon };
      }
      return {
        background: root.getPropertyValue("--paper").trim() || (dark ? "#171412" : "#fbfaf8"),
        line: dark ? [174, 168, 160] : [120, 114, 106],
        alpha: dark ? 0.32 : 0.3,
        maroon,
      };
    };
    let palette = readPalette();

    // Gradient descent with momentum from (fx, fy); returns px points.
    function descend(fx, fy) {
      let x = (width / height) * fx;
      let y = fy;
      let vx = 0;
      let vy = 0;
      const pts = [[x, y]];
      for (let k = 0; k < 900; k++) {
        const gx = (f(x + 0.001, y) - f(x - 0.001, y)) / 0.002;
        const gy = (f(x, y + 0.001) - f(x, y - 0.001)) / 0.002;
        vx = 0.82 * vx - 0.0012 * gx;
        vy = 0.82 * vy - 0.0012 * gy;
        x += vx;
        y += vy;
        pts.push([x, y]);
        if (Math.hypot(vx, vy) < 2e-5 && Math.hypot(gx, gy) < 0.02) break;
      }
      return pts.map(([px, py]) => [px * height, py * height]);
    }

    // Pick a landscape whose intro path stays in PATH_BOX and ends where we
    // want: usually in the goal, sometimes stuck in a trap.
    function chooseLandscape() {
      const wantStuck = outcome === "stuck" || Math.random() < 0.3;
      const aspect = width / height;
      let fallback = null;
      for (let tries = 0; tries < 40; tries++) {
        const cand = makeLandscape();
        f = lossField(aspect, cand);
        const pts = descend(cand.start.fx, cand.start.fy);
        const inBox = pts.every(
          ([x, y]) =>
            x / width >= PATH_BOX.x0 && x / width <= PATH_BOX.x1 &&
            y / height >= PATH_BOX.y0 && y / height <= PATH_BOX.y1
        );
        if (!inBox) continue;
        const [ex, ey] = pts[pts.length - 1];
        const stuck = Math.hypot(ex / height - cand.goal.fx * aspect, ey / height - cand.goal.y) > 0.04;
        fallback = fallback || cand;
        if (stuck === wantStuck) return cand;
      }
      return fallback || makeLandscape();
    }

    function measurePath() {
      cumLen = [0];
      for (let k = 1; k < path.length; k++) {
        cumLen.push(cumLen[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
      }
      duration = Math.min(5000, Math.max(3000, cumLen[cumLen.length - 1] / 0.25));
    }

    function build() {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!land) land = interactive ? chooseLandscape() : makeLandscape();
      f = lossField(width / height, land);

      // Sample the field.
      const cols = Math.ceil(width / GRID) + 1;
      const rows = Math.ceil(height / GRID) + 1;
      const field = new Float32Array(cols * rows);
      let lo = Infinity;
      let hi = -Infinity;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const v = f((GRID * i) / height, (GRID * j) / height);
          field[j * cols + i] = v;
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
      }

      // Curves that never reach the section's text (or its bottom edge) are
      // drawn flat and whole. Only curves that would cross into text fade out
      // as they approach it.
      const canvasRect = canvas.getBoundingClientRect();
      const pad = 28;
      const clear = [{ x0: -Infinity, x1: Infinity, y0: height * 0.95, y1: Infinity }];
      for (const el of host.querySelectorAll("h1, h2, h3, p, a, img, ul")) {
        if (el.closest("header")) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        clear.push({
          x0: r.left - canvasRect.left - pad,
          x1: r.right - canvasRect.left + pad,
          y0: r.top - canvasRect.top - pad,
          y1: r.bottom - canvasRect.top + pad,
        });
      }
      // Draw level curves once into an offscreen canvas. Levels are spaced
      // quadratically so they crowd toward low ground.
      contours = document.createElement("canvas");
      contours.width = canvas.width;
      contours.height = canvas.height;
      const off = contours.getContext("2d");
      off.setTransform(dpr, 0, 0, dpr, 0, 0);
      off.lineWidth = 1;
      const FADE = 220; // px over which a text-bound curve fades out
      const BUCKETS = 12;
      const distToClear = (x, y) => {
        let d = Infinity;
        for (const z of clear) {
          const dx = Math.max(z.x0 - x, 0, x - z.x1);
          const dy = Math.max(z.y0 - y, 0, y - z.y1);
          d = Math.min(d, Math.hypot(dx, dy));
        }
        return d;
      };
      const flat = new Path2D();
      const faded = Array.from({ length: BUCKETS }, () => new Path2D());
      for (let k = 1; k < LEVELS; k++) {
        const level = lo + (hi - lo) * (k / LEVELS) ** 2;
        for (const curve of curves(contourSegments(field, cols, rows, level))) {
          const dists = [];
          for (let n = 0; n < curve.length; n += 2) {
            dists.push(distToClear((curve[n][0] + curve[n + 1][0]) / 2, (curve[n][1] + curve[n + 1][1]) / 2));
          }
          const touchesText = dists.some((d) => d === 0);
          for (let n = 0; n < curve.length; n += 2) {
            let target = flat;
            if (touchesText) {
              const t = Math.min(dists[n / 2], FADE) / FADE;
              const bucket = Math.floor(t * t * (3 - 2 * t) * BUCKETS); // smoothstep
              if (bucket === 0) continue; // inside or right next to text
              if (bucket < BUCKETS) target = faded[bucket];
            }
            target.moveTo(curve[n][0], curve[n][1]);
            target.lineTo(curve[n + 1][0], curve[n + 1][1]);
          }
        }
      }
      const rgb = palette.line.join(",");
      off.strokeStyle = `rgba(${rgb},${palette.alpha})`;
      off.stroke(flat);
      faded.forEach((path, bucket) => {
        if (!bucket) return;
        off.strokeStyle = `rgba(${rgb},${(palette.alpha * bucket) / BUCKETS})`;
        off.stroke(path);
      });

      // Keep an in-flight ball's progress across resizes.
      if (drop) {
        const progress = duration ? elapsed / duration : 1;
        path = descend(drop.fx, drop.fy);
        measurePath();
        elapsed = progress * duration;
        travelled = easeInOut(Math.min(1, progress)) * cumLen[cumLen.length - 1];
      }
    }

    function draw() {
      if (palette.background) {
        ctx.fillStyle = palette.background;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
      if (contours) ctx.drawImage(contours, 0, 0, width, height);
      if (path.length < 2 || !showBall) return;

      let k = 1;
      while (k < cumLen.length - 1 && cumLen[k] < travelled) k++;
      const seg = cumLen[k] - cumLen[k - 1] || 1;
      const t = Math.min(1, Math.max(0, (travelled - cumLen[k - 1]) / seg));
      const bx = path[k - 1][0] + (path[k][0] - path[k - 1][0]) * t;
      const by = path[k - 1][1] + (path[k][1] - path[k - 1][1]) * t;

      // Flat maroon trail, drawn as one stroke.
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = `rgb(${palette.maroon})`;
      ctx.beginPath();
      ctx.moveTo(path[0][0], path[0][1]);
      for (let n = 1; n < k; n++) ctx.lineTo(path[n][0], path[n][1]);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = `rgb(${palette.maroon})`;
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, 2 * Math.PI);
      ctx.fill();
    }

    function tick(ts) {
      const dt = Math.min(50, ts - (lastTs || ts));
      lastTs = ts;
      elapsed = Math.min(duration, elapsed + dt);
      travelled = easeInOut(elapsed / duration) * cumLen[cumLen.length - 1];
      draw();
      raf = elapsed < duration ? window.requestAnimationFrame(tick) : 0;
    }

    function dropBall(fx, fy) {
      drop = { fx, fy };
      path = descend(fx, fy);
      measurePath();
      elapsed = reducedMotion ? duration : 0;
      travelled = reducedMotion ? cumLen[cumLen.length - 1] : 0;
      showBall = true;
      draw();
      if (!reducedMotion && !raf) {
        lastTs = 0;
        raf = window.requestAnimationFrame(tick);
      }
    }

    const inReach = (e) => {
      const r = host.getBoundingClientRect();
      return (e.clientY - r.top) / r.height <= REACH;
    };
    const onPointerMove = (e) => host.classList.toggle(styles.outOfReach, !inReach(e));
    const onClick = (e) => {
      if (e.target.closest("a, button, input, select, textarea, summary, label")) return;
      if (!inReach(e)) return;
      if (window.getSelection && String(window.getSelection())) return; // don't hijack text selection
      const r = canvas.getBoundingClientRect();
      dropBall((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };

    build();
    draw();
    if (interactive) {
      if (width >= 700) dropBall(land.start.fx, land.start.fy); // intro run on wider screens
      host.addEventListener("click", onClick);
      host.classList.add(styles.droppable);
      host.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const resizeObserver = new ResizeObserver(() => {
      const r = host.getBoundingClientRect();
      if (Math.abs(r.width - width) < 1 && Math.abs(r.height - height) < 1) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        build();
        draw();
      }, 150);
    });
    resizeObserver.observe(host);

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      build();
      draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      window.cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      host.removeEventListener("click", onClick);
      host.classList.remove(styles.droppable, styles.outOfReach);
      host.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [interactive, outcome, tone]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-hidden="true"
    />
  );
}
