"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPriceMinor } from "../lib/format";

export interface StoredViewedProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  brand: string;
  image: string;
  priceMinor: number;
  categoryName: string;
}

const STORAGE_KEY = "dermalight_recently_viewed_products";

export function recordViewedProduct(product: StoredViewedProduct) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const existing: StoredViewedProduct[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((p) => p.id !== product.id);
    const updated = [product, ...filtered].slice(0, 8);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // private browsing fallback
  }
}

export function clearViewedProducts() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // fallback
  }
}

interface RecentlyViewedProps {
  excludeId?: string;
  limit?: number;
}

export default function RecentlyViewed({ excludeId, limit = 5 }: RecentlyViewedProps) {
  const [products, setProducts] = useState<StoredViewedProduct[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setProducts(JSON.parse(raw));
      }
    } catch {
      // fallback
    }
  }, []);

  if (!mounted) return null;

  const filtered = products.filter((p) => p.id !== excludeId).slice(0, limit);
  if (filtered.length === 0) return null;

  return (
    <section
      aria-label="محصولات اخیراً بررسی‌شده"
      style={{
        width: "100%",
        padding: "clamp(24px, 4vw, 44px) 16px",
        backgroundColor: "#FFFFFF",
        borderTop: "1px solid #F1F5F9",
      }}
      dir="rtl"
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "1.1rem" }}>🕒</span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#1A2254" }}>
              بازدید‌های اخیر شما
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              clearViewedProducts();
              setProducts([]);
            }}
            style={{
              background: "none",
              border: "none",
              fontSize: "0.76rem",
              color: "#94A3B8",
              cursor: "pointer",
            }}
          >
            پاک کردن سابقه
          </button>
        </div>

        {/* Carousel Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: 16,
          }}
        >
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              style={{
                textDecoration: "none",
                color: "inherit",
                backgroundColor: "#F8FAFC",
                borderRadius: 18,
                border: "1px solid #E2E8F0",
                padding: 14,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                transition: "all 0.2s ease",
              }}
            >
              <div style={{ position: "relative", width: 110, height: 130, marginBottom: 12 }}>
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="120px"
                  style={{ objectFit: "contain" }}
                />
              </div>

              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: "#763E75",
                  marginBottom: 4,
                  alignSelf: "flex-start",
                }}
              >
                {item.brand}
              </span>

              <h4
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  color: "#1A2254",
                  lineHeight: 1.4,
                  textAlign: "right",
                  width: "100%",
                  marginBottom: 8,
                }}
              >
                {item.title}
              </h4>

              <span
                style={{
                  fontSize: "0.92rem",
                  fontWeight: 800,
                  color: "#763E75",
                  alignSelf: "flex-start",
                  marginTop: "auto",
                }}
              >
                {formatPriceMinor(item.priceMinor)}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
