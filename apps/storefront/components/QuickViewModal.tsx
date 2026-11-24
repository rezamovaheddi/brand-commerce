"use client";

import React, { useState } from "react";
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
        backgroundColor: "rgba(15, 23, 42, 0.6)",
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
          borderRadius: 28,
          border: "1px solid #E2E8F0",
          boxShadow: "0 25px 50px -12px rgba(26, 34, 84, 0.25)",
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
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "#F1F5F9",
            border: "1px solid #E2E8F0",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
            color: "#64748B",
          }}
        >
          ✕
        </button>

        {/* Visual Column */}
        <div
          style={{
            background: "linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)",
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
              color: "#64748B",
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
                  padding: "3px 8px",
                  borderRadius: 9999,
                  backgroundColor: "#F3E8FF",
                  color: "#763E75",
                }}
              >
                {product.brand}
              </span>
              <span style={{ fontSize: "0.75rem", color: "#64748B" }}>
                {product.categoryName}
              </span>
            </div>

            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "#1A2254", lineHeight: 1.5, marginBottom: 12 }}>
              {product.title}
            </h2>

            <p style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.7, marginBottom: 16 }}>
              {product.description}
            </p>

            {/* Clinical Highlights */}
            <div style={{ marginBottom: 16 }}>
              <span style={{ display: "block", fontSize: "0.76rem", fontWeight: 700, color: "#1A2254", marginBottom: 6 }}>
                مواد مؤثره فعال (Active INCI):
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {product.activeIngredients.map((ing, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      padding: "3px 9px",
                      borderRadius: 8,
                      backgroundColor: "#F1F5F9",
                      color: "#334155",
                      border: "1px solid #E2E8F0",
                    }}
                  >
                    ✓ {ing}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ fontSize: "0.8rem", color: "#64748B", marginBottom: 20 }}>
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
                backgroundColor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: "0.85rem", color: "#64748B", fontWeight: 600 }}>قیمت عرضه رسمی:</span>
              <div style={{ textAlign: "left" }}>
                {product.originalPriceMinor && product.originalPriceMinor > product.priceMinor && (
                  <span style={{ display: "block", fontSize: "0.75rem", color: "#94A3B8", textDecoration: "line-through" }}>
                    {formatPriceMinor(product.originalPriceMinor)}
                  </span>
                )}
                <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "#763E75" }}>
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
                  borderRadius: 12,
                  border: "1px solid #E2E8F0",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{ width: 38, height: 42, background: "#FFFFFF", border: "none", cursor: "pointer", fontSize: "1.1rem" }}
                >
                  -
                </button>
                <span style={{ width: 38, textAlign: "center", fontWeight: 700, fontSize: "0.95rem" }}>
                  {formatFaNumber(quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  style={{ width: 38, height: 42, background: "#FFFFFF", border: "none", cursor: "pointer", fontSize: "1.1rem" }}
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
                  background: isAdded ? "#10B981" : "linear-gradient(135deg, #763E75 0%, #1A2254 100%)",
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
                  boxShadow: "0 8px 20px rgba(118, 62, 117, 0.25)",
                }}
              >
                {isAdded ? "به سبد خرید اضافه شد ✓" : "افزودن به سبد خرید ✨"}
              </button>
            </div>

            <div style={{ marginTop: 12, textAlign: "center" }}>
              <Link
                href={`/products/${product.slug}`}
                onClick={onClose}
                style={{ fontSize: "0.78rem", color: "#763E75", textDecoration: "underline", fontWeight: 600 }}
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
