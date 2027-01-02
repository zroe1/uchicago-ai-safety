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
// so it plays out on the right, clear of the hero text. On phones the text
// spans the full width, so the ball stays in the strip above the lockup,
// below the menu button.
const PATH_BOX = { x0: 0.5, x1: 0.98, y0: 0.2, y1: 0.5 };
const PATH_BOX_PHONE = { x0: 0.45, x1: 0.97, y0: 0.12, y1: 0.3 };
const PHONE = 700; // px; matches the stylesheet's phone breakpoint
// Clicks below this fraction of the section height are ignored: the
// canvas has faded out there (mask: 0.8 of a 105% canvas, minus slack).
const REACH = 0.8 * 1.05 - 0.025 - 0.03;

const rand = (a, b) => a + Math.random() * (b - a);
const randAngle = () => rand(0, Math.PI);

// Random landscape, in units where y ∈ [0, 1] and x is scaled by aspect.
function makeLandscape(phone = false) {
  // Phones: start and goal sit higher, in the strip above the hero lockup.
  const lift = phone ? 0.14 : 0;
  const goal = {
    fx: rand(0.82, 0.9),
    y: rand(0.33, 0.4) - lift,
    depth: rand(0.9, 1.15),
    size: rand(0.04, 0.06),
    stretch: rand(1.2, 2.2),
    angle: randAngle(),
  };
  const start = { fx: rand(0.6, 0.7), fy: rand(0.27, 0.35) - lift };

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

// Open terrain for static backgrounds (subpage headers), modelled on real
// topography: a few rounded hills and hollows of mixed size on gently rolling
// ground (low-frequency waves, softly warped so nothing runs straight). No
// basin and no long ridges, so there are no bullseyes, straight runs or
// sharp corners.
const TERRAIN_SCALE = 520; // px per terrain unit, the same on every page

function makeTerrain() {
  const waves = [];
  for (let i = 0; i < 5; i++) {
    const a = rand(0, 2 * Math.PI);
    const k = rand(2.2, 4.5); // radians per unit
    waves.push({ kx: Math.cos(a) * k, ky: Math.sin(a) * k, phase: rand(0, 2 * Math.PI), amp: rand(0.35, 0.7) / (k / 3) });
  }
  const hills = [];
  for (let i = 0, n = 4 + Math.floor(3 * Math.random()); i < n; i++) {
    hills.push({
      x: rand(-0.2, 3.2),
      y: rand(-0.3, 1.3),
      height: rand(0.5, 1.2) * (Math.random() < 0.55 ? 1 : -1),
      size: rand(0.05, 0.18),
      stretch: rand(1, 1.8),
      angle: randAngle(),
    });
  }
  const warp = { ax: rand(0, 2 * Math.PI), ay: rand(0, 2 * Math.PI), k: rand(1.5, 2.5), amp: rand(0.08, 0.14) };
  return { terrain: true, waves, hills, warp };
}

function terrainField(land, height) {
  const { waves, hills, warp } = land;
  const unit = height / TERRAIN_SCALE; // field coords (height units) → terrain units
  return (fx, fy) => {
    let x = fx * unit;
    let y = fy * unit;
    // Soft domain warp keeps lines meandering.
    const wx = warp.amp * Math.sin(warp.k * y + warp.ax);
    const wy = warp.amp * Math.sin(warp.k * x + warp.ay);
    x += wx;
    y += wy;
    let v = 0;
    for (const w of waves) v += w.amp * Math.sin(w.kx * x + w.ky * y + w.phase);
    for (const h of hills) v += h.height * gaussian(x, y, h.x, h.y, h.size, h.stretch, h.angle);
    return v;
  };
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

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export default function LossLandscape({
  interactive = true,
  outcome = "random", // "random" | "stuck" (ball settles in a trap)
  tone = "paper", // "paper" | "maroon" (white lines on a maroon section)
  fade = "down", // "down" | "left" | "page"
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
      const phone = width < PHONE;
      const box = phone ? PATH_BOX_PHONE : PATH_BOX;
      let fallback = null;
      for (let tries = 0; tries < 60; tries++) {
        const cand = makeLandscape(phone);
        f = lossField(aspect, cand);
        const pts = descend(cand.start.fx, cand.start.fy);
        const inBox = pts.every(
          ([x, y]) =>
            x / width >= box.x0 && x / width <= box.x1 &&
            y / height >= box.y0 && y / height <= box.y1
        );
        if (!inBox) continue;
        const [ex, ey] = pts[pts.length - 1];
        const stuck = Math.hypot(ex / height - cand.goal.fx * aspect, ey / height - cand.goal.y) > 0.04;
        fallback = fallback || cand;
        if (stuck === wantStuck) return cand;
      }
      return fallback || makeLandscape(phone);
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

      if (!land) land = interactive ? chooseLandscape() : fade === "page" ? makeTerrain() : makeLandscape();
      f = land.terrain ? terrainField(land, height) : lossField(width / height, land);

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

      // Draw level curves once into an offscreen canvas. Levels are spaced
      // quadratically so they crowd toward low ground.
      contours = document.createElement("canvas");
      contours.width = canvas.width;
      contours.height = canvas.height;
      const off = contours.getContext("2d");
      off.setTransform(dpr, 0, 0, dpr, 0, 0);
      off.lineWidth = 1;
      // One flat line color for every level: no tinting toward the minimum.
      off.strokeStyle = `rgba(${palette.line.join(",")},${palette.alpha})`;
      const drawLevel = (level) => {
        off.beginPath();
        for (const [a, b] of contourSegments(field, cols, rows, level)) {
          off.moveTo(a[0], a[1]);
          off.lineTo(b[0], b[1]);
        }
        off.stroke();
      };
      if (land.terrain) {
        // Terrain: a fixed height step, like a map's contour interval, so
        // short and tall headers get the same line density.
        const step = 0.09;
        for (let level = Math.ceil(lo / step) * step; level < hi; level += step) drawLevel(level);
      } else {
        // Levels are spaced quadratically so they crowd toward low ground.
        for (let k = 1; k < LEVELS; k++) drawLevel(lo + (hi - lo) * (k / LEVELS) ** 2);
      }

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
      return (e.clientY - r.top) / r.height <= (window.innerWidth > 700 ? 0.88 : REACH);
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
      dropBall(land.start.fx, land.start.fy); // intro run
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
  }, [interactive, outcome, tone, fade]);

  return (
    <canvas
      ref={canvasRef}
      className={`${styles.canvas} ${fade === "left" ? styles.fadeLeft : fade === "page" ? styles.fadePage : styles.fade}`}
      aria-hidden="true"
    />
  );
}
