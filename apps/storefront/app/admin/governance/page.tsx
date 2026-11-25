"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";

type LifecycleState = "DRAFT" | "UNDER_REVIEW" | "APPROVED" | "PUBLISHED" | "EXPIRED" | "RECALLED";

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
  const [claims, setClaims] = useState<ClinicalClaim[]>(INITIAL_CLAIMS);
  const [selectedClaim, setSelectedClaim] = useState<ClinicalClaim>(INITIAL_CLAIMS[0]);
  const [feedbackMsg, setFeedbackMsg] = useState<string>("");

  const updateClaimState = (id: string, newState: LifecycleState) => {
    setClaims((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const updated = { ...c, state: newState };
          setSelectedClaim(updated);
          return updated;
        }
        return c;
      })
    );
    setFeedbackMsg(`وضعیت ادعای بالینی به ${newState} تغییر یافت.`);
    setTimeout(() => setFeedbackMsg(""), 4000);
  };

  return (
    <div
      className="dv-b2b-container"
      style={{ color: "var(--dv-ink, #231A15)" }}
      dir="rtl"
    >
      <header
        style={{
          marginBottom: 28,
          borderBottom: "1.5px solid var(--dv-sand, #D8C8BC)",
          paddingBottom: 22,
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
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  display: "inline-block",
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: "var(--dv-action, #7A4B60)",
                }}
              />
              <h1
                style={{
                  fontSize: "clamp(1.35rem, 2.2vw, 1.8rem)",
                  fontWeight: 800,
                  margin: 0,
                  color: "var(--dv-navy, #172343)",
                  letterSpacing: 0,
                }}
              >
                حاکمیت ادعاهای بالینی، انقضا و فراخوان دارویی (CMS Governance)
              </h1>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--dv-muted, #705649)", margin: "6px 0 0" }}>
              چرخه حیات ۶ مرحله‌ای محتوا، بازبینی شواهد بالینی، انقضای بچ‌ها و مکانیزم فراخوان دارویی (TASK-170)
            </p>
          </div>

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
            ← بازگشت به کنسول ادمین
          </Link>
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 24,
          alignItems: "start",
        }}
      >
        {/* Claims List */}
        <section className="dv-b2b-card" style={{ marginBottom: 0 }}>
          <h2
            style={{
              fontSize: "1.05rem",
              fontWeight: 800,
              color: "var(--dv-navy, #172343)",
              paddingBottom: 12,
              borderBottom: "1px solid var(--dv-sand, #D8C8BC)",
              marginBottom: 16,
            }}
          >
            فهرست ادعاها و بچ‌های فرمولاسیون
          </h2>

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
                    border: selected
                      ? "1.5px solid var(--dv-action, #7A4B60)"
                      : "1.5px solid var(--dv-sand, #D8C8BC)",
                    background: selected ? "#FFFFFF" : "var(--dv-paper, #FAF7F3)",
                    boxShadow: selected ? "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))" : "none",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontSize: "0.75rem", fontFamily: "monospace", color: "var(--dv-muted, #705649)" }}>
                      {c.id}
                    </span>
                    <span
                      style={{
                        ...STATE_STYLES[c.state],
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        padding: "3px 10px",
                        borderRadius: 9999,
                      }}
                    >
                      {c.state}
                    </span>
                  </div>
                  <h3 style={{ margin: "0 0 6px", fontSize: "0.9rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                    {c.claimTitle}
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--dv-ink-soft, #584A3E)" }}>
                    {c.formulation}
                  </p>
                  <div
                    style={{
                      marginTop: 10,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: "0.75rem",
                      color: "var(--dv-muted, #705649)",
                    }}
                  >
                    <span>بچ: {c.batchNumber}</span>
                    {c.coldChainRequired && (
                      <span
                        style={{
                          color: "var(--dv-navy, #172343)",
                          background: "var(--dv-surface, #EFE5DE)",
                          border: "1px solid var(--dv-sand, #D8C8BC)",
                          padding: "2px 8px",
                          borderRadius: 8,
                          fontWeight: 600,
                        }}
                      >
                        ❄ زنجیره سرد
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Detail, Lifecycle Stepper & Actions */}
        <section className="dv-b2b-card" style={{ marginBottom: 0 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              borderBottom: "1px solid var(--dv-sand, #D8C8BC)",
              paddingBottom: 16,
              marginBottom: 20,
            }}
          >
            <div>
              <span style={{ fontSize: "0.8rem", fontFamily: "monospace", color: "var(--dv-muted, #705649)" }}>
                {selectedClaim.id} — لات {selectedClaim.batchNumber}
              </span>
              <h2 style={{ margin: "4px 0 0", fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #172343)" }}>
                {selectedClaim.claimTitle}
              </h2>
            </div>
            <span
              style={{
                ...STATE_STYLES[selectedClaim.state],
                fontSize: "0.8rem",
                fontWeight: 800,
                padding: "5px 14px",
                borderRadius: 9999,
              }}
            >
              وضعیت فعلی: {selectedClaim.state}
            </span>
          </div>

          {/* 6-State Lifecycle Stepper */}
          <div style={{ marginBottom: 20 }}>
            <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 10 }}>
              مراحل چرخه حیات محتوا (Content Lifecycle Pipeline)
            </span>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
                gap: 8,
                textAlign: "center",
                fontSize: "0.75rem",
              }}
            >
              {(["DRAFT", "UNDER_REVIEW", "APPROVED", "PUBLISHED", "EXPIRED", "RECALLED"] as const).map((st) => {
                const isCurrent = selectedClaim.state === st;
                return (
                  <div
                    key={st}
                    style={{
                      padding: "10px 8px",
                      borderRadius: 12,
                      border: isCurrent
                        ? "1.5px solid var(--dv-action, #7A4B60)"
                        : "1px solid var(--dv-sand, #D8C8BC)",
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

          {/* Evidence Details */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
              padding: 18,
              borderRadius: 16,
              background: "var(--dv-paper, #FAF7F3)",
              border: "1px solid var(--dv-sand, #D8C8BC)",
              fontSize: "0.84rem",
              marginBottom: 20,
            }}
          >
            <div>
              <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>
                شواهد بالینی / مجوز رگولاتوری:
              </span>
              <span style={{ color: "var(--dv-ink, #231A15)", fontFamily: "monospace" }}>
                {selectedClaim.evidenceRef}
              </span>
            </div>
            <div>
              <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>
                مالک و بازبین علمی:
              </span>
              <span style={{ color: "var(--dv-ink, #231A15)" }}>{selectedClaim.owner}</span>
            </div>
            <div>
              <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>
                تاریخ انقضای فرمولاسیون:
              </span>
              <span style={{ color: "var(--dv-ink, #231A15)", fontFamily: "monospace" }}>
                {selectedClaim.expiryDate}
              </span>
            </div>
            <div>
              <span style={{ display: "block", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 4 }}>
                شرایط نگهداری و انبار:
              </span>
              <span style={{ color: "var(--dv-ink, #231A15)" }}>
                {selectedClaim.coldChainRequired ? "زنجیره سرد دارویی (۲ تا ۸ درجه سلسیوس)" : "دمای محیط کنترل‌شده (< ۲۵°C)"}
              </span>
            </div>
          </div>

          {/* Actions Bar */}
          <div style={{ paddingTop: 16, borderTop: "1px solid var(--dv-sand, #D8C8BC)" }}>
            <span style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-muted, #705649)", marginBottom: 12 }}>
              اقدامات حاکمیتی و تغییر وضعیت:
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button
                type="button"
                onClick={() => updateClaimState(selectedClaim.id, "UNDER_REVIEW")}
                aria-label="ارسال برای بازبینی علمی"
                style={{
                  ...STATE_STYLES.UNDER_REVIEW,
                  minHeight: 44,
                  padding: "8px 16px",
                  borderRadius: 12,
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ارسال به بازبینی علمی (Review)
              </button>
              <button
                type="button"
                onClick={() => updateClaimState(selectedClaim.id, "APPROVED")}
                aria-label="تایید بالینی و امضای رگولاتوری"
                style={{
                  ...STATE_STYLES.APPROVED,
                  minHeight: 44,
                  padding: "8px 16px",
                  borderRadius: 12,
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                تایید بالینی (Approve)
              </button>
              <button
                type="button"
                onClick={() => updateClaimState(selectedClaim.id, "PUBLISHED")}
                aria-label="انتشار زنده در استورفرانت"
                style={{
                  minHeight: 44,
                  padding: "8px 18px",
                  borderRadius: 12,
                  border: "none",
                  background: "var(--dv-action, #7A4B60)",
                  color: "#FFFFFF",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                انتشار در کاتالوگ (Publish)
              </button>
              <button
                type="button"
                onClick={() => updateClaimState(selectedClaim.id, "EXPIRED")}
                aria-label="علامت‌گذاری انقضای بچ فرمولاسیون"
                style={{
                  ...STATE_STYLES.EXPIRED,
                  minHeight: 44,
                  padding: "8px 16px",
                  borderRadius: 12,
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ثبت انقضا (Expire)
              </button>
              <button
                type="button"
                onClick={() => updateClaimState(selectedClaim.id, "RECALLED")}
                aria-label="فراخوان فوری دارویی و توقف فروش"
                style={{
                  minHeight: 44,
                  padding: "8px 16px",
                  borderRadius: 12,
                  border: "none",
                  background: "var(--dv-danger, #A12B2B)",
                  color: "#FFFFFF",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                فراخوان دارویی فوری (Recall)
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
