"use client";

import { useEffect } from "react";
import Link from "next/link";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Global client error boundary — Warm Clinical Luxury recovery card
 * with retry action and direct contact button.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error("[storefront] unexpected error:", error);
  }, [error]);

  return (
    <div className="dv-b2b-container" style={{ textAlign: "center", paddingBlock: "80px 120px" }}>
      <div
        className="dv-b2b-card"
        style={{
          maxWidth: 680,
          margin: "0 auto",
          padding: "48px 36px",
          background: "var(--dv-paper, #FAF7F3)",
          border: "1px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "var(--dv-radius-card, 18px)",
          boxShadow: "0 16px 40px rgba(35, 26, 21, 0.07)",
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
            background: "var(--dv-danger-bg, #FDF2F2)",
            border: "1px solid rgba(161, 43, 43, 0.22)",
            color: "var(--dv-danger, #A12B2B)",
            marginBottom: 18,
          }}
        >
          <svg
            aria-hidden="true"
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

        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 800,
            color: "var(--dv-navy, #172343)",
            letterSpacing: 0,
            margin: "0 0 12px",
          }}
        >
          خطای غیرمنتظره در بارگذاری
        </h1>

        <p
          className="dv-muted"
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
              background: "var(--dv-danger-bg, #FDF2F2)",
              border: "1px solid rgba(161, 43, 43, 0.24)",
              padding: "14px 18px",
              borderRadius: 12,
              fontSize: "0.88rem",
              color: "var(--dv-danger, #A12B2B)",
              marginBottom: 24,
              overflowX: "auto",
            }}
          >
            <strong>Error: </strong> {error.message}
            {error.digest ? (
              <div style={{ fontSize: "0.78rem", color: "var(--dv-ink-soft, #584A3E)", marginTop: 4 }}>
                Digest: {error.digest}
              </div>
            ) : null}
            {error.stack ? (
              <pre
                style={{
                  marginTop: 8,
                  fontSize: "0.75rem",
                  whiteSpace: "pre-wrap",
                  color: "var(--dv-ink, #231A15)",
                }}
              >
                {error.stack.split("\n").slice(0, 5).join("\n")}
              </pre>
            ) : null}
          </div>
        ) : null}

        <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={reset}
            className="dv-btn dv-btn-gold"
            style={{
              paddingInline: 28,
              minHeight: 44,
              borderRadius: 9999,
            }}
          >
            تلاش دوباره
          </button>
          <Link
            href="/"
            className="dv-btn"
            style={{
              background: "#FFFFFF",
              color: "var(--dv-ink, #231A15)",
              border: "1px solid var(--dv-sand, #D8C8BC)",
              paddingInline: 24,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 9999,
            }}
          >
            صفحه اصلی
          </Link>
          <Link
            href="/support"
            className="dv-btn"
            style={{
              background: "#FFFFFF",
              color: "var(--dv-ink, #231A15)",
              border: "1px solid var(--dv-sand, #D8C8BC)",
              paddingInline: 24,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 9999,
            }}
          >
            ارسال تیکت پشتیبانی
          </Link>
        </div>
      </div>
    </div>
  );
}
