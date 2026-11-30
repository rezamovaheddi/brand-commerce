"use client";

import React from "react";
import Link from "next/link";

/**
 * WhyDermatologists — compact editorial band (round-015 de-duplication).
 *
 * The four value-prop cards (گیاهی/اصالت/حیوانات/علمی) were removed: each
 * claim already has its authoritative home — the footer guarantee strip, the
 * Cruelty-Free/Vegan chips in the footer brand column, and
 * <ClinicalTrustSection /> (#trust, CMS-backed) directly below. Repeating them
 * here made the trust story appear five times on one page (audit round-015).
 * What stays is the brand narrative + a single primary CTA, per the
 * "one primary action per view" hierarchy rule.
 */
export default function WhyDermatologists() {
  return (
    <section
      className="dermalight-why-section"
      style={{
        position: "relative",
        zIndex: 10,
        width: "100%",
        paddingBlock: "clamp(56px, 7vw, 96px)",
        background:
          "radial-gradient(circle at 6% 50%, rgba(226, 214, 203, 0.35) 0%, transparent 45%), radial-gradient(circle at 94% 50%, rgba(201, 168, 117, 0.12) 0%, transparent 45%), #FFFFFF",
        overflow: "hidden",
      }}
    >
      <div
        className="container"
        style={{
          maxWidth: "860px",
          margin: "0 auto",
          padding: "0 clamp(20px, 4vw, 48px)",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <span className="dv-kicker dv-kicker--fa">چرا درمالایت</span>

        {/* Main Title with mauve highlighted 'درمالایت' and wavy underline */}
        <h2
          style={{
            fontSize: "clamp(1.8rem, 2.8vw, 2.45rem)",
            fontWeight: 800,
            color: "var(--dv-navy, #3D1F2D)",
            lineHeight: 1.4,
            marginBottom: 20,
            letterSpacing: "-0.02em",
            margin: "0 0 20px",
          }}
        >
          چرا متخصصان پوست
          <br />
          <span
            style={{
              position: "relative",
              display: "inline-block",
              color: "var(--dv-action, #5C2E42)",
              marginInline: "4px",
            }}
          >
            درمالایت
            {/* Wavy Underline matching design */}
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
                stroke="var(--dv-dusty-rose, #C9A875)"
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
            color: "var(--dv-muted, #705649)",
            lineHeight: 1.85,
            marginBottom: 32,
            letterSpacing: "-0.01em",
            maxWidth: "620px",
            margin: "0 0 32px",
          }}
        >
          سال‌ها تجربه در بازار درموکازمتیک به ما آموخته است که سلامت پوست، چیزی فراتر از زیبایی ظاهری است. ما با گلچین کردن بهترین برندهایی که تمرکزشان بر سلامت سلولی است، به شما کمک می‌کنیم تا نسخه بهتری از خودتان باشید.
        </p>

        {/* Single primary CTA */}
        <Link
          href="/about"
          className="dv-btn"
          style={{
            display: "inline-block",
            padding: "13px 32px",
            borderRadius: 14,
            background: "var(--dv-action, #5C2E42)",
            color: "#FFFFFF",
            fontSize: "0.98rem",
            fontWeight: 700,
            textDecoration: "none",
            boxShadow: "0 8px 24px rgba(92, 46, 66, 0.28)",
          }}
        >
          بیشتر درباره ما بدانید
        </Link>
      </div>
    </section>
  );
}
