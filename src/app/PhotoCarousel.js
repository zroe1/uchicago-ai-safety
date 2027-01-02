"use client";
// Community photos: a full-width strip that drifts slowly left on a loop and
// can also be moved by hand — swipe on phones, click-and-drag or sideways
// scroll on computers. It's a real scroll box (so touch scrolling is native),
// and the drift is done by nudging its scroll position each frame. The set is
// rendered twice; when the scroll passes the first copy it jumps back by one
// copy's width, which looks identical, so the loop has no end in either
// direction.
import { useEffect, useRef } from "react";
import Image from "next/image";
import styles from "./page.module.css";

const LOOP_SECONDS = 60; // time for the drift to pass one full set
const RESUME_MS = 1500; // drift restarts this long after the last touch

export default function PhotoCarousel({ photos }) {
  const stripRef = useRef(null);

  useEffect(() => {
    const strip = stripRef.current;
    const track = strip.firstElementChild;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Width of one copy of the set, including the gap that follows it.
    const loopWidth = () => {
      const second = track.children[track.children.length / 2];
      return second ? second.offsetLeft - track.children[0].offsetLeft : 0;
    };
    // The scroll position is kept inside [lo, lo + set width), centred in the
    // scrollable range, so there's room to swipe either way before an edge.
    const lowEnd = (w) => Math.max(0, (strip.scrollWidth - strip.clientWidth - w) / 2);
    let pos = 0; // float scroll position (scrollLeft may round)
    let hovered = false;
    let busyUntil = 0; // user interaction holds the drift until then
    let drag = null;
    let raf = 0;
    let last = 0;

    const wrap = () => {
      const w = loopWidth();
      if (!w) return;
      const lo = lowEnd(w);
      if (strip.scrollLeft >= lo + w) strip.scrollLeft -= w;
      else if (strip.scrollLeft < lo) strip.scrollLeft += w;
    };
    const hold = () => {
      busyUntil = performance.now() + RESUME_MS;
    };

    const tick = (t) => {
      raf = window.requestAnimationFrame(tick);
      const dt = Math.min(50, t - (last || t));
      last = t;
      if (reducedMotion || hovered || drag || t < busyUntil) {
        pos = strip.scrollLeft;
        return;
      }
      const w = loopWidth();
      if (!w) return;
      pos += (w / LOOP_SECONDS) * (dt / 1000);
      if (pos >= lowEnd(w) + w) pos -= w;
      strip.scrollLeft = pos;
    };

    strip.scrollLeft = pos = lowEnd(loopWidth());

    const onScroll = () => {
      // Only wrap for the user's own scrolling; the drift wraps itself.
      if (drag || performance.now() < busyUntil) wrap();
    };
    // Mouse: click and drag. Touch and pen use the browser's own scrolling.
    const onPointerDown = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
      strip.setPointerCapture(e.pointerId);
      strip.dataset.dragging = "";
    };
    const onPointerMove = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) drag.moved = true;
      // Loop before setting, so the browser never clamps at either end.
      const w = loopWidth();
      let target = drag.left - dx;
      const lo = lowEnd(w);
      if (w && target < lo) target += w;
      else if (w && target >= lo + w) target -= w;
      drag.left = target + dx; // keep the grab point after a loop jump
      strip.scrollLeft = target;
    };
    const endDrag = () => {
      if (!drag) return;
      drag = null;
      delete strip.dataset.dragging;
      hold();
    };
    const onEnter = () => (hovered = true);
    const onLeave = () => {
      hovered = false;
      endDrag();
    };

    strip.addEventListener("scroll", onScroll, { passive: true });
    strip.addEventListener("touchstart", hold, { passive: true });
    strip.addEventListener("touchmove", hold, { passive: true });
    strip.addEventListener("wheel", hold, { passive: true });
    strip.addEventListener("pointerdown", onPointerDown);
    strip.addEventListener("pointermove", onPointerMove);
    strip.addEventListener("pointerup", endDrag);
    strip.addEventListener("pointercancel", endDrag);
    strip.addEventListener("mouseenter", onEnter);
    strip.addEventListener("mouseleave", onLeave);
    strip.addEventListener("focusin", onEnter);
    strip.addEventListener("focusout", onLeave);
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      strip.removeEventListener("scroll", onScroll);
      strip.removeEventListener("touchstart", hold);
      strip.removeEventListener("touchmove", hold);
      strip.removeEventListener("wheel", hold);
      strip.removeEventListener("pointerdown", onPointerDown);
      strip.removeEventListener("pointermove", onPointerMove);
      strip.removeEventListener("pointerup", endDrag);
      strip.removeEventListener("pointercancel", endDrag);
      strip.removeEventListener("mouseenter", onEnter);
      strip.removeEventListener("mouseleave", onLeave);
      strip.removeEventListener("focusin", onEnter);
      strip.removeEventListener("focusout", onLeave);
    };
  }, []);

  return (
    <div
      ref={stripRef}
      className={styles.photoStrip}
      role="region"
      aria-label="Community photos (swipe or drag sideways to browse)"
      tabIndex={0}>
      <div className={styles.photoTrack}>
        {/* Two copies of the set so the loop has no seam; the second is hidden from screen readers. */}
        {[0, 1].map((copy) =>
          photos.map((photo, i) => (
            <Image
              key={`${copy}-${photo.src}`}
              src={photo.src}
              alt={copy ? "" : photo.alt}
              aria-hidden={copy ? "true" : undefined}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 700px) 60vw, 480px"
              className={styles.photo}
              data-size={i % 4} /* by place in the set, so both copies match */
              draggable={false}
            />
          ))
        )}
      </div>
    </div>
  );
}
