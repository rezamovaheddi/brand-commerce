"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./cart/CartProvider";
import { useCompare } from "./CompareContext";
import QuickViewModal, { type QuickViewProduct } from "./QuickViewModal";
import TiltCard3D from "./TiltCard3D";
import { recordViewedProduct } from "./RecentlyViewed";
import { formatPriceMinor } from "../lib/format";

interface SpecialProduct {
  id: string;
  slug: string;
  sku: string;
  brand: string;
  title: string;
  image: string;
  priceMinor: number;
  originalPriceMinor?: number;
  categoryName: string;
  description: string;
  activeIngredients: string[];
  targetSkin: string;
  phLevel: string;
  volume: string;
  isSpecial?: boolean;
  hasWishlist?: boolean;
}

const SPECIAL_PRODUCTS: SpecialProduct[] = [
  {
    id: "sp-1",
    slug: "ethereal-hyaluronic-serum",
    sku: "DMV-SRM-30H",
    brand: "برند لاروش پوزی",
    title: "سرم آبرسان هیالورونیک اسید B5",
    image: "/images/product_serum_b5.png",
    priceMinor: 3_250_000,
    originalPriceMinor: 3_800_000,
    categoryName: "سرم‌های درمانی",
    description: "فرمولاسیون کنسانتره با جذب سلولی فوری برای شفاف‌سازی، احیای الاستیسیته و ترمیم عمیق سد دفاعی پوست.",
    activeIngredients: ["هیالورونیک اسید چندوزنی", "ویتامین B5 خالص", "مادکاسوساید"],
    targetSkin: "پوست دهیدراته و حساس",
    phLevel: "۵.۵",
    volume: "۳۰ میلی‌لیتر",
    hasWishlist: true,
  },
  {
    id: "sp-2",
    slug: "ethereal-fluid-sunscreen-spf50",
    sku: "DMV-SUN-50F",
    brand: "برند ویشی",
    title: "کرم ضد آفتاب فاقد چربی مدال اس SPF50",
    image: "/images/product_sunscreen.png",
    priceMinor: 2_890_000,
    originalPriceMinor: 3_400_000,
    categoryName: "ضد آفتاب",
    description: "محافظت طیف وسیع UVA/UVB بر پایه آب با فیلترهای معدنی بدون برجای گذاشتن رد سفیدی یا چربی.",
    activeIngredients: ["فیلتر نانومعدنی Mexoryl", "نیاسینامید", "ویتامین E"],
    targetSkin: "پوست مختلط و چرب",
    phLevel: "۶.۰",
    volume: "۵۰ میلی‌لیتر",
    isSpecial: true,
  },
  {
    id: "sp-3",
    slug: "ethereal-gentle-cleanser",
    sku: "DMV-CLN-150",
    brand: "برند بایودرما",
    title: "ژل و فوم شست‌وشوی صورت Sensibio",
    image: "/images/product_cleanser.png",
    priceMinor: 1_950_000,
    categoryName: "پاک‌کننده‌ها",
    description: "شوینده بدون صابون با کف ابریشمی که آلودگی‌ها را بدون سلب چربی بیولوژیک پوست کاملاً پاکسازی می‌کند.",
    activeIngredients: ["کمپلکس D.A.F", "کوکو گلوکوزید", "گلیسریل اولئات"],
    targetSkin: "پوست‌های فوق‌حساس و کم‌آب",
    phLevel: "۵.۵",
    volume: "۲۰۰ میلی‌لیتر",
  },
  {
    id: "sp-4",
    slug: "ethereal-barrier-cream",
    sku: "DMV-MST-50",
    brand: "برند اوردینری",
    title: "سرم لایه‌بردار و شفاف‌کننده AHA 30% + BHA 2%",
    image: "/images/product_aha_bha.png",
    priceMinor: 2_450_000,
    categoryName: "درمان لک و تیرگی",
    description: "پیلینگ ۱۰ دقیقه‌ای هفتگی برای اصلاح ناهماهنگی تن پوست، رفع تیرگی‌های قدیمی و تحریک بیوسنتز کلاژن.",
    activeIngredients: ["گلیکولیک اسید", "لاکتیک اسید", "سالیسیلیک اسید ۲٪"],
    targetSkin: "پوست‌های کدر و دارای لک",
    phLevel: "۳.۶",
    volume: "۳۰ میلی‌لیتر",
  },
];

