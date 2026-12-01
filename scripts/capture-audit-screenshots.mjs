#!/usr/bin/env node
/**
 * DERMALIGHT 2.0 — Automated Responsive Screenshot & Layout Audit Runner
 * Usage:
 *   BASE_URL=http://localhost:3000 node scripts/capture-audit-screenshots.mjs
 * Requires: playwright (npm i -D playwright && npx playwright install chromium)
 */

import fs from "node:fs";
import path from "node:path";

const BASE_URL = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const OUT_DIR = path.resolve(process.cwd(), "audit-screenshots");

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "tablet-834", width: 834, height: 1112 },
  { name: "mobile-390", width: 390, height: 844 },
];

const ROUTES = [
  "/",
  "/products",
  "/cart",
  "/checkout",
  "/compare",
  "/account",
  "/orders",
  "/loyalty",
  "/magazine",
  "/about",
  "/contact",
  "/support",
  "/b2b",
  "/b2b/rfq",
  "/b2b/apply",
  "/b2b/portal",
  "/faq",
  "/shipping-returns",
  "/privacy",
  "/terms",
  "/brands",
  "/routines",
  "/authenticity",
  "/wishlist",
  "/design-system",
];

async function run() {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.error("Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium");
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await playwright.chromium.launch({ headless: true });
  const report = [];

  for (const vp of VIEWPORTS) {
    const vpDir = path.join(OUT_DIR, vp.name);
    fs.mkdirSync(vpDir, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      locale: "fa-IR",
    });
    const page = await context.newPage();

    for (const route of ROUTES) {
      const slug = route === "/" ? "home" : route.slice(1).replace(/\//g, "__");
      const url = `${BASE_URL}${route}`;
      try {
        const res = await page.goto(url, { waitUntil: "networkidle", timeout: 25000 });
        await page.waitForTimeout(450);

        const metrics = await page.evaluate(() => {
          const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          const bottomNav = document.querySelector(".mobile-bottom-nav");
          const botFab = document.querySelector(".dv-bot-fab");
          let floatingCollision = false;
          if (bottomNav && botFab) {
            const r1 = bottomNav.getBoundingClientRect();
            const r2 = botFab.getBoundingClientRect();
            if (r1.height > 0 && r2.height > 0) {
              floatingCollision = !(r2.bottom <= r1.top || r2.top >= r1.bottom || r2.right <= r1.left || r2.left >= r1.right);
            }
          }
          return { overflowPx, floatingCollision };
        });

        const shotPath = path.join(vpDir, `${slug}.png`);
        await page.screenshot({ path: shotPath, fullPage: true });
        report.push({
          viewport: vp.name,
          route,
          status: res?.status() ?? 0,
          overflowPx: metrics.overflowPx,
          floatingCollision: metrics.floatingCollision,
          screenshot: path.relative(process.cwd(), shotPath),
        });
        console.log(`[${vp.name}] ${route} -> HTTP ${res?.status()} | overflow=${metrics.overflowPx}px | collision=${metrics.floatingCollision}`);
      } catch (err) {
        report.push({
          viewport: vp.name,
          route,
          status: "ERROR",
          error: err instanceof Error ? err.message : String(err),
        });
        console.error(`[${vp.name}] ${route} -> ERROR:`, err instanceof Error ? err.message : err);
      }
    }
    await context.close();
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT_DIR, "report.json"), JSON.stringify(report, null, 2), "utf-8");
  console.log(`\nAudit complete. Report saved to ${path.join(OUT_DIR, "report.json")}`);
}

run();
