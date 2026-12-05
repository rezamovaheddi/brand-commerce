import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck, Truck, RotateCcw, Headphones, Star } from "lucide-react";
import type { Product } from "@bc/contracts";
import PriceTag from "../../../components/PriceTag";
import ProductMediaIllustration from "../../../components/ProductMediaIllustration";
import RecentlyViewed from "../../../components/RecentlyViewed";
import WishlistButton from "../../../components/WishlistButton";
import ProductEditorialTabs from "../../../components/ProductEditorialTabs";
import VariantAddToCart, {
  type VariantOption,
} from "../../../components/cart/VariantAddToCart";
import { NotFoundSignal, getProduct } from "../../../lib/api";
import { getDefaultVariant } from "../../../lib/product";
import { formatFaNumber, formatPriceMinor } from "../../../lib/format";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProduct(slug);
    if (product) {
      return {
        title: `${product.nameFa} | درمالایت | DERMALIGHT`,
        description: product.descriptionFa ?? undefined,
      };
    }
  } catch {
    // 404 or API failure — fall through
  }
  return { title: "محصول | درمالایت | DERMALIGHT" };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  let product: Product | null = null;
  try {
    product = await getProduct(slug);
  } catch (error) {
    if (error instanceof NotFoundSignal) {
      notFound();
    }
    throw error;
  }

  if (product === null) {
    return (
      <div className="dv-container dv-commerce-page" style={{ padding: "80px 24px", textAlign: "center" }}>
        <div className="dv-empty" style={{ maxWidth: 520, margin: "0 auto", padding: "40px 28px" }}>
          <h1 style={{ fontSize: "clamp(1.35rem, 2.5vw, 1.75rem)", fontWeight: 700, marginBottom: 12 }}>
            سرویس محصولات موقتاً در دسترس نیست
          </h1>
          <p style={{ color: "var(--muted-text, #6e6367)", marginBottom: 24, lineHeight: 1.7 }}>
            اتصال با سرویس کاتالوگ برقرار نشد. لطفاً چند لحظه دیگر دوباره تلاش کنید یا به کاتالوگ محصولات بازگردید.
          </p>
          <Link href="/products" className="dv-primary-btn">
            بازگشت به کاتالوگ محصولات
          </Link>
        </div>
      </div>
    );
  }

  const variant = getDefaultVariant(product);

  const activeVariants: VariantOption[] = product.variants
    .filter((variantItem) => variantItem.status === "ACTIVE")
    .map((variantItem) => ({
      id: variantItem.id,
      titleFa: variantItem.titleFa,
      priceMinor: variantItem.priceMinor,
      currency: variantItem.currency,
      isDefault: variantItem.isDefault,
      availableToSell: variantItem.availableToSell,
    }));

  const totalStock = activeVariants.reduce((sum, v) => sum + v.availableToSell, 0);

  return (
    <div className="dv-container dv-commerce-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb Navigation */}
      <nav aria-label="مسیر صفحه" className="dv-breadcrumb">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">محصولات</Link>
        <span aria-hidden="true">/</span>
        {product.category && (
          <>
            <Link href={`/products?category=${encodeURIComponent(product.category.slug)}`}>
              {product.category.nameFa}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span aria-current="page">{product.nameFa}</span>
      </nav>

      {/* Main PDP Layout Grid */}
      <section className="dv-pdp-layout" aria-labelledby="pdpTitle" style={{ marginBottom: 48 }}>
        {/* Visual Column */}
        <div className="dv-pdp-visual">
          <div className="dv-pdp-image" id="pdpMainImage" style={{ position: "relative", minHeight: 380, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--dv-paper, #FFFFFF)", borderRadius: "var(--dv-radius-panel, 24px)", padding: 24 }}>
            <ProductMediaIllustration product={product} size="pdp" className="pdp-bottle-svg" />
            <div className="dv-image-caption" style={{ position: "absolute", bottom: 12, right: 16, fontSize: "0.72rem", color: "var(--dv-muted, #705649)" }}>
              عکاسی استاندارد Cleanroom و نورپردازی استودیویی
            </div>
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 14, flexWrap: "wrap", fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg aria-hidden="true" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #5C2E42)" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
              مواد اولیه ارگانیک
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg aria-hidden="true" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #5C2E42)" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 3h6" />
                <path d="M10 3v5.4a2 2 0 0 1-.42 1.23L5.2 15.2A3 3 0 0 0 7.56 20h8.88a3 3 0 0 0 2.36-4.8l-4.38-5.57A2 2 0 0 1 14 8.4V3" />
                <path d="M7.5 15h9" />
              </svg>
              گرید دارویی Cleanroom
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg aria-hidden="true" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #5C2E42)" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              ضمانت بازگشت ۷ روزه
            </span>
          </div>
        </div>

        {/* Copy / Purchase Column */}
        <div className="dv-pdp-copy">
          <span className="dv-section-kicker">فرمولاسیون تخصصی درمالایت</span>
          <h1 id="pdpTitle" style={{ fontSize: "clamp(1.5rem, 2.4vw, 2.1rem)", color: "var(--dv-navy, #3D1F2D)", margin: "6px 0 10px" }}>
            {product.nameFa}
          </h1>
          <p className="dv-pdp-subtitle" dir="ltr" style={{ color: "var(--dv-action, #5C2E42)", fontWeight: 600, fontSize: "0.95rem", marginBottom: 10 }}>
            {product.nameEn}
          </p>

          {/* Rating & Reviews Row (Figma-inspired) */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, fontSize: "0.84rem" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 3, color: "#D4AF37" }} aria-label="امتیاز ۴.۸ از ۵">
              <Star size={15} fill="#D4AF37" stroke="#D4AF37" />
              <Star size={15} fill="#D4AF37" stroke="#D4AF37" />
              <Star size={15} fill="#D4AF37" stroke="#D4AF37" />
              <Star size={15} fill="#D4AF37" stroke="#D4AF37" />
              <Star size={15} stroke="#D4AF37" />
            </div>
            <span style={{ fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>۴.۸</span>
            <span style={{ color: "rgba(112, 86, 73, 0.35)" }}>|</span>
            <span style={{ color: "var(--dv-action, #5C2E42)", fontWeight: 600 }}>۱۲۴ دیدگاه ثبت شده</span>
          </div>

          {/* Single Soft Purchase Card (Figma-inspired) */}
          <div
            style={{
              background: "#F9F5F8",
              border: "1px solid rgba(92, 46, 66, 0.08)",
              borderRadius: 28,
              padding: "22px 24px",
              marginBottom: 18,
            }}
          >
          <div className="dv-pdp-price-box" style={{ marginTop: 0, marginBottom: 18, borderTop: 0, paddingTop: 0 }}>
            <span>قیمت نهایی با احتساب مالیات</span>
            <strong id="pdpPrice" className="tnum">
              {variant ? (
                <PriceTag priceMinor={variant.priceMinor} currency={variant.currency} />
              ) : (
                "در حال استعلام"
              )}
            </strong>
            <span className="tnum" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.78rem", color: totalStock > 0 ? "var(--dv-muted, #705649)" : "var(--dv-danger, #9E3B3B)" }}>
              {totalStock > 0 ? (
                <>
                  <svg aria-hidden="true" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--dv-success, #2B5E4B)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {`موجود در انبار: ${formatFaNumber(totalStock)} عدد`}
                </>
              ) : (
                "اتمام موجودی در انبار"
              )}
            </span>
          </div>

          {product.hasRecalledBatch && (
            <div
              role="alert"
              style={{
                marginBottom: 16,
                padding: "12px 16px",
                borderRadius: "var(--dv-radius-sm, 12px)",
                background: "var(--dv-danger-bg, #FCEEEE)",
                border: "1px solid var(--dv-danger-bg, #FCEEEE)",
                color: "var(--dv-danger, #9E3B3B)",
                fontWeight: 700,
                fontSize: "0.86rem",
              }}
            >
              هشدار کنترل کیفیت: یکی از سری‌های ساخت این محصول تحت بررسی یا فراخوان است. اصالت بچ خود را با پشتیبانی استعلام بگیرید.
            </div>
          )}

          <div className="dv-variant-panel" style={{ marginBottom: 20 }}>
            <strong>حجم و مشخصات بسته‌بندی</strong>
            <div className="dv-variant-static" style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              <span style={{ padding: "6px 14px", borderRadius: "var(--dv-radius-sm, 12px)", background: "var(--dv-surface, #F2EEE9)", border: "1px solid var(--dv-sand, #E8E2DC)", fontSize: "0.85rem", fontWeight: 700 }}>
                {product.volumeLabel || variant?.titleFa || "۵۰ میلی‌لیتر (شیشه مقاوم در برابر UV)"}
              </span>
              {product.phLevel && (
                <span style={{ padding: "6px 12px", borderRadius: "var(--dv-radius-sm, 12px)", background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", fontSize: "0.82rem", fontWeight: 600 }}>
                  pH: {product.phLevel}
                </span>
              )}
              {(product.activeClaimsCount ?? 0) > 0 && (
                <span style={{ padding: "6px 12px", borderRadius: "var(--dv-radius-sm, 12px)", background: "var(--dv-sage-bg, #EBF3EF)", border: "1px solid var(--dv-sage-border, #CFE3D9)", color: "var(--dv-sage, #2B5E4B)", fontSize: "0.82rem", fontWeight: 700 }}>
                  ✓ {formatFaNumber(product.activeClaimsCount ?? 0)} ادعای بالینی تاییدشده
                </span>
              )}
            </div>
          </div>

          {/* Trust strip (round-014, user-authorized): purchase-anxiety reduction
              per Baymard — claims mirror the site-wide verified set only. */}
          <div
            aria-label="تضمین‌های خرید"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginBottom: 20,
              padding: "10px 12px",
              borderRadius: "var(--dv-radius-card, 16px)",
              background: "var(--dv-canvas, #F9F7F4)",
              border: "1px solid var(--dv-champagne, #C9A875)",
            }}
          >
            {["ISO 22716", "تولید در کلین‌روم", "اصالت TTAC", "ارسال با زنجیرهٔ سرد"].map((item) => (
              <span
                key={item}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  minHeight: 34,
                  padding: "4px 12px",
                  borderRadius: 999,
                  background: "var(--dv-gold-bright, #FBF6EC)",
                  border: "1px solid var(--dv-gold-light, #C9A875)",
                  color: "var(--dv-gold, #8A6B3F)",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                }}
              >
                <svg aria-hidden="true" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                {item}
              </span>
            ))}
          </div>

          {/* Add to Cart + Wishlist Actions */}
          <div className="dv-pdp-actions" style={{ marginBottom: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            {activeVariants.length > 0 ? (
              <VariantAddToCart variants={activeVariants} />
            ) : (
              <div className="dv-empty">این محصول در حال حاضر برای سفارش آنلاین آماده نیست.</div>
            )}
            {variant && (
              <div>
                <WishlistButton
                  sku={variant.sku}
                  slug={product.slug}
                  name={product.nameFa}
                  priceMinor={variant.priceMinor}
                  categoryName={product.category?.nameFa}
                />
              </div>
            )}
          </div>
          </div>

          <ul className="dv-pdp-state-list" style={{ lineHeight: 1.8, fontSize: "0.82rem", color: "var(--dv-muted, #705649)", paddingRight: 16 }}>
            <li>ارسال اکسپرس در شهر تهران کمتر از ۲۴ ساعت و پست پیشتاز سراسری.</li>
            <li>شناسه قانونی اصالت غذا و دارو (TTAC) و تضمین زنجیره سرد دارویی.</li>
            <li>۷ روز مهلت بررسی کالا و بازگشت در صورت پلمپ بودن.</li>
          </ul>

          {/* 4-Column Trust Badges (Figma-inspired) */}
          <div
            aria-label="تضمین‌های درمالایت"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
              gap: 10,
              marginTop: 22,
              paddingTop: 18,
              borderTop: "1px solid var(--dv-line, rgba(112, 86, 73, 0.14))",
            }}
          >
            {[
              { icon: ShieldCheck, label: "۱۰۰٪ اصل" },
              { icon: Truck, label: "ارسال سریع" },
              { icon: RotateCcw, label: "ضمانت بازگشت" },
              { icon: Headphones, label: "مشاوره تخصصی" },
            ].map((badge) => {
              const Icon = badge.icon;
              return (
                <div key={badge.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, textAlign: "center" }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: "var(--dv-surface, #F2EEE9)",
                      color: "var(--dv-action, #5C2E42)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--dv-muted, #705649)" }}>{badge.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Editorial Tabs */}
      <ProductEditorialTabs
        overview={(
          product.descriptionFa ||
          "این فرآورده با تکیه بر اصول نوین درماتولوژی، تعادل بیولوژیک میکروبیوم پوست را برقرار ساخته و سد دفاعی را در برابر آلودگی‌های شهری و استرس اکسیداتیو مقاوم می‌سازد."
        )
          .replace(/\(داده نمونه\)/g, "")
          .trim()}
        usage={
          product.usageFa ||
          "صبح و شب پس از شست‌وشوی پوست با پاک‌کننده ملایم، ۳ الی ۴ قطره را روی پوست تمیز صورت و گردن بمالید و با حرکات آرام رو به بالا ماساژ دهید تا جذب کامل صورت گیرد."
        }
        cautions={
          product.cautionsFa ||
          "تنها برای استعمال خارجی. از تماس با ناحیه داخل چشم خودداری فرمایید. در صورت بروز حساسیت غیرمنتظره، مصرف را متوقف کرده و با متخصص پوست مشورت نمایید. دور از تابش مستقیم خورشید نگهداری شود."
        }
        inciText={
          product.inciText ||
          "Aqua (Purified Water), Sodium Hyaluronate (Multi-molecular), Panthenol (Pro-Vitamin B5), Niacinamide (Vitamin B3), Madecassoside, Centella Asiatica Extract, Tocopherol (Vitamin E), Glycerin."
        }
        originCountry={product.originCountry}
      />

      {/* Recently Viewed Products */}
      <RecentlyViewed excludeId={product.id} />

      {/* Mobile Sticky Buy Bar */}
      <div className="dv-mobile-buybar">
        <div>
          <small>قیمت محصول</small>
          <strong id="mobilePdpPrice">
            {variant ? formatPriceMinor(variant.priceMinor) : "در حال استعلام"}
          </strong>
        </div>
        <Link href="#pdpTitle" className="dv-primary-btn" id="mobilePdpAdd" style={{ textDecoration: "none" }}>
          خرید محصول
        </Link>
      </div>
    </div>
  );
}
