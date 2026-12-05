"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, PackageCheck, Search, ShieldCheck, Sparkles, X } from "lucide-react";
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

      <section
        className="dv-editorial-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid var(--dv-sand, #E8E2DC)",
          borderRadius: 24,
          padding: "clamp(24px, 4vw, 40px)",
          marginBottom: 28,
        }}
      >
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
          <Sparkles size={14} color="#5C2E42" aria-hidden="true" />
          <span className="dv-editorial-kicker" style={{ margin: 0, color: "#5C2E42" }}>
            CURATED CLINICAL BRANDS
          </span>
        </div>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          برندهای منتخب درموکازمتیک درمالایت
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", marginBottom: 18, lineHeight: 1.8 }}>
          تمامی برندهای عرضه‌شده در درمالایت با ضمانت ۱۰۰٪ اصالت، کنترل دمایی زنجیره سرد و کد رهگیری رسمی TTAC تأمین
          می‌شوند.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 14,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ position: "relative", width: "min(440px, 100%)" }}>
            <label htmlFor="brands-search" className="dv-sr-only">
              جستجوی برند
            </label>
            <Search
              size={17}
              color="#705649"
              aria-hidden="true"
              style={{
                position: "absolute",
                right: 14,
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            />
            <input
              id="brands-search"
              type="search"
              className="dv-field-input"
              placeholder="نام برند را جستجو کنید (مثلاً: سراوه، لاروش پوزی، درمالایت)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                paddingRight: 40,
                paddingLeft: query ? 38 : 16,
                borderRadius: 9999,
                border: "1px solid var(--dv-sand, #E8E2DC)",
                background: "#FFFFFF",
              }}
            />
            {query && (
              <button
                type="button"
                aria-label="پاک کردن جستجو"
                onClick={() => setQuery("")}
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#705649",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 4,
                }}
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: "0.82rem",
              color: "#3D1F2D",
              fontWeight: 600,
              padding: "8px 14px",
              borderRadius: 9999,
              background: "rgba(255, 255, 255, 0.72)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
            }}
          >
            <ShieldCheck size={16} color="#5C2E42" aria-hidden="true" />
            <span>{formatFaNumber(brands.length)} برند تاییدشده</span>
          </div>
        </div>
      </section>

      <section aria-label="فهرست برندها">
        {brands.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              textAlign: "center",
              borderRadius: 24,
              background: "#FBF8F5",
              border: "1px solid var(--dv-sand, #E8E2DC)",
            }}
          >
            <p style={{ color: "var(--dv-muted, #705649)", marginBottom: 14 }}>
              برندی با عبارت «{query}» یافت نشد.
            </p>
            <button
              type="button"
              className="dv-pill-btn-secondary"
              onClick={() => setQuery("")}
            >
              نمایش همه برندها
            </button>
          </div>
        ) : (
          <div className="dv-resp-grid-3">
            {brands.map((b) => (
              <article
                key={b.nameFa}
                className="dv-surface-card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                  borderRadius: 24,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  background: "#FFFFFF",
                  padding: 24,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      paddingBottom: 12,
                      marginBottom: 14,
                      borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        fontSize: "0.75rem",
                        fontWeight: 800,
                        color: "var(--dv-plum, #5C2E42)",
                        background: "#FBF8F5",
                        border: "1px solid var(--dv-sand, #E8E2DC)",
                        padding: "4px 10px",
                        borderRadius: 9999,
                      }}
                    >
                      <ShieldCheck size={13} aria-hidden="true" />
                      {b.meta.badge}
                    </span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        color: "var(--dv-sage, #2B5E4B)",
                      }}
                    >
                      <PackageCheck size={14} aria-hidden="true" />
                      {formatFaNumber(b.count)} محصول فعال
                    </span>
                  </div>
                  <h2 style={{ fontSize: "1.22rem", marginBottom: 4, color: "var(--dv-plum-deep, #3D1F2D)" }}>
                    {b.nameFa}
                  </h2>
                  <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginBottom: 10 }}>
                    {b.meta.en} · {b.meta.origin}
                  </div>
                  <p style={{ fontSize: "0.88rem", color: "var(--dv-text-secondary, #594F53)", margin: 0, lineHeight: 1.75 }}>
                    {b.meta.focus}
                  </p>
                </div>
                <Link
                  href={`/products?q=${encodeURIComponent(b.nameFa)}`}
                  className="dv-pill-btn-secondary"
                  style={{
                    width: "100%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <span>مشاهده محصولات {b.nameFa}</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
