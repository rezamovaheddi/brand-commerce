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
        backgroundColor: "rgba(23, 35, 67, 0.55)",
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
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          border: "1px solid var(--dv-sand, #D8C8BC)",
          boxShadow: "0 25px 50px -12px rgba(35, 26, 21, 0.22)",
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
            background: "var(--dv-surface, #EFE5DE)",
            border: "1px solid var(--dv-sand, #D8C8BC)",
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
            background: "linear-gradient(135deg, var(--dv-paper, #FAF7F3) 0%, var(--dv-surface, #EFE5DE) 100%)",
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
                  backgroundColor: "var(--dv-rose-mist, #F2DDE6)",
                  color: "var(--dv-action, #7A4B60)",
                }}
              >
                {product.brand}
              </span>
              <span style={{ fontSize: "0.75rem", color: "var(--dv-muted, #705649)" }}>
                {product.categoryName}
              </span>
            </div>

            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dv-navy, #172343)", lineHeight: 1.5, marginBottom: 12, letterSpacing: 0 }}>
              {product.title}
            </h2>

            <p style={{ fontSize: "0.85rem", color: "var(--dv-ink-soft, #584A3E)", lineHeight: 1.7, marginBottom: 16 }}>
              {product.description}
            </p>

            {/* Clinical Highlights */}
            <div style={{ marginBottom: 16 }}>
              <span style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "var(--dv-navy, #172343)", marginBottom: 6 }}>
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
                      backgroundColor: "var(--dv-surface, #EFE5DE)",
                      color: "var(--dv-ink, #231A15)",
                      border: "1px solid var(--dv-sand, #D8C8BC)",
                    }}
                  >
                    ✓ {ing}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginBottom: 20 }}>
              <strong>نوع پوست هدف:</strong> {product.targetSkin}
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
                borderRadius: 16,
                backgroundColor: "var(--dv-paper, #FAF7F3)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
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
                <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--dv-action, #7A4B60)" }}>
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
                  borderRadius: 14,
                  border: "1px solid var(--dv-sand, #D8C8BC)",
                  backgroundColor: "#FFFFFF",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  style={{ width: 44, height: 44, background: "#FFFFFF", border: "none", cursor: "pointer", fontSize: "1.1rem", color: "var(--dv-ink, #231A15)" }}
                >
                  -
                </button>
                <span style={{ width: 38, textAlign: "center", fontWeight: 700, fontSize: "0.95rem", color: "var(--dv-ink, #231A15)" }}>
                  {formatFaNumber(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="افزایش تعداد"
                  style={{ width: 44, height: 44, background: "#FFFFFF", border: "none", cursor: "pointer", fontSize: "1.1rem", color: "var(--dv-ink, #231A15)" }}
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
                  borderRadius: 14,
                  background: isAdded
                    ? "var(--dv-success, #276749)"
                    : "linear-gradient(135deg, var(--dv-action, #7A4B60) 0%, var(--dv-action-hover, #653C4F) 100%)",
                  color: "#FFFFFF",
                  border: "none",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  cursor: isAdding ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  transition: "all 0.2s ease",
                  boxShadow: "0 8px 20px rgba(122, 75, 96, 0.25)",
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
                style={{ fontSize: "0.78rem", color: "var(--dv-action, #7A4B60)", textDecoration: "underline", fontWeight: 600 }}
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
