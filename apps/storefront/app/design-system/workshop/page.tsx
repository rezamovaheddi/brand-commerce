"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import SampleBadge from "../../../components/SampleBadge";
import PriceTag from "../../../components/PriceTag";

type ComponentTab = "buttons" | "badges" | "pricing" | "timeline" | "cards";

const cardBox: CSSProperties = {
  background: "var(--dv-paper)",
  border: "1.5px solid var(--dv-sand, #E8E2DC)",
  borderRadius: 16,
  padding: 20,
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

export default function ComponentWorkshopPage() {
  const [activeTab, setActiveTab] = useState<ComponentTab>("buttons");
  const [dir, setDir] = useState<"rtl" | "ltr">("rtl");
  const [viewport, setViewport] = useState<"mobile" | "tablet" | "desktop">("desktop");
  const [showTouchTargets, setShowTouchTargets] = useState<boolean>(false);
  const [btnLoading, setBtnLoading] = useState<boolean>(false);
  const [btnDisabled, setBtnDisabled] = useState<boolean>(false);

  const viewportMaxWidths: Record<"mobile" | "tablet" | "desktop", string> = {
    mobile: "390px",
    tablet: "768px",
    desktop: "1200px",
  };

  return (
    <div
      className="dv-container dv-content-page"
      style={{
        paddingBlock: "36px 80px",
        color: "var(--dv-ink, #1F1A1C)",
      }}
      dir={dir}
    >
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 16 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/design-system">نظام طراحی</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">کارگاه اجزای زنده</span>
      </nav>

      {/* Header Bar */}
      <header
        style={{
          borderBottom: "1.5px solid var(--dv-sand, #E8E2DC)",
          paddingBottom: 24,
          marginBottom: 28,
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
                  background: "var(--dv-action, #5C2E42)",
                }}
              />
              <h1
                style={{
                  fontSize: "clamp(1.35rem, 2.2vw, 1.85rem)",
                  fontWeight: 800,
                  margin: 0,
                  color: "var(--dv-navy, #3D1F2D)",
                  letterSpacing: 0,
                }}
              >
                کارگاه کامپوننت‌های درمالایت (Storybook / Component Workshop)
              </h1>
            </div>
            <p
              style={{
                fontSize: "0.9rem",
                color: "var(--dv-muted, #705649)",
                margin: "6px 0 0",
              }}
            >
              محیط ایزوله برای بازبینی تعاملی حالت‌ها، واریانت‌ها، دسترسی‌پذیری و سازگاری RTL/LTR (TASK-187)
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <Link
              href="/design-system"
              className="dv-outline-btn"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
                padding: "8px 16px",
                borderRadius: 12,
                border: "1.5px solid var(--dv-sand, #E8E2DC)",
                background: "var(--dv-paper, #FFFFFF)",
                color: "var(--dv-ink-soft, #594F53)",
                fontSize: "0.85rem",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              ← بازگشت به توکن‌ها
            </Link>
            <Link
              href="/"
              className="dv-primary-btn"
              style={{
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
                padding: "8px 18px",
                borderRadius: 12,
                background: "var(--dv-action, #5C2E42)",
                color: "var(--dv-paper)",
                fontSize: "0.85rem",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              صفحه اصلی فروشگاه
            </Link>
          </div>
        </div>

        {/* Global Toolbar Controls */}
        <div
          style={{
            marginTop: 24,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            padding: 16,
            borderRadius: 18,
            background: "var(--dv-paper)",
            border: "1.5px solid var(--dv-sand, #E8E2DC)",
            boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
          }}
        >
          {/* Tabs */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            {(
              [
                { id: "buttons", label: "دکمه‌ها (Buttons)" },
                { id: "badges", label: "بج‌ها و وضعیت‌ها (Badges)" },
                { id: "pricing", label: "برچسب قیمت ریالی (PriceTag)" },
                { id: "timeline", label: "تایم‌لاین سفارش (Timeline)" },
                { id: "cards", label: "کارت محصولات (Product Cards)" },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    minHeight: 44,
                    padding: "8px 16px",
                    fontSize: "0.84rem",
                    fontWeight: isActive ? 700 : 600,
                    borderRadius: 12,
                    border: isActive
                      ? "1.5px solid var(--dv-action, #5C2E42)"
                      : "1.5px solid transparent",
                    background: isActive
                      ? "var(--dv-action, #5C2E42)"
                      : "var(--dv-paper, #FFFFFF)",
                    color: isActive ? "var(--dv-paper)" : "var(--dv-ink-soft, #594F53)",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Environmental Controls */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <button
              type="button"
              onClick={() => setDir(dir === "rtl" ? "ltr" : "rtl")}
              aria-label="تغییر جهت نمایش RTL یا LTR"
              style={{
                minHeight: 44,
                padding: "8px 14px",
                borderRadius: 12,
                border: "1.5px solid var(--dv-sand, #E8E2DC)",
                background: "var(--dv-paper)",
                color: "var(--dv-ink, #1F1A1C)",
                fontSize: "0.82rem",
                fontWeight: 700,
                fontFamily: "monospace",
                cursor: "pointer",
              }}
            >
              جهت: {dir.toUpperCase()}
            </button>

            <div
              style={{
                display: "inline-flex",
                border: "1.5px solid var(--dv-sand, #E8E2DC)",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              {(["mobile", "tablet", "desktop"] as const).map((vp) => {
                const selected = viewport === vp;
                return (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setViewport(vp)}
                    style={{
                      minHeight: 44,
                      padding: "8px 14px",
                      fontSize: "0.8rem",
                      fontWeight: selected ? 700 : 500,
                      textTransform: "capitalize",
                      border: "none",
                      background: selected ? "var(--dv-action, #5C2E42)" : "var(--dv-paper)",
                      color: selected ? "var(--dv-paper)" : "var(--dv-ink-soft, #594F53)",
                      cursor: "pointer",
                    }}
                  >
                    {vp}
                  </button>
                );
              })}
            </div>

            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
                minHeight: 44,
                paddingInline: 8,
                fontSize: "0.82rem",
                color: "var(--dv-ink-soft, #594F53)",
                fontWeight: 600,
              }}
            >
              <input
                type="checkbox"
                aria-label="نمایش خطوط محدوده لمسی 44 پیکسل"
                checked={showTouchTargets}
                onChange={(e) => setShowTouchTargets(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: "var(--dv-action, #5C2E42)" }}
              />
              <span>اهداف لمسی 44px</span>
            </label>
          </div>
        </div>
      </header>

      {/* Canvas with Simulated Viewport Container (no nested <main>) */}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: "100%",
            maxWidth: viewportMaxWidths[viewport],
            background: "var(--dv-paper, #FFFFFF)",
            border: "1.5px solid var(--dv-sand, #E8E2DC)",
            borderRadius: 22,
            padding: "clamp(20px, 3vw, 32px)",
            boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
            transition: "max-width 0.3s ease",
          }}
        >
          {/* TAB 1: BUTTONS */}
          {activeTab === "buttons" && (
            <section style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
                  paddingBottom: 14,
                }}
              >
                <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", margin: 0 }}>
                  داستان‌های دکمه (Button Stories)
                </h2>
                <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: "0.84rem" }}>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      aria-label="غیرفعال‌سازی دکمه نمونه"
                      checked={btnDisabled}
                      onChange={(e) => setBtnDisabled(e.target.checked)}
                      style={{ width: 17, height: 17, accentColor: "var(--dv-action, #5C2E42)" }}
                    />
                    <span>غیرفعال (Disabled)</span>
                  </label>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      aria-label="حالت بارگذاری دکمه نمونه"
                      checked={btnLoading}
                      onChange={(e) => setBtnLoading(e.target.checked)}
                      style={{ width: 17, height: 17, accentColor: "var(--dv-action, #5C2E42)" }}
                    />
                    <span>در حال بارگذاری (Loading)</span>
                  </label>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                }}
              >
                {/* Primary Mauve Action */}
                <div style={cardBox}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    واریانت: Primary Mauve (CTA اصلی)
                  </span>
                  <div style={{ position: "relative", display: "inline-block", width: "fit-content" }}>
                    <button
                      type="button"
                      disabled={btnDisabled || btnLoading}
                      aria-label="افزودن محصول به سبد خرید درمالایت"
                      style={{
                        minHeight: 44,
                        minWidth: 44,
                        padding: "10px 24px",
                        borderRadius: 14,
                        border: "none",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        background: btnDisabled
                          ? "var(--dv-surface, #F2EEE9)"
                          : "var(--dv-action, #5C2E42)",
                        color: btnDisabled ? "var(--dv-muted, #705649)" : "var(--dv-paper)",
                        cursor: btnDisabled || btnLoading ? "not-allowed" : "pointer",
                      }}
                    >
                      {btnLoading ? "در حال پردازش..." : "افزودن به سبد خرید"}
                    </button>
                    {showTouchTargets && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          border: "2px dashed var(--dv-success, #2B5E4B)",
                          borderRadius: 14,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Clinical Navy Button */}
                <div style={cardBox}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    واریانت: Clinical Deep Navy (تیره بالینی)
                  </span>
                  <div style={{ position: "relative", display: "inline-block", width: "fit-content" }}>
                    <button
                      type="button"
                      disabled={btnDisabled || btnLoading}
                      aria-label="مشاهده کاتالوگ تخصصی محصولات درمالایت"
                      style={{
                        minHeight: 44,
                        minWidth: 44,
                        padding: "10px 24px",
                        borderRadius: 14,
                        border: "none",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        background: btnDisabled
                          ? "var(--dv-surface, #F2EEE9)"
                          : "var(--dv-navy, #3D1F2D)",
                        color: btnDisabled ? "var(--dv-muted, #705649)" : "var(--dv-paper)",
                        cursor: btnDisabled || btnLoading ? "not-allowed" : "pointer",
                      }}
                    >
                      {btnLoading ? "در حال اتصال..." : "مشاهده کاتالوگ تخصصی"}
                    </button>
                    {showTouchTargets && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          border: "2px dashed var(--dv-success, #2B5E4B)",
                          borderRadius: 14,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Outline Sand */}
                <div style={cardBox}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    واریانت: Outline Sand (ثانویه)
                  </span>
                  <div style={{ position: "relative", display: "inline-block", width: "fit-content" }}>
                    <button
                      type="button"
                      disabled={btnDisabled || btnLoading}
                      aria-label="درخواست سمپل رایگان پزشکی"
                      style={{
                        minHeight: 44,
                        minWidth: 44,
                        padding: "10px 24px",
                        borderRadius: 14,
                        border: "1.5px solid var(--dv-sand, #E8E2DC)",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        background: "var(--dv-paper)",
                        color: btnDisabled
                          ? "var(--dv-muted, #705649)"
                          : "var(--dv-ink, #1F1A1C)",
                        opacity: btnDisabled ? 0.6 : 1,
                        cursor: btnDisabled || btnLoading ? "not-allowed" : "pointer",
                      }}
                    >
                      درخواست سمپل پزشکی
                    </button>
                    {showTouchTargets && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          border: "2px dashed var(--dv-success, #2B5E4B)",
                          borderRadius: 14,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Destructive Danger */}
                <div style={cardBox}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    واریانت: Destructive (حذف آیتم)
                  </span>
                  <div style={{ position: "relative", display: "inline-block", width: "fit-content" }}>
                    <button
                      type="button"
                      disabled={btnDisabled || btnLoading}
                      aria-label="حذف سفارش از سبد خرید"
                      style={{
                        minHeight: 44,
                        minWidth: 44,
                        padding: "10px 24px",
                        borderRadius: 14,
                        border: "1.5px solid rgba(158, 59, 59, 0.28)",
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        background: btnDisabled
                          ? "var(--dv-surface, #F2EEE9)"
                          : "var(--dv-danger-bg, #FCEEEE)",
                        color: btnDisabled
                          ? "var(--dv-muted, #705649)"
                          : "var(--dv-danger, #9E3B3B)",
                        cursor: btnDisabled || btnLoading ? "not-allowed" : "pointer",
                      }}
                    >
                      حذف از سبد خرید
                    </button>
                    {showTouchTargets && (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          border: "2px dashed var(--dv-success, #2B5E4B)",
                          borderRadius: 14,
                          pointerEvents: "none",
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: BADGES */}
          {activeTab === "badges" && (
            <section style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ borderBottom: "1px solid var(--dv-sand, #E8E2DC)", paddingBottom: 14 }}>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", margin: 0 }}>
                  داستان‌های بج و وضعیت (Badge & Status Stories)
                </h2>
                <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: "4px 0 0" }}>
                  بج‌های معتبر فرمولاسیون، سمپل و چرخه سفارش
                </p>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  gap: 16,
                }}
              >
                <div style={{ ...cardBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    بج سمپل بالینی
                  </span>
                  <SampleBadge />
                </div>

                <div style={{ ...cardBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    بج فول‌سایز اورجینال
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 9999,
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: "var(--dv-navy-subtle, rgba(61,31,45,0.06))",
                      color: "var(--dv-navy, #3D1F2D)",
                      border: "1px solid rgba(61,31,45,0.2)",
                    }}
                  >
                    محصول کامل ۵۰ میلی‌لیتر
                  </span>
                </div>

                <div style={{ ...cardBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    بج تایید داروسازی
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 9999,
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: "var(--dv-success-bg, #EBF3EF)",
                      color: "var(--dv-success, #2B5E4B)",
                      border: "1px solid rgba(43,94,75,0.25)",
                    }}
                  >
                    تاییدیه درماتولوژی
                  </span>
                </div>

                <div style={{ ...cardBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    بج سفارش در انتظار پرداخت
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 9999,
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: "var(--dv-warning-bg, #FBF6EC)",
                      color: "var(--dv-warning, #8A6B3F)",
                      border: "1px solid rgba(201,168,117,0.4)",
                    }}
                  >
                    در انتظار پرداخت
                  </span>
                </div>

                <div style={{ ...cardBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    بج ارسال زنجیره سرد
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 9999,
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: "var(--dv-surface, #F2EEE9)",
                      color: "var(--dv-navy, #3D1F2D)",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                    }}
                  >
                    زنجیره سرد 2-8°C
                  </span>
                </div>

                <div style={{ ...cardBox, alignItems: "center", textAlign: "center" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    بج انقضای لات فعال
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 9999,
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      background: "var(--dv-rose-mist, #F6EFF2)",
                      color: "var(--dv-action, #5C2E42)",
                      border: "1px solid var(--dv-dusty-rose, #C9A875)",
                    }}
                  >
                    انقضا: 2028-04
                  </span>
                </div>
              </div>
            </section>
          )}

          {/* TAB 3: PRICING */}
          {activeTab === "pricing" && (
            <section style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ borderBottom: "1px solid var(--dv-sand, #E8E2DC)", paddingBottom: 14 }}>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", margin: 0 }}>
                  داستان‌های قیمت ریالی (Integer Minor Currency Stories)
                </h2>
                <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: "4px 0 0" }}>
                  نمایش مقادیر ریالی با رعایت عدم استفاده از ممیز و پشتیبانی از تخفیف‌های استاندارد
                </p>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                }}
              >
                <div style={cardBox}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    قیمت ساده (۱۸٬۵۰۰٬۰۰۰ ریال)
                  </span>
                  <PriceTag priceMinor={18500000} currency="IRR" />
                </div>

                <div style={cardBox}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>
                    قیمت تخفیف‌دار تخصصی B2B
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <PriceTag priceMinor={14500000} currency="IRR" />
                    <span
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--dv-muted, #705649)",
                        textDecoration: "line-through",
                      }}
                    >
                      ۱۹٬۰۰۰٬۰۰۰ ریال
                    </span>
                    <span
                      style={{
                        fontSize: "0.78rem",
                        padding: "4px 10px",
                        borderRadius: 8,
                        background: "var(--dv-rose-mist, #F6EFF2)",
                        color: "var(--dv-action, #5C2E42)",
                        fontWeight: 700,
                      }}
                    >
                      ۲۴٪ تخفیف
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* TAB 4: TIMELINE */}
          {activeTab === "timeline" && (
            <section style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ borderBottom: "1px solid var(--dv-sand, #E8E2DC)", paddingBottom: 14 }}>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", margin: 0 }}>
                  تایم‌لاین چرخه حیات سفارش (Order State Machine Timeline)
                </h2>
                <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: "4px 0 0" }}>
                  وضعیت‌های DRAFT ← PENDING_PAYMENT ← PAID ← PROCESSING ← SHIPPED
                </p>
              </div>

              <div style={cardBox}>
                {[
                  {
                    badge: "✓",
                    bg: "var(--dv-success, #2B5E4B)",
                    color: "var(--dv-paper)",
                    title: "ثبت سفارش و صدور پیش‌فاکتور (DRAFT)",
                    desc: "سفارش #ORD-2026-001 با موفقیت در سیستم ثبت گردید.",
                    muted: false,
                  },
                  {
                    badge: "✓",
                    bg: "var(--dv-success, #2B5E4B)",
                    color: "var(--dv-paper)",
                    title: "پرداخت تاییدشده (PAID)",
                    desc: "تراکنش بانکی از درگاه زرین‌پال تایید شد و شناسه ارجاع ثبت گردید.",
                    muted: false,
                  },
                  {
                    badge: "●",
                    bg: "var(--dv-gold-rich, #C9A875)",
                    color: "var(--dv-paper)",
                    title: "آماده‌سازی در انبار تمیز (PROCESSING)",
                    desc: "لات نامبر بررسی و بسته‌بندی در شرایط کنترل دما آغاز شد.",
                    muted: false,
                  },
                  {
                    badge: "۴",
                    bg: "var(--dv-surface, #F2EEE9)",
                    color: "var(--dv-ink-soft, #594F53)",
                    title: "تحویل به پست ویژه دارویی (SHIPPED)",
                    desc: "تحویل به ناوگان حمل تخصصی با کد پیگیری پستی.",
                    muted: true,
                  },
                ].map((step) => (
                  <div
                    key={step.title}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 14,
                      opacity: step.muted ? 0.6 : 1,
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: step.bg,
                        color: step.color,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 800,
                        fontSize: "0.8rem",
                        flexShrink: 0,
                      }}
                    >
                      {step.badge}
                    </span>
                    <div>
                      <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                        {step.title}
                      </h3>
                      <p style={{ margin: "3px 0 0", fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 5: CARDS */}
          {activeTab === "cards" && (
            <section style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div style={{ borderBottom: "1px solid var(--dv-sand, #E8E2DC)", paddingBottom: 14 }}>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", margin: 0 }}>
                  کارت محصول درمالایت (Product Card Story)
                </h2>
                <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: "4px 0 0" }}>
                  نمایش کارت استاندارد فروشگاهی با توکن‌های DTCG و بج‌های پویا
                </p>
              </div>

              <div
                style={{
                  maxWidth: 380,
                  margin: "0 auto",
                  width: "100%",
                  borderRadius: 22,
                  border: "1.5px solid var(--dv-sand, #E8E2DC)",
                  background: "var(--dv-paper)",
                  padding: 20,
                  boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    height: 170,
                    background: "var(--dv-canvas, #F9F7F4)",
                    borderRadius: 16,
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span style={{ fontSize: "2.2rem", color: "var(--dv-gold-rich, #C9A875)" }}>✦</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--dv-warning, #8A6B3F)",
                        background: "var(--dv-warning-bg, #FBF6EC)",
                        padding: "4px 10px",
                        borderRadius: 8,
                        fontWeight: 700,
                      }}
                    >
                      سرم نیاسینامید ۱۰٪
                    </span>
                    <SampleBadge />
                  </div>
                  <h3 style={{ margin: "4px 0 0", fontSize: "1rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
                    سرم بازسازی‌کننده و تقویت‌کننده سد دفاعی پوست
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--dv-ink-soft, #594F53)", lineHeight: 1.7 }}>
                    فرمولاسیون علمی با زینک PCA و کمپلکس هیالورونیک اسید
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 14,
                    borderTop: "1px solid var(--dv-sand, #E8E2DC)",
                  }}
                >
                  <PriceTag priceMinor={18500000} currency="IRR" />
                  <button
                    type="button"
                    aria-label="خرید سرم نیاسینامید"
                    style={{
                      minHeight: 44,
                      minWidth: 44,
                      padding: "8px 18px",
                      borderRadius: 12,
                      border: "none",
                      background: "var(--dv-action, #5C2E42)",
                      color: "var(--dv-paper)",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    خرید سریع
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
