"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product as ApiProduct } from "@bc/contracts";
import { useCart } from "./cart/CartProvider";
import { useCompare } from "./CompareContext";
import QuickViewModal, { type QuickViewProduct } from "./QuickViewModal";
import TiltCard3D from "./TiltCard3D";
import { recordViewedProduct } from "./RecentlyViewed";
import { getWishlist, toggleWishlistItem } from "../lib/customer-prefs";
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
  },
  {
    id: "sp-2",
    slug: "ethereal-fluid-sunscreen-spf50",
    sku: "DMV-SUN-50F",
    brand: "برند ویشی",
    title: "کرم ضد آفتاب فلوئید فاقد چربی مدال اس SPF50",
    image: "/images/catalog/isdin_fusion_water.jpeg",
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
  const [liveItems, setLiveItems] = useState<SpecialProduct[]>(SPECIAL_PRODUCTS);
  const [mounted, setMounted] = useState(false);
  const [imgFallbacks, setImgFallbacks] = useState<Record<string, string>>({});

  useEffect(() => {
    setMounted(true);
    const saved = getWishlist();
    const map: Record<string, boolean> = {};
    for (const w of saved) {
      map[w.sku] = true;
      map[w.slug] = true;
    }
    setWishlist(map);

    fetch("/backend/products?limit=20")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.items) || data.items.length === 0) return;
        const dbList = data.items as ApiProduct[];
        setLiveItems(
          SPECIAL_PRODUCTS.map((card) => {
            const normalizedSku = card.sku === "DMV-SUN-50F" ? "DMV-SUN-50" : card.sku;
            const normalizedSlug =
              card.slug === "ethereal-fluid-sunscreen-spf50"
                ? "ethereal-sunscreen-spf50"
                : card.slug === "ethereal-barrier-cream"
                  ? "ethereal-barrier-moisturizer"
                  : card.slug;
            const match = dbList.find(
              (p) =>
                p.slug === normalizedSlug ||
                p.slug === card.slug ||
                p.variants.some((v) => v.sku === normalizedSku || v.sku === card.sku),
            );
            if (!match) return card;
            const v =
              match.variants.find((vr) => vr.sku === normalizedSku || vr.sku === card.sku) ??
              match.variants[0];
            return {
              ...card,
              slug: match.slug,
              sku: v?.sku ?? normalizedSku,
              title: match.nameFa,
              priceMinor: v?.priceMinor ?? card.priceMinor,
              originalPriceMinor: match.compareAtPriceMinor ?? card.originalPriceMinor,
              volume: match.volumeLabel ?? v?.titleFa ?? card.volume,
              phLevel: match.phLevel ?? card.phLevel,
              description: match.descriptionFa ?? card.description,
            };
          }),
        );
      })
      .catch(() => null);
  }, []);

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

  const toggleWishlist = (product: SpecialProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlistItem({
      sku: product.sku,
      slug: product.slug,
      name: product.title,
      image: product.image,
      priceMinor: product.priceMinor,
      categoryName: product.categoryName,
    });
    setWishlist((prev) => ({
      ...prev,
      [product.id]: !prev[product.id] && !prev[product.sku],
      [product.sku]: !prev[product.sku],
    }));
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
        backgroundColor: "var(--dv-paper, #FFFFFF)",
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
              backgroundColor: "var(--dv-rose-mist, #F6EFF2)",
              color: "var(--dv-action, #5C2E42)",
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
              color: "var(--dv-navy, #3D1F2D)",
              marginBottom: 10,
              letterSpacing: 0,
            }}
          >
            پیشنهادات ویژه درمالایت
          </h2>
          <p
            style={{
              fontSize: "clamp(0.92rem, 1.1vw, 1.02rem)",
              color: "var(--dv-muted, #705649)",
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
          className="dv-offers-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "clamp(24px, 3vw, 36px)",
            marginBottom: "clamp(36px, 5vw, 52px)",
          }}
        >
          {liveItems.map((item) => {
            const isWished = Boolean(wishlist[item.id] || wishlist[item.sku] || wishlist[item.slug]);
            const isAdding = addingId === item.id;
            const inCompare = mounted && isInCompare(item.id);

            return (
              <TiltCard3D
                key={item.id}
                maxTilt={8}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 22,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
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
                      borderRadius: 14,
                      overflow: "hidden",
                      backgroundColor: "#FBF8F5",
                      marginBottom: 16,
                    }}
                  >
                    <Link href={`/products/${item.slug}`} onClick={() => handleCardClick(item)}>
                      <Image
                        src={imgFallbacks[item.id] || item.image || "/images/v6/product-cream.png"}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        style={{ objectFit: "contain", padding: 12 }}
                        onError={() =>
                          setImgFallbacks((prev) => ({
                            ...prev,
                            [item.id]: "/images/v6/product-cream.png",
                          }))
                        }
                      />
                    </Link>

                    {/* Action Toolbar on Top Right in RTL */}
                    <div style={{ position: "absolute", top: 10, right: 10, zIndex: 5, display: "flex", flexDirection: "column", gap: 6 }}>
                      {/* Special Badge */}
                      {item.isSpecial && (
                        <span
                          style={{
                            padding: "4px 10px",
                            borderRadius: 9999,
                            backgroundColor: "var(--dv-danger, #9E3B3B)",
                            color: "#FFFFFF",
                            fontSize: "0.72rem",
                            fontWeight: 800,
                            boxShadow: "0 4px 10px rgba(158, 59, 59, 0.25)",
                            textAlign: "center",
                          }}
                        >
                          ویژه
                        </span>
                      )}
                    </div>

                    {/* Top Left Floating Buttons (Quick View, Compare & Wishlist) */}
                    <div style={{ position: "absolute", top: 10, left: 10, zIndex: 5, display: "flex", alignItems: "center", gap: 6 }}>
                      {/* Quick View Button */}
                      <button
                        type="button"
                        className="dv-card-action-extra"
                        onClick={(e) => {
                          e.preventDefault();
                          setQuickViewProduct(item);
                        }}
                        aria-label="مشاهده سریع"
                        title="مشاهده سریع محصول"
                        style={{
                          width: 36,
                          height: 36,
                          minHeight: 36,
                          flexShrink: 0,
                          borderRadius: "50%",
                          background: "rgba(255, 255, 255, 0.94)",
                          backdropFilter: "blur(6px)",
                          border: "1px solid #E8E2DC",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: "#3D1F2D",
                          boxShadow: "0 2px 6px rgba(31, 26, 28, 0.06)",
                        }}
                      >
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>

                      {/* Compare Toggle Button */}
                      <button
                        type="button"
                        className="dv-card-action-extra"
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
                          width: 36,
                          height: 36,
                          minHeight: 36,
                          flexShrink: 0,
                          borderRadius: "50%",
                          background: inCompare ? "#5C2E42" : "rgba(255, 255, 255, 0.94)",
                          color: inCompare ? "#FFFFFF" : "#3D1F2D",
                          backdropFilter: "blur(6px)",
                          border: "1px solid #E8E2DC",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(31, 26, 28, 0.06)",
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                          <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
                          <path d="M7 21h10" />
                          <path d="M12 3v18" />
                          <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
                        </svg>
                      </button>

                      {/* Wishlist Button */}
                      <button
                        type="button"
                        onClick={(e) => toggleWishlist(item, e)}
                        aria-label="نشان کردن"
                        title={isWished ? "حذف از نشان‌شده‌ها" : "نشان کردن محصول"}
                        style={{
                          width: 36,
                          height: 36,
                          minHeight: 36,
                          flexShrink: 0,
                          borderRadius: "50%",
                          background: isWished ? "var(--dv-danger-bg, #FCEEEE)" : "rgba(255, 255, 255, 0.94)",
                          color: isWished ? "var(--dv-danger, #9E3B3B)" : "#3D1F2D",
                          backdropFilter: "blur(6px)",
                          border: "1px solid #E8E2DC",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          boxShadow: "0 2px 6px rgba(31, 26, 28, 0.06)",
                        }}
                      >
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill={isWished ? "var(--dv-danger, #9E3B3B)" : "none"}
                          stroke={isWished ? "var(--dv-danger, #9E3B3B)" : "currentColor"}
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Brand Tag */}
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: "var(--dv-action, #5C2E42)",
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
                      color: "var(--dv-navy, #3D1F2D)",
                      lineHeight: 1.45,
                      marginBottom: 10,
                      minHeight: "2.9rem",
                      textAlign: "right",
                      letterSpacing: 0,
                    }}
                  >
                    <Link href={`/products/${item.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
                      {item.title}
                    </Link>
                  </h3>

                  {/* Price Tag */}
                  <div style={{ textAlign: "right", marginBottom: 12 }}>
                    {item.originalPriceMinor && (
                      <span style={{ display: "block", fontSize: "0.74rem", color: "var(--dv-muted, #705649)", textDecoration: "line-through" }}>
                        {formatPriceMinor(item.originalPriceMinor)}
                      </span>
                    )}
                    <span style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }}>
                      {formatPriceMinor(item.priceMinor)}
                    </span>
                  </div>
                </div>

                {/* Bottom Action Bar */}
                <div
                  style={{
                    paddingTop: 14,
                    borderTop: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    disabled={isAdding}
                    style={{
                      width: "100%",
                      minHeight: 44,
                      padding: "10px 16px",
                      borderRadius: 14,
                      backgroundColor: isAdding ? "var(--dv-success, #2B5E4B)" : "var(--dv-action, #5C2E42)",
                      color: "#FFFFFF",
                      fontSize: "0.88rem",
                      fontWeight: 700,
                      border: "none",
                      cursor: isAdding ? "not-allowed" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      boxShadow: "0 4px 14px rgba(92, 46, 66, 0.25)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {isAdding ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>در حال ثبت سفارش...</span>
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                          <path d="M3 6h18" />
                          <path d="M16 10a4 4 0 0 1-8 0" />
                        </svg>
                        <span>افزودن به سبد خرید</span>
                      </>
                    )}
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
              minHeight: 44,
              padding: "12px 28px",
              borderRadius: 9999,
              border: "1.5px solid var(--dv-sand, #E8E2DC)",
              color: "var(--dv-navy, #3D1F2D)",
              fontWeight: 700,
              fontSize: "0.92rem",
              textDecoration: "none",
              backgroundColor: "#FFFFFF",
              boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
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
