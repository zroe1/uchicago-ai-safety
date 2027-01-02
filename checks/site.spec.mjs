// Site coverage checks. Every test runs in four projects (see playwright.config.mjs):
// desktop-light, desktop-dark, phone-light, phone-dark.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// ---- Pages: every src/app/**/page.js becomes a route ----------------------
const appDir = path.join(process.cwd(), "src", "app");
function findRoutes(dir, base = "") {
  const routes = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && !entry.name.startsWith("_") && !entry.name.startsWith("[")) {
      routes.push(...findRoutes(path.join(dir, entry.name), `${base}/${entry.name}`));
    } else if (entry.name === "page.js") {
      routes.push(base || "/");
    }
  }
  return routes;
}
const ROUTES = findRoutes(appDir).sort();

// Thresholds
const MIN_FONT_PX = 14; // nothing smaller than this anywhere
const MIN_CONTRAST = 4.5; // WCAG AA, normal text
const MIN_CONTRAST_LARGE = 3; // WCAG AA, large text (>= 24px, or >= 18.66px bold)
const MIN_TAP_PX = 24; // WCAG 2.2 AA target size, for nav controls on phones

// ---- Helpers ----------------------------------------------------------------

/** Load a page, collect console/page errors, wait for fonts and lazy images. */
async function open(page, route) {
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    // Ignore failed loads of third-party resources (calendar, embeds, analytics);
    // those depend on the network, not on the site.
    const src = msg.location()?.url ?? "";
    if (/Failed to load resource/.test(msg.text()) && src && !/^https?:\/\/localhost[:/]/.test(src)) return;
    errors.push(`console: ${msg.text()}`);
  });
  const response = await page.goto(route, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  // Scroll through the page so lazy images load, then back to the top.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle").catch(() => {});
  // Let entrance animations/transitions finish so opacity is final.
  await page.waitForTimeout(800);
  return { response, errors };
}

/** Runs in the browser: per visible text element, font size and contrast. */
function auditText() {
  function parse(c) {
    let m = c.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    }
    m = c.match(/^color\(srgb ([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 };
    }
    return null; // other color spaces: skip rather than guess
  }
  const over = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  });
  const lum = ({ r, g, b }) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  // Effective background behind an element; null if it sits on an image/gradient.
  function background(el) {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== "none") return null;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let bg = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) bg = over(layers[i], bg);
    return bg;
  }

  const seen = new Set();
  const results = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    if (!el || seen.has(el) || !node.textContent.trim()) continue;
    seen.add(el);
    if (el.closest("script, style, noscript, svg, canvas")) continue;
    const s = getComputedStyle(el);
    if (s.visibility === "hidden" || s.display === "none") continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 1 || rect.height <= 1) continue; // visually-hidden, collapsed
    let opacity = 1;
    for (let n = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
    if (opacity < 0.05) continue; // not shown (closed menus etc.)

    const size = parseFloat(s.fontSize);
    const bold = Number(s.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const text = node.textContent.trim().slice(0, 60);
    const where = `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(/\s+/)[0] : ""}`;

    const fg = parse(s.color);
    const bg = background(el);
    let contrast = null;
    if (fg && bg) contrast = ratio(over({ ...fg, a: fg.a * opacity }, bg), bg);
    results.push({ text, where, size, large, contrast });
  }
  return results;
}

// ---- Per-page checks ---------------------------------------------------------

