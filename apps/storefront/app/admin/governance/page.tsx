"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  AdminApiError,
  adminListCatalogProducts,
  adminUpdateProductCms,
  getAdminKey,
  setAdminKey,
  type AdminCatalogProduct,
} from "../../../lib/admin-client";
import {
  DEFAULT_ARTICLES,
  loadCmsArticles,
  saveCmsArticles,
  type MagazineArticle,
} from "../../../lib/magazine-data";
import { formatFaNumber } from "../../../lib/format";

type LifecycleState = "DRAFT" | "UNDER_REVIEW" | "APPROVED" | "PUBLISHED" | "EXPIRED" | "RECALLED";
type CmsWorkspace = "claims" | "magazine" | "catalog";

interface ClinicalClaim {
  id: string;
  claimTitle: string;
  formulation: string;
  evidenceRef: string;
  expiryDate: string;
  batchNumber: string;
  coldChainRequired: boolean;
  state: LifecycleState;
  owner: string;
}

const CLAIMS_STORAGE_KEY = "dermalight_cms_claims_v1";

const INITIAL_CLAIMS: ClinicalClaim[] = [
  {
    id: "CLM-001",
    claimTitle: "کاهش ۴۳ درصدی لک‌های تیره و تنظیم سبوم",
    formulation: "سرم نیاسینامید ۱۰٪ + زینک PCA ۱٪",
    evidenceRef: "CTR-IR-2025-9982 (کارآزمایی بالینی دو سو کور)",
    expiryDate: "2027-08-30",
    batchNumber: "LOT-DV-2026-A1",
    coldChainRequired: false,
    state: "PUBLISHED",
    owner: "دکتر مریم شریفی (سرپرست علمی R&D)",
  },
  {
    id: "CLM-002",
    claimTitle: "تحریک کلاژن‌سازی فیبروبلاست‌ها و بازسازی سد دفاعی",
    formulation: "کرم پپتید کمپلکس + ۵ پپتید بایواکتیو",
    evidenceRef: "DERM-EVAL-8841 (تست ایمنی ترانس‌پیدرمال)",
    expiryDate: "2026-12-15",
    batchNumber: "LOT-DV-2025-B4",
    coldChainRequired: true,
    state: "EXPIRED",
    owner: "دکتر کیوان راد (مدیر تضمین کیفیت QA)",
  },
  {
    id: "CLM-003",
    claimTitle: "آبرسانی عمقی ۷۲ ساعته با ۳ وزن مولکولی اسید هیالورونیک",
    formulation: "ژل آبرسان هیدروپمپ هیالورونیک ۳٪",
    evidenceRef: "DOC-MOH-1404-0992 (مجوز سازمان غذا و دارو)",
    expiryDate: "2028-02-28",
    batchNumber: "LOT-DV-2026-C2",
    coldChainRequired: false,
    state: "UNDER_REVIEW",
    owner: "مهندس احمدی (واحد رگولاتوری)",
  },
];

const STATE_STYLES: Record<LifecycleState, CSSProperties> = {
  DRAFT: {
    background: "var(--dv-surface, #EFE5DE)",
    color: "var(--dv-ink-soft, #584A3E)",
    border: "1px solid var(--dv-sand, #D8C8BC)",
  },
  UNDER_REVIEW: {
    background: "var(--dv-warning-bg, #FFF9ED)",
    color: "var(--dv-warning, #8A5A14)",
    border: "1px solid rgba(194, 147, 64, 0.45)",
  },
  APPROVED: {
    background: "var(--dv-success-bg, #EFF8F3)",
    color: "var(--dv-success, #276749)",
    border: "1px solid rgba(39, 103, 73, 0.35)",
  },
  PUBLISHED: {
    background: "var(--dv-navy-subtle, rgba(23, 35, 67, 0.08))",
    color: "var(--dv-navy, #172343)",
    border: "1px solid rgba(23, 35, 67, 0.25)",
  },
  EXPIRED: {
    background: "var(--dv-rose-mist, #F2DDE6)",
    color: "var(--dv-action, #7A4B60)",
    border: "1px solid var(--dv-dusty-rose, #C38AA3)",
  },
  RECALLED: {
    background: "var(--dv-danger-bg, #FDF2F2)",
    color: "var(--dv-danger, #A12B2B)",
    border: "1px solid rgba(161, 43, 43, 0.35)",
  },
};

