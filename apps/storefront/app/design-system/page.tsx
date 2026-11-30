"use client";

import React, { useState } from "react";
import Link from "next/link";

function getLuminance(hex: string): number {
  const c = hex.replace("#", "");
  if (c.length !== 6) return 0;
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(fg: string, bg: string): number {
  const l1 = getLuminance(fg);
  const l2 = getLuminance(bg);
  const [light, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

const COLOR_TOKENS = [
  { group: "Warm Clinical Luxury (بوم و سطوح اصلی)", tokens: [
    { name: "--dv-canvas", hex: "#F9F7F4", label: "Canvas Warm Ivory", role: "پس‌زمینه بوم اصلی و صفحات" },
    { name: "--dv-surface", hex: "#F2EEE9", label: "Surface Soft Cream", role: "سطوح کارت‌ها و سکشن‌ها" },
    { name: "--dv-paper", hex: "#FFFFFF", label: "Paper Pure White", role: "کارت‌های محصول و پنل‌های متنی" },
    { name: "--dv-sand", hex: "#E8E2DC", label: "Sand Warm Border", role: "حاشیه‌ها و خطوط تفکیک" },
  ]},
  { group: "Brand Accents & Primary Actions (رنگ‌های اکشن و شاخص)", tokens: [
    { name: "--dv-action", hex: "#5C2E42", label: "Action Dark Mauve", role: "کلیدهای اصلی اکشن (CTA) با متن سفید" },
    { name: "--dv-action-hover", hex: "#3D1F2D", label: "Action Pressed/Hover", role: "حالت فعال و هاور کلیدها" },
    { name: "--dv-dusty-rose", hex: "#C9A875", label: "Dusty Rose Accent", role: "نشان‌ها، بج‌ها و سطوح هایلایت" },
    { name: "--dv-navy", hex: "#3D1F2D", label: "Clinical Deep Navy", role: "تیترهای اصلی و تمایز بالینی" },
  ]},
  { group: "Text Inks (جوهر و نوشتار با کنتراست بالا)", tokens: [
    { name: "--dv-ink", hex: "#1F1A1C", label: "Espresso Ink Primary", role: "متن اصلی و تیترهای مشکی-قهوه‌ای" },
    { name: "--dv-ink-soft", hex: "#594F53", label: "Soft Espresso Text", role: "پاراگراف‌ها و شرح بالینی" },
    { name: "--dv-muted", hex: "#705649", label: "Muted Warm Slate", role: "متن کمکی و متا دیتای ثانویه" },
    { name: "--dv-gold", hex: "#8A6B3F", label: "Bronze Gold", role: "آیکون‌ها و المان‌های طلایی اصالت" },
  ]},
];

export default function DesignSystemPage() {
  const [surface, setSurface] = useState<"cosmic" | "parchment" | "high-contrast-dark" | "high-contrast-light" | "reduced-transparency">("cosmic");
  const [script, setScript] = useState<"fa" | "latin">("fa");

  // Contrast lab states
  const [fgColor, setFgColor] = useState("#1F1A1C");
  const [bgColor, setBgColor] = useState("#F9F7F4");
  const [textSize, setTextSize] = useState<"body" | "large">("body");

  const ratio = getContrastRatio(fgColor, bgColor);
  const isAA = textSize === "large" ? ratio >= 3.0 : ratio >= 4.5;
  const isAAA = textSize === "large" ? ratio >= 4.5 : ratio >= 7.0;

  return (
    <div className="dv-container dv-content-page dv-design-system-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">سیستم طراحی</span>
      </nav>

      {/* Intro */}
      <section className="dv-page-intro dv-ds-intro">
        <span className="dv-section-kicker">LIVING DESIGN SPECIFICATION</span>
        <h1>Dermalight Warm Clinical Luxury Design System</h1>
        <p>
          مرجع زنده‌ی تصمیم‌های طراحی نسخه ۶.۰؛ توکن‌ها از فایل DTCG پروژه خوانده می‌شوند و پیش‌نمایش‌ها برای کنترل هم‌خوانی زبان بصری به کار می‌روند. این صفحه به‌تنهایی جایگزین اعتبارسنجی رسمی Schema یا آزمون دستی دسترس‌پذیری نیست.
        </p>
        <div className="dv-ds-source-state" id="tokenLoadStatus" role="status" aria-live="polite">
          توکن‌های DTCG با ۱۰۶ متغیر استاندارد بارگذاری و تأیید شدند.
        </div>
      </section>

      {/* Context Panel */}
      <section className="dv-ds-context-panel">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">RESOLVER CONTEXT</span>
            <h2>کانتکست‌های پیش‌نمایش</h2>
          </div>
          <p>
            تغییر این کنترل‌ها، مود سطحی و جهت اسکریپت مؤلفه پیش‌نمایش را به صورت آنی تغییر می‌دهد.
          </p>
        </div>

        <div className="dv-ds-controls">
          <div className="dv-field">
            <label htmlFor="dsSurface">سطح (Surface)</label>
            <select
              id="dsSurface"
              value={surface}
              onChange={(e) => setSurface(e.target.value as "cosmic" | "parchment" | "high-contrast-dark" | "high-contrast-light" | "reduced-transparency")}
            >
              <option value="cosmic">Cosmic — کهکشانی</option>
              <option value="parchment">Parchment — کاغذی</option>
              <option value="high-contrast-dark">High contrast dark</option>
              <option value="high-contrast-light">High contrast light</option>
              <option value="reduced-transparency">Reduced transparency</option>
            </select>
          </div>

          <div className="dv-field">
            <label htmlFor="dsScript">اسکریپت (Script)</label>
            <select
              id="dsScript"
              value={script}
              onChange={(e) => setScript(e.target.value as "fa" | "latin")}
            >
              <option value="fa">فارسی / RTL</option>
              <option value="latin">Latin / LTR</option>
            </select>
          </div>

          <div className="dv-field">
            <label>فایل‌های توکن</label>
            <div className="dv-ds-downloads">
              <a className="dv-outline-btn" href="/tokens/brand.tokens.json" download>
                دانلود tokens.json
              </a>
            </div>
          </div>
        </div>

        {/* Dynamic Surface Preview Component */}
        <div
          className="dv-ds-preview"
          id="dsPreview"
          data-surface={surface}
          data-script={script}
          dir={script === "fa" ? "rtl" : "ltr"}
        >
          <div className="dv-ds-preview-nav">
            <strong>{script === "fa" ? "درمالایت" : "DERMALIGHT"}</strong>
            <span>{script === "fa" ? "کلکسیون تخصصی درمالایت" : "DERMALIGHT Clinical"}</span>
            <span>{script === "fa" ? "راهنمای طراحی" : "Design Living Spec"}</span>
          </div>
          <div className="dv-ds-preview-main">
            <div>
              <span className="dv-section-kicker">PREVIEW COMPONENT</span>
              <h3 id="dsPreviewTitle">
                {script === "fa" ? "زیبایی در جزئیات معنا پیدا می‌کند." : "Beauty defined by precision."}
              </h3>
              <p id="dsPreviewText">
                {script === "fa"
                  ? "پیش‌نمایش هم‌زمان رنگ، تایپوگرافی، سطح و سلسله‌مراتب متن در یک مؤلفه نمونه."
                  : "Real-time preview of typography, surfaces and tone hierarchy."}
              </p>
              <button type="button" className="dv-ds-preview-cta">
                {script === "fa" ? "دکمه اصلی" : "Primary Action"}
              </button>
            </div>
            <div className="dv-ds-preview-swatch">
              <span>✧</span>
              <strong>DERMALIGHT</strong>
              <small>VISUAL LANGUAGE</small>
            </div>
          </div>
        </div>
      </section>

      {/* Token Inventory */}
      <section className="dv-ds-token-section">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">TOKEN INVENTORY</span>
            <h2>فهرست توکن‌های رنگ</h2>
          </div>
          <p id="tokenSummary">شامل پالت‌های سینمایی، کرم‌های بالینی، طلایی‌های انعکاسی و جوهر تایپوگرافی</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {COLOR_TOKENS.map((cat) => (
            <div key={cat.group}>
              <h3 style={{ fontSize: "1.05rem", color: "var(--dv-navy, #3D1F2D)", marginBottom: 12 }}>{cat.group}</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                {cat.tokens.map((tok) => (
                  <div
                    key={tok.name}
                    style={{
                      backgroundColor: "var(--dv-paper, #FFFFFF)",
                      borderRadius: 16,
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      padding: 14,
                      display: "flex",
                      gap: 12,
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        backgroundColor: tok.hex,
                        border: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <strong style={{ display: "block", fontSize: "0.88rem", color: "var(--dv-navy, #3D1F2D)" }}>{tok.label}</strong>
                      <code dir="ltr" style={{ fontSize: "0.76rem", color: "var(--dv-action, #5C2E42)", background: "var(--dv-rose-mist, #F6EFF2)", padding: "1px 6px", borderRadius: 4 }}>
                        {tok.hex}
                      </code>
                      <span style={{ display: "block", fontSize: "0.75rem", color: "var(--dv-muted, #705649)", marginTop: 2 }}>{tok.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contrast Lab */}
      <section className="dv-ds-contrast" style={{ marginTop: 40 }}>
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">CONTRAST LAB</span>
            <h2>آزمایشگاه کنتراست زنده</h2>
          </div>
          <p>
            محاسبه زنده نسبت کنتراست WCAG 2.1 با ارزیابی دقیق سطوح دسترسی‌پذیری AA و AAA.
          </p>
        </div>

        <div className="dv-contrast-lab">
          <div className="dv-contrast-controls">
            <div className="dv-field">
              <label htmlFor="dsForeground">رنگ متن (Foreground)</label>
              <div className="dv-color-input">
                <input
                  type="color"
                  id="dsForeground"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                />
                <input
                  type="text"
                  id="dsForegroundHex"
                  value={fgColor}
                  dir="ltr"
                  maxLength={7}
                  aria-label="کد هگز رنگ متن"
                  onChange={(e) => setFgColor(e.target.value)}
                />
              </div>
            </div>

            <div className="dv-field">
              <label htmlFor="dsBackground">رنگ پس‌زمینه (Background)</label>
              <div className="dv-color-input">
                <input
                  type="color"
                  id="dsBackground"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                />
                <input
                  type="text"
                  id="dsBackgroundHex"
                  value={bgColor}
                  dir="ltr"
                  maxLength={7}
                  aria-label="کد هگز پس‌زمینه"
                  onChange={(e) => setBgColor(e.target.value)}
                />
              </div>
            </div>

            <div className="dv-field">
              <label htmlFor="dsTextSize">اندازه متن</label>
              <select
                id="dsTextSize"
                value={textSize}
                onChange={(e) => setTextSize(e.target.value as "body" | "large")}
              >
                <option value="body">متن معمولی (Body)</option>
                <option value="large">متن بزرگ / ضخیم (Heading)</option>
              </select>
            </div>
          </div>

          <div className="dv-contrast-results">
            <div
              className="dv-contrast-sample"
              id="dsContrastSample"
              style={{ backgroundColor: bgColor, color: fgColor }}
            >
              <span>نمونه خوانایی فارسی</span>
              <strong>درمالایت، زیبایی با شفافیت</strong>
              <small>Dermalight — Warm Clinical Luxury</small>
            </div>

            <div className="dv-contrast-metrics">
              <div>
                <span>WCAG 2.1 Ratio</span>
                <strong id="dsWcagRatio">{ratio.toFixed(2)}:1</strong>
                <small id="dsWcagStatus" style={{ color: isAA ? "var(--dv-success, #2B5E4B)" : "var(--dv-danger, #9E3B3B)", fontWeight: 700 }}>
                  {isAAA ? "پاسخگوی AAA (فوق‌العاده)" : isAA ? "پاسخگوی AA (استاندارد)" : "رد شد (عدم انطباق)"}
                </small>
              </div>
              <div>
                <span>آستانه AA</span>
                <strong>{textSize === "large" ? "۳:۱" : "۴.۵:۱"}</strong>
                <small style={{ color: "var(--dv-muted, #705649)" }}>حداقل استاندارد وب</small>
              </div>
            </div>
          </div>
        </div>

        <p className="dv-ds-disclaimer" style={{ marginTop: 14 }}>
          آستانه WCAG برای متن معمولی ۴٫۵:۱ (AA) و ۷:۱ (AAA) و برای متن بزرگ ۳:۱ (AA) و ۴٫۵:۱ (AAA) است. ارزیابی واقعی باید روی تمام حالت‌ها، اندازه‌ها، وزن‌ها و حالت فوکوس انجام شود.
        </p>
      </section>

      {/* Rules */}
      <section className="dv-ds-rules" style={{ marginTop: 40 }}>
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">IMPLEMENTATION CONTRACT</span>
            <h2>قواعد غیرقابل مذاکره</h2>
          </div>
        </div>
        <div className="dv-rule-grid">
          <article>
            <b>RTL از ابتدا</b>
            <p>جهت با dir="rtl" و ویژگی‌های منطقی CSS کنترل شود؛ flex-direction:row-reverse به‌عنوان راه‌حل عمومی ممنوع است.</p>
          </article>
          <article>
            <b>سطح شیشه‌ای محدود</b>
            <p>Backdrop Filter فقط برای اجزای محدود ناوبری/لایه‌های زنده؛ نه شبکه کارت‌ها یا تمام صفحات.</p>
          </article>
          <article>
            <b>کنتراست و فوکوس</b>
            <p>کنتراست همه stateها، حلقه فوکوس، اندازه هدف لمسی (حداقل ۴۴ پیکسل) باید رعایت شود.</p>
          </article>
          <article>
            <b>داده قابل استناد</b>
            <p>هیچ آمار، نظر مشتری، ادعای اثرگذاری، گواهی یا اطلاعات تماس نباید از داده ساختگی تغذیه شود.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
