"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ThreeBookCanvas from "./ThreeBookCanvas";
import { useCart } from "./cart/CartProvider";
import { CATALOG_SPREADS } from "../lib/catalogBookData";
import {
  CatalogDrawer,
  CatalogShareModal,
  playPageFlipSound,
  type ActiveDrawer,
} from "./catalog/CatalogBookOverlays";

const ZOOM_STEPS = [1, 1.25, 1.5, 1.75] as const;

export default function CatalogBookSection() {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [pageInput, setPageInput] = useState("1");
  const [zoomStepIdx, setZoomStepIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"double" | "single">("double");
  const [singleSide, setSingleSide] = useState<"right" | "left">("right");
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [addingSku, setAddingSku] = useState<string | null>(null);

  const { add, openDrawer } = useCart();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hasInteractedRef = useRef(false);

  const spread = CATALOG_SPREADS[spreadIndex];
  const totalSpreads = CATALOG_SPREADS.length;
  const zoomLevel = ZOOM_STEPS[zoomStepIdx];

  // Hydrate initial spread from URL hash (#catalog-spread=N)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const match = window.location.hash.match(/catalog-spread=(\d+)/);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= totalSpreads) {
        setSpreadIndex(parsed - 1);
      }
    }
  }, [totalSpreads]);

  // Sync page input and URL hash when spreadIndex changes
  useEffect(() => {
    setPageInput(String(spreadIndex + 1));
    if (hasInteractedRef.current && typeof window !== "undefined") {
      window.history.replaceState(null, "", `#catalog-spread=${spreadIndex + 1}`);
    }
  }, [spreadIndex]);

  // Listen for browser fullscreen exit (e.g. Escape)
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current || !stageRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(stageRef.current, {
        y: 18,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 94%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const goToSpread = useCallback(
    (idx: number) => {
      hasInteractedRef.current = true;
      const clamped = ((idx % totalSpreads) + totalSpreads) % totalSpreads;
      setSpreadIndex(clamped);
    },
    [totalSpreads],
  );

  const handleTurnPage = useCallback(
    (delta: number) => {
      hasInteractedRef.current = true;
      if (viewMode === "single") {
        // In single-page mode, step through right -> left within spread before flipping
        if (delta > 0 && singleSide === "right") {
          setSingleSide("left");
          return;
        }
        if (delta < 0 && singleSide === "left") {
          setSingleSide("right");
          return;
        }
        setSingleSide(delta > 0 ? "right" : "left");
      }
      setSpreadIndex((prev) => (prev + delta + totalSpreads) % totalSpreads);
    },
    [singleSide, totalSpreads, viewMode],
  );

  const handleFlipSound = useCallback(() => {
    if (soundEnabled) {
      playPageFlipSound();
    }
  }, [soundEnabled]);

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleSectionKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "Escape") {
      setActiveDrawer(null);
      setShareOpen(false);
      setMoreOpen(false);
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleTurnPage(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleTurnPage(-1);
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number.parseInt(pageInput.trim(), 10);
    if (!Number.isNaN(num) && num >= 1 && num <= totalSpreads) {
      goToSpread(num - 1);
    } else {
      setPageInput(String(spreadIndex + 1));
    }
  };

  const handleQuickAdd = async (sku: string, slug: string) => {
    setAddingSku(sku);
    try {
      await add(sku, 1);
      openDrawer();
    } catch {
      window.location.href = `/products/${slug}`;
    } finally {
      setAddingSku(null);
    }
  };

  const toggleDrawer = (drawer: Exclude<ActiveDrawer, null>) => {
    setMoreOpen(false);
    setActiveDrawer((prev) => (prev === drawer ? null : drawer));
  };

  const iconBtnStyle = (active = false, disabled = false): React.CSSProperties => ({
    width: 38,
    height: 38,
    borderRadius: 10,
    border: "none",
    background: active ? "var(--dv-action, #5C2E42)" : "transparent",
    color: disabled
      ? "rgba(61, 31, 45, 0.28)"
      : active
        ? "#FFFFFF"
        : "var(--dv-navy, #3D1F2D)",
    display: "grid",
    placeItems: "center",
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "background 0.18s ease, color 0.18s ease",
    flexShrink: 0,
  });

  return (
    <section
      ref={sectionRef}
      id="catalog-book"
      aria-label="کاتالوگ کتابی سه‌بعدی درمالایت"
      tabIndex={0}
      onKeyDown={handleSectionKeyDown}
      style={{
        background: "linear-gradient(180deg, var(--dv-canvas, #F9F7F4) 0%, var(--dv-paper, #FFFFFF) 100%)",
        paddingBlock: "clamp(48px, 5vw, 76px)",
        borderTop: "1px solid var(--dv-sand, #E8E2DC)",
        borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
        overflow: "hidden",
        scrollMarginTop: 155,
        outline: "none",
      }}
    >
      <div
        className="container"
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          paddingInline: 24,
        }}
      >
        {/* Top Editorial Header */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 999,
              background: "var(--dv-surface, #F2EEE9)",
              color: "var(--dv-action, #5C2E42)",
              fontSize: "0.84rem",
              fontWeight: 700,
              border: "1px solid var(--dv-sand, #E8E2DC)",
            }}
          >
            {spread.label}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.78rem", color: "var(--dv-muted, #705649)" }}>
              گوشه صفحه را بکشید، با فلش‌های کناری ورق بزنید یا از نوار ابزار استفاده کنید
            </span>
            {viewMode === "single" && (
              <button
                type="button"
                onClick={() => setSingleSide((s) => (s === "right" ? "left" : "right"))}
                style={{
                  minHeight: 36,
                  padding: "6px 14px",
                  borderRadius: 999,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  background: "#FFFFFF",
                  color: "var(--dv-navy, #3D1F2D)",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {singleSide === "right" ? "نمایش صفحه چپ" : "نمایش صفحه راست"}
              </button>
            )}
          </div>
        </div>

        {/* 3D Flipbook Stage (ADA Cosmetics-Inspired Viewer Container) */}
        <div
          ref={stageRef}
          style={{
            position: "relative",
            borderRadius: isFullscreen ? 0 : 28,
            background: isFullscreen
              ? "linear-gradient(180deg, #F9F7F4 0%, #FFFFFF 100%)"
              : "radial-gradient(ellipse at 50% 52%, rgba(242, 238, 233, 0.78) 0%, rgba(249, 247, 244, 0.42) 68%, transparent 100%)",
            paddingBottom: 68,
            overflow: "hidden",
          }}
        >
          <ThreeBookCanvas
            spreads={CATALOG_SPREADS}
            spreadIndex={spreadIndex}
            zoomLevel={zoomLevel}
            viewMode={viewMode}
            singleSide={singleSide}
            isFullscreen={isFullscreen}
            onTurnPage={handleTurnPage}
            onFlipSound={handleFlipSound}
          />

          {/* Side Floating Navigation Chevrons */}
          <button
            type="button"
            onClick={() => handleTurnPage(-1)}
            aria-label="صفحه قبلی"
            title="صفحه قبلی"
            style={{
              position: "absolute",
              right: 14,
              top: "45%",
              transform: "translateY(-50%)",
              zIndex: 15,
              width: 44,
              height: 44,
              borderRadius: 999,
              border: "1px solid rgba(232, 226, 220, 0.85)",
              background: "rgba(255, 255, 255, 0.86)",
              backdropFilter: "blur(8px)",
              color: "var(--dv-navy, #3D1F2D)",
              boxShadow: "0 6px 20px rgba(61, 31, 45, 0.1)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => handleTurnPage(1)}
            aria-label="صفحه بعدی"
            title="صفحه بعدی"
            style={{
              position: "absolute",
              left: 14,
              top: "45%",
              transform: "translateY(-50%)",
              zIndex: 15,
              width: 44,
              height: 44,
              borderRadius: 999,
              border: "1px solid rgba(232, 226, 220, 0.85)",
              background: "rgba(255, 255, 255, 0.86)",
              backdropFilter: "blur(8px)",
              color: "var(--dv-navy, #3D1F2D)",
              boxShadow: "0 6px 20px rgba(61, 31, 45, 0.1)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Slide-Over Drawers: Outline, Thumbnails, Search */}
          <CatalogDrawer
            activeDrawer={activeDrawer}
            spreads={CATALOG_SPREADS}
            spreadIndex={spreadIndex}
            onSelectSpread={(idx) => {
              goToSpread(idx);
              setActiveDrawer(null);
            }}
            onClose={() => setActiveDrawer(null)}
          />

          {/* Share Modal */}
          <CatalogShareModal
            open={shareOpen}
            spreadIndex={spreadIndex}
            spreadLabel={spread.label}
            onClose={() => setShareOpen(false)}
          />

          {/* Floating Bottom Toolbar (ADA Cosmetics .df-ui equivalent) */}
          <div
            role="toolbar"
            aria-label="نوار ابزار کاتالوگ سه‌بعدی"
            style={{
              position: "absolute",
              bottom: 14,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 28,
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "6px 10px",
              borderRadius: 16,
              background: "rgba(255, 255, 255, 0.94)",
              backdropFilter: "blur(12px)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
              boxShadow: "0 12px 32px rgba(61, 31, 45, 0.13)",
              maxWidth: "calc(100% - 24px)",
            }}
          >
            {/* Editable Page/Spread Input */}
            <form
              onSubmit={handlePageInputSubmit}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                paddingInline: 8,
                borderLeft: "1px solid rgba(232, 226, 220, 0.7)",
                marginLeft: 2,
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={handlePageInputSubmit}
                aria-label="شماره گستره فعلی"
                style={{
                  width: 30,
                  height: 30,
                  textAlign: "center",
                  borderRadius: 8,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  background: "var(--dv-paper, #FFFFFF)",
                  color: "var(--dv-navy, #3D1F2D)",
                  fontSize: "0.8rem",
                  fontWeight: 800,
                }}
              />
              <span style={{ fontSize: "0.78rem", color: "var(--dv-muted, #705649)", fontWeight: 700 }}>
                / {totalSpreads}
              </span>
            </form>

            {/* Outline / TOC */}
            <button
              type="button"
              onClick={() => toggleDrawer("outline")}
              aria-pressed={activeDrawer === "outline"}
              aria-label="فهرست مطالب"
              title="فهرست مطالب"
              style={iconBtnStyle(activeDrawer === "outline")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </button>

            {/* Thumbnails Grid */}
            <button
              type="button"
              onClick={() => toggleDrawer("thumbnails")}
              aria-pressed={activeDrawer === "thumbnails"}
              aria-label="پیش‌نمایش صفحات"
              title="پیش‌نمایش صفحات"
              style={iconBtnStyle(activeDrawer === "thumbnails")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </button>

            {/* Zoom In */}
            <button
              type="button"
              disabled={zoomStepIdx >= ZOOM_STEPS.length - 1}
              onClick={() => setZoomStepIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
              aria-label="بزرگ‌نمایی"
              title="بزرگ‌نمایی"
              style={iconBtnStyle(zoomStepIdx > 0, zoomStepIdx >= ZOOM_STEPS.length - 1)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
              </svg>
            </button>

            {/* Zoom Out */}
            <button
              type="button"
              disabled={zoomStepIdx <= 0}
              onClick={() => setZoomStepIdx((i) => Math.max(0, i - 1))}
              aria-label="کوچک‌نمایی"
              title="کوچک‌نمایی"
              style={iconBtnStyle(false, zoomStepIdx <= 0)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35M8 11h6" />
              </svg>
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={isFullscreen ? "خروج از تمام‌صفحه" : "حالت تمام‌صفحه"}
              title={isFullscreen ? "خروج از تمام‌صفحه" : "حالت تمام‌صفحه"}
              style={iconBtnStyle(isFullscreen)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {isFullscreen ? (
                  <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
                ) : (
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                )}
              </svg>
            </button>

            {/* Share */}
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                setShareOpen(true);
              }}
              aria-label="اشتراک‌گذاری"
              title="اشتراک‌گذاری"
              style={iconBtnStyle(shareOpen)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
              </svg>
            </button>

            {/* Search */}
            <button
              type="button"
              onClick={() => toggleDrawer("search")}
              aria-pressed={activeDrawer === "search"}
              aria-label="جستجو در کاتالوگ"
              title="جستجو در کاتالوگ"
              style={iconBtnStyle(activeDrawer === "search")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>

            {/* More (...) Menu */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setMoreOpen((o) => !o)}
                aria-expanded={moreOpen}
                aria-label="گزینه‌های بیشتر"
                title="گزینه‌های بیشتر"
                style={iconBtnStyle(moreOpen)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="1.8" />
                  <circle cx="12" cy="12" r="1.8" />
                  <circle cx="19" cy="12" r="1.8" />
                </svg>
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  aria-label="تنظیمات کاتالوگ"
                  style={{
                    position: "absolute",
                    bottom: 48,
                    left: 0,
                    minWidth: 210,
                    background: "rgba(249, 247, 244, 0.98)",
                    backdropFilter: "blur(12px)",
                    borderRadius: 16,
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    boxShadow: "0 16px 40px rgba(61, 31, 45, 0.16)",
                    padding: 6,
                    display: "grid",
                    gap: 2,
                    zIndex: 40,
                  }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setViewMode((m) => (m === "double" ? "single" : "double"));
                      setMoreOpen(false);
                    }}
                    style={menuItemStyle}
                  >
                    {viewMode === "double" ? "نمای تک‌صفحه" : "نمای دوصفحه (کتاب)"}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      goToSpread(0);
                      setMoreOpen(false);
                    }}
                    style={menuItemStyle}
                  >
                    رفتن به صفحه اول
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      goToSpread(totalSpreads - 1);
                      setMoreOpen(false);
                    }}
                    style={menuItemStyle}
                  >
                    رفتن به صفحه آخر
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSoundEnabled((s) => !s);
                      setMoreOpen(false);
                    }}
                    style={menuItemStyle}
                  >
                    {soundEnabled ? "خاموش کردن صدای ورق زدن" : "روشن کردن صدای ورق زدن"}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreOpen(false);
                      window.print();
                    }}
                    style={menuItemStyle}
                  >
                    چاپ / ذخیره PDF کاتالوگ
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Quick Action Row */}
        <nav
          aria-label="اقدامات سریع کاتالوگ"
          style={{
            marginTop: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => handleQuickAdd(spread.quickSku, spread.quickSlug)}
            style={{
              minHeight: 44,
              padding: "10px 20px",
              borderRadius: 999,
              border: "none",
              background: "var(--dv-navy, #3D1F2D)",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "0.84rem",
              cursor: "pointer",
            }}
          >
            {spread.quickLabel}
          </button>

          <Link
            href="/products"
            style={{
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              paddingInline: 12,
              fontSize: "0.84rem",
              fontWeight: 700,
              color: "var(--dv-action, #5C2E42)",
            }}
          >
            مشاهده کاتالوگ کامل ←
          </Link>
        </nav>

        {/* Live Synchronized Quick-Shop Shelf for Open Spread */}
        <div
          aria-label="محصولات معرفی‌شده در این گستره"
          style={{
            marginTop: 18,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 12,
          }}
        >
          {spread.shelfItems.map((item) => (
            <div
              key={`${spread.id}-${item.sku}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 14px",
                borderRadius: 18,
                background: "rgba(255, 255, 255, 0.84)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                boxShadow: "0 8px 22px rgba(61, 31, 45, 0.05)",
              }}
            >
              <Link
                href={`/products/${item.slug}`}
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 12,
                  background: "var(--dv-surface, #F2EEE9)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  width={44}
                  height={44}
                  style={{ width: 44, height: 44, objectFit: "contain" }}
                />
              </Link>

              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    color: item.accent,
                    marginBottom: 2,
                  }}
                >
                  {item.role}
                </p>
                <Link
                  href={`/products/${item.slug}`}
                  style={{
                    display: "block",
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    lineHeight: 1.4,
                    color: "var(--dv-navy, #3D1F2D)",
                    textDecoration: "none",
                  }}
                >
                  {item.name}
                </Link>
              </div>

              <button
                type="button"
                disabled={addingSku === item.sku}
                onClick={() => handleQuickAdd(item.sku, item.slug)}
                style={{
                  minHeight: 38,
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: "none",
                  background: item.accent,
                  color: "#FFFFFF",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: addingSku === item.sku ? "wait" : "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {addingSku === item.sku ? "..." : "+ افزودن"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const menuItemStyle: React.CSSProperties = {
  width: "100%",
  textAlign: "right",
  padding: "9px 12px",
  borderRadius: 10,
  border: "none",
  background: "transparent",
  color: "var(--dv-navy, #3D1F2D)",
  fontSize: "0.8rem",
  fontWeight: 600,
  cursor: "pointer",
};