for (const route of ROUTES) {
  test.describe(`page ${route}`, () => {
    test("loads without errors", async ({ page }) => {
      const { response, errors } = await open(page, route);
      expect(response?.status(), "HTTP status").toBeLessThan(400);
      expect(errors, "console / runtime errors").toEqual([]);
    });

    test("no horizontal overflow", async ({ page }) => {
      await open(page, route);
      const { viewport, widest } = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        let widest = null;
        for (const el of document.body.querySelectorAll("*")) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.right <= vw + 1) continue;
          // Ignore things clipped by an ancestor with overflow hidden/clip.
          let clipped = false;
          for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
            const o = getComputedStyle(n).overflowX;
            if (o === "hidden" || o === "clip" || o === "auto" || o === "scroll") {
              clipped = true;
              break;
            }
          }
          if (!clipped && (!widest || r.right > widest.right)) {
            widest = { right: Math.round(r.right), tag: el.tagName, cls: String(el.className).slice(0, 60) };
          }
        }
        return { viewport: vw, widest };
      });
      expect(widest, `element sticks out past the ${viewport}px viewport`).toBeNull();
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scroll, "page scroll width").toBeLessThanOrEqual(viewport + 1);
    });

    test(`text is at least ${MIN_FONT_PX}px and meets contrast`, async ({ page }) => {
      await open(page, route);
      const items = await page.evaluate(auditText);
      expect(items.length, "found text to audit").toBeGreaterThan(0);

      const tooSmall = items.filter((i) => i.size < MIN_FONT_PX).map((i) => `${i.size}px ${i.where}: "${i.text}"`);
      expect(tooSmall, `text under ${MIN_FONT_PX}px`).toEqual([]);

      const lowContrast = items
        .filter((i) => i.contrast !== null && i.contrast < (i.large ? MIN_CONTRAST_LARGE : MIN_CONTRAST))
        .map((i) => `${i.contrast.toFixed(2)}:1 ${i.where}: "${i.text}"`);
      expect(lowContrast, "text below WCAG AA contrast").toEqual([]);
    });

    test("images load and have alt text", async ({ page }) => {
      await open(page, route);
      const problems = await page.evaluate(async () => {
        const imgs = [...document.images].filter(
          (img) => new URL(img.currentSrc || img.src, location.href).origin === location.origin
        );
        // Lazy and hidden (e.g. dark-mode-only) images may not have been fetched yet.
        await Promise.all(
          imgs.map((img) => {
            img.loading = "eager";
            return img.decode().catch(() => {});
          })
        );
        return imgs.flatMap((img) => {
            const out = [];
            const name = img.getAttribute("src");
            if (!img.complete || img.naturalWidth === 0) out.push(`broken: ${name}`);
            if (!img.hasAttribute("alt")) out.push(`no alt attribute: ${name}`);
          return out;
        });
      });
      expect(problems).toEqual([]);
    });

    test("Roboto headings are the same size on phones as on desktop", async ({ page }, info) => {
      test.skip(info.project.name !== "desktop-light", "compares both widths itself");
      // Roboto sub-heads use fixed sizes (--fs-h3, --fs-item), so a phone-only
      // rule that shrinks one is a leftover, not a design choice. (Garamond
      // titles scale with the screen on purpose, so they're left out.)
      const sizes = () => page.evaluate(() =>
        Object.fromEntries([...document.querySelectorAll("main h2, main h3, main h4")]
          .filter((h) => getComputedStyle(h).fontFamily.includes("Roboto") && h.getClientRects().length)
          .map((h, i) => [`${i} ${h.textContent.trim().slice(0, 30)}`,
            `${getComputedStyle(h).fontSize} ${getComputedStyle(h).fontWeight}`])));
      await page.setViewportSize({ width: 1280, height: 900 });
      await open(page, route);
      const desktop = await sizes();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(200);
      expect(await sizes()).toEqual(desktop);
    });

    test("internal arrows match their text; external arrows are maroon", async ({ page }, info) => {
      test.skip(!info.project.name.startsWith("desktop"), "color depends on theme, not screen size");
      await open(page, route);
      const wrong = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.color = "var(--maroon)";
        const maroon = getComputedStyle(probe).color;
        probe.remove();
        return [...document.querySelectorAll(".arrow")].filter((el) => {
          const own = getComputedStyle(el).color;
          const text = getComputedStyle(el.parentElement).color;
          const onFill = getComputedStyle(el).getPropertyValue("--arrow-color").trim();
          return own !== (el.classList.contains("arrow-ext") && !onFill ? maroon : text);
        }).map((el) => el.parentElement.textContent.trim().slice(0, 40));
      });
      expect(wrong).toEqual([]);
    });

    test("external text links show the ↗ arrow", async ({ page }, info) => {
      test.skip(info.project.name !== "desktop-light", "markup doesn't depend on screen or theme");
      await open(page, route);
      // Any link that leaves the site (new tab, another host, or email) and has
      // text carries the shared ↗ (ui/Arrow.js). Image-only links are exempt.
      const missing = await page.evaluate(() =>
        [...document.querySelectorAll("a[href]")]
          .filter((a) => {
            const url = new URL(a.href, location.href);
            const leaves = a.target === "_blank" || url.protocol === "mailto:" || url.origin !== location.origin;
            const hasText = a.textContent.replace(/[↗→\s]/g, "").length > 0;
            return leaves && hasText && !a.querySelector(".arrow-ext");
          })
          .map((a) => `"${a.textContent.trim().slice(0, 40)}" → ${a.getAttribute("href")}`)
      );
      expect(missing, "external links without ↗").toEqual([]);
    });

    test("theme matches the system setting", async ({ page }, info) => {
      await open(page, route);
      const wantDark = info.project.name.endsWith("dark");
      const { theme, bgLum, fgLum } = await page.evaluate(() => {
        const toLum = (c) => {
          const [r, g, b] = c.match(/[\d.]+/g).map(Number);
          return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        };
        const s = getComputedStyle(document.body);
        return { theme: document.documentElement.dataset.theme, bgLum: toLum(s.backgroundColor), fgLum: toLum(s.color) };
      });
      expect(theme).toBe(wantDark ? "dark" : "light");
      if (wantDark) {
        expect(bgLum, "dark background").toBeLessThan(0.2);
        expect(fgLum, "light text").toBeGreaterThan(0.7);
      } else {
        expect(bgLum, "light background").toBeGreaterThan(0.8);
        expect(fgLum, "dark text").toBeLessThan(0.3);
      }
    });

    if (route !== "/") {
      test("header logo sits inside the header (no line through it)", async ({ page }) => {
        await open(page, route);
        const header = page.locator("header").first();
        const logo = header.locator("a[aria-label] svg").first();
        await expect(logo).toBeVisible();
        const h = await header.boundingBox();
        const l = await logo.boundingBox();
        expect(l.y, "logo top").toBeGreaterThanOrEqual(h.y);
        expect(l.y + l.height, "logo bottom").toBeLessThanOrEqual(h.y + h.height);
      });
    }
  });
}

