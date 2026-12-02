"use client";

import React from "react";
import Link from "next/link";

const PURPLE_BORDER = "#6E42C1";
const PURPLE_HOVER = "#5429A3";

export default function WhyDermatologists() {
  return (
    <section
      className="dermalight-why-section"
      style={{
        position: "relative",
        zIndex: 10,
        width: "100%",
        paddingBlock: "clamp(64px, 8vw, 116px)",
        backgroundColor: "#FFFFFF",
        overflow: "hidden",
      }}
    >
      {/* Blurred organic lilac/lavender gradient wave across the bottom matching Figma */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          insetInline: "-6%",
          bottom: "-36px",
          width: "112%",
          height: "74%",
          pointerEvents: "none",
          zIndex: 0,
          filter: "blur(34px)",
          opacity: 0.72,
        }}
      >
        <defs>
          <linearGradient id="dvWhyWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9C84C8" stopOpacity="0.62" />
            <stop offset="48%" stopColor="#B8A3DA" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#A992D2" stopOpacity="0.58" />
          </linearGradient>
        </defs>
        <path
          d="M0,155 C160,60 340,70 520,175 C700,280 940,295 1180,210 C1310,165 1385,150 1440,165 L1440,420 L0,420 Z"
          fill="url(#dvWhyWaveGrad)"
        />
      </svg>

      <div
        className="container"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "1360px",
          margin: "0 auto",
          padding: "0 clamp(16px, 4vw, 48px)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
          gap: "clamp(28px, 5vw, 68px)",
          alignItems: "center",
        }}
      >
        {/* Column 1 in RTL: Right side -> Asymmetrical Staggered 2-Column Cards Grid matching Figma */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "clamp(12px, 2.4vw, 28px)",
            width: "100%",
            alignItems: "start",
          }}
        >
          {/* Right Sub-Column in RTL: Taller cards starting at top */}
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(20px, 2.4vw, 28px)" }}>
            {/* 1. فرمولاسیون گیاهی (Taller) */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 22,
                border: `1.5px solid ${PURPLE_BORDER}`,
                padding: "clamp(28px, 3.6vw, 40px) clamp(20px, 2.4vw, 28px)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "right",
                justifyContent: "center",
                gap: 12,
                minHeight: "clamp(205px, 22vw, 248px)",
                transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                boxShadow: "0 10px 28px rgba(96, 62, 168, 0.06)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.borderColor = PURPLE_HOVER;
                e.currentTarget.style.boxShadow = "0 18px 36px rgba(91, 55, 183, 0.14)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = PURPLE_BORDER;
                e.currentTarget.style.boxShadow = "0 10px 28px rgba(96, 62, 168, 0.06)";
              }}
            >
              {/* Green Leaf Icon */}
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
              <h3 style={{ fontSize: "clamp(1.05rem, 1.3vw, 1.2rem)", fontWeight: 800, color: "var(--dv-navy, #172343)", margin: 0 }}>
                فرمولاسیون گیاهی
              </h3>
              <p style={{ fontSize: "clamp(0.8rem, 0.95vw, 0.86rem)", color: "#5F6472", lineHeight: 1.65, margin: 0 }}>
                استفاده از عصاره‌های طبیعی و ارگانیک در تمامی محصولات
              </p>
            </div>

            {/* 2. ضمانت اصالت (Taller) */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 22,
                border: `1.5px solid ${PURPLE_BORDER}`,
                padding: "clamp(28px, 3.6vw, 40px) clamp(20px, 2.4vw, 28px)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "right",
                justifyContent: "center",
                gap: 12,
                minHeight: "clamp(205px, 22vw, 248px)",
                transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                boxShadow: "0 10px 28px rgba(96, 62, 168, 0.06)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.borderColor = PURPLE_HOVER;
                e.currentTarget.style.boxShadow = "0 18px 36px rgba(91, 55, 183, 0.14)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = PURPLE_BORDER;
                e.currentTarget.style.boxShadow = "0 10px 28px rgba(96, 62, 168, 0.06)";
              }}
            >
              {/* Navy Shield Check Icon */}
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1E3A8A" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <h3 style={{ fontSize: "clamp(1.05rem, 1.3vw, 1.2rem)", fontWeight: 800, color: "var(--dv-navy, #172343)", margin: 0 }}>
                ضمانت اصالت
              </h3>
              <p style={{ fontSize: "clamp(0.8rem, 0.95vw, 0.86rem)", color: "#5F6472", lineHeight: 1.65, margin: 0 }}>
                تضمین ۱۰۰٪ اورجینال بودن تمامی برندهای موجود در سایت
              </p>
            </div>
          </div>

          {/* Left Sub-Column in RTL: Shorter cards shifted downward (staggered) */}
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(20px, 2.4vw, 28px)", marginTop: "clamp(32px, 4vw, 46px)" }}>
            {/* 3. بدون تست حیوانی (Shorter) */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 22,
                border: `1.5px solid ${PURPLE_BORDER}`,
                padding: "clamp(22px, 2.8vw, 32px) clamp(18px, 2.2vw, 24px)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "right",
                justifyContent: "center",
                gap: 10,
                minHeight: "clamp(172px, 18vw, 202px)",
                transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                boxShadow: "0 10px 28px rgba(96, 62, 168, 0.06)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.borderColor = PURPLE_HOVER;
                e.currentTarget.style.boxShadow = "0 18px 36px rgba(91, 55, 183, 0.14)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = PURPLE_BORDER;
                e.currentTarget.style.boxShadow = "0 10px 28px rgba(96, 62, 168, 0.06)";
              }}
            >
              {/* Orange Cruelty-Free Bunny Icon */}
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F97316" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13.5 4.5c.8-1.5 2.2-2.5 3.8-2 1.5.5 2 2.5 1 4.5l-1.3 2.5" />
                <path d="M11 6.5c1-1.8 2.5-3 4-2.5 1.5.5 1.8 2.2.8 4l-1.8 3" />
                <path d="M8.5 11c-2 0-3.5 1.2-4 2.8-.6 1.8.2 3.8 2 4.5 1 .4 2 .2 3-.5l2 1.7c1.5 1.2 3.8 1 5-.5 1-1.2 1-3-.2-4.2l-1.3-1.3c-.8-.8-1.8-1.5-3-1.8" />
                <circle cx="7.5" cy="13.5" r="0.8" fill="#F97316" />
              </svg>
              <h3 style={{ fontSize: "clamp(1.02rem, 1.25vw, 1.15rem)", fontWeight: 800, color: "var(--dv-navy, #172343)", margin: 0 }}>
                بدون تست حیوانی
              </h3>
              <p style={{ fontSize: "clamp(0.8rem, 0.95vw, 0.85rem)", color: "#5F6472", lineHeight: 1.65, margin: 0 }}>
                حمایت از محیط زیست و احترام به حقوق تمامی حیوانات
              </p>
            </div>

            {/* 4. پشتوانه علمی (Shorter) */}
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 22,
                border: `1.5px solid ${PURPLE_BORDER}`,
                padding: "clamp(22px, 2.8vw, 32px) clamp(18px, 2.2vw, 24px)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "right",
                justifyContent: "center",
                gap: 10,
                minHeight: "clamp(172px, 18vw, 202px)",
                transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                boxShadow: "0 10px 28px rgba(96, 62, 168, 0.06)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.borderColor = PURPLE_HOVER;
                e.currentTarget.style.boxShadow = "0 18px 36px rgba(91, 55, 183, 0.14)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = PURPLE_BORDER;
                e.currentTarget.style.boxShadow = "0 10px 28px rgba(96, 62, 168, 0.06)";
              }}
            >
              {/* Blue Microscope Icon */}
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 18h8" />
                <path d="M3 22h18" />
                <path d="M14 22a7 7 0 1 0 0-14h-1" />
                <path d="M9 14h2" />
                <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
              </svg>
              <h3 style={{ fontSize: "clamp(1.02rem, 1.25vw, 1.15rem)", fontWeight: 800, color: "var(--dv-navy, #172343)", margin: 0 }}>
                پشتوانه علمی
              </h3>
              <p style={{ fontSize: "clamp(0.8rem, 0.95vw, 0.85rem)", color: "#5F6472", lineHeight: 1.65, margin: 0 }}>
                تولید تحت نظارت دقیق آزمایشگاه‌های پیشرفته اروپایی
              </p>
            </div>
          </div>
        </div>

        {/* Column 2 in RTL: Left side -> Main Headline, Paragraph Description, and CTA Button */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            maxWidth: "540px",
            textAlign: "right",
          }}
        >
          {/* Main Title with blue highlighted 'درمالایت' and blue wavy underline */}
          <h2
            style={{
              fontSize: "clamp(1.8rem, 2.8vw, 2.45rem)",
              fontWeight: 800,
              color: "var(--dv-navy, #172343)",
              lineHeight: 1.4,
              marginBottom: 20,
              letterSpacing: "-0.02em",
            }}
          >
            چرا متخصصان پوست
            <br />
            <span
              style={{
                position: "relative",
                display: "inline-block",
                color: "#3B82F6",
                marginInlineEnd: "6px",
              }}
            >
              درمالایت
              {/* Blue Wavy Underline matching Figma */}
              <svg
                width="100%"
                height="8"
                viewBox="0 0 100 8"
                fill="none"
                style={{
                  position: "absolute",
                  bottom: -6,
                  left: 0,
                  right: 0,
                  width: "100%",
                }}
              >
                <path
                  d="M2 5C6 2.5 10 2.5 14 5C18 7.5 22 7.5 26 5C30 2.5 34 2.5 38 5C42 7.5 46 7.5 50 5C54 2.5 58 2.5 62 5C66 7.5 70 7.5 74 5C78 2.5 82 2.5 86 5C90 7.5 94 7.5 98 5"
                  stroke="#60A5FA"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            را انتخاب می‌کنند؟
          </h2>

          {/* Description Paragraph */}
          <p
            style={{
              fontSize: "clamp(0.92rem, 1.1vw, 1.02rem)",
              color: "#3F4554",
              lineHeight: 1.85,
              marginBottom: 32,
              letterSpacing: "-0.01em",
            }}
          >
            سال‌ها تجربه در بازار درموکازمتیک به ما آموخته است که سلامت پوست، چیزی فراتر از زیبایی ظاهری است. ما با گلچین کردن بهترین برندهایی که تمرکزشان بر سلامت سلولی است، به شما کمک می‌کنیم تا نسخه بهتری از خودتان باشید.
          </p>

          {/* Royal Purple CTA Button */}
          <div>
            <Link
              href="/about"
              style={{
                display: "inline-block",
                padding: "13px 32px",
                borderRadius: 12,
                background: "#5B37B7",
                color: "#FFFFFF",
                fontSize: "0.96rem",
                fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 10px 24px rgba(91, 55, 183, 0.30)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 14px 28px rgba(91, 55, 183, 0.40)";
                e.currentTarget.style.background = "#4C2CA1";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 10px 24px rgba(91, 55, 183, 0.30)";
                e.currentTarget.style.background = "#5B37B7";
              }}
            >
              بیشتر درباره ما بدانید
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
