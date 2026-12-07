"use client";

import React from "react";
import Link from "next/link";

interface ClubPerk {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}

const PERKS: ClubPerk[] = [
  {
    id: "gift",
    title: "هدیه تولد",
    subtitle: "سورپرایز ویژه در روز تولد شما",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 12 20 22 4 22 4 12" />
        <rect x="2" y="7" width="20" height="5" />
        <line x1="12" y1="22" x2="12" y2="7" />
        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
      </svg>
    ),
  },
  {
    id: "points",
    title: "امتیاز خرید",
    subtitle: "تبدیل هر خرید به اعتبار نقدی",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    id: "support",
    title: "پشتیبانی VIP",
    subtitle: "اولویت در پاسخگویی تخصصی",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </svg>
    ),
  },
];

export default function DermaClubBanner() {
  return (
    <section
      className="dermalight-club-section"
      style={{
        paddingBlock: "clamp(36px, 5vw, 64px)",
        width: "100%",
      }}
    >
      <div className="container" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px" }}>
        {/* Purple/Rose Mauve Banner Container matching Warm Clinical Luxury */}
        <div
          style={{
            position: "relative",
            background: "linear-gradient(135deg, var(--dv-plum-muted, #8A566C) 0%, var(--dv-plum, #5C2E42) 45%, var(--dv-plum-deep, #3D1F2D) 100%)",
            borderRadius: 24,
            padding: "clamp(36px, 5vw, 64px) clamp(24px, 4vw, 56px)",
            color: "var(--dv-canvas, #F9F7F4)",
            overflow: "hidden",
            boxShadow: "var(--dv-shadow-lg, 0 24px 60px rgba(31, 26, 28, 0.1))",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
            gap: "clamp(32px, 5vw, 56px)",
            alignItems: "center",
          }}
        >
          {/* Subtle Background Glow Circles */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -60,
              right: -60,
              width: 240,
              height: 240,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.12)",
              filter: "blur(40px)",
              pointerEvents: "none",
            }}
          />

          {/* Right Content Column (in RTL) */}
          <div style={{ position: "relative", zIndex: 2 }}>
            {/* Pill Tag */}
            <div
              style={{
                display: "inline-block",
                fontSize: "0.85rem",
                fontWeight: 800,
                color: "rgba(255, 255, 255, 0.85)",
                letterSpacing: 0,
                marginBottom: 12,
              }}
            >
              DERMA CLUB
            </div>

            {/* Title */}
            <h2
              style={{
                fontSize: "clamp(1.6rem, 2.7vw, 2.3rem)",
                fontWeight: 800,
                color: "var(--dv-canvas, #F9F7F4)",
                lineHeight: 1.35,
                marginBottom: 16,
                letterSpacing: "-0.02em",
              }}
            >
              به باشگاه مشتریان درمالایت بپیوندید
            </h2>

            {/* Description */}
            <p
              style={{
                fontSize: "clamp(0.95rem, 1.1vw, 1.05rem)",
                color: "rgba(255, 255, 255, 0.92)",
                lineHeight: 1.75,
                maxWidth: "520px",
                marginBottom: 32,
              }}
            >
              با عضویت در باشگاه، از مشاوره رایگان اختصاصی، کدهای تخفیف دوره‌ای و اولویت در تست محصولات جدید بهره‌مند شوید. همین حالا عضو شوید و اولین امتیاز خود را دریافت کنید.
            </p>

            {/* Action Buttons */}
            <style>{`
              .dv-club-actions {
                display: flex;
                align-items: center;
                gap: 10px;
                flex-wrap: nowrap;
              }
              .dv-club-actions > a,
              .dv-club-actions > button {
                white-space: nowrap;
              }
              @media (max-width: 1023px) {
                .dv-club-actions {
                  flex-wrap: wrap;
                }
              }
              @media (max-width: 767px) {
                .dv-club-actions {
                  flex-direction: column !important;
                  align-items: stretch !important;
                  gap: 12px !important;
                }
                .dv-club-actions > a,
                .dv-club-actions > button {
                  width: 100% !important;
                  justify-content: center !important;
                  text-align: center !important;
                }
              }
            `}</style>
            <div className="dv-club-actions">
              <Link
                href="/loyalty"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "11px 18px",
                  borderRadius: 12,
                  background: "var(--dv-paper, #FFFFFF)",
                  color: "var(--dv-action, #5C2E42)",
                  fontSize: "0.9rem",
                  fontWeight: 800,
                  textDecoration: "none",
                  boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
              >
                عضویت رایگان
              </Link>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("dermalight:open-lucky-wheel"));
                  }
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "11px 16px",
                  borderRadius: 12,
                  background: "rgba(255, 255, 255, 0.25)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.45)",
                  color: "var(--dv-canvas, #F9F7F4)",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
              >
                <span>گردونه شانس درما کلاب</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
                </svg>
              </button>

              <Link
                href="/loyalty"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "11px 16px",
                  borderRadius: 12,
                  background: "rgba(255, 255, 255, 0.12)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255, 255, 255, 0.25)",
                  color: "var(--dv-canvas, #F9F7F4)",
                  fontSize: "0.88rem",
                  fontWeight: 600,
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.3)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)")}
              >
                مشاهده مزایا
              </Link>
            </div>
          </div>

          {/* Left Column (Frosted Glass Perks Card in RTL) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                maxWidth: 380,
                background: "rgba(255, 255, 255, 0.12)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                borderRadius: 24,
                border: "1px solid rgba(255, 255, 255, 0.25)",
                padding: "24px 22px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                boxShadow: "var(--dv-shadow-lg, 0 24px 60px rgba(31, 26, 28, 0.1))",
              }}
            >
              {PERKS.map((perk) => (
                <div
                  key={perk.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  {/* Icon Circle */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: "rgba(255, 255, 255, 0.18)",
                      color: "var(--dv-canvas, #F9F7F4)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {perk.icon}
                  </div>

                  {/* Texts */}
                  <div>
                    <h4
                      style={{
                        fontSize: "0.98rem",
                        fontWeight: 700,
                        color: "var(--dv-canvas, #F9F7F4)",
                        margin: 0,
                      }}
                    >
                      {perk.title}
                    </h4>
                    <span
                      style={{
                        fontSize: "0.82rem",
                        color: "rgba(255, 255, 255, 0.78)",
                      }}
                    >
                      {perk.subtitle}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
