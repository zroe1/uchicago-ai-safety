import React from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./Footer.module.css";
import ThemeToggle from "../../header/ThemeToggle";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandBlock}>
          <Image
            src="/wordmark-footer.png"
            alt="AI Safety Group at UChicago XLab"
            width={1731}
            height={379}
            priority={false}
            className={styles.footerWordmark}
          />
          <p>
            The AI Safety Group @ UChicago XLab is a student-led initiative to
            address risks from AI, part of the UChicago Existential Risk
            Laboratory (XLab).
          </p>
        </div>
        <nav className={styles.footerNav} aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/about-us">About</Link>
          <Link href="/fellowships">Programs</Link>
          <Link href="/events">Events</Link>
          <Link href="/research">Research</Link>
          <Link href="/leadership">Team</Link>
          <div className={styles.themeRow}>
            <label htmlFor="footer-theme-toggle">Dark mode</label>
            <ThemeToggle onDark id="footer-theme-toggle" />
          </div>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
