"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cart/CartProvider";
import { useCompare } from "./CompareContext";
import { formatFaNumber } from "../lib/format";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { count, openDrawer } = useCart();
  const { products: compareProducts } = useCompare();

  // Hide on checkout page
  if (pathname === "/checkout") return null;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleOpenSearch = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("dermalight:open-command-palette"));
    }
  };

  return (
    <nav
      aria-label="ناوبری اصلی موبایل"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 85,
        backgroundColor: "rgba(250, 247, 243, 0.95)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderTop: "1px solid var(--dv-sand, #D8C8BC)",
        boxShadow: "0 -8px 25px rgba(35, 26, 21, 0.08)",
        paddingBottom: "max(env(safe-area-inset-bottom), 8px)",
        paddingTop: 6,
      }}
      className="mobile-bottom-nav md:hidden"
      dir="rtl"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          alignItems: "center",
          height: 54,
        }}
      >
        {/* 1. Home */}
        <Link
          href="/"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            minHeight: 44,
            color: isActive("/") ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: isActive("/") ? 800 : 600,
            fontSize: "0.68rem",
            letterSpacing: 0,
            textDecoration: "none",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>خانه</span>
        </Link>

        {/* 2. Catalog */}
        <Link
          href="/products"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            minHeight: 44,
            color: isActive("/products") ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: isActive("/products") ? 800 : 600,
            fontSize: "0.68rem",
            letterSpacing: 0,
            textDecoration: "none",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <rect width="7" height="7" x="3" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="3" rx="1" />
            <rect width="7" height="7" x="14" y="14" rx="1" />
            <rect width="7" height="7" x="3" y="14" rx="1" />
          </svg>
          <span>محصولات</span>
        </Link>

        {/* 3. Search (Command Palette) */}
        <button
          type="button"
          onClick={handleOpenSearch}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            minHeight: 44,
            color: "var(--dv-muted, #705649)",
            fontWeight: 600,
            fontSize: "0.68rem",
            letterSpacing: 0,
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--dv-rose-mist, #F2DDE6)",
              color: "var(--dv-action, #7A4B60)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <span>جستجو</span>
        </button>

        {/* 4. Compare */}
        <Link
          href="/compare"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            minHeight: 44,
            color: isActive("/compare") ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: isActive("/compare") ? 800 : 600,
            fontSize: "0.68rem",
            letterSpacing: 0,
            textDecoration: "none",
            position: "relative",
          }}
        >
          <div style={{ position: "relative" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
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
                  right: -8,
                  backgroundColor: "var(--dv-action, #7A4B60)",
                  color: "#FFFFFF",
                  fontSize: "0.6rem",
                  fontWeight: 800,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {formatFaNumber(compareProducts.length)}
              </span>
            )}
          </div>
          <span>مقایسه</span>
        </Link>

        {/* 5. Cart */}
        <button
          type="button"
          onClick={openDrawer}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 3,
            minHeight: 44,
            color: count > 0 ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: count > 0 ? 800 : 600,
            fontSize: "0.68rem",
            letterSpacing: 0,
            background: "none",
            border: "none",
            cursor: "pointer",
            position: "relative",
          }}
        >
          <div style={{ position: "relative" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            {count > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -8,
                  backgroundColor: "var(--dv-success, #276749)",
                  color: "#FFFFFF",
                  fontSize: "0.6rem",
                  fontWeight: 800,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {formatFaNumber(count)}
              </span>
            )}
          </div>
          <span>سبد خرید</span>
        </button>
      </div>
    </nav>
  );
}