// ---- Site-wide checks ----------------------------------------------------------

test("hover styles only on clickable things", async ({ page }, info) => {
  test.skip(info.project.name.startsWith("phone"), "hover is a pointer-device concern");
  const problems = [];
  for (const route of ROUTES) {
    await open(page, route);
    const found = await page.evaluate(() => {
      const interactive = "a[href], button, label, summary, select, input, textarea, [role=button], [tabindex]";
      const out = [];
      const rules = [];
      const collect = (list) => {
        for (const r of list) {
          if (r.selectorText) rules.push(r.selectorText);
          else if (r.cssRules) collect(r.cssRules); // @media, @supports
        }
      };
      for (const sheet of document.styleSheets) {
        try {
          collect(sheet.cssRules);
        } catch {
          /* cross-origin sheet */
        }
      }
      for (const selectorText of rules) {
        for (const sel of selectorText.split(/,(?![^(]*\))/)) {
          const i = sel.indexOf(":hover");
          if (i < 0) continue;
          const target = sel.slice(0, i).trim();
          if (!target) continue;
          let els;
          try {
            els = document.querySelectorAll(target);
          } catch {
            continue;
          }
          for (const el of els) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (el.matches(interactive) || el.closest(interactive) || el.querySelector(interactive)) continue;
            out.push(`${sel.trim()} → <${el.tagName.toLowerCase()} class="${String(el.className).slice(0, 50)}">`);
          }
        }
      }
      return [...new Set(out)];
    });
    problems.push(...found.map((f) => `${route}: ${f}`));
  }
  expect(problems, "elements with hover styles but nothing to click").toEqual([]);
});

test("internal links resolve", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop-light", "only needs to run once");
  const links = new Map();
  for (const route of ROUTES) {
    await page.goto(route, { waitUntil: "load" });
    const hrefs = await page.$$eval("a[href]", (as) =>
      as.map((a) => a.getAttribute("href")).filter((h) => h.startsWith("/") && !h.startsWith("//"))
    );
    for (const h of hrefs) if (!links.has(h.split("#")[0])) links.set(h.split("#")[0], route);
  }
  const broken = [];
  for (const [href, from] of links) {
    const res = await request.get(href);
    if (res.status() >= 400) broken.push(`${href} (linked from ${from}) → ${res.status()}`);
  }
  expect(broken).toEqual([]);
});

test("theme toggle switches and remembers the theme", async ({ page }, info) => {
  // The toggle lives in the phone menu; desktop follows the system setting.
  test.skip(!info.project.name.startsWith("phone"), "toggle is only in the phone menu");
  await open(page, "/");
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.getByRole("button", { name: "Toggle menu" }).click();
  // Sun / moon switch in the menu: pick whichever mode isn't on now.
  const next = before === "dark" ? "Light mode" : "Dark mode";
  await page.getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("group", { name: "Color theme" }).getByRole("button", { name: next }).click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(after);
});

