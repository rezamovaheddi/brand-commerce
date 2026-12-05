"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Sparkles, Trash2 } from "lucide-react";
import { CATALOG_PRODUCTS } from "../../lib/catalogData";
import { formatPrice } from "../../lib/format";

const WISHLIST_STORAGE_KEYS = ["dermalight_wishlist", "dv_wishlist"];

export default function WishlistPage() {
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const merged = new Set<string>();
      for (const k of WISHLIST_STORAGE_KEYS) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((id) => {
            if (typeof id === "string") merged.add(id);
          });
        }
      }
      setSavedIds(Array.from(merged));
    } catch {
      setSavedIds([]);
    }
  }, []);

  const removeId = (id: string) => {
    const next = savedIds.filter((item) => item !== id);
    setSavedIds(next);
    try {
      for (const k of WISHLIST_STORAGE_KEYS) {
        localStorage.setItem(k, JSON.stringify(next));
      }
    } catch {
      // ignore storage errors
    }
  };

  const savedProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => savedIds.includes(p.id) || savedIds.includes(p.slug)),
    [savedIds]
  );

  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>علاقه‌مندی‌ها و فرمولاسیون‌های ذخیره‌شده</span>
      </nav>

      <section
        className="dv-editorial-hero"
        style={{
          borderRadius: 24,
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
        }}
      >
        <span
          className="dv-editorial-kicker"
          style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#5C2E42" }}
        >
          <Heart size={13} strokeWidth={1.9} aria-hidden="true" />
          SAVED FORMULATIONS
        </span>
        <h1 style={{ marginBottom: 10, color: "#3D1F2D" }}>
          لیست علاقه‌مندی‌های شما
        </h1>
        <p style={{ maxWidth: "62ch", color: "#594F53", margin: 0, lineHeight: 1.75 }}>
          محصولاتی که برای بررسی یا خرید بعدی نشانه‌گذاری کرده‌اید در این صفحه در دسترس هستند.
        </p>
      </section>

      {savedProducts.length === 0 ? (
        <section
          className="dv-surface-card"
          style={{
            textAlign: "center",
            padding: "52px 24px",
            borderRadius: 24,
            backgroundColor: "#FBF8F5",
            border: "1px solid rgba(61, 31, 45, 0.1)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            aria-hidden="true"
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: "#F2EEE9",
              border: "1px solid rgba(92, 46, 66, 0.16)",
              color: "#5C2E42",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 4,
            }}
          >
            <Heart size={26} strokeWidth={1.6} />
          </div>
          <h2 style={{ fontSize: "1.2rem", margin: 0, color: "#3D1F2D", fontWeight: 800 }}>
            هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید
          </h2>
          <p style={{ maxWidth: "50ch", margin: "0 auto 8px", fontSize: "0.9rem", color: "#594F53", lineHeight: 1.75 }}>
            با کلیک روی آیکون قلب در صفحه کاتالوگ یا صفحه هر محصول، فرمولاسیون‌های منتخب خود را اینجا ذخیره کنید.
          </p>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12 }}>
            <Link
              href="/products"
              className="dv-pill-btn-primary"
              style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
            >
              مشاهده کاتالوگ محصولات
              <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
            </Link>
            <Link
              href="/routines"
              className="dv-pill-btn-secondary"
              style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
            >
              <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" />
              مشاهده روتین‌های پیشنهادی
            </Link>
          </div>
        </section>
      ) : (
        <div className="dv-resp-grid-3">
          {savedProducts.map((p) => (
            <article
              key={p.id}
              className="dv-surface-card"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 16,
                borderRadius: 24,
                backgroundColor: "#FFFFFF",
                border: "1px solid rgba(61, 31, 45, 0.1)",
                padding: 20,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                  <span
                    style={{
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      color: "#5C2E42",
                      backgroundColor: "#FBF8F5",
                      border: "1px solid rgba(92, 46, 66, 0.14)",
                      padding: "3px 10px",
                      borderRadius: 9999,
                    }}
                  >
                    {p.brand}
                  </span>
                  <Heart size={16} strokeWidth={1.8} color="#5C2E42" fill="#5C2E42" aria-hidden="true" />
                </div>
                <h2 style={{ fontSize: "1.05rem", margin: "6px 0 10px", color: "#3D1F2D", fontWeight: 800, lineHeight: 1.45 }}>
                  {p.title}
                </h2>
                <div style={{ fontWeight: 800, color: "#5C2E42", fontSize: "1rem" }}>
                  {formatPrice(p.price)}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, paddingTop: 12, borderTop: "1px solid rgba(61, 31, 45, 0.08)" }}>
                <Link
                  href={`/products/${p.slug}`}
                  className="dv-pill-btn-primary"
                  style={{ flex: 1, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  مشاهده محصول
                  <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => removeId(p.id)}
                  className="dv-pill-btn-secondary"
                  aria-label={`حذف ${p.title} از علاقه‌مندی‌ها`}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
                  حذف
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
