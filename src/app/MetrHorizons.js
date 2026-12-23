"use client";

import { useEffect, useRef } from "react";

export default function MetrHorizons() {
  const host = useRef(null);

  useEffect(() => {
    if (!document.querySelector('script[data-metr-chart]') && !customElements.get("metr-horizons")) {
      const script = document.createElement("script");
      script.src = "/assets/metr-horizons.js";
      script.dataset.metrChart = "true";
      document.head.appendChild(script);
    }

    const chart = document.createElement("metr-horizons");
    host.current?.replaceChildren(chart);

    return () => chart.remove();
  }, []);

  return <div ref={host} className="metr-horizons-host" />;
}
