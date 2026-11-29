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

export default function BackofficeAuthGate({ title, subtitle, onAuthenticated }: Props) {
  const [mode, setMode] = useState<"staff" | "key">("staff");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [apiKey, setApiKey] = useState("");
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
      setError(err instanceof Error ? err.message : "ورود ناموفق بود");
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
    <div style={{ maxWidth: 520, margin: "40px auto 80px", padding: "0 20px" }}>
      <div
        style={{
          background: "#FFFFFF",
          border: "1px solid var(--dv-sand, #D8C8BC)",
          borderRadius: 24,
          padding: "32px 28px",
          boxShadow: "0 18px 46px rgba(35, 26, 21, 0.08)",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            padding: "4px 12px",
            borderRadius: 999,
            fontSize: "0.75rem",
            fontWeight: 700,
            background: "rgba(122, 75, 96, 0.12)",
            color: "#7A4B60",
            marginBottom: 12,
          }}
        >
          پلتفرم یکپارچه مدیریت و محتوای درمالایت
        </span>
        <h1 style={{ fontSize: "1.45rem", fontWeight: 800, color: "#172343", marginBottom: 8 }}>
          {title}
        </h1>
        <p style={{ fontSize: "0.9rem", color: "#5C473C", lineHeight: 1.7, marginBottom: 20 }}>
          {subtitle}
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            onClick={() => setMode("staff")}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 12,
              border: mode === "staff" ? "2px solid #7A4B60" : "1px solid #D8C8BC",
              background: mode === "staff" ? "rgba(122, 75, 96, 0.08)" : "#FAF7F3",
              color: mode === "staff" ? "#7A4B60" : "#5C473C",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ورود با حساب اپراتور (RBAC)
          </button>
          <button
            type="button"
            onClick={() => setMode("key")}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 12,
              border: mode === "key" ? "2px solid #172343" : "1px solid #D8C8BC",
              background: mode === "key" ? "rgba(23, 35, 67, 0.07)" : "#FAF7F3",
              color: mode === "key" ? "#172343" : "#5C473C",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            ورود با کلید دسترسی
          </button>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              marginBottom: 14,
              padding: "10px 14px",
              borderRadius: 12,
              background: "#FEF2F2",
              border: "1px solid #FECACA",
              color: "#991B1B",
              fontSize: "0.85rem",
            }}
          >
            {error}
          </div>
        )}

        {mode === "staff" ? (
          <form onSubmit={handleStaffSubmit} style={{ display: "grid", gap: 14 }}>
            <label style={{ display: "grid", gap: 6, fontSize: "0.85rem", fontWeight: 600 }}>
              نام کاربری یا ایمیل اپراتور
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin | cms-editor | erp-ops"
                required
                style={{
                  minHeight: 44,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #D8C8BC",
                  fontFamily: "inherit",
                }}
              />
            </label>
            <label style={{ display: "grid", gap: 6, fontSize: "0.85rem", fontWeight: 600 }}>
              رمز عبور
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="رمز عبور حساب مدیریتی"
                required
                style={{
                  minHeight: 44,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #D8C8BC",
                  fontFamily: "inherit",
                }}
              />
            </label>
            <div style={{ fontSize: "0.78rem", color: "#705649", background: "#FAF7F3", padding: "10px 12px", borderRadius: 10 }}>
              حساب‌های نمونه آماده: <code>admin</code> (کل سیستم)، <code>cms-editor</code> (CMS)، <code>erp-ops</code> (عملیات/انبار) — رمز اولیه: <code>dermalight2026</code>
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                minHeight: 46,
                borderRadius: 999,
                border: "none",
                background: "#7A4B60",
                color: "#FFFFFF",
                fontWeight: 800,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              {loading ? "در حال بررسی..." : "ورود به پنل یکپارچه"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleKeySubmit} style={{ display: "grid", gap: 14 }}>
            <label style={{ display: "grid", gap: 6, fontSize: "0.85rem", fontWeight: 600 }}>
              کلید ادمین (`ADMIN_API_KEY`)
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="کلید x-admin-key"
                required
                style={{
                  minHeight: 44,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #D8C8BC",
                  fontFamily: "inherit",
                }}
              />
            </label>
            <button
              type="submit"
              style={{
                minHeight: 46,
                borderRadius: 999,
                border: "none",
                background: "#172343",
                color: "#FFFFFF",
                fontWeight: 800,
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              ورود با کلید دسترسی
            </button>
          </form>
        )}

        <div style={{ marginTop: 18, textAlign: "center", fontSize: "0.82rem" }}>
          <Link href="/" style={{ color: "#7A4B60", textDecoration: "none", fontWeight: 600 }}>
            بازگشت به ویترین فروشگاه ←
          </Link>
        </div>
      </div>
    </div>
  );
}
