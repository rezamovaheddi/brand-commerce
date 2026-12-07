"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { setAdminKey } from "../../lib/admin-client";
import { staffLogin } from "../../lib/erp-client";

interface Props {
  title: string;
  subtitle: string;
  onAuthenticated: () => void;
}

/**
 * Seed account hints are a development convenience. A deployed backoffice must not
 * advertise account names (let alone a password) on its login form, so everything
 * below is limited to non-production builds and never contains a password.
 */
const SHOW_DEV_ACCOUNT_HINTS = process.env.NODE_ENV !== "production";

/**
 * Backoffice auth gate — calm editorial login per Cycle-26 canon:
 * linen backdrop, paper panel card (radius-panel), serif title, plum submit
 * at 44px, token-only severity error card, password visibility toggle.
 */
export default function BackofficeAuthGate({ title, subtitle, onAuthenticated }: Props) {
  const [mode, setMode] = useState<"staff" | "key">("staff");
  const [username, setUsername] = useState(SHOW_DEV_ACCOUNT_HINTS ? "admin" : "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStaffSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await staffLogin(username.trim(), password);
      onAuthenticated();
    } catch (err) {
      setError(
        err instanceof Error && err.message.trim() !== ""
          ? err.message
          : "ورود ناموفق بود — نام کاربری یا رمز عبور را بررسی کنید.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleKeySubmit(e: FormEvent) {
    e.preventDefault();
    if (!apiKey.trim()) {
      setError("کلید دسترسی ادمین را وارد کنید.");
      return;
    }
    setAdminKey(apiKey.trim());
    onAuthenticated();
  }

  return (
    <div className="dv-bo-auth" style={{ paddingTop: "clamp(96px, 11vw, 120px)", paddingBottom: 48 }}>
      <div className="dv-bo-auth-card">
        <span className="dv-bo-eyebrow" style={{ marginBottom: 14 }}>
          پلتفرم یکپارچه مدیریت و محتوای درمالایت
        </span>
        <h1 className="dv-bo-title" style={{ marginBottom: 8 }}>
          {title}
        </h1>
        <p className="dv-bo-subtitle" style={{ marginBottom: 20 }}>
          {subtitle}
        </p>

        <div
          style={{
            display: "flex",
            gap: 4,
            padding: 4,
            marginBottom: 20,
            borderRadius: "var(--dv-radius-sm)",
            background: "var(--dv-surface)",
            border: "1px solid var(--dv-hairline)",
          }}
        >
          <button
            type="button"
            className={`dv-bo-mode-btn${mode === "staff" ? " is-active" : ""}`}
            aria-pressed={mode === "staff"}
            onClick={() => {
              setMode("staff");
              setError(null);
            }}
          >
            ورود با حساب اپراتور (RBAC)
          </button>
          <button
            type="button"
            className={`dv-bo-mode-btn${mode === "key" ? " is-active" : ""}`}
            aria-pressed={mode === "key"}
            onClick={() => {
              setMode("key");
              setError(null);
            }}
          >
            ورود با کلید دسترسی
          </button>
        </div>

        {error && (
          <div className="dv-bo-error-card" role="alert">
            {error}
          </div>
        )}

        {mode === "staff" ? (
          <form onSubmit={handleStaffSubmit} style={{ display: "grid", gap: 14 }}>
            <label className="dv-bo-label">
              نام کاربری یا ایمیل اپراتور
              <input
                className="dv-bo-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={SHOW_DEV_ACCOUNT_HINTS ? "admin | cms-editor | erp-ops" : "نام کاربری اپراتور"}
                required
                autoComplete="username"
              />
            </label>
            <label className="dv-bo-label">
              رمز عبور
              <span className="dv-bo-input-wrap">
                <input
                  className="dv-bo-input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="رمز عبور حساب مدیریتی"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="dv-bo-visibility"
                  aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" x2="22" y1="2" y2="22" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </span>
            </label>
            {SHOW_DEV_ACCOUNT_HINTS && (
              <div
                className="dv-bo-muted"
                style={{
                  fontSize: "0.8125rem",
                  lineHeight: 1.7,
                  background: "var(--dv-surface)",
                  border: "1px solid var(--dv-hairline)",
                  padding: "10px 12px",
                  borderRadius: "var(--dv-radius-sm)",
                }}
              >
                محیط توسعه — حساب‌های نمونه: <code>admin</code> (کل سیستم)، <code>cms-editor</code> (CMS)،{" "}
                <code>erp-ops</code> (عملیات/انبار). رمز اولیه را کسی که پایگاه‌داده را مقداردهی کرده است می‌داند
                (متغیر <code dir="ltr">SEED_STAFF_PASSWORD</code> هنگام اجرای <span dir="ltr">seed</span>).
              </div>
            )}
            <button type="submit" className="dv-bo-btn dv-bo-btn-primary" disabled={loading}>
              {loading ? "در حال بررسی..." : "ورود به پنل یکپارچه"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleKeySubmit} style={{ display: "grid", gap: 14 }}>
            <label className="dv-bo-label">
              کلید ادمین (`ADMIN_API_KEY`)
              <span className="dv-bo-input-wrap">
                <input
                  className="dv-bo-input"
                  type={showApiKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="کلید x-admin-key"
                  required
                  autoComplete="off"
                  dir="ltr"
                />
                <button
                  type="button"
                  className="dv-bo-visibility"
                  aria-label={showApiKey ? "پنهان کردن کلید دسترسی" : "نمایش کلید دسترسی"}
                  aria-pressed={showApiKey}
                  onClick={() => setShowApiKey((v) => !v)}
                >
                  {showApiKey ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" x2="22" y1="2" y2="22" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </span>
            </label>
            <button type="submit" className="dv-bo-btn dv-bo-btn-primary">
              ورود با کلید دسترسی
            </button>
          </form>
        )}

        <div style={{ marginTop: 18, textAlign: "center", fontSize: "0.82rem" }}>
          <Link href="/" style={{ color: "var(--dv-plum)", textDecoration: "none", fontWeight: 600 }}>
            بازگشت به ویترین فروشگاه ←
          </Link>
        </div>
      </div>
    </div>
  );
}
