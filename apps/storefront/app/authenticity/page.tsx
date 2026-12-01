"use client";

import React, { useState } from "react";
import Link from "next/link";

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
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>استعلام اصالت کالا و بچ‌کد</span>
      </nav>

      <section className="dv-editorial-hero">
        <span className="dv-editorial-kicker">TTAC & BATCH VERIFICATION</span>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          استعلام اصالت محصول، کد TTAC و شماره بچ
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>
          تمام محصولات درمالایت پیش از عرضه از کنترل میکروبی بچ، استاندارد کلین‌روم ISO 22716 و ثبت رسمی اصالت عبور
          می‌کنند. کد اصالت ۱۶ رقمی یا بچ‌کد درج‌شده روی جعبه را برای بررسی ساختار و راهنمای تأیید وارد کنید.
        </p>
      </section>

      <div className="dv-resp-grid-2" style={{ alignItems: "start" }}>
        <section className="dv-surface-card">
          <h2 style={{ fontSize: "1.2rem", marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
            بررسی کد اصالت یا بچ‌کد
          </h2>
          <form onSubmit={handleCheck} style={{ display: "grid", gap: 14 }}>
            <div>
              <label htmlFor="auth-code" style={{ display: "block", fontSize: "0.86rem", fontWeight: 700, marginBottom: 6 }}>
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
              />
            </div>
            <button type="submit" className="dv-pill-btn-primary" style={{ width: "100%" }}>
              بررسی ساختار کد اصالت
            </button>
          </form>

          {result === "valid" && (
            <div
              role="status"
              style={{
                marginTop: 16,
                padding: 16,
                borderRadius: 14,
                background: "var(--dv-sage-bg, #EBF3EF)",
                border: "1px solid var(--dv-sage-border, #CFE3D9)",
              }}
            >
              <strong style={{ display: "block", color: "var(--dv-sage, #2B5E4B)", marginBottom: 4 }}>
                ساختار کد معتبر است
              </strong>
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--dv-ink, #1F1A1C)" }}>
                فرمت کد <strong dir="ltr">{code.trim()}</strong> با الگوی بچ‌کد/اصالت درمالایت مطابقت دارد. برای تطبیق
                نهایی با فاکتور سفارش یا دریافت برگه آنالیز بچ (COA)، شماره سفارش خود را به پشتیبانی ارسال کنید.
              </p>
            </div>
          )}

          {result === "invalid" && (
            <div
              role="alert"
              style={{
                marginTop: 16,
                padding: 16,
                borderRadius: 14,
                background: "#FDF2F2",
                border: "1px solid #F3C6C6",
              }}
            >
              <strong style={{ display: "block", color: "#9E3B3B", marginBottom: 4 }}>
                قالب کد واردشده کامل نیست
              </strong>
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--dv-ink, #1F1A1C)" }}>
                کد اصالت یا بچ‌کد باید حداقل ۸ کاراکتر لاتین یا عددی (بدون علامت‌های ویژه غیرمجاز) باشد.
              </p>
            </div>
          )}
        </section>

        <aside style={{ display: "grid", gap: 16 }}>
          <div className="dv-surface-card">
            <h3 style={{ marginBottom: 10, color: "var(--dv-plum-deep, #3D1F2D)" }}>۳ نشانه اصالت روی بسته‌بندی</h3>
            <ul style={{ display: "grid", gap: 10, padding: 0, margin: 0, fontSize: "0.88rem", color: "var(--dv-text-secondary, #594F53)" }}>
              <li>• پلمب حرارتی سالم و برچسب اصالت بدون آثار مخدوشی یا چسب‌خوردگی مجدد.</li>
              <li>• تطابق دقیق شماره بچ (Batch/Lot) روی جعبه مقوایی با بدنه بطری یا تیوب.</li>
              <li>• برچسب کنترل دمای زنجیره سرد برای سرم‌های ویتامین C و محصولات کلینیکی.</li>
            </ul>
          </div>
          <div className="dv-surface-card" style={{ background: "var(--dv-whisper, #F6EFF2)" }}>
            <h3 style={{ marginBottom: 8, color: "var(--dv-plum-deep, #3D1F2D)" }}>نیاز به گواهی آنالیز بچ (COA) دارید؟</h3>
            <p style={{ fontSize: "0.86rem", color: "var(--dv-text-secondary, #594F53)", marginBottom: 14 }}>
              کلینیک‌ها و مشتریان می‌توانند تصویر بچ‌کد را برای کارشناسان کنترل کیفیت ارسال کنند.
            </p>
            <Link href="/support" className="dv-pill-btn-secondary">
              ارسال به تیم کنترل کیفیت
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
