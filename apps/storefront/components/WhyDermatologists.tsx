"use client";

import React from "react";
import Link from "next/link";

const PILLARS = [
  {
    id: "botanical",
    title: "فرمولاسیون گیاهی",
    description: "استفاده از عصاره‌های طبیعی و ارگانیک در تمامی محصولات",
    tall: true,
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#5C2E42" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    id: "authenticity",
    title: "ضمانت اصالت",
    description: "تضمین ۱۰۰٪ اورجینال بودن تمامی برندهای موجود در سایت",
    tall: true,
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#C9A875" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: "cruelty-free",
    title: "بدون تست حیوانی",
    description: "حمایت از محیط زیست و احترام به حقوق تمامی حیوانات",
    tall: false,
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#5C2E42" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13.5 4.5c.8-1.5 2.2-2.5 3.8-2 1.5.5 2 2.5 1 4.5l-1.3 2.5" />
        <path d="M11 6.5c1-1.8 2.5-3 4-2.5 1.5.5 1.8 2.2.8 4l-1.8 3" />
        <path d="M8.5 11c-2 0-3.5 1.2-4 2.8-.6 1.8.2 3.8 2 4.5 1 .4 2 .2 3-.5l2 1.7c1.5 1.2 3.8 1 5-.5 1-1.2 1-3-.2-4.2l-1.3-1.3c-.8-.8-1.8-1.5-3-1.8" />
        <circle cx="7.5" cy="13.5" r="0.8" fill="#5C2E42" />
      </svg>
    ),
  },
  {
    id: "clinical",
    title: "پشتوانه علمی",
    description: "تولید تحت نظارت دقیق آزمایشگاه‌های پیشرفته اروپایی",
    tall: false,
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3D1F2D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 18h8" />
        <path d="M3 22h18" />
        <path d="M14 22a7 7 0 1 0 0-14h-1" />
        <path d="M9 14h2" />
        <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
        <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
      </svg>
    ),
  },
];

export default function WhyDermatologists() {
  return (
    <section
      className="dermalight-why-section"
      dir="rtl"
      style={{
        position: "relative",
        zIndex: 10,
        width: "100%",
        paddingBlock: "clamp(56px, 7vw, 104px)",
        backgroundColor: "#FBF8F5",
        overflow: "hidden",
      }}
    >
      <style>{`
        .dv-why-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: clamp(28px, 5vw, 64px);
          align-items: center;
        }
        @media (min-width: 1024px) {
          .dv-why-layout {
            grid-template-columns: 1.15fr 0.85fr;
          }
        }
        .dv-why-cards-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
          width: 100%;
        }
        @media (min-width: 640px) {
          .dv-why-cards-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: clamp(16px, 2.2vw, 24px);
          }
        }
        .dv-why-card {
          background-color: #FFFFFF;
          border-radius: 22px;
          border: 1px solid #E8E2DC;
          padding: clamp(22px, 3vw, 32px) clamp(18px, 2.2vw, 26px);
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: right;
          justify-content: center;
          gap: 12px;
          min-height: 185px;
          box-shadow: 0 10px 28px rgba(61, 31, 45, 0.05);
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .dv-why-card:hover {
          transform: translateY(-4px);
          border-color: #C9A875;
          box-shadow: 0 18px 36px rgba(61, 31, 45, 0.11);
        }
        .dv-why-cta-wrap {
          display: flex;
          justify-content: center;
        }
        @media (min-width: 640px) {
          .dv-why-cta-wrap {
            justify-content: flex-start;
          }
        }
        .dv-why-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 13px 32px;
          border-radius: 14px;
          background: #5C2E42;
          color: #FFFFFF;
          font-size: 0.96rem;
          font-weight: 700;
          text-decoration: none;
          border: 1px solid #5C2E42;
          box-shadow: 0 10px 24px rgba(92, 46, 66, 0.22);
          transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
        }
        .dv-why-cta-btn:hover {
          transform: translateY(-2px);
          background: #3D1F2D;
          border-color: #3D1F2D;
          box-shadow: 0 14px 28px rgba(61, 31, 45, 0.3);
        }
      `}</style>

      {/* Subtle Warm Gold & Alabaster wave accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          insetInline: "-6%",
          bottom: "-36px",
          width: "112%",
          height: "70%",
          pointerEvents: "none",
          zIndex: 0,
          filter: "blur(36px)",
          opacity: 0.45,
        }}
      >
        <defs>
          <linearGradient id="dvWhyWaveGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E8E2DC" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#C9A875" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#F2EEE9" stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <path
          d="M0,155 C160,60 340,70 520,175 C700,280 940,295 1180,210 C1310,165 1385,150 1440,165 L1440,420 L0,420 Z"
          fill="url(#dvWhyWaveGrad)"
        />
      </svg>

      <div
        className="container dv-why-layout"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "1360px",
          margin: "0 auto",
          padding: "0 clamp(16px, 4vw, 48px)",
        }}
      >
        {/* Column 1 in RTL: Right side -> 4-Card Responsive Grid (1 col < 640px, 2 cols >= 640px) */}
        <div className="dv-why-cards-grid">
          {PILLARS.map((pillar) => (
            <div key={pillar.id} className="dv-why-card">
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  backgroundColor: "#FBF8F5",
                  border: "1px solid #E8E2DC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {pillar.icon}
              </div>
              <h3 style={{ fontSize: "clamp(1.05rem, 1.3vw, 1.18rem)", fontWeight: 800, color: "#3D1F2D", margin: 0 }}>
                {pillar.title}
              </h3>
              <p style={{ fontSize: "clamp(0.84rem, 0.95vw, 0.9rem)", color: "#594F53", lineHeight: 1.65, margin: 0 }}>
                {pillar.description}
              </p>
            </div>
          ))}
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
          <h2
            style={{
              fontSize: "clamp(1.75rem, 2.8vw, 2.45rem)",
              fontWeight: 800,
              color: "#3D1F2D",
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
                color: "#5C2E42",
                marginInlineEnd: "6px",
              }}
            >
              درمالایت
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
                  stroke="#C9A875"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            را انتخاب می‌کنند؟
          </h2>

          <p
            style={{
              fontSize: "clamp(0.92rem, 1.1vw, 1.02rem)",
              color: "#594F53",
              lineHeight: 1.85,
              marginBottom: 32,
              letterSpacing: "-0.01em",
            }}
          >
            سال‌ها تجربه در بازار درموکازمتیک به ما آموخته است که سلامت پوست، چیزی فراتر از زیبایی ظاهری است. ما با گلچین کردن بهترین برندهایی که تمرکزشان بر سلامت سلولی است، به شما کمک می‌کنیم تا نسخه بهتری از خودتان باشید.
          </p>

          <div className="dv-why-cta-wrap">
            <Link href="/about" className="dv-why-cta-btn">
              بیشتر درباره ما بدانید
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
