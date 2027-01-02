"use client";
// Community photos: a full-width strip that drifts slowly by itself and can
// be moved by hand: swipe on phones, click-and-drag or sideways scroll on
// computers. It's a plain scroll box with two real ends. Swiping past an end
// bounces back natively, and the drift turns around there. (It used to loop by
// jumping the scroll position, which cut off swipes and could land on photos
// that hadn't loaded.)
import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./page.module.css";

// Runs the strip; returns a function that stops it.
function runCarousel(strip) {
  const SPEED = 28; // px per second
  const RESUME_MS = 1500; // drift restarts this long after the last movement
  const canDrift = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pos = strip.scrollLeft; // exact position (scrollLeft may round)
  let dir = 1;
  let paused = false; // mouse over the strip, or keyboard focus on it
  let touching = false;
  let drag = null;
  let busyUntil = 0;
  let raf = 0;
  let last = 0;

  const hold = () => {
    busyUntil = performance.now() + RESUME_MS;
  };
  const tick = (t) => {
    raf = window.requestAnimationFrame(tick);
    const dt = Math.min(50, t - (last || t));
    last = t;
    if (paused || touching || drag || performance.now() < busyUntil) {
      pos = strip.scrollLeft;
      return;
    }
    const end = strip.scrollWidth - strip.clientWidth;
    pos += dir * SPEED * (dt / 1000);
    if (pos >= end) dir = -1;
    else if (pos <= 0) dir = 1;
    pos = Math.min(end, Math.max(0, pos));
    strip.scrollLeft = pos;
  };

  const on = {
    // Any scrolling the drift didn't do is the visitor's, including the glide
    // and bounce after a swipe: stay out of its way until it settles.
    scroll: () => {
      if (Math.abs(strip.scrollLeft - pos) > 2) hold();
    },
    touchstart: () => {
      touching = true;
    },
    touchend: () => {
      touching = false;
      hold();
    },
    // Mouse: click and drag. Touch uses the browser's own scrolling.
    pointerdown: (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: strip.scrollLeft };
      strip.setPointerCapture(e.pointerId);
      strip.dataset.dragging = "";
    },
    pointermove: (e) => {
      if (drag) strip.scrollLeft = drag.left - (e.clientX - drag.x);
    },
    pointerup: () => {
      if (!drag) return;
      drag = null;
      delete strip.dataset.dragging;
      hold();
    },
    // Mouse only: a tap also fires "enter", with no "leave" to undo it.
    pointerenter: (e) => {
      if (e.pointerType === "mouse") paused = true;
    },
    pointerleave: (e) => {
      if (e.pointerType === "mouse") paused = false;
    },
    focus: () => {
      if (strip.matches(":focus-visible")) paused = true;
    },
    blur: () => {
      paused = false;
    },
  };
  on.touchcancel = on.touchend;
  on.pointercancel = on.pointerup;
  for (const [type, fn] of Object.entries(on)) strip.addEventListener(type, fn, { passive: true });

  // Near the screen: load every photo, so none pop in mid-swipe. On screen: drift.
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      strip.querySelectorAll("img").forEach((img) => (img.loading = "eager"));
      near.disconnect();
    },
    { rootMargin: "800px 0px" }
  );
  const visible = new IntersectionObserver(([entry]) => {
    window.cancelAnimationFrame(raf);
    last = 0;
    if (entry.isIntersecting && canDrift) raf = window.requestAnimationFrame(tick);
  });
  near.observe(strip);
  visible.observe(strip);

  return () => {
    window.cancelAnimationFrame(raf);
    near.disconnect();
    visible.disconnect();
    for (const [type, fn] of Object.entries(on)) strip.removeEventListener(type, fn);
  };
}

export default function PhotoCarousel({ photos }) {
  const stripRef = useRef(null);
  useEffect(() => runCarousel(stripRef.current), []);

  return (
    <div
      ref={stripRef}
      className={styles.photoStrip}
      role="region"
      aria-label="Community photos (swipe or drag sideways to browse)"
      tabIndex={0}>
      <div className={styles.photoTrack}>
        {photos.map((photo) => (
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            className={styles.photo}
            style={{ "--size": photo.size, "--ratio": photo.width / photo.height }}
            draggable={false}
          />
        ))}
      </div>
    </div>
  );
}
