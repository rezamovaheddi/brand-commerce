"use client";

import React from "react";
import { formatFaNumber } from "../../lib/format";
import { SORT_OPTIONS } from "../../lib/catalogData";

interface CatalogHeaderBarProps {
  title: string;
  totalCount: number;
  activeSort: string;
  onSortChange: (sortId: string) => void;
  onOpenMobileFilters?: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

export default function CatalogHeaderBar({
  title,
  totalCount,
  activeSort,
  onSortChange,
  onOpenMobileFilters,
  searchQuery = "",
  onSearchChange,
  hasActiveFilters = false,
  onResetFilters,
}: CatalogHeaderBarProps) {
  return (
    <div className="dv-catalog-header-card" style={{ flexWrap: "wrap" }}>
      {/* Top / Main Row (Title + Count + Search + Reset + Mobile Filter Button) */}
      <div
        className="dv-catalog-header-main-row"
        style={{ flexWrap: "wrap", flex: "1 1 auto", minWidth: 0 }}
      >
        <div className="dv-catalog-title-wrap">
          <h1 className="dv-catalog-title">{title}</h1>
          <span className="dv-catalog-count">
            (نمایش {formatFaNumber(totalCount)} محصول)
          </span>
        </div>

        {/* RTL Catalog Search Input */}
        <div
          style={{
            position: "relative",
            flex: "1 1 180px",
            maxWidth: "100%",
            width: "100%",
            minWidth: 0,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              display: "inline-flex",
              alignItems: "center",
              color: "var(--dv-muted, #705649)",
              pointerEvents: "none",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="search"
            dir="rtl"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="جستجو در نام محصول یا برند..."
            aria-label="جستجو در نام محصول یا برند"
            style={{
              width: "100%",
              minHeight: 44,
              padding: "8px 38px 8px 14px",
              borderRadius: "var(--dv-radius-sm, 12px)",
              backgroundColor: "var(--dv-paper, #FFFFFF)",
              border: "1.5px solid var(--dv-sand, #E8E2DC)",
              color: "var(--dv-ink, #1F1A1C)",
              fontSize: "0.86rem",
              fontFamily: "inherit",
              letterSpacing: 0,
              outline: "none",
              transition: "border-color var(--dv-duration-base, 180ms) var(--dv-ease, cubic-bezier(0.22, 1, 0.36, 1)), box-shadow var(--dv-duration-base, 180ms) var(--dv-ease, cubic-bezier(0.22, 1, 0.36, 1))",
            }}
          />
        </div>

        {/* Active Filters Reset Pill */}
        {hasActiveFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            aria-label="پاک‌سازی همه فیلترها"
            className="dv-reset-pill"
            style={{
              minHeight: 44,
              padding: "8px 16px",
              borderRadius: "var(--dv-radius-pill, 9999px)",
              backgroundColor: "var(--dv-plum-tint, #F6EFF2)",
              color: "var(--dv-plum, #5C2E42)",
              border: "1px solid var(--dv-plum-border, #E5D5DC)",
              fontSize: "0.82rem",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
              letterSpacing: 0,
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              transition: "all var(--dv-duration-base, 180ms) var(--dv-ease, cubic-bezier(0.22, 1, 0.36, 1))",
            }}
          >
            <span>پاک‌سازی فیلترها</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}

        {/* Mobile Filter Trigger Button */}
        {onOpenMobileFilters && (
          <button
            type="button"
            className="dv-mobile-filter-trigger"
            onClick={onOpenMobileFilters}
            aria-label="مشاهده و اعمال فیلترها"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            <span>فیلترها</span>
          </button>
        )}
      </div>

      {/* Sort Pills Row / Scrollable on mobile */}
      <div className="dv-sort-wrapper">
        <div className="dv-sort-bar" role="tablist" aria-label="مرتب‌سازی محصولات">
          {SORT_OPTIONS.map((opt) => {
            const isActive = activeSort === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`dv-sort-btn ${isActive ? "is-active" : ""}`}
                onClick={() => onSortChange(opt.id)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
