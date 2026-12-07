"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart/CartProvider";
import { useCompare } from "./CompareContext";
import { formatFaNumber } from "../lib/format";
import DermalightLogo from "./DermalightLogo";

interface HeaderProps {
  onOpenConsultation?: () => void;
}

export default function Header({ onOpenConsultation }: HeaderProps) {
  const pathname = usePathname();
  const { count, status, openDrawer } = useCart();
  const { products: compareProducts } = useCompare();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ id: string; nameFa: string; slug: string; categoryName?: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  // Scroll listener for dynamic liquid blur & shadow elevation
  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 15);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close search dropdown / mobile menu on click outside or Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Live search debounced fetch
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/backend/products?q=${encodeURIComponent(q)}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.items || []);
          setIsSearchOpen(true);
        }
      } catch {
        // Fallback gracefully
      } finally {
        setIsSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const defaultNavLinks = [
    { href: "/products", label: "محصولات" },
    { href: "/magazine", label: "مجله" },
    { href: "/loyalty", label: "باشگاه مشتریان" },
    { href: "/compare", label: "مقایسه" },
    { href: "/about", label: "درباره" },
    { href: "/contact", label: "تماس" },
  ];
  const navLinks = defaultNavLinks;

  return (
    <>
      <style>{`
        .dermalight-liquid-navbar {
          background: rgba(251, 248, 245, 0.9) !important;
          border: 1px solid #E8E2DC !important;
          box-shadow: 0 10px 30px -12px rgba(61, 31, 45, 0.1) !important;
        }
        .dermalight-liquid-navbar.is-scrolled {
          background: rgba(255, 255, 255, 0.96) !important;
          border: 1px solid #E8E2DC !important;
          box-shadow: 0 14px 36px -12px rgba(61, 31, 45, 0.14) !important;
        }
        aside[aria-label="نوار مدیریت سریع CMS و ERP"] {
          background: rgba(251, 248, 245, 0.96) !important;
          color: #3D1F2D !important;
          border: 1px solid #E8E2DC !important;
          box-shadow: 0 4px 14px rgba(61, 31, 45, 0.08) !important;
        }
        aside[aria-label="نوار مدیریت سریع CMS و ERP"] a {
          color: #FFFFFF !important;
        }
        @media (max-width: 767px) {
          .dermalight-liquid-navbar {
            background: #FBF8F5 !important;
            border-bottom: 1px solid #E8E2DC !important;
            box-shadow: 0 4px 16px -6px rgba(61, 31, 45, 0.08) !important;
          }
          .dermalight-liquid-navbar.is-scrolled {
            background: #FFFFFF !important;
            border-bottom: 1px solid #E8E2DC !important;
          }
          .dermalight-cart-pill,
          .dermalight-liquid-navbar.is-scrolled .dermalight-cart-pill {
            background: #FFFFFF !important;
            color: #3D1F2D !important;
            border: 1px solid #E8E2DC !important;
            box-shadow: 0 2px 8px rgba(61, 31, 45, 0.08) !important;
          }
          .dermalight-cart-pill:hover,
          .dermalight-liquid-navbar.is-scrolled .dermalight-cart-pill:hover {
            background: #F2EEE9 !important;
            color: #3D1F2D !important;
          }
          .dermalight-cart-pill svg,
          .dermalight-cart-pill span {
            color: #3D1F2D !important;
            stroke: #3D1F2D !important;
          }
        }
        @media (max-width: 639px) {
          aside[aria-label="نوار مدیریت سریع CMS و ERP"] {
            flex-wrap: nowrap !important;
            white-space: nowrap !important;
            overflow-x: auto !important;
            padding: 4px 8px !important;
            gap: 6px !important;
            font-size: 0.72rem !important;
          }
          aside[aria-label="نوار مدیریت سریع CMS و ERP"] .dv-cms-subtitle,
          aside[aria-label="نوار مدیریت سریع CMS و ERP"] > a:nth-of-type(2) {
            display: none !important;
          }
        }
      `}</style>
      {/* Floating Outer Wrapper (Centered detached navigation bar) */}
      <header
        className="dermalight-header-floating-wrap"
        id="top"
        style={{
          position: "fixed",
          top: "clamp(12px, 2vw, 22px)",
          left: 0,
          right: 0,
          zIndex: 100,
          display: "flex",
          justifyContent: "center",
          padding: "0 clamp(16px, 3vw, 36px)",
          pointerEvents: "none",
        }}
      >
        {/* Floating Liquid Glassmorphism Capsule Navbar */}
        <div className={`dermalight-liquid-navbar ${isScrolled ? "is-scrolled" : ""}`}>
          {/* 1. Right side in RTL: Brand Logo & Mobile Toggle */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="dermalight-mobile-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "بستن منوی موبایل" : "باز کردن منوی موبایل"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3D1F2D" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--dv-navy, #3D1F2D)" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
            <DermalightLogo size="md" />
          </div>

          {/* 2. Center: Navigation Links with Liquid Pill Indicator (Desktop only) */}
          <nav
            className="dermalight-nav-links"
            aria-label="منوی اصلی"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`dermalight-nav-link ${isActive ? "is-active" : ""}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* 3. Left side in RTL: Action Icons (Advisor, Search, Profile, Wishlist, Cart) */}
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {/* Docked Smart Skin Advisor Button (Desktop) */}
            <button
              type="button"
              onClick={() => {
                if (onOpenConsultation) {
                  onOpenConsultation();
                } else if (typeof window !== "undefined") {
                  window.dispatchEvent(new CustomEvent("dermalight:open-advisor"));
                }
              }}
              className="dermalight-hide-mobile"
              aria-label="مشاور هوشمند پوست"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: 38,
                padding: "0 11px",
                borderRadius: 9999,
                background: "var(--dv-whisper, #F6EFF2)",
                border: "1px solid var(--dv-plum-border, #E5D5DC)",
                color: "var(--dv-action, #5C2E42)",
                fontSize: "0.78rem",
                fontWeight: 700,
                whiteSpace: "nowrap",
                cursor: "pointer",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              </svg>
              <span>مشاور پوست</span>
            </button>

            {/* Live Search / Command Palette Trigger Button */}
            <div ref={searchBoxRef} style={{ position: "relative" }}>
              <button
                type="button"
                className="dermalight-glass-btn"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("dermalight:open-command-palette"));
                  }
                }}
                aria-label="جستجوی محصولات (⌘K)"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "0 10px",
                  width: "auto",
                  transition: "background 200ms ease, border-color 200ms ease, transform 200ms ease",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <kbd
                  className="dermalight-hide-mobile tnum"
                  dir="ltr"
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 600,
                    padding: "2px 6px",
                    borderRadius: 6,
                    background: "rgba(92, 46, 66, 0.06)",
                    border: "1px solid rgba(92, 46, 66, 0.14)",
                    color: "var(--dv-muted, #705649)",
                    lineHeight: 1.2,
                  }}
                >
                  ⌘K
                </kbd>
              </button>

              {/* Search Dropdown */}
              {isSearchOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 14px)",
                    left: 0,
                    width: 320,
                    background: "rgba(249, 247, 244, 0.94)",
                    backdropFilter: "blur(24px)",
                    WebkitBackdropFilter: "blur(24px)",
                    borderRadius: 20,
                    boxShadow: "0 20px 48px rgba(92, 46, 66, 0.16)",
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    padding: 14,
                    zIndex: 200,
                  }}
                >
                  <div style={{ position: "relative" }}>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="نام محصول، برند یا ماده مؤثر..."
                      autoFocus
                      style={{
                        width: "100%",
                        padding: "10px 14px",
                        borderRadius: 12,
                        border: "1px solid var(--dv-sand, #E8E2DC)",
                        fontSize: "0.88rem",
                        letterSpacing: 0,
                        color: "var(--dv-ink, #1F1A1C)",
                        outline: "none",
                        fontFamily: "inherit",
                        background: "#FFFFFF",
                      }}
                    />
                  </div>
                  {isSearching && (
                    <div style={{ padding: "12px 6px", fontSize: "0.82rem", color: "var(--dv-muted, #705649)", textAlign: "center", letterSpacing: 0 }}>
                      در حال جستجو...
                    </div>
                  )}
                  {searchResults.length > 0 && (
                    <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0 }}>
                      {searchResults.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setIsSearchOpen(false)}
                            style={{
                              display: "block",
                              padding: "9px 12px",
                              borderRadius: 10,
                              fontSize: "0.88rem",
                              letterSpacing: 0,
                              color: "var(--dv-ink, #1F1A1C)",
                              textDecoration: "none",
                              transition: "background 0.15s",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--dv-surface, #F2EEE9)")}
                            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                          >
                            {item.nameFa}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Profile / Account Icon */}
            <Link
              href="/account"
              className="dermalight-glass-btn dermalight-hide-mobile"
              aria-label="حساب کاربری"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>

            {/* Wishlist / Heart Icon with active indicator */}
            <Link
              href="/account#wishlist"
              className="dermalight-glass-btn dermalight-hide-mobile"
              aria-label="لیست علاقه‌مندی‌ها"
              style={{ position: "relative" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span
                style={{
                  position: "absolute",
                  top: 9,
                  right: 9,
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: "var(--dv-action, #5C2E42)",
                }}
              />
            </Link>

            {/* Compare Button */}
            <Link
              href="/compare"
              className="dermalight-glass-btn dermalight-hide-mobile"
              aria-label={`مقایسه فرمولاسیون‌ها (${formatFaNumber(compareProducts.length)})`}
              style={{ position: "relative" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="M7 21h10" />
                <path d="M12 3v18" />
                <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
              </svg>
              {compareProducts.length > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    backgroundColor: "var(--dv-action, #5C2E42)",
                    color: "#FFFFFF",
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {formatFaNumber(compareProducts.length)}
                </span>
              )}
            </Link>

            {/* Luxury Cart Drawer Trigger Button Capsule */}
            <button
              type="button"
              onClick={openDrawer}
              className="dermalight-cart-pill"
              aria-label={`مشاهده سبد خرید (${formatFaNumber(count)} مورد)`}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <span style={{ minWidth: 16, textAlign: "center" }}>
                {status === "loading" ? "…" : formatFaNumber(count)}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer with Dimmed Backdrop */}
        {isMobileMenuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setIsMobileMenuOpen(false)}
              style={{
                pointerEvents: "auto",
                position: "fixed",
                inset: 0,
                backgroundColor: "rgba(31, 26, 28, 0.45)",
                backdropFilter: "blur(3px)",
                WebkitBackdropFilter: "blur(3px)",
                zIndex: 100,
              }}
            />
            <nav
              aria-label="منوی ناوبری موبایل"
              style={{
                pointerEvents: "auto",
                position: "fixed",
                top: 72,
                left: 16,
                right: 16,
                maxHeight: "calc(100vh - 96px)",
                overflowY: "auto",
                padding: "16px 20px 20px",
                background: "rgba(251, 248, 245, 0.98)",
                backdropFilter: "var(--dv-backdrop-subtle, blur(24px))",
                WebkitBackdropFilter: "var(--dv-backdrop-subtle, blur(24px))",
                borderRadius: 24,
                boxShadow: "var(--dv-shadow-overlay, 0 24px 60px rgba(61, 31, 45, 0.18))",
                border: "1px solid #E8E2DC",
                display: "flex",
                flexDirection: "column",
                gap: 6,
                zIndex: 101,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingBottom: 10,
                  marginBottom: 4,
                  borderBottom: "1px solid #E8E2DC",
                }}
              >
                <span style={{ fontSize: "0.9rem", fontWeight: 800, color: "#3D1F2D" }}>
                  منوی دسترسی سریع
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="بستن منو"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    border: "1px solid #E8E2DC",
                    background: "#FFFFFF",
                    color: "#3D1F2D",
                    fontSize: "1.2rem",
                    lineHeight: 1,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>

              {navLinks.map((link) => {
                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      fontSize: "0.98rem",
                      fontWeight: isActive ? 700 : 600,
                      letterSpacing: 0,
                      color: isActive ? "#5C2E42" : "#3D1F2D",
                      background: isActive ? "#F2EEE9" : "transparent",
                      padding: "10px 14px",
                      borderRadius: 12,
                      textDecoration: "none",
                      transition: "background 200ms cubic-bezier(.2, 0, 0, 1)",
                    }}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div
                style={{
                  marginTop: 6,
                  paddingTop: 10,
                  borderTop: "1px solid #E8E2DC",
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: 8,
                }}
              >
                {[
                  { href: "/account", label: "حساب کاربری" },
                  { href: "/wishlist", label: "علاقه‌مندی‌ها" },
                  { href: "/compare", label: "مقایسه محصولات" },
                  { href: "/b2b", label: "پنل B2B" },
                  { href: "/admin", label: "پنل مدیریت" },
                ].map((util) => {
                  const isActive = pathname === util.href || pathname.startsWith(`${util.href}/`);
                  return (
                    <Link
                      key={util.href}
                      href={util.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      style={{
                        fontSize: "0.86rem",
                        fontWeight: isActive ? 700 : 600,
                        color: isActive ? "#5C2E42" : "#3D1F2D",
                        background: isActive ? "#F2EEE9" : "#FFFFFF",
                        border: "1px solid #E8E2DC",
                        padding: "9px 12px",
                        borderRadius: 12,
                        textDecoration: "none",
                        textAlign: "center",
                      }}
                    >
                      {util.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </>
        )}
      </header>
    </>
  );
}