test("navigation works for this screen size", async ({ page }, info) => {
  await open(page, "/about-us");
  const menuButton = page.getByRole("button", { name: "Toggle menu" });
  if (info.project.name.startsWith("phone")) {
    await expect(menuButton).toBeVisible();
    // The icon is three bars with no text, so check its contrast directly (WCAG non-text: 3:1).
    const iconContrast = await menuButton.evaluate((btn) => {
      const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
      const lum = ([r, g, b]) => {
        const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const bar = lum(rgb(getComputedStyle(btn.querySelector("span")).backgroundColor));
      const page = lum(rgb(getComputedStyle(document.body).backgroundColor));
      return (Math.max(bar, page) + 0.05) / (Math.min(bar, page) + 0.05);
    });
    expect(iconContrast, "menu icon contrast").toBeGreaterThanOrEqual(3);
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
    await menuButton.click();
    const nav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(nav).toBeVisible();
    const targets = nav.locator("a, button");
    const count = await targets.count();
    expect(count).toBeGreaterThan(3);
    const small = [];
    for (let i = 0; i < count; i++) {
      const t = targets.nth(i);
      if (!(await t.isVisible())) continue;
      const box = await t.boundingBox();
      if (box.height < MIN_TAP_PX) small.push(`"${(await t.innerText()).trim()}" is ${Math.round(box.height)}px tall`);
    }
    expect(small, `menu items under ${MIN_TAP_PX}px tall`).toEqual([]);
  } else {
    await expect(menuButton).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  }
});

// ---- Header dropdowns ---------------------------------------------------------

const MENUS = {
  About: ["About us", "Team"],
  Programs: ["Fellowships", "Reading Groups", "Working Groups", "Writing Room", "Summer Research Fellowship"],
};

test("header dropdowns show their sub-pages", async ({ page }, info) => {
  await open(page, "/");
  const phone = info.project.name.startsWith("phone");
  if (phone) await page.getByRole("button", { name: "Toggle menu" }).click();
  for (const [label, children] of Object.entries(MENUS)) {
    if (phone) {
      const nav = page.getByRole("navigation", { name: "Mobile navigation" });
      await nav.getByRole("button", { name: label, exact: true }).click();
      for (const child of children) {
        await expect(nav.getByRole("link", { name: child, exact: true })).toBeVisible();
      }
    } else {
      const nav = page.getByRole("navigation", { name: "Main navigation" });
      await nav.getByRole("link", { name: label, exact: true }).hover();
      const menu = page.locator(`#${label.toLowerCase()}-menu`);
      await expect(menu).toBeVisible();
      for (const child of children) {
        await expect(menu.getByRole("link", { name: child, exact: true })).toBeVisible();
      }
      await page.mouse.move(5, 500);
    }
  }
  // Team is no longer a top-level item.
  if (!phone) {
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }).locator(":scope > ul > li > a", { hasText: /^Team$/ })
    ).toHaveCount(0);
  }
});

// ---- Header hides on scroll down and comes back on scroll up ------------------

for (const route of ["/", "/fellowships"]) {
  test(`header pops back on scroll up (${route})`, async ({ page }) => {
    await open(page, route);
    const top = () => page.locator("header").first().evaluate((h) => Math.round(h.getBoundingClientRect().top));
    const height = await page.locator("header").first().evaluate((h) => h.offsetHeight);
    expect(await top()).toBe(0);
    await page.mouse.move(10, 400);
    await page.mouse.wheel(0, 1200);
    await expect.poll(top, { message: "hidden after scrolling down" }).toBeLessThanOrEqual(-height + 2);
    await page.mouse.wheel(0, -200);
    await expect.poll(top, { message: "visible again after scrolling up" }).toBe(0);
    // Once it is back, the X has risen back into place and is fully shown.
    const logoVisible = () =>
      page.locator("header a[aria-label]").first().evaluate((a) => {
        const mark = a.querySelector(":scope > span");
        return getComputedStyle(mark).opacity === "1" &&
          ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(mark).transform);
      });
    await expect.poll(logoVisible, { message: "logo visible when the header comes back" }).toBe(true);
  });
}

// ---- Homepage logo: the hero lockup shrinks into the header --------------------

