"use client";
import React, { useEffect, useState } from "react";
import FellowshipCard from "./FellowshipCard";
import styles from "./page.module.css";

// Fellowships marked `hidden` are left off the page unless the URL has ?all
// (e.g. /fellowships?all), so they can be shared without being listed.
export default function FellowshipList({ fellowships }) {
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(new URLSearchParams(window.location.search).has("all"));
  }, []);

  return (
    <div className={styles.fellowshipGrid}>
      {fellowships
        .filter((fellowship) => showAll || !fellowship.hidden)
        .map(({ hidden, ...fellowship }) => (
          <FellowshipCard key={fellowship.name} {...fellowship} />
        ))}
    </div>
  );
}
