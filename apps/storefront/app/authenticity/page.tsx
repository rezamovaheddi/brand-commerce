"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  QrCode,
  CheckCircle2,
  AlertCircle,
  FileCheck2,
  ThermometerSnowflake,
  PackageCheck,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

const AUTH_SIGNS = [
  {
    icon: PackageCheck,
    title: "پلمب حرارتی و هولوگرام سالم",
    detail: "پلمب حرارتی سالم و برچسب اصالت بدون آثار مخدوشی یا چسب‌خوردگی مجدد.",
  },
  {
    icon: QrCode,
    title: "تطابق شماره بچ (Batch/Lot)",
    detail: "تطابق دقیق شماره بچ روی جعبه مقوایی با بدنه بطری یا تیوب.",
  },
  {
    icon: ThermometerSnowflake,
    title: "برچسب کنترل دمای زنجیره سرد",
    detail: "برچسب کنترل دمای زنجیره سرد برای سرم‌های ویتامین C و محصولات کلینیکی.",
  },
];

export default function AuthenticityPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState<"idle" | "valid" | "invalid">("idle");

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().replace(/\s+/g, "");
    if (clean.length >= 8 && /^[A-Za-z0-9-]+$/.test(clean)) {
      setResult("valid");
    } else {
      setResult("invalid");
    }
  };

  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>استعلام اصالت کالا و بچ‌کد</span>
      </nav>

      <section
        className="dv-editorial-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
          padding: "32px 28px",
          marginBottom: 28,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 12px",
            borderRadius: 9999,
            background: "rgba(92, 46, 66, 0.08)",
            color: "#5C2E42",
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          <ShieldCheck size={15} strokeWidth={2} />
          <span>TTAC &amp; BATCH VERIFICATION</span>
        </div>
        <h1 style={{ marginBottom: 12, color: "#3D1F2D" }}>
          استعلام اصالت محصول، کد TTAC و شماره بچ
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", margin: 0, lineHeight: 1.75 }}>
          تمام محصولات درمالایت پیش از عرضه از کنترل میکروبی بچ، استاندارد کلین‌روم ISO 22716 و ثبت رسمی اصالت عبور
          می‌کنند. کد اصالت ۱۶ رقمی یا بچ‌کد درج‌شده روی جعبه را برای بررسی ساختار و راهنمای تأیید وارد کنید.
        </p>
      </section>

      <div className="dv-resp-grid-2" style={{ alignItems: "start", gap: 24 }}>
        <section
          className="dv-surface-card"
          style={{
            background: "#FBF8F5",
            border: "1px solid rgba(61, 31, 45, 0.12)",
            borderRadius: 24,
            padding: 28,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "#F2EEE9",
                border: "1px solid rgba(61, 31, 45, 0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#5C2E42",
                flexShrink: 0,
              }}
            >
              <QrCode size={20} strokeWidth={1.8} />
            </div>
            <div>
              <h2 style={{ fontSize: "1.2rem", margin: 0, color: "#3D1F2D" }}>
                بررسی کد اصالت یا بچ‌کد
              </h2>
              <span style={{ fontSize: "0.8rem", color: "var(--dv-text-secondary, #594F53)" }}>
                تطبیق فرمت استاندارد TTAC و Batch Code
              </span>
            </div>
          </div>

          <form onSubmit={handleCheck} style={{ display: "grid", gap: 16 }}>
            <div>
              <label
                htmlFor="auth-code"
                style={{ display: "block", fontSize: "0.86rem", fontWeight: 700, marginBottom: 8, color: "#3D1F2D" }}
              >
                کد اصالت (TTAC) یا Batch Code *
              </label>
              <input
                id="auth-code"
                required
                dir="ltr"
                className="dv-field-input"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setResult("idle");
                }}
                placeholder="مثال: DL-2026-884120 یا کد ۱۶ رقمی"
                style={{
                  background: "#FFFFFF",
                  border: "1px solid rgba(61, 31, 45, 0.18)",
                  borderRadius: 14,
                  padding: "12px 14px",
                }}
              />
            </div>
            <button
              type="submit"
              className="dv-pill-btn-primary"
              style={{
                width: "100%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Sparkles size={16} />
              <span>بررسی ساختار کد اصالت</span>
            </button>
          </form>

          {result === "valid" && (
            <div
              role="status"
              style={{
                marginTop: 18,
                padding: 18,
                borderRadius: 16,
                background: "var(--dv-sage-bg, #EBF3EF)",
                border: "1px solid var(--dv-sage-border, #CFE3D9)",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <CheckCircle2 size={20} color="#2B5E4B" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ display: "block", color: "var(--dv-sage, #2B5E4B)", marginBottom: 4 }}>
                  ساختار کد معتبر است
                </strong>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--dv-ink, #1F1A1C)", lineHeight: 1.65 }}>
                  فرمت کد <strong dir="ltr">{code.trim()}</strong> با الگوی بچ‌کد/اصالت درمالایت مطابقت دارد. برای تطبیق
                  نهایی با فاکتور سفارش یا دریافت برگه آنالیز بچ (COA)، شماره سفارش خود را به پشتیبانی ارسال کنید.
                </p>
              </div>
            </div>
          )}

          {result === "invalid" && (
            <div
              role="alert"
              style={{
                marginTop: 18,
                padding: 18,
                borderRadius: 16,
                background: "#FDF2F2",
                border: "1px solid #F3C6C6",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <AlertCircle size={20} color="#9E3B3B" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ display: "block", color: "#9E3B3B", marginBottom: 4 }}>
                  قالب کد واردشده کامل نیست
                </strong>
                <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--dv-ink, #1F1A1C)", lineHeight: 1.65 }}>
                  کد اصالت یا بچ‌کد باید حداقل ۸ کاراکتر لاتین یا عددی (بدون علامت‌های ویژه غیرمجاز) باشد.
                </p>
              </div>
            </div>
          )}
        </section>

        <aside style={{ display: "grid", gap: 18 }}>
          <div
            className="dv-surface-card"
            style={{
              background: "#FBF8F5",
              border: "1px solid rgba(61, 31, 45, 0.1)",
              borderRadius: 24,
              padding: 26,
            }}
          >
            <h3 style={{ marginBottom: 16, color: "#3D1F2D", fontSize: "1.08rem" }}>
              ۳ نشانه اصالت روی بسته‌بندی
            </h3>
            <div style={{ display: "grid", gap: 14 }}>
              {AUTH_SIGNS.map((sign, idx) => {
                const Icon = sign.icon;
                return (
                  <div
                    key={sign.title}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12,
                      paddingBottom: idx < AUTH_SIGNS.length - 1 ? 14 : 0,
                      borderBottom: idx < AUTH_SIGNS.length - 1 ? "1px solid rgba(61, 31, 45, 0.08)" : "none",
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: "#F2EEE9",
                        color: "#5C2E42",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={17} strokeWidth={1.8} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "#3D1F2D", marginBottom: 3 }}>
                        {sign.title}
                      </div>
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--dv-text-secondary, #594F53)", lineHeight: 1.6 }}>
                        {sign.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className="dv-surface-card"
            style={{
              background: "#3D1F2D",
              color: "#FBF8F5",
              borderRadius: 24,
              padding: 26,
              border: "1px solid rgba(251, 248, 245, 0.12)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <FileCheck2 size={20} color="#F2EEE9" strokeWidth={1.8} />
              <h3 style={{ margin: 0, color: "#FBF8F5", fontSize: "1.06rem" }}>
                نیاز به گواهی آنالیز بچ (COA) دارید؟
              </h3>
            </div>
            <p style={{ fontSize: "0.86rem", color: "rgba(251, 248, 245, 0.82)", marginBottom: 18, lineHeight: 1.65 }}>
              کلینیک‌ها و مشتریان می‌توانند تصویر بچ‌کد را برای کارشناسان کنترل کیفیت ارسال کنند.
            </p>
            <Link
              href="/support"
              className="dv-pill-btn-secondary"
              style={{
                background: "#FBF8F5",
                color: "#3D1F2D",
                borderColor: "#FBF8F5",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>ارسال به تیم کنترل کیفیت</span>
              <ArrowLeft size={15} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
