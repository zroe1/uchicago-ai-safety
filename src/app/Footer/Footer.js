import React from "react";
import Link from "next/link";
import styles from "./Footer.module.css";
import ThemeSwitch from "../../header/ThemeSwitch";
import Lockup from "../ui/Lockup";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandBlock}>
          <Lockup title="AI Safety Group at UChicago XLab" className={styles.footerWordmark} />
          <p>
            The AI Safety Group @ UChicago XLab is a student-led initiative to
            address risks from AI, part of the UChicago Existential Risk
            Laboratory (XLab).
          </p>
          <div className={styles.themeRow}>
            <ThemeSwitch />
          </div>
        </div>
        <nav className={styles.footerNav} aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/about-us">About</Link>
          <Link href="/fellowships">Programs</Link>
          <Link href="/events">Events</Link>
          <Link href="/research">Research</Link>
          <Link href="/leadership">Team</Link>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
