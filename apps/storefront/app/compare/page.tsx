"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCompare, type CompareProduct } from "../../components/CompareContext";
import { useCart } from "../../components/cart/CartProvider";
import { formatPriceMinor } from "../../lib/format";

const SAMPLE_PRODUCTS: CompareProduct[] = [
  {
    id: "sp-1",
    slug: "ethereal-hyaluronic-serum",
    sku: "DMV-SRM-30H",
    brand: "لاروش پوزای",
    title: "سرم آبرسان هیالورونیک اسید B5",
    image: "/images/product_serum_b5.png",
    priceMinor: 3_250_000,
    categoryName: "سرم‌های درمانی",
    activeIngredients: "هیالورونیک اسید چندوزنی ۲٪ + ویتامین B5 (پانتنول) + مادکاسوساید",
    targetSkin: "پوست‌های کم‌آب، حساس و مستعد قرمزی",
    texture: "سرم ژلی سبک با جذب فوری و بدون حس چسبندگی",
    phLevel: "۵.۵ (کاملاً خنثی و سازگار با سد بیولوژیک)",
    volume: "۳۰ میلی‌لیتر",
  },
  {
    id: "sp-2",
    slug: "ethereal-fluid-sunscreen-spf50",
    sku: "DMV-SUN-50F",
    brand: "ایزدین",
    title: "ضد آفتاب فیوژن واتر مجیک SPF50 فاقد چربی",
    image: "/images/catalog/isdin_fusion_water.jpeg",
    priceMinor: 2_890_000,
    categoryName: "ضد آفتاب",
    activeIngredients: "فیلترهای نانومعدنی Mexoryl XL + نیاسینامید + ویتامین E + آب معدنی ویشی",
    targetSkin: "پوست مختلط تا چرب و مستعد آکنه",
    texture: "فلوئید بی‌وزن مات با جذب زیر ۳ ثانیه",
    phLevel: "۶.۰ (تنظیم‌کننده ترشح سبوم)",
    volume: "۵۰ میلی‌لیتر",
    hasSpf: true,
  },
  {
    id: "sp-3",
    slug: "ethereal-gentle-cleanser",
    sku: "DMV-CLN-150",
    brand: "بایودرما",
    title: "ژل و فوم شست‌وشوی ملایم Sensibio",
    image: "/images/product_cleanser.png",
    priceMinor: 1_950_000,
    categoryName: "پاک‌کننده‌ها",
    activeIngredients: "کمپلکس D.A.F + کوکو گلوکوزید + گلیسریل اولئات (فاقد صابون و سولفات)",
    targetSkin: "انواع پوست به‌ویژه پوست‌های فوق‌حساس و دارای روزاسه",
    texture: "کف مخملی نرم و اکسیژن‌رسان",
    phLevel: "۵.۵ (تطابق کامل با بافت اپیدرم)",
    volume: "۲۰۰ میلی‌لیتر",
  },
  {
    id: "sp-4",
    slug: "ethereal-barrier-cream",
    sku: "DMV-MST-50",
    brand: "اوردینری",
    title: "سرم لایه‌بردار و شفاف‌کننده AHA 30% + BHA 2%",
    image: "/images/product_aha_bha.png",
    priceMinor: 2_450_000,
    categoryName: "درمان لک و تیرگی",
    activeIngredients: "اسید گلیکولیک + اسید لاکتیک + اسید سالیسیلیک ۲٪ + عصاره فلفل تاسمانی",
    targetSkin: "پوست‌های کدر، دارای جای جوش و لک‌های مقاوم",
    texture: "محلول غلیظ قرمز رنگ با شست‌وشوی ۱۰ دقیقه‌ای",
    phLevel: "۳.۶ (بهینه‌شده برای اثربخشی بدون سوختگی شیمیایی)",
    volume: "۳۰ میلی‌لیتر",
  },
];