test("homepage logo follows the hero lockup into the header without jumping", async ({ page }) => {
  await open(page, "/");
  const rects = () =>
    page.evaluate(() => {
      const a = document.querySelector("header a[aria-label]").getBoundingClientRect();
      const h = document.querySelector("[data-hero-lockup]").getBoundingClientRect();
      return { logo: { x: a.x, y: a.y, w: a.height }, hero: { x: h.x, y: h.y, w: h.height } };
    });
  const start = await rects();
  // At the top, the header logo sits exactly on the hero lockup, at its size.
  expect(Math.abs(start.logo.x - start.hero.x), "left at top").toBeLessThan(2);
  expect(Math.abs(start.logo.y - start.hero.y), "top at top").toBeLessThan(2);
  expect(Math.abs(start.logo.w - start.hero.w), "height at top").toBeLessThan(2);

  // Part way, it rides up with the page (same top as the hero) while shrinking.
  const distance = start.hero.y - (await page.locator("header").first().evaluate((h) => h.getBoundingClientRect().top));
  let lastWidth = start.logo.w;
  for (const f of [0.25, 0.5, 0.75]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(distance * f));
    await page.waitForTimeout(120);
    const r = await rects();
    expect(Math.abs(r.logo.y - r.hero.y), `top follows the page at ${f}`).toBeLessThan(3);
    expect(r.logo.w, `shrinks at ${f}`).toBeLessThan(lastWidth);
    lastWidth = r.logo.w;
  }

  // Phones change the page height when the browser bar shows or hides mid-scroll.
  // That must not touch the logo: re-measuring there flashed the small logo.
  const size = page.viewportSize();
  await page.evaluate(() => {
    window.__logoWrites = 0;
    const a = document.querySelector("header a[aria-label]");
    new MutationObserver(() => window.__logoWrites++).observe(a, { attributes: true, attributeFilter: ["style"] });
  });
  const before = await rects();
  for (const dh of [-40, 30, -40, 0]) {
    await page.setViewportSize({ width: size.width, height: size.height + dh });
    await page.waitForTimeout(80);
  }
  expect(await page.evaluate(() => window.__logoWrites), "logo untouched by height-only resizes").toBe(0);
  const after = await rects();
  expect(Math.abs(after.logo.w - before.logo.w), "same size after the bar moves").toBeLessThan(2);
  expect(Math.abs(after.logo.y - after.hero.y), "still on the page after the bar moves").toBeLessThan(3);

  // Landed: only the X shows in the bar; the words are tucked out of sight
  // behind it, with nothing peeking out of their window.
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(distance) + 2);
  await page.waitForTimeout(150);
  const tucked = await page.evaluate(() => {
    const win = document.querySelector("header [data-logo-words]").parentElement.getBoundingClientRect();
    return [...document.querySelectorAll("header [data-logo-words] text")].every((t) => {
      const r = t.getBoundingClientRect();
      return r.right <= win.left + 1 || r.left >= win.right - 1;
    });
  });
  expect(tucked, "words hidden behind the X in the bar").toBe(true);
});

test("pinch zoom doesn't move the homepage logo", async ({ page }) => {
  await open(page, "/");
  await page.evaluate(() => window.scrollTo(0, 40)); // part way through the shrink
  await page.waitForTimeout(150);
  const state = () =>
    page.evaluate(() => {
      const r = document.querySelector("header a[aria-label]").getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), h: Math.round(r.height), header: document.querySelector("header").className };
    });
  const before = await state();
  // Zoom in like a pinch (page scale, not a layout change). Safari then moves
  // the page under the zoomed view as you pan and sends resize and scroll
  // events; do the same. The logo should hold still until you zoom back out.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
  await page.waitForTimeout(150);
  await page.evaluate(async () => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      get: () => Math.round(window.visualViewport.width), // as Safari reports it
    });
    for (const y of [60, 80, 50]) {
      window.scrollTo(0, y);
      window.dispatchEvent(new Event("resize"));
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  await page.waitForTimeout(200);
  const zoomed = await state();
  expect(zoomed.y, "logo holds its place while zoomed").toBe(before.y);
  expect(zoomed.h, "logo holds its size while zoomed").toBe(before.h);
  expect(zoomed.header, "header state unchanged while zoomed").toBe(before.header);
  // Zoomed back out, it follows the scroll again.
  await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
  await page.evaluate(() => window.scrollTo(0, 40));
  await page.waitForTimeout(200);
  const back = await state();
  expect(Math.abs(back.y - before.y), "follows the scroll again after zooming out").toBeLessThan(3);
});

