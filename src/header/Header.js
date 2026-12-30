"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about-us" },
  { label: "Programs", href: "/fellowships", disclosure: true },
  { label: "Events", href: "/events" },
  { label: "Resources", href: "/research" },
  { label: "Team", href: "/leadership" },
];

const programs = [
  { label: "Fellowships", href: "/fellowships" },
  { label: "Reading Groups", href: "/ai-safety-fundamentals" },
  { label: "Working Groups", href: "/strategy-group" },
  { label: "Writing Groups", href: "/get-involved" },
  { label: "Summer Research Fellowship", href: "/research" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProgramsOpen, setIsProgramsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsMenuOpen(false);
    setIsProgramsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }

    return () => {
      document.body.classList.remove("menu-open");
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsMenuOpen(false);
        setIsProgramsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  const isActive = (item) =>
    pathname === item.href ||
    (item.children && item.children.some((child) => pathname === child.href));

  return (
    <>
      <header className={`${styles.header} ${pathname === '/' ? styles.homeHeader : styles.interiorHeader}`}>
        <div className={styles.container}>
          <Link href="/" className={styles.logoContainer} aria-label="AI Safety Group at UChicago XLab">
            <Image src="/wordmark.png" alt="" width={1731} height={380} priority className={`${styles.lockup} ${styles.logoLight}`} />
            <Image src="/wordmark-footer.png" alt="" width={1731} height={379} priority className={`${styles.lockup} ${styles.logoDark}`} />
          </Link>

          <nav className={styles.desktopNav} aria-label="Main navigation">
            <ul className={styles.navList}>
              {navItems.map((item) => (
                <li
                  key={item.label}
                  className={styles.navItem}
                  onMouseEnter={item.disclosure ? () => setIsProgramsOpen(true) : undefined}
                  onMouseLeave={item.disclosure ? () => setIsProgramsOpen(false) : undefined}
                >
                  {item.disclosure ? (
                    <Link
                      href={item.href}
                      className={`${styles.navLink} ${styles.programsButton} ${pathname === item.href ? styles.navLinkActive : ''}`}
                      aria-expanded={isProgramsOpen}
                      aria-controls="programs-menu">
                      {item.label}
                    </Link>
                  ) : (
                    <Link
                      href={item.href}
                      className={`${styles.navLink} ${pathname === item.href ? styles.navLinkActive : ''}`}>
                      {item.label}
                    </Link>
                  )}
                  {item.disclosure && isProgramsOpen && (
                    <ul id="programs-menu" className={styles.dropdown}>
                      {programs.map((program) => (
                        <li key={program.label}>
                          <Link href={program.href} className={styles.dropdownLink}>{program.label}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <button
            className={`${styles.mobileMenuButton} ${isMenuOpen ? styles.open : ""}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}>
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise trap this
          fixed overlay inside the header's box instead of the viewport. */}
      {isMenuOpen && (
        <nav className={styles.mobileNav} aria-label="Mobile navigation">
          <ul className={styles.mobileNavList}>
            {navItems.map((item) => (
              <li key={item.label}>
                {item.disclosure ? (
                  <>
                    <button
                      type="button"
                      className={styles.mobileNavLink}
                      aria-expanded={isProgramsOpen}
                      onClick={() => setIsProgramsOpen((open) => !open)}>
                      {item.label}
                    </button>
                    <Link href="/fellowships" className={styles.mobileNavLink}>
                      View all programs
                    </Link>
                  </>
                ) : (
                  <Link href={item.href} className={styles.mobileNavLink}>
                    {item.label}
                  </Link>
                )}
                {item.disclosure && isProgramsOpen && (
                  <ul className={styles.mobileSubList}>
                    {programs.map((program) => (
                      <li key={program.label}>
                        <Link href={program.href} className={styles.mobileSubLink}>
                          {program.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li>
              <Link href="/get-involved" className={styles.mobileCtaLink}>
                Get Involved <span aria-hidden="true">→</span>
              </Link>
            </li>
            <li className={styles.mobileToggleRow}>
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      )}
    </>
  );
};

export default Header;
