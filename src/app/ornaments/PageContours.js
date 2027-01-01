"use client";
import React, { useLayoutEffect, useRef } from "react";
import LossLandscape from "./LossLandscape";
import styles from "./PageContours.module.css";

// Contour lines behind a subpage's title block. Drop it in as the first child of
// the page header: it spans the full window width, from the top of the page
// down to the header's bottom edge, and sits behind the header's text.
export default function PageContours() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const band = ref.current;
    const header = band?.parentElement;
    if (!header) return;
    header.style.position = "relative";
    header.style.isolation = "isolate";
    const place = () => {
      const main = header.closest("main") || document.body;
      const gap = header.getBoundingClientRect().top - main.getBoundingClientRect().top;
      band.style.top = `${-Math.max(0, gap)}px`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  return (
    <div ref={ref} className={styles.band} aria-hidden="true">
      <LossLandscape interactive={false} fade="page" />
    </div>
  );
}