test("opening the phone menu at the top of the homepage shows the small X", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("phone"), "the menu button is phone-only");
  await open(page, "/");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const header = document.querySelector("header").getBoundingClientRect();
    const logo = document.querySelector("header a[aria-label]").getBoundingClientRect();
    const win = document.querySelector("header [data-logo-words]").parentElement.getBoundingClientRect();
    const wordsHidden = [...document.querySelectorAll("header [data-logo-words] text")].every((t) => {
      const b = t.getBoundingClientRect();
      return b.right <= win.left + 1 || b.left >= win.right - 1;
    });
    return { inHeader: logo.top >= header.top && logo.bottom <= header.bottom, wordsHidden };
  });
  expect(r.inHeader, "logo sits in the header, not over the menu").toBe(true);
  expect(r.wordsHidden, "only the X shows").toBe(true);
});

test("homepage intro ball rolls on every screen size, clear of the lockup and menu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // ball lands at once
  await open(page, "/");
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const canvas = document.querySelector("section canvas");
    const cr = canvas.getBoundingClientRect();
    const sx = canvas.width / cr.width, sy = canvas.height / cr.height;
    const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    const boxes = [document.querySelector("[data-hero-lockup]"), document.querySelector('header button[aria-label="Toggle menu"]')]
      .filter((e) => e && e.getClientRects().length)
      .map((e) => e.getBoundingClientRect());
    let ball = 0, onText = 0;
    for (let y = 0; y < canvas.height; y += 2) {
      for (let x = 0; x < canvas.width; x += 2) {
        const i = (y * canvas.width + x) * 4;
        // The ball and its trail: strongly red (maroon, or rose in dark mode).
        if (data[i + 3] < 200 || data[i] - data[i + 1] < 70) continue;
        ball++;
        const px = cr.left + x / sx, py = cr.top + y / sy;
        if (boxes.some((b) => px >= b.left && px <= b.right && py >= b.top && py <= b.bottom)) onText++;
      }
    }
    return { ball, onText };
  });
  expect(r.ball, "a ball and trail are drawn").toBeGreaterThan(20);
  expect(r.onText, "the ball stays off the lockup and the menu button").toBe(0);
});

test("homepage: pulling past the top (iOS bounce) keeps the lockup with the text", async ({ page }) => {
  await open(page, "/");
  await page.waitForTimeout(300);
  // Chromium has no rubber-band, so fake one the way Safari reports it:
  // scrollY goes negative and the page content shifts down by that much.
  const r = await page.evaluate(async () => {
    const header = document.querySelector("header");
    const logo = header.querySelector("a[aria-label] svg");
    const before = logo.getBoundingClientRect().top;
    Object.defineProperty(window, "scrollY", { configurable: true, get: () => -80 });
    window.dispatchEvent(new Event("scroll"));
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const pulled = logo.getBoundingClientRect().top;
    delete window.scrollY;
    window.dispatchEvent(new Event("scroll"));
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const after = logo.getBoundingClientRect().top;
    return { moved: pulled - before, back: after - before };
  });
  expect(r.moved, "the logo moves down with the page").toBeCloseTo(80, 0);
  expect(r.back, "and returns when the pull ends").toBeCloseTo(0, 0);
});

test("homepage Roboto sub-heads (risks, programs) are all one size", async ({ page }) => {
  await open(page, "/");
  const sizes = await page.locator("[class*=riskItem] h3, [class*=programCard] h3").evaluateAll((hs) =>
    hs.filter((h) => getComputedStyle(h).fontFamily.includes("Roboto"))
      .map((h) => `${getComputedStyle(h).fontSize} ${getComputedStyle(h).fontWeight}`));
  expect(sizes.length).toBeGreaterThanOrEqual(8);
  expect(new Set(sizes).size, `sizes: ${[...new Set(sizes)].join(", ")}`).toBe(1);
});

