"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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

      <section className="dv-editorial-hero">
        <span className="dv-editorial-kicker">SAVED FORMULATIONS</span>
        <h1 style={{ marginBottom: 10, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          لیست علاقه‌مندی‌های شما
        </h1>
        <p style={{ maxWidth: "62ch", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>
          محصولاتی که برای بررسی یا خرید بعدی نشانه‌گذاری کرده‌اید در این صفحه در دسترس هستند.
        </p>
      </section>

      {savedProducts.length === 0 ? (
        <section className="dv-surface-card" style={{ textAlign: "center", padding: "40px 24px" }}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: 8, color: "var(--dv-plum-deep, #3D1F2D)" }}>
            هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید
          </h2>
          <p style={{ maxWidth: "50ch", margin: "0 auto 20px", fontSize: "0.9rem", color: "var(--dv-muted, #705649)" }}>
            با کلیک روی آیکون قلب در صفحه کاتالوگ یا صفحه هر محصول، فرمولاسیون‌های منتخب خود را اینجا ذخیره کنید.
          </p>
          <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12 }}>
            <Link href="/products" className="dv-pill-btn-primary">
              مشاهده کاتالوگ محصولات
            </Link>
            <Link href="/routines" className="dv-pill-btn-secondary">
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
              style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 12 }}
            >
              <div>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>{p.brand}</span>
                <h2 style={{ fontSize: "1.05rem", margin: "4px 0 8px", color: "var(--dv-plum-deep, #3D1F2D)" }}>
                  {p.title}
                </h2>
                <div style={{ fontWeight: 800, color: "var(--dv-plum, #5C2E42)", fontSize: "0.98rem" }}>
                  {formatPrice(p.price)}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link href={`/products/${p.slug}`} className="dv-pill-btn-primary" style={{ flex: 1 }}>
                  مشاهده محصول
                </Link>
                <button
                  type="button"
                  onClick={() => removeId(p.id)}
                  className="dv-pill-btn-secondary"
                  aria-label={`حذف ${p.title} از علاقه‌مندی‌ها`}
                >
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
