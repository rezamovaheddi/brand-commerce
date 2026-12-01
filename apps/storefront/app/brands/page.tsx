"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CATALOG_PRODUCTS } from "../../lib/catalogData";
import { formatFaNumber } from "../../lib/format";

const BRAND_META: Record<
  string,
  { en: string; origin: string; focus: string; badge: string }
> = {
  درمالایت: {
    en: "DERMALIGHT",
    origin: "کلین‌روم ISO 22716",
    focus: "سرم‌های تخصصی روشن‌کننده، ضدآفتاب فلوئید مات‌کننده و اکتیوهای بالینی.",
    badge: "برند اختصاصی",
  },
  "لاروش پوزی": {
    en: "La Roche-Posay",
    origin: "فرانسه · آب چشمه حرارتی",
    focus: "ضدآفتاب‌های طیف وسیع Mexoryl 400 و ترمیم‌کننده‌های میکروبیوم پوست حساس.",
    badge: "توصیه متخصصان پوست",
  },
  سراوه: {
    en: "CeraVe",
    origin: "آمریکا · فناوری MVE",
    focus: "بازسازی سد دفاعی پوست با ۳ سرامید ضروری و آبرسانی ۲۴ ساعته.",
    badge: "سد دفاعی پوست",
  },
  ایزدین: {
    en: "ISDIN",
    origin: "اسپانیا · فتودرماتولوژی",
    focus: "ضدآفتاب‌های فلوئید فوق‌سبک بر پایه آب بدون رد سفیدی و چربی.",
    badge: "محافظت UV",
  },
  بایودرما: {
    en: "Bioderma",
    origin: "فرانسه · اکوبیولوژی",
    focus: "محلول‌های میسلار ملایم و پاک‌کننده‌های غیرتحریک‌کننده ویژه پوست حساس.",
    badge: "پاکسازی ملایم",
  },
  اوردینری: {
    en: "The Ordinary",
    origin: "کانادا · فرمولاسیون بالینی",
    focus: "اکتیوهای تک‌جزئی شفاف مانند نیاسینامید ۱۰٪، زینک و اسیدهای لایه‌بردار.",
    badge: "اکتیوهای خالص",
  },
};

export default function BrandsPage() {
  const [query, setQuery] = useState("");

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of CATALOG_PRODUCTS) {
      counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
    }
    const q = query.trim().toLowerCase();
    return Array.from(counts.entries())
      .map(([nameFa, count]) => ({
        nameFa,
        count,
        meta: BRAND_META[nameFa] ?? {
          en: nameFa,
          origin: "تأییدیه اصالت TTAC",
          focus: "محصولات تخصصی مراقبت از پوست با ضمانت اصالت و زنجیره سرد.",
          badge: "اورجینال",
        },
      }))
      .filter(
        (b) =>
          !q ||
          b.nameFa.toLowerCase().includes(q) ||
          b.meta.en.toLowerCase().includes(q) ||
          b.meta.focus.toLowerCase().includes(q)
      )
      .sort((a, b) => b.count - a.count);
  }, [query]);

  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>برندهای درموکازمتیک</span>
      </nav>

      <section className="dv-editorial-hero">
        <span className="dv-editorial-kicker">CURATED CLINICAL BRANDS</span>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          برندهای منتخب درموکازمتیک درمالایت
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", marginBottom: 20 }}>
          تمامی برندهای عرضه‌شده در درمالایت با ضمانت ۱۰۰٪ اصالت، کنترل دمایی زنجیره سرد و کد رهگیری رسمی TTAC تأمین
          می‌شوند.
        </p>
        <div style={{ maxWidth: 440 }}>
          <label htmlFor="brands-search" className="dv-sr-only">
            جستجوی برند
          </label>
          <input
            id="brands-search"
            type="search"
            className="dv-field-input"
            placeholder="نام برند را جستجو کنید (مثلاً: سراوه، لاروش پوزی، درمالایت)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </section>

      <section aria-label="فهرست برندها">
        <div className="dv-resp-grid-3">
          {brands.map((b) => (
            <article
              key={b.nameFa}
              className="dv-surface-card"
              style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      color: "var(--dv-plum, #5C2E42)",
                      background: "var(--dv-whisper, #F6EFF2)",
                      padding: "4px 10px",
                      borderRadius: 9999,
                    }}
                  >
                    {b.meta.badge}
                  </span>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--dv-sage, #2B5E4B)" }}>
                    {formatFaNumber(b.count)} محصول فعال
                  </span>
                </div>
                <h2 style={{ fontSize: "1.22rem", marginBottom: 2, color: "var(--dv-plum-deep, #3D1F2D)" }}>
                  {b.nameFa}
                </h2>
                <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginBottom: 10 }}>
                  {b.meta.en} · {b.meta.origin}
                </div>
                <p style={{ fontSize: "0.88rem", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>
                  {b.meta.focus}
                </p>
              </div>
              <Link
                href={`/products?q=${encodeURIComponent(b.nameFa)}`}
                className="dv-pill-btn-secondary"
                style={{ width: "100%" }}
              >
                مشاهده محصولات {b.nameFa}
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
