"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import type { Product as ApiProduct } from "@bc/contracts";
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
    title: "فوم شست‌وشوی ملایم درمالایت",
    brand: "درمالایت",
    image: "/images/product_cleanser.png",
    priceMinor: 1_890_000,
  },
  {
    step: "مرحله ۲: آبرسانی سلولی",
    sku: "DMV-SRM-30H",
    title: "سرم هیالورونیک اسید درمالایت",
    brand: "درمالایت",
    image: "/images/product_serum_b5.png",
    priceMinor: 3_450_000,
  },
  {
    step: "مرحله ۳: محافظت UV",
    sku: "DMV-SUN-50",
    title: "فلوئید ضدآفتاب SPF50 درمالایت",
    brand: "درمالایت",
    image: "/images/catalog/laroche_anthelios.jpeg",
    priceMinor: 3_650_000,
  },
];

function SparkleIcon({ color = "currentColor", size = 16 }: { color?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}

export default function RoutineBundleCard() {
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [items, setItems] = useState<BundleItem[]>(BUNDLE_ITEMS);
  const { add, openDrawer } = useCart();

  useEffect(() => {
    fetch("/backend/products?limit=20")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.items) || data.items.length === 0) return;
        const dbList = data.items as ApiProduct[];
        setItems(
          BUNDLE_ITEMS.map((item) => {
            const match = dbList.find((p) => p.variants.some((v) => v.sku === item.sku));
            if (!match) return item;
            const v = match.variants.find((vr) => vr.sku === item.sku) ?? match.variants[0];
            return {
              ...item,
              title: match.nameFa,
              priceMinor: v?.priceMinor ?? item.priceMinor,
            };
          }),
        );
      })
      .catch(() => null);
  }, []);

  const totalRawPrice = items.reduce((sum, it) => sum + it.priceMinor, 0);
  const discountRate = 0.15; // 15% discount
  const bundlePrice = Math.round(totalRawPrice * (1 - discountRate));

  const handleAddBundle = async () => {
    setIsAdding(true);
    try {
      for (const item of items) {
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
          background: "linear-gradient(135deg, var(--dv-paper, #FAF7F3) 0%, var(--dv-canvas, #F7F0E9) 50%, var(--dv-surface, #EFE5DE) 100%)",
          borderRadius: 28,
          border: "1.5px solid var(--dv-sand, #D8C8BC)",
          padding: "clamp(24px, 4vw, 40px)",
          boxShadow: "0 12px 36px rgba(73, 46, 34, 0.05)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 24 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 9999,
                  backgroundColor: "var(--dv-rose-mist, #F2DDE6)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <SparkleIcon color="var(--dv-action, #7A4B60)" size={16} />
              </span>
              <span style={{ fontSize: "0.76rem", fontWeight: 800, color: "var(--dv-action, #7A4B60)", backgroundColor: "#FFFFFF", border: "1px solid var(--dv-sand, #D8C8BC)", padding: "3px 10px", borderRadius: 9999 }}>
                هم‌افزایی بالینی فرمولاسیون‌ها
              </span>
            </div>
            <h2 style={{ fontSize: "clamp(1.2rem, 2.4vw, 1.65rem)", fontWeight: 800, color: "var(--dv-navy, #172343)", letterSpacing: 0 }}>
              روتین سه مرحله‌ای ترمیم و محافظت سد دفاعی پوست
            </h2>
            <p style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", marginTop: 4 }}>
              ترکیب استاندارد توصیه شده توسط درماتولوژیست‌ها برای نوسازی بافت اپیدرم با ۱۵٪ تخفیف کلینیکی
            </p>
          </div>

          <div style={{ textAlign: "left" }}>
            <span style={{ display: "block", fontSize: "0.78rem", color: "var(--dv-muted, #705649)", textDecoration: "line-through" }}>
              مجموع جداگانه: {formatPriceMinor(totalRawPrice)}
            </span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--dv-action, #7A4B60)" }}>
                {formatPriceMinor(bundlePrice)}
              </span>
              <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--dv-success, #276749)", backgroundColor: "var(--dv-success-bg, #EFF8F3)", padding: "2px 8px", borderRadius: 6 }}>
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
          {items.map((item) => (
            <div
              key={item.sku}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 20,
                border: "1px solid var(--dv-sand, #D8C8BC)",
                padding: 16,
                display: "flex",
                alignItems: "center",
                gap: 14,
                boxShadow: "0 2px 8px rgba(35, 26, 21, 0.03)",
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
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "var(--dv-action, #7A4B60)", display: "block", marginBottom: 2 }}>
                  {item.step}
                </span>
                <span style={{ fontSize: "0.72rem", color: "var(--dv-muted, #705649)", display: "block" }}>
                  {item.brand}
                </span>
                <h3 style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #172343)", lineHeight: 1.4, margin: "2px 0 4px", letterSpacing: 0 }}>
                  {item.title}
                </h3>
                <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-ink, #231A15)" }}>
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
              minHeight: 46,
              padding: "12px 28px",
              borderRadius: 14,
              background: isAdded ? "var(--dv-success, #276749)" : "linear-gradient(135deg, var(--dv-action, #7A4B60) 0%, var(--dv-action-hover, #653C4F) 100%)",
              color: "#FFFFFF",
              border: "none",
              fontSize: "0.92rem",
              fontWeight: 700,
              letterSpacing: 0,
              cursor: isAdding ? "not-allowed" : "pointer",
              boxShadow: "0 8px 24px rgba(122, 75, 96, 0.28)",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              transition: "all 0.2s ease",
            }}
          >
            {isAdded ? (
              <span>پکیج کامل به سبد خرید اضافه شد ✓</span>
            ) : (
              <>
                <span>خرید پکیج ۳ مرحله‌ای با تخفیف ویژه</span>
                <SparkleIcon color="#FFFFFF" size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