test("photo carousel loops, can be moved by hand, and never jumps mid-swipe", async ({ page }, info) => {
  await open(page, "/");
  const strip = page.getByRole("region", { name: /Community photos/ });
  await strip.scrollIntoViewIfNeeded();
  const left = () => strip.evaluate((s) => s.scrollLeft);
  const set = await strip.evaluate((s) => {
    const p = s.firstElementChild.children;
    return p[p.length / 3].getBoundingClientRect().left - p[0].getBoundingClientRect().left;
  });
  expect(await left(), "starts in the middle copy").toBeGreaterThan(set - 2);
  const start = await left();
  await expect.poll(left, { message: "drifts on its own" }).toBeGreaterThan(start + 5);
  if (!info.project.name.startsWith("phone")) {
    const box = await strip.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 600, y);
    await page.mouse.down();
    const before = await left();
    await page.mouse.move(box.x + 400, y, { steps: 5 });
    await page.mouse.up();
    expect(await left() - before, "drag moves the strip").toBeCloseTo(200, -1);
    await page.mouse.move(5, 5);
  }
  // A swipe into the last copy: no jump while it's moving, then, once it has
  // settled, exactly one set back with the same photos in view.
  const r = await strip.evaluate(async (s, set) => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    const view = () => [...s.querySelectorAll("img")]
      .map((i) => [i.getAttribute("src"), i.getBoundingClientRect()])
      .filter(([, b]) => b.right > 2 && b.left < innerWidth - 2)
      .map(([src, b]) => `${src} ${Math.round(b.left / 4)}`);
    s.dispatchEvent(new Event("touchstart"));
    s.scrollLeft = set * 2 + 302;
    await wait(500);
    const held = s.scrollLeft, before = view();
    s.dispatchEvent(new Event("touchend"));
    await wait(700);
    return { held, after: s.scrollLeft, same: view().join() === before.join() };
  }, set);
  expect(r.held, "no jump during the swipe").toBeCloseTo(set * 2 + 302, -1);
  expect(r.after, "back in the middle copy").toBeCloseTo(set + 302, -1);
  expect(r.same, "the jump can't be seen").toBe(true);
  // The drift crosses the seam and carries on the same way.
  await strip.evaluate((s, set) => { s.scrollLeft = set * 2 - 10; }, set);
  await expect.poll(left, { message: "drift loops", timeout: 8000 }).toBeLessThan(set + 200);
});

test("photo carousel keeps its layout while photos load, centered, busier photos larger", async ({ page }) => {
  await page.route("**/photo-*.jpg", (route) => route.abort());
  await open(page, "/");
  const boxes = await page.getByRole("region", { name: /Community photos/ }).locator("img").evaluateAll((imgs) =>
    imgs.map((i) => {
      const r = i.getBoundingClientRect();
      return { mid: r.top + r.height / 2, h: r.height, ratio: r.width / r.height,
        want: i.getAttribute("width") / i.getAttribute("height"), size: Number(i.style.getPropertyValue("--size")) };
    }));
  const tallest = Math.max(...boxes.map((b) => b.h));
  for (const b of boxes) {
    expect(Math.abs(b.mid - boxes[0].mid), "centered on one line").toBeLessThan(1);
    expect(b.ratio, "space is reserved before loading").toBeCloseTo(b.want, 1);
    expect(b.h / tallest, "height follows its size").toBeCloseTo(b.size, 1);
  }
});

test("homepage and About show the same organizations, each a named link", async ({ page }) => {
  const logos = async (route) => {
    await open(page, route);
    return page.locator('a:has(img[src*="org-"])').evaluateAll((as) =>
      as.map((a) => `${a.querySelector("img").alt} ${a.href} ${a.target}`));
  };
  const home = await logos("/");
  expect(home.length).toBe(9);
  for (const l of home) expect(l).toMatch(/^\S.* https:\/\/\S+ _blank$/);
  expect(await logos("/about-us")).toEqual(home);
});

test("partner logos keep their color in light mode", async ({ page }, info) => {
  test.skip(!info.project.name.endsWith("light"), "light mode only");
  await open(page, "/");
  const filters = await page.locator('img[src*="org-"]').evaluateAll((imgs) =>
    imgs.map((i) => `${i.getAttribute("src")}: ${getComputedStyle(i).filter}`));
  expect(filters.length).toBe(9);
  for (const f of filters) expect(f, "no filter in light mode").toMatch(/: none$/);
});

test("phone menu opened after scrolling keeps the header and close button on screen", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("phone"), "the menu button is phone-only");
  for (const path of ["/research", "/"]) {
    await open(page, path);
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, -200); // scroll up a little so the bar comes back
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "Toggle menu" }).click();
    await page.waitForTimeout(400);
    const top = await page.evaluate(() => document.querySelector("header").getBoundingClientRect().top);
    expect(Math.abs(top), `${path}: header stays at the top of the screen`).toBeLessThan(1);
    await expect(page.getByRole("button", { name: "Toggle menu" })).toBeInViewport();
    const navTop = await page.evaluate(() =>
      document.querySelector('nav[aria-label="Mobile navigation"]').getBoundingClientRect().top);
    expect(navTop, `${path}: the menu covers the page right up to the top`).toBe(0);
    const y = await page.evaluate(() => window.scrollY);
    await page.getByRole("button", { name: "Toggle menu" }).click();
    expect(await page.evaluate(() => window.scrollY), `${path}: closing keeps the scroll spot`).toBe(y);
  }
});

