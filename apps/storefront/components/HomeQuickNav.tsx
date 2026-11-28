"use client";

/**
 * HomeQuickNav — homepage wayfinding strip (gym round-009, UI/UX hierarchy pass).
 *
 * Row 1: anchor chips to every major homepage section. Real hrefs so no-JS
 *        navigation and deep links keep working; the click handler only
 *        upgrades the scroll to smooth.
 * Row 2: certification proof chips (conversion trust) shown right where the
 *        browsing content begins — without duplicating <ClinicalTrustSection />
 *        content. (The strip sits after the 340vh hero track, so "above the
 *        fold" only holds for reduced-motion users where the track collapses.)
 *
 * Smooth scrolling is done in JS per click instead of `scroll-behavior:
 * smooth` on <html> — a global smooth value would fight the GSAP
 * ScrollTrigger book animation on this page. Reduced-motion users get
 * instant jumps.
 *
 * Smooth is also capped to short hops (~1200px). Long jumps cross the
 * scroll-driven 3D book section, where heavy per-tick GSAP/Three.js work
 * stretches a native smooth scroll into a multi-second crawl (measured on
 * the live page) — an instant jump lands reliably and instantly there.
 * Targeting itself is done in layout space (offsetTop chain): scrollIntoView
 * aims at the *visual* rect, which drifts ~100px while a section is still
 * mid-reveal (transform-shifted) at click time.
 *
 * Note: globals.css DOES ship a global `html { scroll-behavior: smooth }`.
 * Instant jumps here defeat it with a temporary inline override — removing
 * that global rule (or scoping it) is filed as a coordination hand-off.
 */

import { useCallback, useEffect, useState, type MouseEvent } from "react";

const SECTIONS = [
  { id: "catalog-book", label: "کتاب کاتالوگ" },
  { id: "films", label: "فیلم‌های علمی" },
  { id: "categories", label: "دسته‌بندی‌ها" },
  { id: "offers", label: "پیشنهاد ویژه" },
  { id: "routine", label: "روتین درمانی" },
  { id: "why", label: "چرا درمالایت" },
  { id: "trust", label: "تضمین‌ها" },
  { id: "club", label: "کلاب درمالایت" },
] as const;

const CERTS = ["ISO 22716", "اتاق تمیز", "TTAC", "زنجیرهٔ سرد"] as const;

/** Above this distance, instant beats smooth: long jumps crawl through the
 * scroll-driven book section (see file docblock). */
const SMOOTH_MAX_PX = 1200;

/** Keep in sync with `scroll-margin-top` on the section anchors in
 * home-upgrade.css (used by native hash navigation). */
const ANCHOR_OFFSET_PX = 96;

/** Document-space Y of `el` via the offsetParent chain — layout position,
 * unaffected by the reveal transforms that skew getBoundingClientRect. */
function layoutTop(el: HTMLElement): number {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

/** Instant scroll that defeats the global `html { scroll-behavior: smooth }`
 * baseline (globals.css): `behavior: "auto"` would inherit it and turn a long
 * jump into a multi-second crawl through the scroll-driven book section. */
function scrollToInstant(top: number) {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo({ top, behavior: "auto" });
  root.style.scrollBehavior = prev; // behavior is captured at call time
}

export default function HomeQuickNav() {
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleAnchorClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      const target = document.getElementById(id);
      if (!target) return; // no target mounted yet — let the href do its job
      event.preventDefault();
      setActiveId(id);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = Math.max(layoutTop(target) - ANCHOR_OFFSET_PX, 0);
      const distance = Math.abs(top - window.scrollY);
      if (reduceMotion || distance > SMOOTH_MAX_PX) {
        scrollToInstant(top);
      } else {
        window.scrollTo({ top, behavior: "smooth" });
      }
      // Move focus so keyboard users land on the section, not just the viewport.
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    },
    [],
  );

  // Track the section currently under the sticky header line so the matching
  // chip highlights while the user scrolls. rAF-throttled passive listener;
  // layout-space math like the click handler (reveal-transform immune).
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.scrollY + ANCHOR_OFFSET_PX + 1;
      let current: string | null = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && layoutTop(el) <= line) current = id;
      }
      // If nothing has been reached yet, no chip is active — correct at top.
      setActiveId((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="dv-quicknav">
      <nav className="dv-quicknav__row dv-quicknav__row--sections" aria-label="فهرست بخش‌های صفحهٔ اصلی">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            className={
              activeId === section.id
                ? "dv-quicknav__chip dv-quicknav__chip--active"
                : "dv-quicknav__chip"
            }
            href={`#${section.id}`}
            aria-current={activeId === section.id ? "true" : undefined}
            onClick={(event) => handleAnchorClick(event, section.id)}
          >
            {section.label}
          </a>
        ))}
      </nav>
      <div className="dv-quicknav__row dv-quicknav__row--certs">
        {CERTS.map((cert) => (
          <span key={cert} className="dv-quicknav__cert">
            {cert}
          </span>
        ))}
        <a className="dv-link dv-quicknav__cert-link" href="#trust" onClick={(event) => handleAnchorClick(event, "trust")}>
          جزئیات تضمین‌های بالینی ←
        </a>
      </div>
    </div>
  );
}
