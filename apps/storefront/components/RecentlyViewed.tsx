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
        backgroundColor: "var(--dv-paper, #FFFFFF)",
        borderTop: "1px solid var(--dv-sand, #E8E2DC)",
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
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--dv-action, #5C2E42)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", letterSpacing: 0 }}>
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
              color: "var(--dv-muted, #705649)",
              cursor: "pointer",
              minHeight: 44,
              padding: "0 8px",
              display: "inline-flex",
              alignItems: "center",
              letterSpacing: 0,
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
                backgroundColor: "var(--dv-paper, #FFFFFF)",
                borderRadius: 18,
                border: "1px solid var(--dv-sand, #E8E2DC)",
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
                  color: "var(--dv-action, #5C2E42)",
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
                  color: "var(--dv-navy, #3D1F2D)",
                  lineHeight: 1.4,
                  textAlign: "right",
                  width: "100%",
                  marginBottom: 8,
                  letterSpacing: 0,
                }}
              >
                {item.title}
              </h4>

              <span
                style={{
                  fontSize: "0.92rem",
                  fontWeight: 800,
                  color: "var(--dv-action, #5C2E42)",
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