test("phone menu: Get involved matches the other items and the theme switch is sun/moon", async ({ page }, info) => {
  test.skip(!info.project.name.startsWith("phone"), "the menu button is phone-only");
  await open(page, "/about-us");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  const font = (name) =>
    menu.getByRole("link", { name, exact: false }).first().evaluate((a) => {
      const cs = getComputedStyle(a);
      return `${cs.fontFamily} ${cs.fontSize} ${cs.fontWeight}`;
    });
  expect(await font("Get Involved"), "same face and size as Events").toBe(await font("Events"));
  const group = menu.getByRole("group", { name: "Color theme" });
  await expect(group.getByRole("button", { name: "Light mode" })).toBeVisible();
  await expect(group.getByRole("button", { name: "Dark mode" })).toBeVisible();
});

test("header shows just the X on other pages", async ({ page }) => {
  await open(page, "/fellowships");
  const hidden = await page.evaluate(() => {
    const win = document.querySelector("header [data-logo-words]").parentElement.getBoundingClientRect();
    return [...document.querySelectorAll("header [data-logo-words] text")].every((t) => {
      const r = t.getBoundingClientRect();
      return r.right <= win.left + 1 || r.left >= win.right - 1;
    });
  });
  expect(hidden, "lockup words hidden in the bar").toBe(true);
  await expect(page.locator("header a[aria-label] svg").first()).toBeVisible();
});

// ---- Fellowships page ---------------------------------------------------------

const HIDDEN_FELLOWSHIPS = ["Strategy and Forecasting", "AI Security"];

test("fellowships page hides some programs unless ?all is in the URL", async ({ page }) => {
  const names = () =>
    page.locator('[class*="fellowshipName"]').evaluateAll((els) => els.map((e) => e.textContent.replace(/[→↗]/g, "").trim()));
  await open(page, "/fellowships");
  let shown = await names();
  for (const n of HIDDEN_FELLOWSHIPS) expect(shown, `${n} hidden by default`).not.toContain(n);
  expect(shown).toContain("AI Safety Fundamentals");
  await open(page, "/fellowships?all");
  await expect.poll(names).toEqual(expect.arrayContaining(HIDDEN_FELLOWSHIPS));
});

test("technical paper reading group sits in its own Reading groups section", async ({ page }) => {
  await open(page, "/fellowships#reading-groups");
  const section = page.locator("#reading-groups");
  await expect(section.getByRole("heading", { name: "Reading groups", exact: true })).toBeVisible();
  await expect(section.locator("#technical-paper-reading-group")).toHaveCount(1);
  // ...and not in the fellowship list above it.
  await expect(page.locator("#technical-paper-reading-group")).toHaveCount(1);
  // The jump lands with the section heading clear of the sticky header.
  const headerBottom = await page.locator("header").first().evaluate((h) => h.getBoundingClientRect().bottom);
  const sectionTop = await section.evaluate((s) => s.getBoundingClientRect().top);
  expect(sectionTop).toBeGreaterThanOrEqual(headerBottom - 1);
});

// ---- Typography: headlines Garamond, subheadings Roboto (not Light) -----------

test("page titles are Garamond and subheadings are Roboto Medium", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-light", "fonts don't depend on screen or theme");
  const problems = [];
  for (const route of ROUTES) {
    await open(page, route);
    const found = await page.evaluate(() => {
      const out = [];
      const visible = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden";
      for (const h of document.querySelectorAll("main h1")) {
        if (visible(h) && !/Garamond/i.test(getComputedStyle(h).fontFamily)) out.push(`h1 "${h.textContent.trim()}" is not Garamond`);
      }
      for (const h of document.querySelectorAll("main h3, main h4")) {
        if (!visible(h)) continue;
        const cs = getComputedStyle(h);
        if (/Garamond/i.test(cs.fontFamily)) out.push(`${h.tagName} "${h.textContent.trim()}" is Garamond`);
        if (Number(cs.fontWeight) < 400) out.push(`${h.tagName} "${h.textContent.trim()}" is Light (${cs.fontWeight})`);
      }
      return out;
    });
    problems.push(...found.map((f) => `${route}: ${f}`));
  }
  expect(problems).toEqual([]);
});
