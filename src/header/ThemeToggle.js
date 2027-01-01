"use client";
import { useEffect, useState } from "react";
import styles from "./ThemeToggle.module.css";

// `onDark`: the light-on-black look for the footer.
export default function ThemeToggle({ onDark = false, id }) {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    // Follow the page theme, so the footer and phone-menu switches stay in step.
    const read = () => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const isDark = theme === "dark";

  function toggle() {
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("uais-theme", next);
    } catch (e) {
      /* private browsing */
    }
    setTheme(next);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      id={id}
      aria-label="Toggle dark mode"
      className={`${styles.toggle} ${onDark ? styles.onDark : ""}`}
      onClick={toggle}>
      <span className={styles.knob} />
    </button>
  );
}
