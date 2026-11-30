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

  const handleOpenAdvisor = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("dermalight:open-advisor"));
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
        backgroundColor: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        borderTop: "1px solid rgba(31, 26, 28, 0.08)",
        boxShadow: "0 -6px 24px rgba(31, 26, 28, 0.06)",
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
            color: isActive("/") ? "var(--dv-action, #5C2E42)" : "var(--dv-muted, #705649)",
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
          {isActive("/") && (
            <span
              aria-hidden="true"
              style={{
                width: 24,
                height: 2,
                borderRadius: 9999,
                backgroundColor: "var(--dv-action, #5C2E42)",
                marginTop: 1,
              }}
            />
          )}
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
            color: isActive("/products") ? "var(--dv-action, #5C2E42)" : "var(--dv-muted, #705649)",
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
          {isActive("/products") && (
            <span
              aria-hidden="true"
              style={{
                width: 24,
                height: 2,
                borderRadius: 9999,
                backgroundColor: "var(--dv-action, #5C2E42)",
                marginTop: 1,
              }}
            />
          )}
        </Link>

        {/* 3. Center Integrated Smart Skin Advisor */}
        <button
          type="button"
          onClick={handleOpenAdvisor}
          aria-label="مشاور هوشمند پوست"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            minHeight: 48,
            padding: "4px 8px",
            borderRadius: 12,
            background: "var(--dv-whisper, #F6EFF2)",
            border: "1px solid var(--dv-plum-border, #E5D5DC)",
            color: "var(--dv-action, #5C2E42)",
            fontWeight: 700,
            fontSize: "0.66rem",
            letterSpacing: 0,
            cursor: "pointer",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
          </svg>
          <span>مشاور پوست</span>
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
            color: isActive("/compare") ? "var(--dv-action, #5C2E42)" : "var(--dv-muted, #705649)",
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
                  backgroundColor: "var(--dv-action, #5C2E42)",
                  color: "var(--dv-paper)",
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
          {isActive("/compare") && (
            <span
              aria-hidden="true"
              style={{
                width: 24,
                height: 2,
                borderRadius: 9999,
                backgroundColor: "var(--dv-action, #5C2E42)",
                marginTop: 1,
              }}
            />
          )}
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
            color: count > 0 ? "var(--dv-action, #5C2E42)" : "var(--dv-muted, #705649)",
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
                  backgroundColor: "var(--dv-success, #2B5E4B)",
                  color: "var(--dv-paper)",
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