export default function SpecialOffers() {
  const { add, openDrawer } = useCart();
  const { isInCompare, toggleCompare } = useCompare();
  const [addingId, setAddingId] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [quickViewProduct, setQuickViewProduct] = useState<QuickViewProduct | null>(null);

  const handleAddToCart = async (product: SpecialProduct) => {
    setAddingId(product.id);
    recordViewedProduct({
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      title: product.title,
      brand: product.brand,
      image: product.image,
      priceMinor: product.priceMinor,
      categoryName: product.categoryName,
    });
    try {
      await add(product.sku, 1);
      openDrawer();
    } catch {
      window.location.href = `/products/${product.slug}`;
    } finally {
      setTimeout(() => setAddingId(null), 500);
    }
  };

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCardClick = (product: SpecialProduct) => {
    recordViewedProduct({
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      title: product.title,
      brand: product.brand,
      image: product.image,
      priceMinor: product.priceMinor,
      categoryName: product.categoryName,
    });
  };

  return (
    <section
      className="dermalight-special-offers-section"
      style={{
        position: "relative",
        zIndex: 10,
        backgroundColor: "#FFFFFF",
        paddingBlock: "clamp(60px, 8vw, 96px)",
        width: "100%",
      }}
    >
      <div
        className="container"
        style={{
          maxWidth: "1440px",
          margin: "0 auto",
          padding: "0 clamp(20px, 4vw, 48px)",
          width: "100%",
        }}
      >
        {/* Section Header */}
        <div style={{ textAlign: "center", marginBottom: "clamp(36px, 5vw, 56px)" }}>
          <span
            style={{
              fontSize: "0.8rem",
              fontWeight: 800,
              padding: "4px 12px",
              borderRadius: 9999,
              backgroundColor: "#F3E8FF",
              color: "#763E75",
              display: "inline-block",
              marginBottom: 10,
            }}
          >
            انتخاب اول درماتولوژیست‌ها
          </span>
          <h2
            style={{
              fontSize: "clamp(1.7rem, 2.7vw, 2.3rem)",
              fontWeight: 800,
              color: "#1A2254",
              marginBottom: 10,
              letterSpacing: "-0.02em",
            }}
          >
            پیشنهادات ویژه درمالایت
          </h2>
          <p
            style={{
              fontSize: "clamp(0.92rem, 1.1vw, 1.02rem)",
              color: "#64748B",
              maxWidth: "680px",
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            محبوب‌ترین و موثرترین محصولات مراقبتی برگزیده توسط کاربران ما در ماه گذشته
          </p>
        </div>

        {/* 4 Product Cards Grid with TiltCard3D */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "clamp(24px, 3vw, 36px)",
            marginBottom: "clamp(36px, 5vw, 52px)",
          }}
        >
          {SPECIAL_PRODUCTS.map((item) => {
            const isWished = wishlist[item.id];
            const isAdding = addingId === item.id;
            const inCompare = isInCompare(item.id);

            return (
              <TiltCard3D
                key={item.id}
                maxTilt={8}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 26,
                  border: "1px solid rgba(226, 232, 240, 0.9)",
                  boxShadow: "0 10px 28px rgba(0, 0, 0, 0.04)",
                  padding: "16px 16px 20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  {/* Top Image Box */}
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: 240,
                      borderRadius: 20,
                      overflow: "hidden",
                      backgroundColor: "#F8FAFC",
                      marginBottom: 16,
                    }}
                  >
                    <Link href={`/products/${item.slug}`} onClick={() => handleCardClick(item)}>
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        style={{ objectFit: "contain", padding: 12 }}
                      />
                    </Link>

                    {/* Action Toolbar on Top Right in RTL */}
                    <div style={{ position: "absolute", top: 10, right: 10, zIndex: 5, display: "flex", flexDirection: "column", gap: 6 }}>
                      {/* Special Badge */}
                      {item.isSpecial && (
                        <span
                          style={{
                            padding: "3px 10px",
                            borderRadius: 9999,
                            backgroundColor: "#EF4444",
                            color: "#FFFFFF",
                            fontSize: "0.72rem",
                            fontWeight: 800,
                            boxShadow: "0 4px 10px rgba(239, 68, 68, 0.3)",
                            textAlign: "center",
                          }}
                        >
                          ویژه
                        </span>
                      )}
                    </div>

                    {/* Top Left Floating Buttons (Quick View & Compare) */}
                    <div style={{ position: "absolute", top: 10, left: 10, zIndex: 5, display: "flex", gap: 6 }}>
                      {/* Quick View Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setQuickViewProduct(item);
                        }}
                        aria-label="مشاهده سریع"
                        title="مشاهده سریع محصول"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: "rgba(255, 255, 255, 0.92)",
                          backdropFilter: "blur(6px)",
                          border: "1px solid #E2E8F0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: "#1A2254",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                        }}
                      >
                        👁️
                      </button>

                      {/* Compare Toggle Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          toggleCompare({
                            id: item.id,
                            slug: item.slug,
                            sku: item.sku,
                            title: item.title,
                            brand: item.brand,
                            image: item.image,
                            priceMinor: item.priceMinor,
                            categoryName: item.categoryName,
                            activeIngredients: item.activeIngredients.join(" + "),
                            targetSkin: item.targetSkin,
                            texture: item.description,
                            phLevel: item.phLevel,
                            volume: item.volume,
                          });
                        }}
                        aria-label="مقایسه"
                        title={inCompare ? "حذف از مقایسه" : "افزودن به مقایسه"}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: inCompare ? "#763E75" : "rgba(255, 255, 255, 0.92)",
                          color: inCompare ? "#FFFFFF" : "#1A2254",
                          backdropFilter: "blur(6px)",
                          border: "1px solid #E2E8F0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                        }}
                      >
                        ⚖️
                      </button>

                      {/* Wishlist Button */}
                      <button
                        type="button"
                        onClick={(e) => toggleWishlist(item.id, e)}
                        aria-label="نشان کردن"
                        title={isWished ? "حذف از نشان‌شده‌ها" : "نشان کردن محصول"}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          background: isWished ? "#FEE2E2" : "rgba(255, 255, 255, 0.92)",
                          color: isWished ? "#EF4444" : "#1A2254",
                          backdropFilter: "blur(6px)",
                          border: "1px solid #E2E8F0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
                        }}
                      >
                        {isWished ? "❤️" : "🤍"}
                      </button>
                    </div>
                  </div>

                  {/* Brand Tag */}
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "#763E75",
                      marginBottom: 4,
                      textAlign: "right",
                    }}
                  >
                    {item.brand}
                  </span>

                  {/* Product Title */}
                  <h3
                    style={{
                      fontSize: "1rem",
                      fontWeight: 800,
                      color: "#1A2254",
                      lineHeight: 1.45,
                      marginBottom: 10,
                      minHeight: "2.9rem",
                      textAlign: "right",
                    }}
                  >
                    <Link href={`/products/${item.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
                      {item.title}
                    </Link>
                  </h3>

                  {/* Price Tag */}
                  <div style={{ textAlign: "right", marginBottom: 12 }}>
                    {item.originalPriceMinor && (
                      <span style={{ display: "block", fontSize: "0.74rem", color: "#94A3B8", textDecoration: "line-through" }}>
                        {formatPriceMinor(item.originalPriceMinor)}
                      </span>
                    )}
                    <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "#763E75" }}>
                      {formatPriceMinor(item.priceMinor)}
                    </span>
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: 12,
                    borderTop: "1px solid #F1F5F9",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    aria-label={`افزودن ${item.title} به سبد`}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      backgroundColor: isAdding ? "#10B981" : "#F3E8FF",
                      color: isAdding ? "#FFFFFF" : "#763E75",
                      border: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      fontSize: "1.2rem",
                      fontWeight: 700,
                      transition: "all 0.2s ease",
                    }}
                  >
                    {isAdding ? "✓" : "+"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    style={{
                      background: "transparent",
                      border: "none",
                      fontSize: "0.92rem",
                      fontWeight: 800,
                      color: "#1A2254",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    {isAdding ? "در حال ثبت..." : "افزودن به سبد ✨"}
                  </button>
                </div>
              </TiltCard3D>
            );
          })}
        </div>

        {/* Bottom Catalog Link */}
        <div style={{ textAlign: "center" }}>
          <Link
            href="/products"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 28px",
              borderRadius: 14,
              border: "1.5px solid #E2E8F0",
              color: "#1A2254",
              fontWeight: 700,
              fontSize: "0.92rem",
              textDecoration: "none",
              backgroundColor: "#FFFFFF",
              boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
            }}
          >
            <span>مشاهده تمامی فرمولاسیون‌های درموکازمتیک</span>
            <span>←</span>
          </Link>
        </div>
      </div>

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
