"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCompare } from "./CompareContext";
import { formatFaNumber } from "../lib/format";

export default function FloatingCompareBar() {
  const pathname = usePathname();
  const { products, removeProduct, clearCompare } = useCompare();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Don't show on the comparison page itself or if no products are queued
  if (products.length === 0 || pathname === "/compare") {
    return null;
  }

  return (
    <aside
      className="dv-floating-compare-bar"
      aria-label="نوار مقایسه سریع فرمولاسیون‌ها"
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 88,
        width: "calc(100vw - 32px)",
        maxWidth: 620,
        backgroundColor: "rgba(250, 247, 243, 0.96)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        borderRadius: 22,
        border: "1px solid var(--dv-sand, #D8C8BC)",
        boxShadow: "0 16px 36px rgba(35, 26, 21, 0.12), 0 0 0 1px rgba(70, 52, 31, 0.05)",
        overflow: "hidden",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      dir="rtl"
    >
      {/* Header bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 16px",
          backgroundColor: "var(--dv-surface, #EFE5DE)",
          borderBottom: isCollapsed ? "none" : "1px solid var(--dv-line, rgba(70, 52, 31, 0.14))",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "0.95rem" }}>⚖️</span>
          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>
            میز مقایسه فرمولاسیون
          </span>
          <span
            style={{
              fontSize: "0.72rem",
              fontWeight: 800,
              letterSpacing: 0,
              padding: "1px 7px",
              borderRadius: 9999,
              backgroundColor: "var(--dv-action, #7A4B60)",
              color: "#FFFFFF",
            }}
          >
            {formatFaNumber(products.length)} از ۴
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            onClick={clearCompare}
            style={{
              background: "none",
              border: "none",
              fontSize: "0.72rem",
              letterSpacing: 0,
              color: "var(--dv-muted, #705649)",
              cursor: "pointer",
              padding: "4px 6px",
              minHeight: 36,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            پاک کردن
          </button>

          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            aria-label={isCollapsed ? "باز کردن" : "بستن"}
            style={{
              background: "none",
              border: "none",
              fontSize: "0.8rem",
              letterSpacing: 0,
              color: "var(--dv-ink-soft, #584A3E)",
              cursor: "pointer",
              padding: "4px 6px",
              minHeight: 36,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            {isCollapsed ? "▲ باز کردن" : "▼ جمع کردن"}
          </button>
        </div>
      </div>

      {/* Expanded items preview & CTA */}
      {!isCollapsed && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 16px",
            gap: 12,
          }}
        >
          {/* Thumbnails row */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, overflowX: "auto" }}>
            {products.map((p) => (
              <div
                key={p.id}
                style={{
                  position: "relative",
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  border: "1px solid var(--dv-sand, #D8C8BC)",
                  backgroundColor: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  padding: 4,
                }}
              >
                <Image
                  src={p.image}
                  alt={p.title}
                  width={40}
                  height={40}
                  style={{ objectFit: "contain" }}
                />
                <button
                  type="button"
                  onClick={() => removeProduct(p.id)}
                  aria-label={`حذف ${p.title} از مقایسه`}
                  style={{
                    position: "absolute",
                    top: -6,
                    left: -6,
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: "var(--dv-danger, #A12B2B)",
                    color: "#FFFFFF",
                    border: "none",
                    fontSize: "0.65rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✕
                </button>
              </div>
            ))}

            {Array.from({ length: 4 - products.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  border: "1px dashed var(--dv-sand, #D8C8BC)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--dv-muted, #705649)",
                  fontSize: "0.75rem",
                  flexShrink: 0,
                }}
              >
                +
              </div>
            ))}
          </div>

          {/* Go to compare page CTA */}
          <Link
            href="/compare"
            style={{
              padding: "10px 18px",
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 14,
              background: "linear-gradient(135deg, var(--dv-action, #7A4B60) 0%, var(--dv-navy, #172343) 100%)",
              color: "#FFFFFF",
              fontSize: "0.82rem",
              fontWeight: 700,
              letterSpacing: 0,
              whiteSpace: "nowrap",
              textDecoration: "none",
              boxShadow: "0 4px 12px rgba(122, 75, 96, 0.25)",
            }}
          >
            مشاهده جدول مقایسه ←
          </Link>
        </div>
      )}
    </aside>
  );
}
