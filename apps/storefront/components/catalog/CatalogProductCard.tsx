"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CATALOG_CATEGORIES,
  SKIN_TYPES,
  SPECIAL_FEATURES,
  type CatalogProduct,
} from "../../lib/catalogData";
import { formatPriceParts } from "../../lib/format";
import { useCart } from "../cart/CartProvider";
import { useCompare } from "../CompareContext";
import { recordViewedProduct } from "../RecentlyViewed";

interface CatalogProductCardProps {
  product: CatalogProduct;
  onQuickView?: (product: CatalogProduct) => void;
}

export default function CatalogProductCard({
  product,
  onQuickView,
}: CatalogProductCardProps) {
  const { add, openDrawer } = useCart();
  const { addProduct, removeProduct, isInCompare } = useCompare();
  const [isWishlist, setIsWishlist] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const inCompare = isInCompare(product.id);
  const categoryNameFa =
    CATALOG_CATEGORIES.find((cat) => cat.id === product.category)?.nameFa ??
    product.category;
  const productSku = product.id.toUpperCase();

  const handleRecordViewed = () => {
    recordViewedProduct({
      id: product.id,
      slug: product.slug,
      sku: productSku,
      title: product.title,
      brand: product.brand,
      image: product.image,
      priceMinor: product.price,
      categoryName: categoryNameFa,
    });
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      removeProduct(product.id);
    } else {
      addProduct({
        id: product.id,
        slug: product.slug,
        sku: productSku,
        title: product.title,
        brand: product.brand,
        image: product.image,
        priceMinor: product.price,
        categoryName: categoryNameFa,
        activeIngredients:
          product.specialFeatures
            .map((f) => SPECIAL_FEATURES.find((sf) => sf.id === f)?.nameFa ?? f)
            .join("، ") || "فرمولاسیون بالینی",
        targetSkin:
          product.skinTypes
            .map((s) => SKIN_TYPES.find((st) => st.id === s)?.nameFa ?? s)
            .join("، ") || "انواع پوست",
        texture: "فرمولاسیون تخصصی درماتولوژی",
        phLevel: "۵.۵ (متعادل با سد پوستی)",
        volume: "استاندارد",
      });
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAdding(true);
    try {
      await add(product.id, 1);
      openDrawer();
    } catch {
      // If server cart fails, open drawer to show honest fallback
      openDrawer();
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlist((prev) => !prev);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.origin + `/products/${product.slug}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView?.(product);
  };

  return (
    <motion.div
      className="dv-card-figma"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
    >
      {/* Product Image Area */}
      <div className="dv-card-img-box">
        {/* Badges on top-right */}
        <div className="dv-floating-badges">
          {product.badge?.type === "new" && (
            <span className="dv-badge-new">{product.badge.text}</span>
          )}
          {product.badge?.type === "discount" && (
            <span className="dv-badge-discount">{product.badge.text}</span>
          )}
        </div>

        {/* Action buttons on top-left (Wishlist, QuickView, Compare & Share) */}
        <div className="dv-floating-actions">
          <button
            type="button"
            className={`dv-circle-btn ${isWishlist ? "is-active" : ""}`}
            onClick={handleToggleWishlist}
            aria-label="افزودن به لیست علاقه‌مندی‌ها"
            title="افزودن به علاقه‌مندی‌ها"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill={isWishlist ? "var(--dv-danger, #9E3B3B)" : "none"} stroke={isWishlist ? "var(--dv-danger, #9E3B3B)" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </button>

          <button
            type="button"
            className="dv-circle-btn dv-card-action-extra"
            onClick={handleQuickView}
            aria-label="پیش‌نمایش سریع محصول"
            title="پیش‌نمایش سریع"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>

          <button
            type="button"
            className={`dv-circle-btn dv-card-action-extra ${inCompare ? "is-active" : ""}`}
            onClick={handleToggleCompare}
            aria-label={inCompare ? "حذف از مقایسه محصول" : "افزودن به مقایسه محصول"}
            aria-pressed={inCompare}
            title={inCompare ? "حذف از مقایسه" : "مقایسه محصول"}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
              <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
              <path d="M7 21h10" />
              <path d="M12 3v18" />
              <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
            </svg>
          </button>

          {(product.hasShare ?? true) && (
            <button
              type="button"
              className="dv-circle-btn dv-card-action-extra"
              onClick={handleShare}
              aria-label="اشتراک‌گذاری محصول"
              title={copiedShare ? "لینک کپی شد!" : "اشتراک‌گذاری"}
            >
              {copiedShare ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--dv-success, #2B5E4B)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              )}
            </button>
          )}
        </div>

        {/* Product Media */}
        <Link
          href={`/products/${product.slug}`}
          onClick={handleRecordViewed}
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          <Image
            src={product.image}
            alt={product.title}
            width={320}
            height={320}
            className="dv-card-img"
            priority={product.id === "p-1"}
          />
        </Link>
      </div>

      {/* Product Body Information */}
      <div className="dv-card-body">
        <span className="dv-card-brand">{product.brand}</span>
        <h3 className="dv-card-title">
          <Link
            href={`/products/${product.slug}`}
            onClick={handleRecordViewed}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            {product.title}
          </Link>
        </h3>

        {/* Footer: Price on right, Cart button on left */}
        <div className="dv-card-footer">
          <div className="dv-card-price-wrap">
            {/* price/oldPrice are IRR minor units (rials): same conversion as PDP, cart and checkout */}
            {product.oldPrice ? (
              <span className="dv-card-old-price tnum">
                {formatPriceParts(product.oldPrice, product.currency).amount}
              </span>
            ) : null}
            <div className="dv-card-current-price tnum">
              <span>{formatPriceParts(product.price, product.currency).amount}</span>
              <span className="unit">{formatPriceParts(product.price, product.currency).unit}</span>
            </div>
          </div>

          <button
            type="button"
            className="dv-card-cart-btn"
            onClick={handleAddToCart}
            aria-label={`افزودن ${product.title} به سبد خرید`}
            title="افزودن به سبد خرید"
            disabled={isAdding}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
