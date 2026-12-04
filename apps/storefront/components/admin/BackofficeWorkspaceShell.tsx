"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import "../../styles/pages/admin.css";

export interface BackofficeNavItem {
  id: string;
  label: string;
  hint?: string;
  badge?: string | number;
  href?: string;
}

export interface BackofficeNavGroup {
  id: string;
  title: string;
  items: BackofficeNavItem[];
}

interface BackofficeWorkspaceShellProps {
  mode: "erp" | "cms";
  title: string;
  subtitle: string;
  actorName?: string;
  activeId: string;
  onSelect: (id: string) => void;
  groups: BackofficeNavGroup[];
  headerActions?: ReactNode;
  onLogout: () => void;
  children: ReactNode;
}

/**
 * Unified RTL backoffice shell (Cycle-26 canon): one paper/hairline topbar +
 * sidebar language shared by the ERP console, CMS studio and governance
 * panels. Plum active nav via plum-tint background, serif panel titles,
 * staff identity chip, danger-outline logout, 44px touch targets, and a
 * single-column stack at tablet/phone widths so document overflow stays 0.
 * Below 960px the sidebar opens as a bottom sheet over a backdrop instead of
 * pushing the workspace down.
 */
export default function BackofficeWorkspaceShell({
  mode,
  title,
  subtitle,
  actorName,
  activeId,
  onSelect,
  groups,
  headerActions,
  onLogout,
  children,
}: BackofficeWorkspaceShellProps) {
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    // Hand focus back to the control that opened the sheet (no-op where it is hidden).
    menuButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileMenuOpen(true);
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMobileMenu();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    searchInputRef.current?.focus();
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, closeMobileMenu]);

  const q = sidebarSearch.trim().toLowerCase();
  const filteredGroups = groups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (it) =>
          !q ||
          it.label.toLowerCase().includes(q) ||
          (it.hint ?? "").toLowerCase().includes(q) ||
          g.title.toLowerCase().includes(q),
      ),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div
      dir="rtl"
      className="dv-bo-shell"
      style={{
        maxWidth: 1440,
        margin: "0 auto",
        padding: "20px 16px 72px",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 20,
      }}
    >
      {/* Top workspace header — paper, hairline, serif title */}
      <header className="dv-bo-topbar">
        <div style={{ minWidth: 0 }}>
          <nav aria-label="مسیر صفحه" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 8, fontSize: "0.8125rem", color: "var(--dv-muted)" }}>
            <Link href="/" style={{ color: "var(--dv-ink-soft)", textDecoration: "none", fontWeight: 600 }}>
              فروشگاه درمالایت
            </Link>
            <span aria-hidden="true">/</span>
            <span>پنل مدیریت</span>
            <span aria-hidden="true">/</span>
            <span style={{ color: "var(--dv-plum)", fontWeight: 700 }}>
              {mode === "erp" ? "کنسول ERP" : "استودیو CMS"}
            </span>
          </nav>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span className="dv-bo-eyebrow">
              {mode === "erp" ? "میز کار عملیات و فروش (ERP)" : "استودیو تولید محتوا (CMS)"}
            </span>
            {actorName && (
              <span className="dv-bo-chip">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                اپراتور فعال: {actorName}
              </span>
            )}
          </div>
          <h1 className="dv-bo-title">{title}</h1>
          <p className="dv-bo-subtitle">{subtitle}</p>
        </div>

        <div className="dv-bo-topbar-actions">
          <button
            ref={menuButtonRef}
            type="button"
            className="dv-bo-mobile-btn"
            aria-expanded={mobileMenuOpen}
            aria-controls="dv-bo-sidebar-nav"
            onClick={() => setMobileMenuOpen((v) => !v)}
            style={{
              minHeight: "var(--dv-touch)",
              padding: "0 14px",
              borderRadius: "var(--dv-radius-pill)",
              border: "1px solid var(--dv-hairline)",
              background: "var(--dv-paper)",
              color: "var(--dv-plum)",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
              alignItems: "center",
              fontSize: "0.875rem",
              transition: "background 200ms cubic-bezier(0.2, 0, 0, 1), border-color 200ms cubic-bezier(0.2, 0, 0, 1)",
            }}
          >
            {mobileMenuOpen ? "بستن منو" : "منوی بخش‌ها ☰"}
          </button>
          {headerActions}
          <Link
            href={mode === "erp" ? "/admin/cms" : "/admin"}
            className="dv-bo-link-pill dv-bo-link-pill--plum"
          >
            {mode === "erp" ? "استودیو محتوا و CMS ←" : "کنسول عملیات ERP ←"}
          </Link>
          <Link href="/" className="dv-bo-link-pill">
            مشاهده فروشگاه ↗
          </Link>
          <button type="button" className="dv-bo-logout" onClick={onLogout}>
            خروج
          </button>
        </div>
      </header>

      <div className="dv-bo-grid">
        {mobileMenuOpen && (
          <div className="dv-bo-sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
        )}
        {/* Grouped RTL sidebar */}
        <aside
          id="dv-bo-sidebar-nav"
          aria-label="منوی ناوبری میز کار"
          className={`dv-bo-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
        >
          <input
            ref={searchInputRef}
            type="search"
            aria-label="جستجوی سریع بخش در منو"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="جستجوی بخش (Ctrl+K)..."
            className="dv-bo-input"
            style={{ minHeight: 44, fontSize: "1rem" }}
          />

          <nav style={{ display: "grid", gap: 14 }}>
            {filteredGroups.map((group) => (
              <div key={group.id}>
                <div className="dv-bo-nav-group-title">{group.title}</div>
                <div style={{ display: "grid", gap: 4 }}>
                  {group.items.map((item) => {
                    const active = activeId === item.id;
                    if (item.href) {
                      return (
                        <Link key={item.id} href={item.href} className="dv-bo-nav-item">
                          <span>{item.label}</span>
                          <span style={{ fontSize: "0.8125rem" }} aria-hidden="true">↗</span>
                        </Link>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`dv-bo-nav-item${active ? " is-active" : ""}`}
                        aria-current={active ? "page" : undefined}
                        onClick={() => {
                          onSelect(item.id);
                          setMobileMenuOpen(false);
                        }}
                      >
                        <span style={{ minWidth: 0 }}>
                          <span style={{ display: "block" }}>{item.label}</span>
                          {item.hint && (
                            <span
                              style={{
                                display: "block",
                                fontSize: "0.75rem",
                                color: active ? "var(--dv-plum)" : "var(--dv-muted)",
                                fontWeight: 400,
                                marginTop: 1,
                              }}
                            >
                              {item.hint}
                            </span>
                          )}
                        </span>
                        {item.badge !== undefined && (
                          <span className="dv-bo-nav-badge">{item.badge}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Workspace content; the page already sits in the layout's <main> landmark */}
        <div className="dv-bo-workspace" style={{ minWidth: 0 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
