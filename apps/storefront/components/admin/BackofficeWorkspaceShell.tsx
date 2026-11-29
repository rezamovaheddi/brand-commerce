"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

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
 * Unified, user-friendly RTL Backoffice Shell (adapted from itrip-platform AdminShell
 * and Strapi / Medusa / Odoo grouped sidebar workspace patterns).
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
      style={{
        maxWidth: 1440,
        margin: "0 auto",
        padding: "20px 16px 72px",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 20,
      }}
    >
      {/* Responsive Shell Grid via CSS class */}
      <style>{`
        .dv-bo-grid {
          display: grid;
          grid-template-columns: 272px minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }
        .dv-bo-split {
          display: grid;
          grid-template-columns: minmax(260px, 330px) minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }
        .dv-bo-mobile-btn { display: none; }
        @media (max-width: 1120px) {
          .dv-bo-split { grid-template-columns: minmax(0, 1fr); }
        }
        @media (max-width: 960px) {
          .dv-bo-grid { grid-template-columns: minmax(0, 1fr); }
          .dv-bo-mobile-btn { display: inline-flex; }
          .dv-bo-sidebar { display: none; }
          .dv-bo-sidebar.is-open { display: grid; }
        }
      `}</style>

      {/* Top Workspace Header */}
      <header
        style={{
          background: "linear-gradient(135deg, #172343 0%, #2B1F2E 100%)",
          color: "#FAF7F3",
          borderRadius: 22,
          padding: "20px 24px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 14,
          boxShadow: "0 12px 30px rgba(23, 35, 67, 0.14)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: 999,
                background: "rgba(244, 217, 150, 0.16)",
                color: "#F4D996",
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              {mode === "erp" ? "میز کار عملیات و فروش (ERP)" : "استودیو تولید محتوا (CMS)"}
            </span>
            {actorName && (
              <span style={{ fontSize: "0.78rem", color: "#E8DDD4" }}>اپراتور فعال: {actorName}</span>
            )}
          </div>
          <h1 style={{ margin: "0 0 4px", fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)", fontWeight: 800, color: "#FFFFFF" }}>
            {title}
          </h1>
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#EFE5DE" }}>{subtitle}</p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            className="dv-bo-mobile-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            style={{
              minHeight: 42,
              padding: "0 14px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.28)",
              background: "rgba(255,255,255,0.12)",
              color: "#FFFFFF",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
              alignItems: "center",
            }}
          >
            {mobileMenuOpen ? "بستن منو" : "منوی بخش‌ها ☰"}
          </button>
          {headerActions}
          <Link
            href={mode === "erp" ? "/admin/cms" : "/admin"}
            style={{
              minHeight: 42,
              padding: "0 16px",
              borderRadius: 999,
              background: "#F4D996",
              color: "#172343",
              fontWeight: 800,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              fontSize: "0.84rem",
            }}
          >
            {mode === "erp" ? "استودیو محتوا و CMS ←" : "کنسول عملیات ERP ←"}
          </Link>
          <Link
            href="/"
            style={{
              minHeight: 42,
              padding: "0 14px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.25)",
              color: "#FAF7F3",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              fontSize: "0.82rem",
              fontWeight: 600,
            }}
          >
            مشاهده فروشگاه ↗
          </Link>
          <button
            type="button"
            onClick={onLogout}
            style={{
              minHeight: 42,
              padding: "0 14px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.25)",
              background: "transparent",
              color: "#FCA5A5",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: "0.82rem",
              fontWeight: 700,
            }}
          >
            خروج
          </button>
        </div>
      </header>

      <div className="dv-bo-grid">
        {/* Grouped RTL Sidebar */}
        <aside
          aria-label="منوی ناوبری میز کار"
          className={`dv-bo-sidebar ${mobileMenuOpen ? "is-open" : ""}`}
          style={{
            background: "#FFFFFF",
            border: "1px solid var(--dv-sand, #D8C8BC)",
            borderRadius: 20,
            padding: 16,
            boxShadow: "0 10px 28px rgba(35, 26, 21, 0.05)",
            position: "sticky",
            top: 96,
            display: "grid",
            gap: 14,
          }}
        >
          <input
            ref={searchInputRef}
            type="search"
            aria-label="جستجوی سریع بخش در منو"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="جستجوی بخش (Ctrl+K)..."
            style={{
              width: "100%",
              minHeight: 40,
              padding: "6px 12px",
              borderRadius: 12,
              border: "1px solid #D8C8BC",
              background: "#FAF7F3",
              fontFamily: "inherit",
              fontSize: "0.82rem",
            }}
          />

          <nav style={{ display: "grid", gap: 14 }}>
            {filteredGroups.map((group) => (
              <div key={group.id}>
                <div
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 800,
                    color: "#705649",
                    padding: "0 8px 6px",
                    borderBottom: "1px solid #EFE5DE",
                    marginBottom: 6,
                  }}
                >
                  {group.title}
                </div>
                <div style={{ display: "grid", gap: 4 }}>
                  {group.items.map((item) => {
                    const active = activeId === item.id;
                    if (item.href) {
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "9px 12px",
                            borderRadius: 12,
                            textDecoration: "none",
                            color: "#172343",
                            background: "#FAF7F3",
                            fontSize: "0.84rem",
                            fontWeight: 600,
                          }}
                        >
                          <span>{item.label}</span>
                          <span style={{ fontSize: "0.75rem", color: "#7A4B60" }}>↗</span>
                        </Link>
                      );
                    }
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelect(item.id);
                          setMobileMenuOpen(false);
                        }}
                        style={{
                          width: "100%",
                          textAlign: "right",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 8,
                          padding: "9px 12px",
                          minHeight: 40,
                          borderRadius: 12,
                          border: "none",
                          cursor: "pointer",
                          fontFamily: "inherit",
                          fontSize: "0.84rem",
                          fontWeight: active ? 800 : 600,
                          background: active ? "#7A4B60" : "transparent",
                          color: active ? "#FFFFFF" : "#172343",
                          transition: "background 0.15s ease",
                        }}
                      >
                        <div>
                          <div>{item.label}</div>
                          {item.hint && (
                            <div
                              style={{
                                fontSize: "0.71rem",
                                opacity: active ? 0.88 : 0.65,
                                fontWeight: 400,
                                marginTop: 1,
                              }}
                            >
                              {item.hint}
                            </div>
                          )}
                        </div>
                        {item.badge !== undefined && (
                          <span
                            style={{
                              padding: "2px 8px",
                              borderRadius: 999,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              background: active ? "rgba(255,255,255,0.22)" : "#EFE5DE",
                              color: active ? "#FFFFFF" : "#7A4B60",
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Workspace Content */}
        <main style={{ minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
}
