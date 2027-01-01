"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";
import ThemeToggle from "./ThemeToggle";
import Arrow from "../app/ui/Arrow";

const navItems = [
  { label: "Home", href: "/" },
  {
    label: "About",
    href: "/about-us",
    children: [
      { label: "About us", href: "/about-us" },
      { label: "Team", href: "/leadership" },
    ],
  },
  {
    label: "Programs",
    href: "/fellowships",
    children: [
      { label: "Fellowships", href: "/fellowships" },
      { label: "Reading Groups", href: "/fellowships#reading-groups" },
      { label: "Working Groups", href: "/working-groups" },
      { label: "Writing Room", href: "/writing-room" },
      { label: "Summer Research Fellowship", href: "https://xrisk.uchicago.edu/fellowship.html", external: true },
    ],
  },
  { label: "Events", href: "/events" },
  { label: "Research", href: "/research" },
];

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Label of the dropdown that is open, or null.
  const [openMenu, setOpenMenu] = useState(null);
  const pathname = usePathname();
  // Hide the bar while scrolling down, bring it back on any scroll up.
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      const navHeight =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 72;
      setIsScrolled(y > navHeight);
      if (Math.abs(y - lastY) < 6) return; // ignore jitter
      setIsHidden(y > lastY && y > navHeight);
      lastY = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setIsMenuOpen(false);
    setOpenMenu(null);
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
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  // Homepage only: the logo is away at the top of the page and while the bar
  // is hidden, and animates in whenever the bar appears over the content.
  const logoIn = pathname !== "/" || (isScrolled && !isHidden);

  return (
    <>
      <header
        className={[
          styles.header,
          pathname === '/' ? styles.homeHeader : styles.interiorHeader,
          isScrolled ? styles.scrolled : '',
          isHidden && !isMenuOpen && !openMenu ? styles.hidden : '',
        ].join(' ')}>
        <div className={styles.container}>
          {/* The lockup image is shown twice through two windows: the mark, and the
              words. On the homepage the mark slides up into place and the words
              slide out from behind it (and back in when the header goes away). */}
          <Link
            href="/"
            className={`${styles.logoContainer} ${logoIn ? styles.logoIn : ''}`}
            aria-label="AI Safety Group at UChicago XLab">
            <span className={styles.logoMark}>
              <Image src="/wordmark.png" alt="" width={1731} height={380} priority className={`${styles.lockup} ${styles.logoLight}`} />
              <Image src="/wordmark-footer.png" alt="" width={1731} height={379} priority className={`${styles.lockup} ${styles.logoDark}`} />
            </span>
            <span className={styles.logoWords}>
              <span className={styles.logoWordsInner}>
                <Image src="/wordmark.png" alt="" width={1731} height={380} priority className={`${styles.lockup} ${styles.logoLight}`} />
                <Image src="/wordmark-footer.png" alt="" width={1731} height={379} priority className={`${styles.lockup} ${styles.logoDark}`} />
              </span>
            </span>
          </Link>

          <nav className={styles.desktopNav} aria-label="Main navigation">
            <ul className={styles.navList}>
              {navItems.map((item) => {
                const menuId = `${item.label.toLowerCase()}-menu`;
                const active = pathname === item.href ||
                  (item.children || []).some((child) => pathname === child.href);
                return (
                  <li
                    key={item.label}
                    className={`${styles.navItem} ${item.children ? styles.dropdownParent : ''}`}
                    onMouseEnter={item.children ? () => setOpenMenu(item.label) : undefined}
                    onMouseLeave={item.children ? () => setOpenMenu(null) : undefined}
                  >
                    <Link
                      href={item.href}
                      className={`${styles.navLink} ${item.children ? styles.programsButton : ''} ${active ? styles.navLinkActive : ''}`}
                      aria-expanded={item.children ? openMenu === item.label : undefined}
                      aria-controls={item.children ? menuId : undefined}>
                      {item.label}
                    </Link>
                    {item.children && openMenu === item.label && (
                      <ul id={menuId} className={styles.dropdown}>
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link
                              href={child.href}
                              className={styles.dropdownLink}
                              {...(child.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                              {child.label}
                              {child.external && <Arrow external />}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
              <li className={styles.navItem}>
                <Link
                  href="/get-involved"
                  className={`${styles.navCta} ${pathname === "/get-involved" ? styles.navCtaActive : ""}`}>
                  Get involved
                </Link>
              </li>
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
                {item.children ? (
                  <>
                    <button
                      type="button"
                      className={styles.mobileNavLink}
                      aria-expanded={openMenu === item.label}
                      onClick={() => setOpenMenu((open) => (open === item.label ? null : item.label))}>
                      {item.label}
                    </button>
                    {openMenu === item.label && (
                      <ul className={styles.mobileSubList}>
                        {item.children.map((child) => (
                          <li key={child.label}>
                            <Link
                              href={child.href}
                              className={styles.mobileSubLink}
                              {...(child.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                              {child.label}
                              {child.external && <Arrow external />}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link href={item.href} className={styles.mobileNavLink}>
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
            <li>
              <Link href="/get-involved" className={styles.mobileCtaLink}>
                Get Involved<Arrow />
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
