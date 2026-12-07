import Link from "next/link";
import type { Product } from "@bc/contracts";
import PriceTag from "./PriceTag";
import SampleBadge from "./SampleBadge";
import ProductMediaIllustration from "./ProductMediaIllustration";
import { getDefaultVariant } from "../lib/product";

type ProductCardProps = {
  product: Product;
};

/**
 * ProductCard: Warm Clinical Luxury card with responsive SVG bottle graphic,
 * clinical badges, formatted price, and stock indicators.
 */
export default function ProductCard({ product }: ProductCardProps) {
  const variant = getDefaultVariant(product);
  const totalAvailable = product.variants.reduce((sum, v) => sum + v.availableToSell, 0);
  const outOfStock = totalAvailable === 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="dv-product-card"
      style={{
        textDecoration: "none",
        display: "flex",
        flexDirection: "column",
        borderRadius: 20,
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E8E2DC",
        transition: "border-color 200ms ease, transform 200ms ease, box-shadow 200ms ease",
      }}
    >
      <span className="dv-card-top">
        {product.category ? (
          <span className="dv-chip">{product.category.nameFa}</span>
        ) : (
          <span />
        )}
        {outOfStock ? (
          <span className="dv-badge dv-badge-oos">ناموجود</span>
        ) : product.isSample ? (
          <SampleBadge />
        ) : null}
      </span>

      {/* Luxury Bottle / Jar SVG Visual — canon 3:4 editorial ratio */}
      <div
        className="dv-card-media"
        aria-hidden="true"
        style={{
          aspectRatio: "3 / 4",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 40%, var(--dv-canvas, #F9F7F4) 0%, var(--dv-surface, #F2EEE9) 100%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <ProductMediaIllustration product={product} size="card" />
      </div>

      <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", flexGrow: 1 }}>
        <h3 className="dv-card-name" style={{ fontSize: "1rem", margin: "0 0 6px", color: "var(--dv-navy)" }}>
          {product.nameFa}
        </h3>
        <p className="dv-muted" style={{ fontSize: "0.78rem", margin: "0 0 12px", letterSpacing: 0 }} dir="ltr">
          {product.nameEn}
        </p>

        <span className="dv-card-foot tnum" style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {variant ? (
            <PriceTag priceMinor={variant.priceMinor} currency={variant.currency} className="tnum" />
          ) : (
            <span className="dv-muted" style={{ fontSize: "0.85rem" }}>قیمت استعلامی</span>
          )}
          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-gold)" }}>
            مشاهده فرمول ←
          </span>
        </span>
      </div>
    </Link>
  );
}