export default function CmsGovernancePage() {
  const [workspace, setWorkspace] = useState<CmsWorkspace>("claims");
  const [claims, setClaims] = useState<ClinicalClaim[]>(INITIAL_CLAIMS);
  const [selectedClaim, setSelectedClaim] = useState<ClinicalClaim>(INITIAL_CLAIMS[0]);
  const [showNewClaimForm, setShowNewClaimForm] = useState(false);
  const [newClaim, setNewClaim] = useState({
    claimTitle: "",
    formulation: "",
    evidenceRef: "",
    expiryDate: "2028-06-30",
    batchNumber: "LOT-DV-2026-N1",
    coldChainRequired: false,
    owner: "تحریریه و QA درمالایت",
  });

  // Magazine CMS State (synced to /magazine and /magazine/[slug])
  const [articles, setArticles] = useState<MagazineArticle[]>(DEFAULT_ARTICLES);
  const [newArticle, setNewArticle] = useState({
    title: "",
    summary: "",
    topic: "science" as MagazineArticle["topic"],
    minutes: 4,
    sectionHeading: "مبانی علمی و بررسی بالینی",
    sectionBody: "",
  });

  // Live API Catalog CMS State
  const [catalogProducts, setCatalogProducts] = useState<AdminCatalogProduct[]>([]);
  const [adminKeyInput, setAdminKeyInput] = useState("");
  const [catalogAuthed, setCatalogAuthed] = useState(false);
  const [catalogBusy, setCatalogBusy] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [feedbackMsg, setFeedbackMsg] = useState<string>("");

  const notify = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(""), 4500);
  };

  useEffect(() => {
    try {
      const savedClaims = localStorage.getItem(CLAIMS_STORAGE_KEY);
      if (savedClaims) {
        const parsed = JSON.parse(savedClaims) as ClinicalClaim[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setClaims(parsed);
          setSelectedClaim(parsed[0]);
        }
      }
    } catch {
      // Non-fatal
    }
    setArticles(loadCmsArticles());
    if (getAdminKey()) setCatalogAuthed(true);
  }, []);

  const loadCatalogCms = useCallback(async () => {
    setCatalogBusy(true);
    setCatalogError(null);
    try {
      const list = await adminListCatalogProducts();
      setCatalogProducts(list);
      setCatalogAuthed(true);
    } catch (cause) {
      setCatalogError(cause instanceof AdminApiError ? cause.message : "خطا در بارگذاری کاتالوگ CMS.");
      if (cause instanceof AdminApiError && (cause.status === 401 || cause.status === 404)) {
        setCatalogAuthed(false);
      }
    } finally {
      setCatalogBusy(false);
    }
  }, []);

  useEffect(() => {
    if (workspace === "catalog" && getAdminKey()) {
      void loadCatalogCms();
    }
  }, [workspace, loadCatalogCms]);

  const updateClaimState = (id: string, newState: LifecycleState) => {
    setClaims((prev) => {
      const next = prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, state: newState };
          setSelectedClaim(updated);
          return updated;
        }
        return c;
      });
      try {
        localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Non-fatal
      }
      return next;
    });
    notify(`وضعیت پرونده ${id} به ${newState} تغییر یافت و ذخیره شد.`);
  };

  const handleCreateClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClaim.claimTitle.trim() || !newClaim.formulation.trim()) return;
    const entry: ClinicalClaim = {
      id: `CLM-0${claims.length + 1}`,
      claimTitle: newClaim.claimTitle.trim(),
      formulation: newClaim.formulation.trim(),
      evidenceRef: newClaim.evidenceRef.trim() || "DOC-R&D-PENDING",
      expiryDate: newClaim.expiryDate,
      batchNumber: newClaim.batchNumber.trim(),
      coldChainRequired: newClaim.coldChainRequired,
      state: "DRAFT",
      owner: newClaim.owner.trim(),
    };
    const next = [entry, ...claims];
    setClaims(next);
    setSelectedClaim(entry);
    try {
      localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Non-fatal
    }
    setShowNewClaimForm(false);
    setNewClaim({
      claimTitle: "",
      formulation: "",
      evidenceRef: "",
      expiryDate: "2028-06-30",
      batchNumber: "LOT-DV-2026-N2",
      coldChainRequired: false,
      owner: "تحریریه و QA درمالایت",
    });
    notify(`پرونده ادعای بالینی جدید (${entry.id}) با وضعیت پیش‌نویس ثبت شد.`);
  };

  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArticle.title.trim() || !newArticle.summary.trim() || !newArticle.sectionBody.trim()) return;
    const slugId = `article-${Date.now()}`;
    const topicLabels: Record<MagazineArticle["topic"], string> = {
      science: "علم پوست",
      routine: "راهنمای روتین",
      ingredients: "ترکیبات",
    };
    const entry: MagazineArticle = {
      id: slugId,
      topic: newArticle.topic,
      category: topicLabels[newArticle.topic],
      title: newArticle.title.trim(),
      summary: newArticle.summary.trim(),
      minutes: Number(newArticle.minutes) || 4,
      tone: newArticle.topic === "science" ? "navy" : newArticle.topic === "routine" ? "warm" : "lilac",
      glyph: "✦",
      publishedAt: "۱۴۰۴/۱۲/۲۰",
      author: "تحریریه CMS درمالایت",
      status: "PUBLISHED",
      products: [
        {
          sku: "DMV-SRM-30H",
          name: "سرم هیالورونیک اسید چندوزنی درمالایت",
          volume: "۳۰ میلی‌لیتر",
          slug: "ethereal-hyaluronic-serum",
        },
      ],
      body: [[newArticle.sectionHeading.trim() || "تحلیل تخصصی", newArticle.sectionBody.trim()]],
    };
    const updated = [entry, ...articles];
    setArticles(updated);
    saveCmsArticles(updated);
    setNewArticle({
      title: "",
      summary: "",
      topic: "science",
      minutes: 4,
      sectionHeading: "مبانی علمی و بررسی بالینی",
      sectionBody: "",
    });
    notify(`مقاله «${entry.title}» در مجله درمالایت (/magazine/${entry.id}) منتشر شد.`);
  };

  const toggleArticleStatus = (id: string) => {
    const next = articles.map((a) =>
      a.id === id ? { ...a, status: (a.status === "DRAFT" ? "PUBLISHED" : "DRAFT") as "PUBLISHED" | "DRAFT" } : a,
    );
    setArticles(next);
    saveCmsArticles(next);
    notify("وضعیت انتشار مقاله در /magazine به‌روزرسانی شد.");
  };

  const handleCatalogStatusChange = async (productId: string, status: "DRAFT" | "ACTIVE" | "ARCHIVED") => {
    setCatalogBusy(true);
    setCatalogError(null);
    try {
      await adminUpdateProductCms(productId, { status });
      await loadCatalogCms();
      notify(`وضعیت انتشار محصول در پایگاه‌داده به ${status} تغییر یافت.`);
    } catch (cause) {
      setCatalogError(cause instanceof AdminApiError ? cause.message : "خطا در ذخیره تغییر کاتالوگ.");
    } finally {
      setCatalogBusy(false);
    }
  };

  return (
    <div
      className="dv-b2b-container"
      style={{ color: "var(--dv-ink, #231A15)" }}
      dir="rtl"
    >
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 16 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/admin">پنل مدیریت ERP</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">سیستم CMS و حاکمیت بالینی</span>
      </nav>

      <header
        style={{
          marginBottom: 24,
          borderBottom: "1.5px solid var(--dv-sand, #D8C8BC)",
          paddingBottom: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "clamp(1.35rem, 2.2vw, 1.8rem)",
                fontWeight: 800,
                margin: 0,
                color: "var(--dv-navy, #172343)",
              }}
            >
              استودیو CMS، تحریریه مجله و حاکمیت بالینی درمالایت
            </h1>
            <p style={{ fontSize: "0.9rem", color: "var(--dv-muted, #705649)", margin: "6px 0 0" }}>
              کنترل چرخه حیات ادعاهای علمی و بچ‌ها، مدیریت انتشار مقالات مجله و وضعیت محصولات کاتالوگ در پایگاه‌داده
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/magazine" className="dv-outline-btn" style={{ minHeight: 44, padding: "8px 16px", fontSize: "0.84rem", textDecoration: "none" }}>
              مشاهده مجله زنده ↗
            </Link>
            <Link
              href="/admin"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: 12,
                border: "1.5px solid var(--dv-sand, #D8C8BC)",
                background: "var(--dv-paper, #FAF7F3)",
                color: "var(--dv-ink-soft, #584A3E)",
                fontSize: "0.85rem",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              ← ورود به کنسول ERP و انبار
            </Link>
          </div>
        </div>

        {/* Workspace Switcher Tabs */}
        <div role="tablist" aria-label="بخش‌های CMS" className="dv-admin-tabs-nav" style={{ marginTop: 18 }}>
          <button
            type="button"
            role="tab"
            aria-selected={workspace === "claims"}
            className={`dv-admin-tab-btn ${workspace === "claims" ? "is-active" : ""}`}
            onClick={() => setWorkspace("claims")}
          >
            ادعاهای بالینی و بچ‌ها ({formatFaNumber(claims.length)})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workspace === "magazine"}
            className={`dv-admin-tab-btn ${workspace === "magazine" ? "is-active" : ""}`}
            onClick={() => setWorkspace("magazine")}
          >
            مدیریت تحریریه مجله ({formatFaNumber(articles.length)})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={workspace === "catalog"}
            className={`dv-admin-tab-btn ${workspace === "catalog" ? "is-active" : ""}`}
            onClick={() => setWorkspace("catalog")}
          >
            انتشار محصولات کاتالوگ (DB)
          </button>
        </div>

        {feedbackMsg && (
          <div
            role="status"
            style={{
              marginTop: 16,
              padding: "12px 16px",
              borderRadius: 12,
              background: "var(--dv-success-bg, #EFF8F3)",
              border: "1px solid rgba(39, 103, 73, 0.35)",
              color: "var(--dv-success, #276749)",
              fontSize: "0.86rem",
              fontWeight: 700,
            }}
          >
            ✓ {feedbackMsg}
          </div>
        )}
      </header>

      {/* Workspace 1: Clinical Claims Governance */}
      {workspace === "claims" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 24,
            alignItems: "start",
          }}
        >
          <section className="dv-b2b-card" style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 12, borderBottom: "1px solid var(--dv-sand, #D8C8BC)", marginBottom: 16 }}>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--dv-navy, #172343)", margin: 0 }}>
                پرونده ادعاها و بچ‌های فرمولاسیون
              </h2>
              <button
                type="button"
                className="dv-outline-btn"
                onClick={() => setShowNewClaimForm((v) => !v)}
                style={{ minHeight: 38, padding: "4px 12px", fontSize: "0.78rem" }}
              >
                {showNewClaimForm ? "انصراف" : "+ پرونده جدید"}
              </button>
            </div>

            {showNewClaimForm && (
              <form onSubmit={handleCreateClaim} style={{ display: "grid", gap: 8, padding: 14, borderRadius: 14, background: "var(--dv-surface, #EFE5DE)", marginBottom: 14 }}>
                <input
                  type="text"
                  required
                  placeholder="عنوان ادعای بالینی (مثلاً کاهش ۴۰٪ قرمزی)"
                  value={newClaim.claimTitle}
                  onChange={(e) => setNewClaim((p) => ({ ...p, claimTitle: e.target.value }))}
                  style={{ minHeight: 38, padding: "6px 10px", borderRadius: 8, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                />
                <input
                  type="text"
                  required
                  placeholder="فرمولاسیون و اکتیوها"
                  value={newClaim.formulation}
                  onChange={(e) => setNewClaim((p) => ({ ...p, formulation: e.target.value }))}
                  style={{ minHeight: 38, padding: "6px 10px", borderRadius: 8, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                />
                <input
                  type="text"
                  placeholder="کد مستند آزمایشگاهی یا TTAC"
                  value={newClaim.evidenceRef}
                  onChange={(e) => setNewClaim((p) => ({ ...p, evidenceRef: e.target.value }))}
                  style={{ minHeight: 38, padding: "6px 10px", borderRadius: 8, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="شماره بچ"
                    value={newClaim.batchNumber}
                    onChange={(e) => setNewClaim((p) => ({ ...p, batchNumber: e.target.value }))}
                    style={{ minHeight: 38, padding: "6px 10px", borderRadius: 8, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="تاریخ انقضا (YYYY-MM-DD)"
                    value={newClaim.expiryDate}
                    onChange={(e) => setNewClaim((p) => ({ ...p, expiryDate: e.target.value }))}
                    style={{ minHeight: 38, padding: "6px 10px", borderRadius: 8, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                  />
                </div>
                <button type="submit" className="dv-primary-btn" style={{ minHeight: 40, fontSize: "0.82rem" }}>
                  ثبت پیش‌نویس در حاکمیت
                </button>
              </form>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {claims.map((c) => {
                const selected = selectedClaim.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedClaim(c)}
                    aria-label={`انتخاب ادعای بالینی ${c.claimTitle}`}
                    style={{
                      width: "100%",
                      textAlign: "start",
                      padding: 16,
                      borderRadius: 14,
                      border: selected ? "1.5px solid var(--dv-action, #7A4B60)" : "1.5px solid var(--dv-sand, #D8C8BC)",
                      background: selected ? "#FFFFFF" : "var(--dv-paper, #FAF7F3)",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: "0.75rem", fontFamily: "monospace", color: "var(--dv-muted, #705649)" }}>{c.id}</span>
                      <span style={{ ...STATE_STYLES[c.state], fontSize: "0.74rem", fontWeight: 700, padding: "3px 10px", borderRadius: 9999 }}>
                        {c.state}
                      </span>
                    </div>
                    <h3 style={{ margin: "0 0 6px", fontSize: "0.9rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                      {c.claimTitle}
                    </h3>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--dv-ink-soft, #584A3E)" }}>{c.formulation}</p>
                    <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--dv-muted, #705649)" }}>
                      <span>بچ: {c.batchNumber}</span>
                      {c.coldChainRequired && <span>زنجیره سرد</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dv-b2b-card" style={{ marginBottom: 0 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, borderBottom: "1px solid var(--dv-sand, #D8C8BC)", paddingBottom: 16, marginBottom: 20 }}>
              <div>
                <span style={{ fontSize: "0.8rem", fontFamily: "monospace", color: "var(--dv-muted, #705649)" }}>
                  {selectedClaim.id} — لات {selectedClaim.batchNumber}
                </span>
                <h2 style={{ margin: "4px 0 0", fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #172343)" }}>
                  {selectedClaim.claimTitle}
                </h2>
              </div>
              <span style={{ ...STATE_STYLES[selectedClaim.state], fontSize: "0.8rem", fontWeight: 800, padding: "5px 14px", borderRadius: 9999 }}>
                وضعیت فعلی: {selectedClaim.state}
              </span>
            </div>

            <div style={{ marginBottom: 20 }}>
              <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 10 }}>
                مراحل چرخه حیات محتوا (Content Lifecycle Pipeline)
              </span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8, textAlign: "center", fontSize: "0.75rem" }}>
                {(["DRAFT", "UNDER_REVIEW", "APPROVED", "PUBLISHED", "EXPIRED", "RECALLED"] as const).map((st) => {
                  const isCurrent = selectedClaim.state === st;
                  return (
                    <div
                      key={st}
                      style={{
                        padding: "10px 8px",
                        borderRadius: 12,
                        border: isCurrent ? "1.5px solid var(--dv-action, #7A4B60)" : "1px solid var(--dv-sand, #D8C8BC)",
                        background: isCurrent ? "var(--dv-rose-mist, #F2DDE6)" : "var(--dv-canvas, #F7F0E9)",
                        color: isCurrent ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
                        fontWeight: isCurrent ? 800 : 600,
                      }}
                    >
                      {st}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, padding: 18, borderRadius: 16, background: "var(--dv-paper, #FAF7F3)", border: "1px solid var(--dv-sand, #D8C8BC)", fontSize: "0.84rem", marginBottom: 20 }}>
              <div>
                <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>شواهد بالینی / مجوز:</span>
                <span style={{ color: "var(--dv-ink, #231A15)", fontFamily: "monospace" }}>{selectedClaim.evidenceRef}</span>
              </div>
              <div>
                <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>بازبین علمی:</span>
                <span style={{ color: "var(--dv-ink, #231A15)" }}>{selectedClaim.owner}</span>
              </div>
              <div>
                <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>تاریخ انقضا:</span>
                <span style={{ color: "var(--dv-ink, #231A15)", fontFamily: "monospace" }}>{selectedClaim.expiryDate}</span>
              </div>
              <div>
                <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>شرایط نگهداری:</span>
                <span style={{ color: "var(--dv-ink, #231A15)" }}>
                  {selectedClaim.coldChainRequired ? "زنجیره سرد (۲ تا ۸ درجه سلسیوس)" : "دمای محیط کنترل‌شده (< ۲۵°C)"}
                </span>
              </div>
            </div>

            <div style={{ paddingTop: 16, borderTop: "1px solid var(--dv-sand, #D8C8BC)" }}>
              <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 12 }}>
                اقدامات حاکمیتی:
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button type="button" onClick={() => updateClaimState(selectedClaim.id, "UNDER_REVIEW")} style={{ ...STATE_STYLES.UNDER_REVIEW, minHeight: 44, padding: "8px 16px", borderRadius: 12, fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>
                  ارسال به بازبینی علمی
                </button>
                <button type="button" onClick={() => updateClaimState(selectedClaim.id, "APPROVED")} style={{ ...STATE_STYLES.APPROVED, minHeight: 44, padding: "8px 16px", borderRadius: 12, fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>
                  تایید بالینی
                </button>
                <button type="button" onClick={() => updateClaimState(selectedClaim.id, "PUBLISHED")} style={{ minHeight: 44, padding: "8px 18px", borderRadius: 12, border: "none", background: "var(--dv-action, #7A4B60)", color: "#FFFFFF", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>
                  انتشار در استورفرانت
                </button>
                <button type="button" onClick={() => updateClaimState(selectedClaim.id, "EXPIRED")} style={{ ...STATE_STYLES.EXPIRED, minHeight: 44, padding: "8px 16px", borderRadius: 12, fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>
                  ثبت انقضا
                </button>
                <button type="button" onClick={() => updateClaimState(selectedClaim.id, "RECALLED")} style={{ minHeight: 44, padding: "8px 16px", borderRadius: 12, border: "none", background: "var(--dv-danger, #A12B2B)", color: "#FFFFFF", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>
                  فراخوان فوری (Recall)
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Workspace 2: Editorial Magazine CMS */}
      {workspace === "magazine" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, alignItems: "start" }}>
          <section className="dv-b2b-card" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: "1.08rem", color: "var(--dv-navy, #172343)", margin: "0 0 14px" }}>
              انتشار مقاله جدید در مجله علمی (/magazine)
            </h2>
            <form onSubmit={handleCreateArticle} style={{ display: "grid", gap: 12 }}>
              <input
                type="text"
                required
                placeholder="عنوان مقاله علمی"
                value={newArticle.title}
                onChange={(e) => setNewArticle((p) => ({ ...p, title: e.target.value }))}
                style={{ minHeight: 42, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 10 }}>
                <select
                  value={newArticle.topic}
                  onChange={(e) => setNewArticle((p) => ({ ...p, topic: e.target.value as MagazineArticle["topic"] }))}
                  style={{ minHeight: 42, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                >
                  <option value="science">علم پوست</option>
                  <option value="routine">راهنمای روتین</option>
                  <option value="ingredients">ترکیبات INCI</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={30}
                  dir="ltr"
                  aria-label="مدت زمان مطالعه (دقیقه)"
                  value={newArticle.minutes}
                  onChange={(e) => setNewArticle((p) => ({ ...p, minutes: Number(e.target.value) }))}
                  style={{ minHeight: 42, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="خلاصه دوخطی برای کارت و سئو مجله"
                value={newArticle.summary}
                onChange={(e) => setNewArticle((p) => ({ ...p, summary: e.target.value }))}
                style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <input
                type="text"
                placeholder="تیتر بخش اول متن"
                value={newArticle.sectionHeading}
                onChange={(e) => setNewArticle((p) => ({ ...p, sectionHeading: e.target.value }))}
                style={{ minHeight: 42, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <textarea
                rows={4}
                required
                placeholder="متن کامل مقاله تحریریه..."
                value={newArticle.sectionBody}
                onChange={(e) => setNewArticle((p) => ({ ...p, sectionBody: e.target.value }))}
                style={{ padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <button type="submit" className="dv-primary-btn" style={{ minHeight: 44 }}>
                انتشار فوری مقاله در مجله و ساخت لینک اختصاصی
              </button>
            </form>
          </section>

          <section className="dv-b2b-card" style={{ marginBottom: 0 }}>
            <h2 style={{ fontSize: "1.08rem", color: "var(--dv-navy, #172343)", margin: "0 0 14px" }}>
              مقالات مجله ({formatFaNumber(articles.length)})
            </h2>
            <div style={{ display: "grid", gap: 10 }}>
              {articles.map((art) => (
                <div
                  key={art.id}
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: "var(--dv-paper, #FAF7F3)",
                    border: "1px solid var(--dv-sand, #D8C8BC)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.74rem", color: "var(--dv-action, #7A4B60)", fontWeight: 700 }}>
                      {art.category} • {art.status === "DRAFT" ? "پیش‌نویس مخفی" : "منتشرشده"}
                    </div>
                    <strong style={{ display: "block", fontSize: "0.9rem", color: "var(--dv-navy, #172343)" }}>
                      {art.title}
                    </strong>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                    <Link href={`/magazine/${art.id}`} className="dv-outline-btn" style={{ minHeight: 38, padding: "4px 10px", fontSize: "0.78rem", textDecoration: "none" }}>
                      مشاهده ↗
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleArticleStatus(art.id)}
                      className="dv-outline-btn"
                      style={{ minHeight: 38, padding: "4px 10px", fontSize: "0.78rem" }}
                    >
                      {art.status === "DRAFT" ? "انتشار" : "پیش‌نویس"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Workspace 3: Live Database Catalog CMS */}
      {workspace === "catalog" && (
        <section className="dv-b2b-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: "1.1rem", color: "var(--dv-navy, #172343)", margin: 0 }}>
                مدیریت وضعیت انتشار محصولات در پایگاه‌داده (PostgreSQL Catalog CMS)
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "0.84rem", color: "var(--dv-muted, #705649)" }}>
                تغییر وضعیت محصول به ACTIVE / DRAFT / ARCHIVED بلافاصله نمایش محصول در فروشگاه را کنترل می‌کند.
              </p>
            </div>
            {catalogAuthed && (
              <button type="button" className="dv-outline-btn" disabled={catalogBusy} onClick={() => void loadCatalogCms()}>
                به‌روزرسانی لیست
              </button>
            )}
          </div>

          {!catalogAuthed ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAdminKey(adminKeyInput.trim());
                void loadCatalogCms();
              }}
              style={{ display: "flex", gap: 10, flexWrap: "wrap", maxWidth: 460 }}
            >
              <input
                type="password"
                dir="ltr"
                required
                placeholder="کلید ادمین (x-admin-key)"
                value={adminKeyInput}
                onChange={(e) => setAdminKeyInput(e.target.value)}
                style={{ flex: 1, minHeight: 42, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <button type="submit" className="dv-primary-btn" style={{ minHeight: 42 }}>
                اتصال به کاتالوگ سرور
              </button>
            </form>
          ) : catalogError ? (
            <div role="alert" style={{ color: "var(--dv-danger, #A12B2B)", fontWeight: 700 }}>{catalogError}</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>نام محصول</th>
                    <th>Slug</th>
                    <th>دسته</th>
                    <th>وضعیت فعلی</th>
                    <th>تغییر وضعیت انتشار</th>
                  </tr>
                </thead>
                <tbody>
                  {catalogProducts.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.nameFa}</strong></td>
                      <td dir="ltr">{p.slug}</td>
                      <td>{p.categoryNameFa ?? "—"}</td>
                      <td>
                        <span className="dv-badge">{p.status}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {(["ACTIVE", "DRAFT", "ARCHIVED"] as const)
                            .filter((s) => s !== p.status)
                            .map((s) => (
                              <button
                                key={s}
                                type="button"
                                disabled={catalogBusy}
                                className="dv-admin-tab"
                                onClick={() => void handleCatalogStatusChange(p.id, s)}
                              >
                                {s}
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
