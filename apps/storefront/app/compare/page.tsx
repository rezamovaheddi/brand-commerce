"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCompare, type CompareProduct } from "../../components/CompareContext";
import { useCart } from "../../components/cart/CartProvider";
import { formatPriceMinor } from "../../lib/format";

export default function ComparePage() {
  const { products, removeProduct, clearCompare } = useCompare();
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
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 16 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">محصولات</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">مقایسه فرمولاسیون</span>
      </nav>

      {/* Header */}
      <div style={{ marginBottom: 32, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.82rem",
                fontWeight: 700,
                color: "var(--dv-action, #5C2E42)",
                backgroundColor: "var(--dv-rose-mist, #F6EFF2)",
                padding: "4px 12px",
                borderRadius: 9999,
                border: "1px solid var(--dv-dusty-rose, #C9A875)",
              }}
            >
              <svg aria-hidden="true" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                <path d="M7 21h10" />
                <path d="M12 3v18" />
                <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
              </svg>
              میز آزمایشگاهی درمالایت
            </span>
          </div>
          <h1 style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
            مقایسه فرمولاسیون‌ها و ترکیبات فعال
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", marginTop: 4 }}>
            بررسی تخصصی شواهد آزمایشگاهی، درصد مواد مؤثره و سازگاری با سد دفاعی پوست
          </p>
        </div>

        {activeProducts.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <label style={{ display: "inline-flex", alignItems: "center", minHeight: 44, gap: 8, fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)", cursor: "pointer" }}>
              <input
                id="highlight-diff-checkbox"
                type="checkbox"
                aria-label="برجسته‌سازی تفاوت‌ها"
                checked={highlightDiff}
                onChange={(e) => setHighlightDiff(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: "var(--dv-action, #5C2E42)", cursor: "pointer" }}
              />
              برجسته‌سازی تفاوت‌ها
            </label>

            <button
              type="button"
              onClick={clearCompare}
              style={{
                background: "var(--dv-surface, #F2EEE9)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                color: "var(--dv-ink-soft, #594F53)",
                borderRadius: 12,
                padding: "8px 16px",
                minHeight: 44,
                fontSize: "0.82rem",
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
            backgroundColor: "var(--dv-paper, #FFFFFF)",
            border: "2px dashed var(--dv-sand, #E8E2DC)",
            borderRadius: "var(--dv-radius-panel, 24px)",
            padding: "60px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            aria-hidden="true"
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              backgroundColor: "var(--dv-surface, #F2EEE9)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
              color: "var(--dv-action, #5C2E42)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg aria-hidden="true" width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
              <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
              <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
              <path d="M7 21h10" />
              <path d="M12 3v18" />
              <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
            </svg>
          </div>
          <h2 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
            هنوز محصولی را به لیست مقایسه اضافه نکرده‌اید
          </h2>
          <p style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", maxWidth: 460 }}>
            شما می‌توانید در کاتالوگ محصولات یا ویترین صفحه اصلی، روی دکمه «مقایسه» کلیک کنید تا ترکیبات فعال آن را در این جدول به صورت مقایسه‌ای مشاهده نمایید.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
            <Link
              href="/products"
              style={{
                padding: "10px 20px",
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
                borderRadius: "var(--dv-radius-sm, 12px)",
                backgroundColor: "var(--dv-paper, #FFFFFF)",
                color: "var(--dv-navy, #3D1F2D)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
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
        <>
          <style>{`
            .dv-compare-mobile { display: flex; flex-direction: column; gap: 16px; }
            .dv-compare-desktop { display: none; }
            @media (min-width: 768px) {
              .dv-compare-mobile { display: none; }
              .dv-compare-desktop { display: block; }
            }
          `}</style>

          {/* Mobile Card View */}
          <div className="dv-compare-mobile">
            {activeProducts.map((p) => (
              <div
                key={p.id}
                style={{
                  backgroundColor: "var(--dv-paper, #FFFFFF)",
                  borderRadius: "var(--dv-radius-panel, 24px)",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
                  padding: 18,
                  position: "relative",
                }}
              >
                <button
                  type="button"
                  onClick={() => removeProduct(p.id)}
                  aria-label={`حذف ${p.title} از مقایسه`}
                  style={{
                    position: "absolute",
                    top: 12,
                    left: 12,
                    background: "var(--dv-danger-bg, #FCEEEE)",
                    color: "var(--dv-danger, #9E3B3B)",
                    border: "1px solid rgba(158, 59, 59, 0.2)",
                    borderRadius: "50%",
                    width: 44,
                    height: 44,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg aria-hidden="true" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>

                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14, paddingLeft: 48 }}>
                  <div style={{ position: "relative", width: 72, height: 88, flexShrink: 0 }}>
                    <Image src={p.image} alt={p.title} fill sizes="80px" style={{ objectFit: "contain" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: "0.94rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", lineHeight: 1.4 }}>
                      {p.title}
                    </span>
                    <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }}>
                      {formatPriceMinor(p.priceMinor)}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))" }}>
                  {SPEC_ROWS.map((row) => {
                    const differing = isDiff(row.key as keyof CompareProduct);
                    const isRowHighlighted = highlightDiff && differing;
                    return (
                      <div
                        key={row.key}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 12,
                          padding: "10px 8px",
                          borderBottom: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
                          backgroundColor: isRowHighlighted ? "var(--dv-warning-bg, #FBF6EC)" : "transparent",
                          borderRight: isRowHighlighted ? "3px solid var(--dv-gold-rich, #C9A875)" : "none",
                        }}
                      >
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                          {row.label}
                        </span>
                        <span style={{ fontSize: "0.8rem", color: "var(--dv-ink-soft, #594F53)", textAlign: "left", fontWeight: row.key === "brand" ? 700 : 500 }}>
                          {p[row.key as keyof CompareProduct] || "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToCart(p)}
                  style={{
                    width: "100%",
                    minHeight: 44,
                    marginTop: 14,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 12,
                    backgroundColor: addedSku === p.sku ? "var(--dv-success, #2B5E4B)" : "var(--dv-action, #5C2E42)",
                    color: "var(--dv-paper, #FFFFFF)",
                    border: "none",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {addedSku === p.sku ? "اضافه شد" : "افزودن به سبد"}
                </button>
              </div>
            ))}
          </div>

          {/* Desktop Comparison Table */}
          <div
            className="dv-compare-desktop"
            style={{
              backgroundColor: "var(--dv-paper, #FFFFFF)",
              borderRadius: "var(--dv-radius-panel, 24px)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
              boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
              overflowX: "auto",
            }}
          >
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--dv-sand, #E8E2DC)" }}>
                <th
                  style={{
                    padding: "20px 18px",
                    textAlign: "right",
                    width: 200,
                    color: "var(--dv-muted, #705649)",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    backgroundColor: "var(--dv-paper, #FFFFFF)",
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
                      borderRight: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
                      verticalAlign: "top",
                      width: `calc((100% - 200px) / ${activeProducts.length})`,
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: "relative" }}>
                      <button
                        type="button"
                        onClick={() => removeProduct(p.id)}
                        aria-label={`حذف ${p.title} از مقایسه`}
                        style={{
                          position: "absolute",
                          top: -10,
                          left: -10,
                          background: "var(--dv-danger-bg, #FCEEEE)",
                          color: "var(--dv-danger, #9E3B3B)",
                          border: "1px solid rgba(158, 59, 59, 0.2)",
                          borderRadius: "50%",
                          width: 44,
                          height: 44,
                          fontSize: "0.78rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg aria-hidden="true" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6 6 18" />
                          <path d="m6 6 12 12" />
                        </svg>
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

                      <span style={{ fontSize: "0.88rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", lineHeight: 1.4, textAlign: "center" }}>
                        {p.title}
                      </span>

                      <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }}>
                        {formatPriceMinor(p.priceMinor)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(p)}
                        style={{
                          width: "100%",
                          minHeight: 44,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          padding: "8px 14px",
                          borderRadius: 12,
                          backgroundColor: addedSku === p.sku ? "var(--dv-success, #2B5E4B)" : "var(--dv-action, #5C2E42)",
                          color: "var(--dv-paper, #FFFFFF)",
                          border: "none",
                          fontSize: "0.82rem",
                          fontWeight: 700,
                          cursor: "pointer",
                          transition: "background var(--dv-duration-base, 180ms) var(--dv-ease, cubic-bezier(0.22, 1, 0.36, 1))",
                        }}
                      >
                        {addedSku === p.sku ? (
                          <>
                            <svg aria-hidden="true" width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                            اضافه شد
                          </>
                        ) : (
                          "افزودن به سبد"
                        )}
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
                      borderBottom: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
                      backgroundColor: isRowHighlighted ? "var(--dv-warning-bg, #FBF6EC)" : idx % 2 === 0 ? "#FFFFFF" : "var(--dv-paper, #FFFFFF)",
                      transition: "background-color 0.2s ease",
                    }}
                  >
                    <td
                      style={{
                        padding: "16px 18px",
                        fontWeight: 700,
                        fontSize: "0.84rem",
                        color: "var(--dv-navy, #3D1F2D)",
                        borderRight: isRowHighlighted ? "3px solid var(--dv-gold-rich, #C9A875)" : "none",
                      }}
                    >
                      {row.label}
                    </td>
                    {activeProducts.map((p) => (
                      <td
                        key={p.id}
                        style={{
                          padding: "16px 18px",
                          fontSize: "0.84rem",
                          color: "var(--dv-ink-soft, #594F53)",
                          lineHeight: 1.6,
                          textAlign: "center",
                          borderRight: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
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
        </>
      )}

      {/* Continuation Bar */}
      <section className="dv-editorial-cta" style={{ marginTop: 36 }} aria-label="ادامه مسیر انتخاب محصول">
        <div>
          <span className="dv-section-kicker">NEXT STEP IN YOUR ROUTINE</span>
          <h2>روتین سازگار با پوست خود را تکمیل کنید</h2>
          <p>پس از بررسی pH و مواد مؤثره، می‌توانید به کاتالوگ محصولات بازگردید یا در مجله علمی راهنمای ترکیب اکتیوها را مطالعه کنید.</p>
        </div>
        <div className="dv-inline-actions">
          <Link className="dv-primary-btn" href="/products">بازگشت به کاتالوگ محصولات</Link>
          <Link className="dv-outline-btn" href="/magazine">راهنمای ترکیبات در مجله</Link>
          <Link className="dv-outline-btn" href="/contact">مشاوره تخصصی</Link>
        </div>
      </section>
    </div>
  );
}
