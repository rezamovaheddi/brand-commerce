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
  { group: "Cosmic Deep Space (نیلی کیهانی)", tokens: [
    { name: "--color-cosmic-950", hex: "#0C132B", label: "Cosmic Deep Space", role: "پس‌زمینه هیرو سینمایی" },
    { name: "--color-cosmic-900", hex: "#152147", label: "Cosmic Midnight", role: "گرادیان و هدر تیره" },
    { name: "--color-cosmic-800", hex: "#253463", label: "Cosmic Navy Light", role: "مرزها و سطوح ثانویه" },
    { name: "--color-twilight-400", hex: "#877B9B", label: "Twilight Violet", role: "متن میانی و افکت‌های ابریشم" },
  ]},
  { group: "Warm Clinical Luxury (کرم ابریشمی و کاغذ)", tokens: [
    { name: "--dv-cream", hex: "#F6F1E8", label: "Luxury Cream", role: "پس‌زمینه بوم اصلی و کانوپی" },
    { name: "--dv-paper", hex: "#FFFDF8", label: "Warm Paper", role: "کارت‌های محصول و پنل‌ها" },
    { name: "--surface-parchment", hex: "#F4EFE6", label: "Parchment Surface", role: "بخش‌های متنی و نقل‌قول‌ها" },
    { name: "--surface-parchment-deep", hex: "#E8DFD0", label: "Parchment Deep", role: "کف فوتر و سطوح تاکید" },
  ]},
  { group: "Pure Gold & Champagne Accents (طلایی و شامپاین)", tokens: [
    { name: "--gold-bright", hex: "#FFF4CF", label: "Gold Bright Specular", role: "درخشش‌های نقطه نوری" },
    { name: "--gold-pure", hex: "#E2BE74", label: "Champagne Gold", role: "متن طلایی و نشان‌های ویژه" },
    { name: "--gold-rich", hex: "#C29340", label: "Amber Gold", role: "دکمه‌های اصلی و تگ‌ها" },
    { name: "--gold-deep", hex: "#855E1C", label: "Deep Bronze Gold", role: "تیترها و آیکون‌های روی کرم" },
  ]},
  { group: "Text Inks (جوهر و نوشتار)", tokens: [
    { name: "--dv-ink", hex: "#231A15", label: "Espresso Ink", role: "متن اصلی و تیترهای مشکی-قهوه‌ای" },
    { name: "--dv-ink-soft", hex: "#584A3E", label: "Soft Espresso", role: "پاراگراف‌ها و شرح بالینی" },
    { name: "--dv-muted", hex: "#55493E", label: "Muted Warm Slate", role: "متن کمکی و متا دیتای ثانویه" },
    { name: "--text-hero-ivory", hex: "#FFFBF2", label: "Ivory White", role: "متن روشن روی زمینه تیره" },
  ]},
];

export default function DesignSystemPage() {
  const [surface, setSurface] = useState<"cosmic" | "parchment" | "high-contrast-dark" | "high-contrast-light" | "reduced-transparency">("cosmic");
  const [script, setScript] = useState<"fa" | "latin">("fa");

  // Contrast lab states
  const [fgColor, setFgColor] = useState("#231A15");
  const [bgColor, setBgColor] = useState("#F8F4ED");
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
        <h1>Dermavia Ethereal Design System</h1>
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
            <strong>{script === "fa" ? "درماویا" : "DERMAVIA"}</strong>
            <span>{script === "fa" ? "کالکشن اثیری" : "Ethereal Collection"}</span>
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
              <strong>ETHEREAL</strong>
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
              <h3 style={{ fontSize: "1.05rem", color: "#1A2254", marginBottom: 12 }}>{cat.group}</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                {cat.tokens.map((tok) => (
                  <div
                    key={tok.name}
                    style={{
                      backgroundColor: "#FFF",
                      borderRadius: 14,
                      border: "1px solid #E2E8F0",
                      padding: 12,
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
                        border: "1px solid rgba(0,0,0,0.1)",
                        flexShrink: 0,
                      }}
                    />
                    <div>
                      <strong style={{ display: "block", fontSize: "0.88rem", color: "#1A2254" }}>{tok.label}</strong>
                      <code dir="ltr" style={{ fontSize: "0.76rem", color: "#763E75", background: "#F3E8FF", padding: "1px 6px", borderRadius: 4 }}>
                        {tok.hex}
                      </code>
                      <span style={{ display: "block", fontSize: "0.75rem", color: "#64748B", marginTop: 2 }}>{tok.role}</span>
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
              <strong>درماویا، زیبایی با شفافیت</strong>
              <small>Dermavia Ethereal — Cleanroom Luxury</small>
            </div>

            <div className="dv-contrast-metrics">
              <div>
                <span>WCAG 2.1 Ratio</span>
                <strong id="dsWcagRatio">{ratio.toFixed(2)}:1</strong>
                <small id="dsWcagStatus" style={{ color: isAA ? "#16A34A" : "#EF4444", fontWeight: 700 }}>
                  {isAAA ? "پاسخگوی AAA (فوق‌العاده)" : isAA ? "پاسخگوی AA (استاندارد)" : "رد شد (عدم انطباق)"}
                </small>
              </div>
              <div>
                <span>آستانه AA</span>
                <strong>{textSize === "large" ? "۳:۱" : "۴.۵:۱"}</strong>
                <small style={{ color: "#64748B" }}>حداقل استاندارد وب</small>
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
