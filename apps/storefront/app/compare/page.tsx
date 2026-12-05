"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Scale,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCompare, type CompareProduct } from "../../components/CompareContext";
import { useCart } from "../../components/cart/CartProvider";
import { formatPriceMinor } from "../../lib/format";

const SPEC_ROWS = [
  { label: "برند تولیدکننده", key: "brand" },
  { label: "دسته‌بندی بالینی", key: "categoryName" },
  { label: "مواد مؤثره کلیدی (Active INCI)", key: "activeIngredients" },
  { label: "نوع پوست هدف", key: "targetSkin" },
  { label: "بافت و فرمولاسیون", key: "texture" },
  { label: "سطح pH فیزیولوژیک", key: "phLevel" },
  { label: "حجم خالص", key: "volume" },
] as const;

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

  const isDiff = (key: keyof CompareProduct) => {
    if (activeProducts.length <= 1) return false;
    const firstVal = activeProducts[0]?.[key];
    return activeProducts.slice(1).some((p) => p[key] !== firstVal);
  };

  return (
    <div
      style={{
        padding: "clamp(24px, 5vw, 56px) 16px",
        maxWidth: 1280,
        margin: "0 auto",
      }}
      dir="rtl"
    >
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">محصولات</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">مقایسه فرمولاسیون</span>
      </nav>

      {/* Editorial Header */}
      <section
        style={{
          marginBottom: 28,
          padding: "clamp(20px, 3.5vw, 32px)",
          borderRadius: 24,
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.78rem",
                fontWeight: 700,
                color: "#5C2E42",
                backgroundColor: "#FFFFFF",
                padding: "5px 12px",
                borderRadius: 9999,
                border: "1px solid rgba(92, 46, 66, 0.16)",
              }}
            >
              <Scale size={14} strokeWidth={1.8} aria-hidden="true" />
              میز آزمایشگاهی درمالایت
            </span>
          </div>
          <h1
            style={{
              fontSize: "clamp(1.45rem, 3vw, 2.1rem)",
              fontWeight: 800,
              color: "#3D1F2D",
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            مقایسه فرمولاسیون‌ها و ترکیبات فعال
          </h1>
          <p
            style={{
              fontSize: "0.9rem",
              color: "#594F53",
              marginTop: 8,
              marginBottom: 0,
              lineHeight: 1.7,
            }}
          >
            بررسی تخصصی شواهد آزمایشگاهی، درصد مواد مؤثره و سازگاری با سد دفاعی پوست
          </p>
        </div>

        {activeProducts.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 44,
                gap: 8,
                padding: "0 14px",
                borderRadius: 14,
                backgroundColor: "#FFFFFF",
                border: "1px solid rgba(61, 31, 45, 0.12)",
                fontSize: "0.84rem",
                fontWeight: 700,
                color: "#3D1F2D",
                cursor: "pointer",
              }}
            >
              <input
                id="highlight-diff-checkbox"
                type="checkbox"
                aria-label="برجسته‌سازی تفاوت‌ها"
                checked={highlightDiff}
                onChange={(e) => setHighlightDiff(e.target.checked)}
                style={{ width: 17, height: 17, accentColor: "#5C2E42", cursor: "pointer" }}
              />
              برجسته‌سازی تفاوت‌ها
            </label>

            <button
              type="button"
              onClick={clearCompare}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#FFFFFF",
                border: "1px solid rgba(61, 31, 45, 0.14)",
                color: "#5C2E42",
                borderRadius: 14,
                padding: "8px 16px",
                minHeight: 44,
                fontSize: "0.83rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
              پاکسازی همه
            </button>
          </div>
        )}
      </section>

      {/* Empty State */}
      {activeProducts.length === 0 ? (
        <div
          style={{
            backgroundColor: "#FBF8F5",
            border: "1px solid rgba(61, 31, 45, 0.12)",
            borderRadius: 24,
            padding: "56px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            aria-hidden="true"
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              backgroundColor: "#F2EEE9",
              border: "1px solid rgba(92, 46, 66, 0.16)",
              color: "#5C2E42",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Scale size={28} strokeWidth={1.6} />
          </div>
          <h2 style={{ fontSize: "1.22rem", fontWeight: 800, color: "#3D1F2D", margin: 0 }}>
            هنوز محصولی را به لیست مقایسه اضافه نکرده‌اید
          </h2>
          <p style={{ fontSize: "0.9rem", color: "#594F53", maxWidth: 480, margin: 0, lineHeight: 1.75 }}>
            شما می‌توانید در کاتالوگ محصولات یا ویترین صفحه اصلی، روی دکمه «مقایسه» کلیک کنید تا ترکیبات فعال آن را در این جدول به صورت مقایسه‌ای مشاهده نمایید.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
            <Link
              href="/products"
              className="dv-pill-btn-primary"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                minHeight: 44,
              }}
            >
              ورود به کاتالوگ محصولات
              <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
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
              <article
                key={p.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 24,
                  border: "1px solid rgba(61, 31, 45, 0.1)",
                  boxShadow: "0 14px 34px rgba(61, 31, 45, 0.05)",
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
                    top: 14,
                    left: 14,
                    background: "#FBF8F5",
                    color: "#5C2E42",
                    border: "1px solid rgba(61, 31, 45, 0.12)",
                    borderRadius: "50%",
                    width: 40,
                    height: 40,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <X size={16} strokeWidth={1.8} aria-hidden="true" />
                </button>

                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16, paddingLeft: 48 }}>
                  <div
                    style={{
                      position: "relative",
                      width: 76,
                      height: 92,
                      flexShrink: 0,
                      borderRadius: 16,
                      backgroundColor: "#FBF8F5",
                      border: "1px solid rgba(61, 31, 45, 0.08)",
                      overflow: "hidden",
                    }}
                  >
                    <Image src={p.image} alt={p.title} fill sizes="80px" style={{ objectFit: "contain", padding: 6 }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: "0.96rem", fontWeight: 800, color: "#3D1F2D", lineHeight: 1.45 }}>
                      {p.title}
                    </span>
                    <span style={{ fontSize: "1rem", fontWeight: 800, color: "#5C2E42" }}>
                      {formatPriceMinor(p.priceMinor)}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid rgba(61, 31, 45, 0.08)" }}>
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
                          padding: "11px 10px",
                          borderBottom: "1px solid rgba(61, 31, 45, 0.08)",
                          backgroundColor: isRowHighlighted ? "#FBF6EC" : "transparent",
                          borderRight: isRowHighlighted ? "3px solid #C9A875" : "none",
                        }}
                      >
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#3D1F2D" }}>
                          {row.label}
                        </span>
                        <span
                          style={{
                            fontSize: "0.8rem",
                            color: "#594F53",
                            textAlign: "left",
                            fontWeight: row.key === "brand" ? 700 : 500,
                          }}
                        >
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
                    marginTop: 16,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "10px 16px",
                    borderRadius: 9999,
                    backgroundColor: addedSku === p.sku ? "#2B5E4B" : "#5C2E42",
                    color: "#FFFFFF",
                    border: "none",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {addedSku === p.sku ? (
                    <>
                      <Check size={16} strokeWidth={2} aria-hidden="true" />
                      اضافه شد
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} strokeWidth={1.8} aria-hidden="true" />
                      افزودن به سبد
                    </>
                  )}
                </button>
              </article>
            ))}
          </div>

          {/* Desktop Comparison Table */}
          <div
            className="dv-compare-desktop"
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              border: "1px solid rgba(61, 31, 45, 0.1)",
              boxShadow: "0 16px 40px rgba(61, 31, 45, 0.05)",
              overflowX: "auto",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(61, 31, 45, 0.1)" }}>
                  <th
                    style={{
                      padding: "22px 20px",
                      textAlign: "right",
                      width: 210,
                      color: "#5C2E42",
                      fontSize: "0.85rem",
                      fontWeight: 800,
                      backgroundColor: "#FBF8F5",
                    }}
                  >
                    مشخصه بالینی
                  </th>
                  {activeProducts.map((p) => (
                    <th
                      key={p.id}
                      style={{
                        padding: "22px 20px",
                        textAlign: "center",
                        borderRight: "1px solid rgba(61, 31, 45, 0.08)",
                        verticalAlign: "top",
                        width: `calc((100% - 210px) / ${activeProducts.length})`,
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, position: "relative" }}>
                        <button
                          type="button"
                          onClick={() => removeProduct(p.id)}
                          aria-label={`حذف ${p.title} از مقایسه`}
                          style={{
                            position: "absolute",
                            top: -8,
                            left: -8,
                            background: "#FBF8F5",
                            color: "#5C2E42",
                            border: "1px solid rgba(61, 31, 45, 0.12)",
                            borderRadius: "50%",
                            width: 38,
                            height: 38,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <X size={15} strokeWidth={1.8} aria-hidden="true" />
                        </button>

                        <div
                          style={{
                            position: "relative",
                            width: 96,
                            height: 112,
                            borderRadius: 18,
                            backgroundColor: "#FBF8F5",
                            border: "1px solid rgba(61, 31, 45, 0.08)",
                            overflow: "hidden",
                          }}
                        >
                          <Image
                            src={p.image}
                            alt={p.title}
                            fill
                            sizes="100px"
                            style={{ objectFit: "contain", padding: 8 }}
                          />
                        </div>

                        <span style={{ fontSize: "0.9rem", fontWeight: 800, color: "#3D1F2D", lineHeight: 1.45, textAlign: "center" }}>
                          {p.title}
                        </span>

                        <span style={{ fontSize: "1rem", fontWeight: 800, color: "#5C2E42" }}>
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
                            gap: 8,
                            padding: "8px 14px",
                            borderRadius: 9999,
                            backgroundColor: addedSku === p.sku ? "#2B5E4B" : "#5C2E42",
                            color: "#FFFFFF",
                            border: "none",
                            fontSize: "0.83rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            transition: "background 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                          }}
                        >
                          {addedSku === p.sku ? (
                            <>
                              <Check size={15} strokeWidth={2} aria-hidden="true" />
                              اضافه شد
                            </>
                          ) : (
                            <>
                              <ShoppingBag size={15} strokeWidth={1.8} aria-hidden="true" />
                              افزودن به سبد
                            </>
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
                        borderBottom: "1px solid rgba(61, 31, 45, 0.08)",
                        backgroundColor: isRowHighlighted
                          ? "#FBF6EC"
                          : idx % 2 === 0
                            ? "#FFFFFF"
                            : "#FBF8F5",
                        transition: "background-color 0.2s ease",
                      }}
                    >
                      <td
                        style={{
                          padding: "16px 20px",
                          fontWeight: 700,
                          fontSize: "0.84rem",
                          color: "#3D1F2D",
                          borderRight: isRowHighlighted ? "3px solid #C9A875" : "none",
                        }}
                      >
                        {row.label}
                      </td>
                      {activeProducts.map((p) => (
                        <td
                          key={p.id}
                          style={{
                            padding: "16px 20px",
                            fontSize: "0.84rem",
                            color: "#594F53",
                            lineHeight: 1.65,
                            textAlign: "center",
                            borderRight: "1px solid rgba(61, 31, 45, 0.08)",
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
      <section
        className="dv-editorial-cta"
        style={{
          marginTop: 32,
          borderRadius: 24,
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
        }}
        aria-label="ادامه مسیر انتخاب محصول"
      >
        <div>
          <span className="dv-section-kicker" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Sparkles size={13} strokeWidth={1.8} aria-hidden="true" />
            NEXT STEP IN YOUR ROUTINE
          </span>
          <h2 style={{ color: "#3D1F2D" }}>روتین سازگار با پوست خود را تکمیل کنید</h2>
          <p style={{ color: "#594F53" }}>
            پس از بررسی pH و مواد مؤثره، می‌توانید به کاتالوگ محصولات بازگردید یا در مجله علمی راهنمای ترکیب اکتیوها را مطالعه کنید.
          </p>
        </div>
        <div className="dv-inline-actions">
          <Link className="dv-primary-btn" href="/products">
            بازگشت به کاتالوگ محصولات
          </Link>
          <Link className="dv-outline-btn" href="/magazine">
            راهنمای ترکیبات در مجله
          </Link>
          <Link className="dv-outline-btn" href="/contact">
            مشاوره تخصصی
          </Link>
        </div>
      </section>
    </div>
  );
}