export default function ComparePage() {
  const { products, removeProduct, clearCompare, addProduct } = useCompare();
  const { add, openDrawer } = useCart();
  const [highlightDiff, setHighlightDiff] = useState(false);
  const [addedSku, setAddedSku] = useState<string | null>(null);

  const activeProducts = products.length > 0 ? products : [];

  const handleAddToCart = async (product: CompareProduct) => {
    try {
      await add(product.sku, 1);
      setAddedSku(product.sku);
      setTimeout(() => setAddedSku(null), 1800);
      openDrawer();
    } catch {
      // fallback
    }
  };

  const handleLoadSample = () => {
    clearCompare();
    SAMPLE_PRODUCTS.forEach((p) => addProduct(p));
  };

  const SPEC_ROWS = [
    { label: "برند تولیدکننده", key: "brand" },
    { label: "دسته‌بندی بالینی", key: "categoryName" },
    { label: "مواد مؤثره کلیدی (Active INCI)", key: "activeIngredients" },
    { label: "نوع پوست هدف", key: "targetSkin" },
    { label: "بافت و فرمولاسیون", key: "texture" },
    { label: "سطح pH فیزیولوژیک", key: "phLevel" },
    { label: "حجم خالص", key: "volume" },
  ] as const;

  const isDiff = (key: keyof CompareProduct) => {
    if (activeProducts.length <= 1) return false;
    const firstVal = activeProducts[0]?.[key];
    return activeProducts.slice(1).some((p) => p[key] !== firstVal);
  };

  return (
    <div style={{ padding: "clamp(24px, 5vw, 60px) 16px", maxWidth: 1280, margin: "0 auto" }} dir="rtl">
      {/* Header */}
      <div style={{ marginBottom: 32, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: "1.2rem" }}>⚖️</span>
            <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-action, #7A4B60)", backgroundColor: "rgba(122, 75, 96, 0.08)", padding: "3px 10px", borderRadius: 9999, border: "1px solid rgba(122, 75, 96, 0.15)" }}>
              میز آزمایشگاهی درمالایت
            </span>
          </div>
          <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)", fontWeight: 800, color: "var(--dv-navy, #172343)" }}>
            مقایسه فرمولاسیون‌ها و ترکیبات فعال
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", marginTop: 4 }}>
            بررسی تخصصی شواهد آزمایشگاهی، درصد مواد مؤثره و سازگاری با سد دفاعی پوست
          </p>
        </div>

        {activeProducts.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #172343)", cursor: "pointer" }}>
              <input
                id="highlight-diff-checkbox"
                type="checkbox"
                aria-label="برجسته‌سازی تفاوت‌ها"
                checked={highlightDiff}
                onChange={(e) => setHighlightDiff(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: "var(--dv-action, #7A4B60)", cursor: "pointer" }}
              />
              برجسته‌سازی تفاوت‌ها
            </label>

            <button
              type="button"
              onClick={clearCompare}
              style={{
                background: "#F1F5F9",
                border: "1px solid #E2E8F0",
                color: "#64748B",
                borderRadius: 10,
                padding: "8px 14px",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              پاکسازی همه
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {activeProducts.length === 0 ? (
        <div
          style={{
            backgroundColor: "#FFFFFF",
            border: "2px dashed #CBD5E1",
            borderRadius: 24,
            padding: "60px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ fontSize: "3rem" }}>⚖️</div>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
            هنوز محصولی را به لیست مقایسه اضافه نکرده‌اید
          </h2>
          <p style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", maxWidth: 460 }}>
            شما می‌توانید در کاتالوگ محصولات یا ویترین صفحه اصلی، روی دکمه «مقایسه» کلیک کنید تا ترکیبات فعال آن را در این جدول به صورت مقایسه‌ای مشاهده نمایید.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
            <button
              type="button"
              onClick={handleLoadSample}
              style={{
                padding: "10px 20px",
                borderRadius: 12,
                backgroundColor: "var(--dv-action, #7A4B60)",
                color: "#FFFFFF",
                border: "none",
                fontWeight: 700,
                fontSize: "0.88rem",
                cursor: "pointer",
              }}
            >
              بارگذاری ۴ محصول نمونه برای مقایسه ✨
            </button>
            <Link
              href="/products"
              style={{
                padding: "10px 20px",
                borderRadius: 12,
                backgroundColor: "var(--dv-paper, #FAF7F3)",
                color: "var(--dv-navy, #172343)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                fontWeight: 700,
                fontSize: "0.88rem",
                textDecoration: "none",
              }}
            >
              ورود به کاتالوگ محصولات ←
            </Link>
          </div>
        </div>
      ) : (
        /* Comparison Table */
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 24,
            border: "1px solid #E2E8F0",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.04)",
            overflowX: "auto",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #F1F5F9" }}>
                <th
                  style={{
                    padding: "20px 16px",
                    textAlign: "right",
                    width: 200,
                    color: "#64748B",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    backgroundColor: "#F8FAFC",
                  }}
                >
                  مشخصه بالینی
                </th>
                {activeProducts.map((p) => (
                  <th
                    key={p.id}
                    style={{
                      padding: 20,
                      textAlign: "center",
                      borderRight: "1px solid #F1F5F9",
                      verticalAlign: "top",
                      width: `calc((100% - 200px) / ${activeProducts.length})`,
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: "relative" }}>
                      <button
                        type="button"
                        onClick={() => removeProduct(p.id)}
                        aria-label="حذف"
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          background: "#FEE2E2",
                          color: "#EF4444",
                          border: "none",
                          borderRadius: "50%",
                          width: 24,
                          height: 24,
                          fontSize: "0.75rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        ✕
                      </button>

                      <div style={{ position: "relative", width: 90, height: 110 }}>
                        <Image
                          src={p.image}
                          alt={p.title}
                          fill
                          sizes="100px"
                          style={{ objectFit: "contain" }}
                        />
                      </div>

                      <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--dv-navy, #172343)", lineHeight: 1.4, textAlign: "center" }}>
                        {p.title}
                      </span>

                      <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--dv-action, #7A4B60)" }}>
                        {formatPriceMinor(p.priceMinor)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(p)}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: 10,
                          backgroundColor: addedSku === p.sku ? "#10B981" : "var(--dv-action, #7A4B60)",
                          color: "#FFFFFF",
                          border: "none",
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          transition: "background 0.2s ease",
                        }}
                      >
                        {addedSku === p.sku ? "اضافه شد ✓" : "افزودن به سبد"}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SPEC_ROWS.map((row, idx) => {
                const differing = isDiff(row.key as keyof CompareProduct);
                const isRowHighlighted = highlightDiff && differing;
                return (
                  <tr
                    key={row.key}
                    style={{
                      borderBottom: "1px solid rgba(226, 214, 203, 0.6)",
                      backgroundColor: isRowHighlighted ? "#FEF3C7" : idx % 2 === 0 ? "#FFFFFF" : "#FAF7F3",
                      transition: "background-color 0.2s ease",
                    }}
                  >
                    <td
                      style={{
                        padding: "16px 18px",
                        fontWeight: 700,
                        fontSize: "0.82rem",
                        color: "var(--dv-navy, #172343)",
                        borderRight: isRowHighlighted ? "3px solid #D97706" : "none",
                      }}
                    >
                      {row.label}
                    </td>
                    {activeProducts.map((p) => (
                      <td
                        key={p.id}
                        style={{
                          padding: "16px 18px",
                          fontSize: "0.82rem",
                          color: "#334155",
                          lineHeight: 1.6,
                          textAlign: "center",
                          borderRight: "1px solid #F1F5F9",
                          fontWeight: row.key === "brand" ? 700 : 500,
                        }}
                      >
                        {p[row.key as keyof CompareProduct] || "—"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
