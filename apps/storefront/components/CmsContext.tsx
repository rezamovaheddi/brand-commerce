"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  fetchCmsBootstrap,
  type CmsArticleDto,
  type CmsBootstrapPayload,
  type CmsFaqDto,
  type CmsMenuItemDto,
  type ClinicalClaimDto,
} from "../lib/cms-client";
import { clearStaffAuth, getStoredStaffActor, hasBackofficeSession } from "../lib/erp-client";

interface CmsContextValue {
  loaded: boolean;
  blocks: Record<string, Record<string, unknown>>;
  menus: {
    header: CmsMenuItemDto[];
    footerShop: CmsMenuItemDto[];
    footerCompany: CmsMenuItemDto[];
    footerPanel: CmsMenuItemDto[];
  };
  faqs: CmsFaqDto[];
  articles: CmsArticleDto[];
  claims: ClinicalClaimDto[];
  reloadCms: () => Promise<void>;
}

const DEFAULT_VALUE: CmsContextValue = {
  loaded: false,
  blocks: {},
  menus: { header: [], footerShop: [], footerCompany: [], footerPanel: [] },
  faqs: [],
  articles: [],
  claims: [],
  reloadCms: async () => undefined,
};

const CmsContext = createContext<CmsContextValue>(DEFAULT_VALUE);

export function useCms() {
  return useContext(CmsContext);
}

export function FrontendAdminBar({ inAnnouncementStack = false }: { inAnnouncementStack?: boolean }) {
  const pathname = usePathname();
  const [isStaff, setIsStaff] = useState(false);
  const [staffLabel, setStaffLabel] = useState("اپراتور مدیریت");
  const [adminBarOpen, setAdminBarOpen] = useState(false);

  useEffect(() => {
    setIsStaff(hasBackofficeSession());
    const actor = getStoredStaffActor();
    if (actor?.displayName) setStaffLabel(actor.displayName);
  }, [pathname]);

  function getContextualEditTarget(): { href: string; label: string } {
    if (pathname.startsWith("/magazine/")) {
      const slug = pathname.replace("/magazine/", "");
      return { href: `/admin/cms?tab=articles&edit=${encodeURIComponent(slug)}`, label: "ویرایش این مقاله در CMS" };
    }
    if (pathname.startsWith("/p/")) {
      const slug = pathname.replace("/p/", "");
      return { href: `/admin/cms?tab=pages&edit=${encodeURIComponent(slug)}`, label: "ویرایش این صفحه در Page Builder" };
    }
    if (pathname.startsWith("/products/")) {
      return { href: "/admin?tab=catalog", label: "ویرایش قیمت/موجودی محصول در ERP" };
    }
    if (pathname === "/") {
      return { href: "/admin/cms?tab=blocks", label: "ویرایش محتوای صفحه اصلی و تم" };
    }
    return { href: "/admin/cms", label: "ورود به استودیو CMS" };
  }

  if (!isStaff || pathname.startsWith("/admin")) {
    return null;
  }

  const editTarget = getContextualEditTarget();

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "flex-end",
        padding: inAnnouncementStack ? "6px clamp(16px, 3vw, 36px) 0" : "clamp(84px, 9vw, 102px) clamp(16px, 3vw, 36px) 0",
        maxWidth: 1320,
        margin: "0 auto",
        width: "100%",
      }}
    >
      <aside
        aria-label="نوار مدیریت سریع CMS و ERP"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
          maxWidth: "100%",
          background: "rgba(61, 31, 45, 0.94)",
          color: "#FFFFFF",
          padding: adminBarOpen ? "6px 12px" : "4px 10px",
          borderRadius: 999,
          border: "1px solid rgba(201, 168, 117, 0.45)",
          boxShadow: "0 8px 20px rgba(61, 31, 45, 0.16)",
          fontSize: "0.75rem",
        }}
      >
        <button
          type="button"
          onClick={() => setAdminBarOpen((prev) => !prev)}
          style={{
            background: "transparent",
            border: "none",
            color: "#C9A875",
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "inherit",
            fontSize: "0.75rem",
            padding: "2px 4px",
            minHeight: 30,
          }}
        >
          {adminBarOpen ? `▼ ${staffLabel}` : "⚙ مدیریت سریع CMS/ERP"}
        </button>
        <Link
          href={editTarget.href}
          style={{
            background: "#5C2E42",
            color: "#FFFFFF",
            padding: "4px 10px",
            borderRadius: 999,
            textDecoration: "none",
            fontWeight: 700,
            minHeight: 28,
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          {editTarget.label}
        </Link>
        {adminBarOpen && (
          <>
            <Link
              href="/admin"
              style={{
                color: "#FFFFFF",
                textDecoration: "none",
                padding: "4px 10px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.22)",
              }}
            >
              پنل ERP
            </Link>
            <button
              type="button"
              onClick={() => {
                clearStaffAuth();
                setIsStaff(false);
              }}
              style={{
                background: "transparent",
                border: "none",
                color: "#E8E2DC",
                cursor: "pointer",
                fontSize: "0.74rem",
                fontFamily: "inherit",
              }}
            >
              خروج
            </button>
          </>
        )}
      </aside>
    </div>
  );
}

/**
 * Live CMS Bootstrap Provider (from aroux30-site).
 * Syncs DTCG theme CSS variables (`site.theme`), active announcement strip,
 * dynamic navigation menus, FAQs, and clinical claim status across the storefront.
 */
export function CmsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [data, setData] = useState<CmsBootstrapPayload | null>(null);

  const load = useCallback(async () => {
    try {
      const payload = await fetchCmsBootstrap();
      setData(payload);
      // Apply live DTCG theme overrides if configured in CMS Studio
      const theme = payload.blocks?.["site.theme"] as Record<string, string> | undefined;
      if (theme && typeof document !== "undefined") {
        const root = document.documentElement.style;
        if (theme.canvasBg) root.setProperty("--dv-canvas", theme.canvasBg);
        if (theme.surfaceBg) root.setProperty("--dv-surface", theme.surfaceBg);
        if (theme.inkColor) root.setProperty("--dv-ink", theme.inkColor);
        if (theme.plumAction) root.setProperty("--dv-action", theme.plumAction);
        if (theme.plumHover) root.setProperty("--dv-action-hover", theme.plumHover);
        if (theme.goldAccent) root.setProperty("--dv-gold", theme.goldAccent);
      }
    } catch {
      /* Graceful fallback to component defaults if API offline */
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, pathname]);

  return (
    <CmsContext.Provider
      value={{
        loaded: data !== null,
        blocks: data?.blocks ?? {},
        menus: data?.menus ?? DEFAULT_VALUE.menus,
        faqs: data?.faqs ?? [],
        articles: data?.articles ?? [],
        claims: data?.claims ?? [],
        reloadCms: load,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}
