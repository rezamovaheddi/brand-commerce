"use client";

import { useEffect, useState } from "react";
import { getWishlist, toggleWishlistItem } from "../lib/customer-prefs";

interface WishlistButtonProps {
  sku: string;
  slug: string;
  name: string;
  image?: string;
  priceMinor?: number;
  categoryName?: string;
}

export default function WishlistButton({
  sku,
  slug,
  name,
  image,
  priceMinor,
  categoryName,
}: WishlistButtonProps) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const items = getWishlist();
    setSaved(items.some((x) => x.sku === sku || x.slug === slug));
  }, [sku, slug]);

  return (
    <button
      type="button"
      onClick={() => {
        const res = toggleWishlistItem({ sku, slug, name, image, priceMinor, categoryName });
        setSaved(res.added);
      }}
      className="dv-outline-btn"
      aria-pressed={saved}
      style={{
        minHeight: 44,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 16px",
        borderRadius: 12,
        borderColor: saved ? "var(--dv-action, #7A4B60)" : "var(--dv-sand, #D8C8BC)",
        background: saved ? "var(--dv-rose-mist, #F2DDE6)" : "#FFFFFF",
        color: saved ? "var(--dv-action, #7A4B60)" : "var(--dv-navy, #172343)",
        fontSize: "0.84rem",
        fontWeight: 700,
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      <span>{saved ? "ذخیره‌شده در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}</span>
    </button>
  );
}
