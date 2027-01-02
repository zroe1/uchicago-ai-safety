"use client";
import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";
import ThemeSwitch from "./ThemeSwitch";
import Arrow from "../app/ui/Arrow";
import Lockup from "../app/ui/Lockup";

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

// Pinch zoom on phones moves the visual viewport and fires resize and scroll
// events without the page itself scrolling; the header ignores those.
const pinchZoomed = () =>
  typeof window !== "undefined" && window.visualViewport && window.visualViewport.scale > 1.01;
// Layout width, which pinch zoom doesn't change (innerWidth does on iOS).
const layoutWidth = () => document.documentElement.clientWidth;

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Label of the dropdown that is open, or null.
  const [openMenu, setOpenMenu] = useState(null);
  const pathname = usePathname();
  // Hide the bar while scrolling down, bring it back on any scroll up.
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const headerRef = useRef(null);
  const logoRef = useRef(null);
  // Homepage: one logo. At the top it sits over the big hero lockup at that
  // size; as you scroll it rides up with the page and shrinks into the header,
  // and its words slide left behind the X.
  // morph = { start: {top, left, height} of the hero lockup on the page,
  //           end: {top, left, height} of the logo in the bar, distance }.
  const morph = useRef(null);
  const [morphReady, setMorphReady] = useState(false);

  useLayoutEffect(() => {
    const logo = logoRef.current;
    const hero = pathname === "/" ? document.querySelector("[data-hero-lockup]") : null;
    if (!logo || !hero) {
      morph.current = null;
      setMorphReady(false);
      if (logo) logo.style.transform = "";
      return;
    }
    // Where the browser supports scroll-driven animations, the CSS animation
    // (Header.module.css, logoMorph) runs on the compositor in step with the
    // scroll, which is what keeps it smooth on phones. The script only measures
    // the start and end. Older browsers get the transform set on each frame.
    const compositor = typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");
    const words = logo.querySelector("[data-logo-words]");
    let frame = 0;
    let frozen = false; // pinch-zoomed: logo held in place (see onZoom)
    const startTransform = (m) => ({
      dx: m.start.left - m.end.left,
      dy: m.start.top - m.end.top,
      s: m.start.height / m.end.height,
    });
    const draw = () => {
      frame = 0;
      const m = morph.current;
      if (!m || compositor || frozen) return;
      const p = Math.min(1, Math.max(0, window.scrollY) / m.distance);
      const { dx, dy, s } = startTransform(m);
      logo.style.transform =
        `translate3d(${dx * (1 - p)}px, ${dy * (1 - p)}px, 0) scale(${s * (1 - p) + p})`;
      // Words stay out for the first 40% of the way, then slide behind the X.
      const tuck = Math.min(1, Math.max(0, (p - 0.4) / 0.6));
      words.style.transform = `translateX(${-100 * tuck}%)`;
    };
    // Measures layout only (offsets ignore transforms), so the running
    // animation is never switched off to measure; switching it off showed the
    // small logo for a frame. Offsets are summed up to the (fixed) header.
    let lastWidth = 0;
    const measure = () => {
      lastWidth = layoutWidth();
      const h = hero.getBoundingClientRect();
      const bar = headerRef.current;
      let x = 0, y = 0;
      for (let el = logo; el && el !== bar; el = el.offsetParent) {
        x += el.offsetLeft;
        y += el.offsetTop;
      }
      const end = { top: y, left: bar.getBoundingClientRect().left + x, height: logo.offsetHeight };
      const start = { top: h.top + window.scrollY, left: h.left, height: h.height };
      const m = { start, end, distance: Math.max(1, start.top - end.top) };
      morph.current = m;
      const { dx, dy, s } = startTransform(m);
      logo.style.setProperty("--morph-dx", `${dx}px`);
      logo.style.setProperty("--morph-dy", `${dy}px`);
      logo.style.setProperty("--morph-s", `${s}`);
      logo.style.setProperty("--morph-d", `${m.distance}px`);
      draw();
    };
    // Phones resize the page's height whenever the browser bar shows or hides
    // during a scroll, and pinch zoom fires resizes too; the logo's start and
    // end only depend on the layout width.
    const onResize = () => {
      if (!pinchZoomed() && layoutWidth() !== lastWidth) measure();
    };
    measure();
    setMorphReady(true);
    document.body.classList.add("logo-morph");
    // iOS rubber-band at the top: the page is pulled down past scroll 0 and
    // scrollY goes negative. The header is fixed, so it would stay put and the
    // logo (still the big lockup there) would come apart from the hero text.
    // Move the bar down with the page for as long as the pull lasts. (The
    // translate property, not transform, so it doesn't fight the hide/show
    // transition.)
    const bar = headerRef.current;
    let pulled = false;
    const followPull = () => {
      const y = window.scrollY;
      if (y < 0) {
        bar.style.translate = `0 ${-y}px`;
        pulled = true;
      } else if (pulled) {
        bar.style.translate = "";
        pulled = false;
      }
    };
    const onScroll = () => {
      followPull();
      if (!compositor && !frame) frame = window.requestAnimationFrame(draw);
    };
    // While pinch-zoomed, freeze the logo where it is: Safari moves the page
    // under the zoomed view as you pan, which would otherwise drive the shrink.
    const onZoom = () => {
      if (pinchZoomed() && !frozen) {
        frozen = true;
        logo.style.transform = getComputedStyle(logo).transform;
        if (words) words.style.transform = getComputedStyle(words).transform;
        logo.dataset.frozen = "";
      } else if (!pinchZoomed() && frozen) {
        frozen = false;
        delete logo.dataset.frozen;
        logo.style.transform = "";
        if (words) words.style.transform = "";
        draw();
      }
    };
    window.visualViewport?.addEventListener("resize", onZoom);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", measure);
    document.fonts?.ready.then(measure);
    return () => {
      window.visualViewport?.removeEventListener("resize", onZoom);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", measure);
      if (frame) window.cancelAnimationFrame(frame);
      document.body.classList.remove("logo-morph");
      bar.style.translate = "";
      logo.style.transform = "";
      if (words) words.style.transform = "";
      ["--morph-dx", "--morph-dy", "--morph-s", "--morph-d"].forEach((v) => logo.style.removeProperty(v));
    };
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = Math.max(0, window.scrollY);
      if (pinchZoomed()) {
        lastY = y; // panning a zoomed-in page isn't scrolling: keep the bar as it is
        return;
      }
      const navHeight =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 72;
      // On the homepage the bar turns solid, and may hide, once the logo has landed in it.
      const threshold = morph.current ? Math.max(navHeight, morph.current.distance) : navHeight;
      setIsScrolled(y >= threshold - 1);
      if (Math.abs(y - lastY) < 6) return; // ignore jitter
      setIsHidden(y > lastY && y > threshold);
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
    const els = [document.documentElement, document.body];
    els.forEach((el) => el.classList.toggle("menu-open", isMenuOpen));
    return () => els.forEach((el) => el.classList.remove("menu-open"));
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

  // When the bar hides the X drops away; when it comes back the X rises.
  const logoIn = !(isHidden && !isMenuOpen && !openMenu);

  return (
    <>
      <header
        ref={headerRef}
        className={[
          styles.header,
          pathname === '/' ? styles.homeHeader : styles.interiorHeader,
          isScrolled ? styles.scrolled : '',
          isHidden && !isMenuOpen && !openMenu ? styles.hidden : '',
        ].join(' ')}>
        <div className={styles.container}>
          {/* The header shows just the X. The words sit in a window to its right,
              tucked left behind the X. On the homepage this same logo starts as
              the big hero lockup with its words out, and shrinks into the bar
              while the words slide back behind the X (see morph). */}
          <Link
            href="/"
            ref={logoRef}
            className={`${styles.logoContainer} ${logoIn ? styles.logoIn : ''} ${morphReady ? styles.morphReady : ''}`}
            aria-label="AI Safety Group at UChicago XLab">
            <span className={styles.logoMark}>
              <Lockup part="mark" className={`${styles.lockup} lockup-color`} />
            </span>
            <span className={styles.logoWords}>
              <span className={styles.logoWordsInner} data-logo-words>
                <Lockup part="words" className={`${styles.lockup} lockup-color`} />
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
              <Link href="/get-involved" className={`${styles.mobileNavLink} ${styles.mobileCta}`}>
                Get Involved<Arrow />
              </Link>
            </li>
            <li className={styles.mobileToggleRow}>
              <ThemeSwitch variant="paper" />
            </li>
          </ul>
        </nav>
      )}
    </>
  );
};

export default Header;
