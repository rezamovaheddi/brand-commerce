"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "./cart/CartProvider";
import { formatPriceMinor, formatFaNumber } from "../lib/format";

export interface QuickViewProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  brand: string;
  image: string;
  priceMinor: number;
  originalPriceMinor?: number;
  categoryName: string;
  description: string;
  activeIngredients: string[];
  targetSkin: string;
  phLevel: string;
  volume: string;
}

interface QuickViewModalProps {
  product: QuickViewProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickViewModal({
  product,
  isOpen,
  onClose,
}: QuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const { add, openDrawer } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      await add(product.sku, quantity);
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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${product.title} - بررسی سریع`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9995,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        backgroundColor: "rgba(61, 31, 45, 0.55)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 780,
          maxHeight: "90vh",
          overflowY: "auto",
          backgroundColor: "var(--dv-paper, #FFFFFF)",
          borderRadius: "var(--dv-radius-panel, 24px)",
          border: "1px solid var(--dv-sand, #E8E2DC)",
          boxShadow: "0 25px 50px -12px rgba(31, 26, 28, 0.22)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پنجره"
          style={{
            position: "absolute",
            top: 16,
            left: 16,
            zIndex: 10,
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "var(--dv-surface, #F2EEE9)",
            border: "1px solid var(--dv-sand, #E8E2DC)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
            color: "var(--dv-muted, #705649)",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        {/* Visual Column */}
        <div
          style={{
            background: "linear-gradient(135deg, var(--dv-paper, #FFFFFF) 0%, var(--dv-surface, #F2EEE9) 100%)",
            padding: 32,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            minHeight: 320,
          }}
        >
          <div
            style={{
              position: "relative",
              width: "clamp(180px, 25vw, 240px)",
              height: "clamp(220px, 30vw, 290px)",
            }}
          >
            <Image
              src={product.image}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 768px) 80vw, 350px"
              style={{ objectFit: "contain" }}
            />
          </div>

          <div
            style={{
              marginTop: 16,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: "0.78rem",
              color: "var(--dv-muted, #705649)",
              fontWeight: 600,
            }}
          >
            <span>حجم خالص: {product.volume}</span>
            <span>•</span>
            <span>pH فیزیولوژیک: {product.phLevel}</span>
          </div>
        </div>

        {/* Details Column */}
        <div style={{ padding: "28px 24px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: 9999,
                  backgroundColor: "var(--dv-rose-mist, #F6EFF2)",
                  color: "var(--dv-action, #5C2E42)",
                }}
              >
                {product.brand}
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--dv-muted, #705649)" }}>
                {product.categoryName}
              </span>
            </div>

            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", lineHeight: 1.5, marginBottom: 12, letterSpacing: 0 }}>
              {product.title}
            </h2>

            <p style={{ fontSize: "0.85rem", color: "var(--dv-ink-soft, #594F53)", lineHeight: 1.7, marginBottom: 16 }}>
              {product.description}
            </p>

            {/* Clinical Highlights */}
            <div style={{ marginBottom: 16 }}>
              <span style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)", marginBottom: 6 }}>
                مواد مؤثره فعال (Active INCI):
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {product.activeIngredients.map((ing, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: 9999,
                      backgroundColor: "var(--dv-surface, #F2EEE9)",
                      color: "var(--dv-ink, #1F1A1C)",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                    }}
                  >
                    ✓ {ing}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginBottom: 16 }}>
              <strong>نوع پوست هدف:</strong> {product.targetSkin}
            </div>

            {/* Trust language mirrors the PDP reassurance band (same verified set). */}
            <div
              aria-label="تضمین‌های خرید"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
                marginBottom: 16,
                padding: "8px 10px",
                borderRadius: "var(--dv-radius-card, 16px)",
                background: "var(--dv-canvas, #F9F7F4)",
                border: "1px solid var(--dv-champagne, #C9A875)",
              }}
            >
              {["اصالت TTAC", "ISO 22716", "ارسال با زنجیرهٔ سرد", "۷ روز مهلت بازگشت"].map((item) => (
                <span
                  key={item}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    minHeight: 30,
                    padding: "3px 10px",
                    borderRadius: "var(--dv-radius-pill, 9999px)",
                    background: "var(--dv-warning-bg, #FBF6EC)",
                    border: "1px solid var(--dv-champagne, #C9A875)",
                    color: "var(--dv-champagne-text, #8A6B3F)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                  }}
                >
                  <svg aria-hidden="true" width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div>
            {/* Price Row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 18px",
                borderRadius: "var(--dv-radius-card, 16px)",
                backgroundColor: "var(--dv-paper, #FFFFFF)",
                border: "1px solid var(--dv-sand, #E8E2DC)",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", fontWeight: 600 }}>قیمت عرضه رسمی:</span>
              <div style={{ textAlign: "left" }}>
                {product.originalPriceMinor && product.originalPriceMinor > product.priceMinor && (
                  <span style={{ display: "block", fontSize: "0.75rem", color: "var(--dv-muted, #705649)", textDecoration: "line-through" }}>
                    {formatPriceMinor(product.originalPriceMinor)}
                  </span>
                )}
                <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }}>
                  {formatPriceMinor(product.priceMinor)}
                </span>
              </div>
            </div>

            {/* Stepper + Add Button */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderRadius: "var(--dv-radius-sm, 12px)",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  backgroundColor: "var(--dv-paper, #FFFFFF)",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="کاهش تعداد"
                  style={{ width: 44, height: 44, background: "var(--dv-paper, #FFFFFF)", border: "none", cursor: quantity <= 1 ? "not-allowed" : "pointer", fontSize: "1.1rem", color: quantity <= 1 ? "var(--dv-ink-faint, #8C8085)" : "var(--dv-ink, #1F1A1C)", opacity: quantity <= 1 ? 0.6 : 1 }}
                >
                  -
                </button>
                <span aria-live="polite" style={{ width: 38, textAlign: "center", fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-ink, #1F1A1C)" }}>
                  {formatFaNumber(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  disabled={quantity >= 10}
                  aria-label="افزایش تعداد"
                  style={{ width: 44, height: 44, background: "var(--dv-paper, #FFFFFF)", border: "none", cursor: quantity >= 10 ? "not-allowed" : "pointer", fontSize: "1.1rem", color: quantity >= 10 ? "var(--dv-ink-faint, #8C8085)" : "var(--dv-ink, #1F1A1C)", opacity: quantity >= 10 ? 0.6 : 1 }}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isAdding}
                style={{
                  flex: 1,
                  height: 44,
                  borderRadius: "var(--dv-radius-sm, 12px)",
                  background: isAdded
                    ? "var(--dv-success, #2B5E4B)"
                    : "linear-gradient(135deg, var(--dv-action, #5C2E42) 0%, var(--dv-action-hover, #3D1F2D) 100%)",
                  color: "var(--dv-paper, #FFFFFF)",
                  border: "none",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  cursor: isAdding ? "not-allowed" : "pointer",
                  opacity: isAdding ? 0.7 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "all var(--dv-duration-base, 180ms) var(--dv-ease, cubic-bezier(0.22, 1, 0.36, 1))",
                  boxShadow: "0 8px 20px rgba(92, 46, 66, 0.25)",
                }}
              >
                {isAdded ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>به سبد خرید اضافه شد</span>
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

            <div style={{ marginTop: 12, textAlign: "center" }}>
              <Link
                href={`/products/${product.slug}`}
                onClick={onClose}
                style={{ fontSize: "0.78rem", color: "var(--dv-action, #5C2E42)", textDecoration: "underline", fontWeight: 600 }}
              >
                مشاهده صفحه اختصاصی و پرونده بالینی فرمولاسیون ←
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
