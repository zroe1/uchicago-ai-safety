"use client";
import { useEffect, useState } from "react";
import styles from "./ThemeSwitch.module.css";

const Sun = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
);

const Moon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
  </svg>
);

// Sun / moon segmented control: in the footer (on black) and in the phone menu
// (variant="paper", on the page background). Both follow the page theme, so
// they stay in step.
export default function ThemeSwitch({ variant = "dark" }) {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  function choose(next) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("uais-theme", next);
    } catch (e) {
      /* private browsing */
    }
    setTheme(next);
  }

  return (
    <div className={`${styles.switch} ${variant === "paper" ? styles.paper : ""}`} role="group" aria-label="Color theme">
      <button
        type="button"
        className={styles.option}
        aria-label="Light mode"
        aria-pressed={theme === "light"}
        onClick={() => choose("light")}>
        <Sun />
      </button>
      <button
        type="button"
        className={styles.option}
        aria-label="Dark mode"
        aria-pressed={theme === "dark"}
        onClick={() => choose("dark")}>
        <Moon />
      </button>
    </div>
  );
}
