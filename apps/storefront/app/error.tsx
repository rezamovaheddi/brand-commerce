"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Global client error boundary — calm editorial recovery card on a linen
 * band: serif Latin kicker, Farsi display headline, plum retry action.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[storefront] unexpected error:", error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--dv-surface, #F2EEE9)",
        padding: "clamp(32px, 6vw, 72px) 16px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          maxWidth: 640,
          width: "100%",
          padding: "clamp(32px, 5vw, 56px) clamp(20px, 4vw, 40px)",
          background: "var(--dv-paper, #FFFFFF)",
          border: "1px solid var(--dv-hairline, #E8E2DC)",
          borderRadius: "var(--dv-radius-panel, 24px)",
          boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "var(--dv-danger-bg, #FCEEEE)",
            border: "1px solid rgba(158, 59, 59, 0.22)",
            color: "var(--dv-danger, #9E3B3B)",
            marginBottom: 18,
          }}
        >
          <svg
            width={28}
            height={28}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
          </svg>
        </span>

        {/* Editorial serif kicker (Latin decorative) + Farsi headline. */}
        <span
          aria-hidden="true"
          style={{
            display: "block",
            fontFamily: "var(--dv-font-display, 'Cormorant Garamond', Georgia, serif)",
            fontStyle: "italic",
            fontSize: "1.15rem",
            color: "var(--dv-champagne-text, #8A6B3F)",
            marginBottom: 6,
          }}
        >
          Something went wrong
        </span>

        <h1
          style={{
            fontSize: "clamp(1.5rem, 3vw, 2rem)",
            fontWeight: 800,
            color: "var(--dv-plum-deep, #3D1F2D)",
            letterSpacing: 0,
            margin: "0 0 12px",
          }}
        >
          خطای غیرمنتظره در بارگذاری
        </h1>

        <p
          style={{
            fontSize: "0.95rem",
            lineHeight: 1.85,
            color: "var(--dv-muted, #705649)",
            marginBottom: 24,
          }}
        >
          مشکلی در دریافت اطلاعات پیش آمده است. تیم فنی درمالایت در حال بررسی وضعیت است.
          می‌توانید دوباره تلاش فرمایید یا با پشتیبانی ارتباط برقرار کنید.
        </p>

        {error?.message ? (
          <div
            style={{
              textAlign: "left",
              direction: "ltr",
              background: "var(--dv-danger-bg, #FCEEEE)",
              border: "1px solid rgba(158, 59, 59, 0.24)",
              padding: "14px 18px",
              borderRadius: "var(--dv-radius-sm, 12px)",
              fontSize: "0.88rem",
              color: "var(--dv-danger, #9E3B3B)",
              marginBottom: 24,
              overflowX: "auto",
            }}
          >
            <strong>Error: </strong> {error.message}
            {error.digest ? (
              <div style={{ fontSize: "0.78rem", color: "var(--dv-ink-soft, #594F53)", marginTop: 4 }}>
                Digest: {error.digest}
              </div>
            ) : null}
          </div>
        ) : null}

        <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={reset}
            className="dv-btn"
            style={{ paddingInline: 28, borderRadius: "var(--dv-radius-pill, 9999px)" }}
          >
            تلاش دوباره
          </button>
          <Link
            href="/"
            className="dv-btn"
            style={{
              background: "var(--dv-paper, #FFFFFF)",
              color: "var(--dv-ink, #1F1A1C)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              paddingInline: 24,
              borderRadius: "var(--dv-radius-pill, 9999px)",
              textDecoration: "none",
            }}
          >
            صفحه اصلی
          </Link>
          <Link
            href="/support"
            className="dv-btn"
            style={{
              background: "var(--dv-paper, #FFFFFF)",
              color: "var(--dv-ink, #1F1A1C)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              paddingInline: 24,
              borderRadius: "var(--dv-radius-pill, 9999px)",
              textDecoration: "none",
            }}
          >
            ارسال تیکت پشتیبانی
          </Link>
        </div>
      </div>
    </div>
  );
}
