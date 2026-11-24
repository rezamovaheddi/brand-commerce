"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useCart } from "./cart/CartProvider";
import { formatPriceMinor } from "../lib/format";

interface BundleItem {
  step: string;
  sku: string;
  title: string;
  brand: string;
  image: string;
  priceMinor: number;
}

const BUNDLE_ITEMS: BundleItem[] = [
  {
    step: "مرحله ۱: پاکسازی ملایم",
    sku: "DMV-CLN-150",
    title: "ژل و فوم شست‌وشوی Sensibio",
    brand: "بایودرما",
    image: "/images/product_cleanser.png",
    priceMinor: 1_950_000,
  },
  {
    step: "مرحله ۲: آبرسانی سلولی",
    sku: "DMV-SRM-30H",
    title: "سرم هیالورونیک اسید B5",
    brand: "لاروش پوزای",
    image: "/images/product_serum_b5.png",
    priceMinor: 3_250_000,
  },
  {
    step: "مرحله ۳: محافظت UV",
    sku: "DMV-SUN-50F",
    title: "ضد آفتاب فلوئید مدال اس",
    brand: "ویشی",
    image: "/images/product_sunscreen.png",
    priceMinor: 2_890_000,
  },
];

export default function RoutineBundleCard() {
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const { add, openDrawer } = useCart();

  const totalRawPrice = BUNDLE_ITEMS.reduce((sum, it) => sum + it.priceMinor, 0); // 8,090,000 IRR
  const discountRate = 0.15; // 15% discount
  const bundlePrice = Math.round(totalRawPrice * (1 - discountRate)); // ~6,876,500 IRR

  const handleAddBundle = async () => {
    setIsAdding(true);
    try {
      for (const item of BUNDLE_ITEMS) {
        await add(item.sku, 1);
      }
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
      openDrawer();
    } catch {
      // fallback
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <section
      aria-label="پکیج روتین درمانی بالینی"
      style={{
        width: "100%",
        padding: "clamp(32px, 5vw, 60px) 16px",
        backgroundColor: "#FFFFFF",
      }}
      dir="rtl"
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          background: "linear-gradient(135deg, #FAF5FF 0%, #F1F5F9 100%)",
          borderRadius: 28,
          border: "1px solid #E9D5FF",
          padding: "clamp(24px, 4vw, 40px)",
          boxShadow: "0 10px 30px rgba(118, 62, 117, 0.06)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 24 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: "1.1rem" }}>✨</span>
              <span style={{ fontSize: "0.76rem", fontWeight: 800, color: "#763E75", backgroundColor: "#FFFFFF", border: "1px solid #E9D5FF", padding: "3px 10px", borderRadius: 9999 }}>
                هم‌افزایی بالینی فرمولاسیون‌ها
              </span>
            </div>
            <h2 style={{ fontSize: "clamp(1.2rem, 2.4vw, 1.65rem)", fontWeight: 800, color: "#1A2254" }}>
              روتین سه مرحله‌ای ترمیم و محافظت سد دفاعی پوست
            </h2>
            <p style={{ fontSize: "0.85rem", color: "#64748B", marginTop: 4 }}>
              ترکیب استاندارد توصیه شده توسط درماتولوژیست‌ها برای نوسازی بافت اپیدرم با ۱۵٪ تخفیف کلینیکی
            </p>
          </div>

          <div style={{ textAlign: "left" }}>
            <span style={{ display: "block", fontSize: "0.78rem", color: "#94A3B8", textDecoration: "line-through" }}>
              مجموع جداگانه: {formatPriceMinor(totalRawPrice)}
            </span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: "1.3rem", fontWeight: 800, color: "#763E75" }}>
                {formatPriceMinor(bundlePrice)}
              </span>
              <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#10B981", backgroundColor: "#D1FAE5", padding: "2px 8px", borderRadius: 6 }}>
                ۱۵٪ تخفیف پکیج
              </span>
            </div>
          </div>
        </div>

        {/* 3 Step Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          {BUNDLE_ITEMS.map((item) => (
            <div
              key={item.sku}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 20,
                border: "1px solid #E2E8F0",
                padding: 16,
                display: "flex",
                alignItems: "center",
                gap: 14,
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ position: "relative", width: 64, height: 74, flexShrink: 0 }}>
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="70px"
                  style={{ objectFit: "contain" }}
                />
              </div>

              <div style={{ flex: 1 }}>
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#763E75", display: "block", marginBottom: 2 }}>
                  {item.step}
                </span>
                <span style={{ fontSize: "0.72rem", color: "#64748B", display: "block" }}>
                  {item.brand}
                </span>
                <h3 style={{ fontSize: "0.84rem", fontWeight: 700, color: "#1A2254", lineHeight: 1.4, margin: "2px 0 4px" }}>
                  {item.title}
                </h3>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "#475569" }}>
                  {formatPriceMinor(item.priceMinor)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Add All Button */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={handleAddBundle}
            disabled={isAdding}
            style={{
              padding: "12px 28px",
              borderRadius: 14,
              background: isAdded ? "#10B981" : "linear-gradient(135deg, #763E75 0%, #1A2254 100%)",
              color: "#FFFFFF",
              border: "none",
              fontSize: "0.92rem",
              fontWeight: 700,
              cursor: isAdding ? "not-allowed" : "pointer",
              boxShadow: "0 8px 24px rgba(118, 62, 117, 0.3)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              transition: "all 0.2s ease",
            }}
          >
            {isAdded ? "پکیج کامل به سبد خرید اضافه شد ✓" : "خرید پکیج ۳ مرحله‌ای با تخفیف ویژه ✨"}
          </button>
        </div>
      </div>
    </section>
  );
}
