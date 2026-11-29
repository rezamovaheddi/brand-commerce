"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import type { Product } from "@bc/contracts";
import { fetchPublicPage, type CmsPageDto } from "../../../lib/cms-client";
import { useCart } from "../../../components/cart/CartProvider";
import { useCms } from "../../../components/CmsContext";
import ProductMediaIllustration from "../../../components/ProductMediaIllustration";
import { formatFaNumber, formatPrice } from "../../../lib/format";

export default function CmsDynamicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { add, openDrawer } = useCart();
  const { faqs, articles, claims } = useCms();
  const [page, setPage] = useState<CmsPageDto | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingAll, setAddingAll] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [pageData, prodRes] = await Promise.all([
          fetchPublicPage(slug),
          fetch("/backend/products?limit=24").then((r) => (r.ok ? r.json() : { items: [] })),
        ]);
        if (!active) return;
        setPage(pageData);
        setProducts(Array.isArray(prodRes.items) ? prodRes.items : []);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "صفحه در CMS یافت نشد");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container dv-page" style={{ padding: "48px 20px", textAlign: "center" }}>
        در حال بارگذاری صفحه از CMS...
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="container dv-page" style={{ padding: "48px 20px", maxWidth: 680 }}>
        <div className="dv-b2b-card" style={{ padding: 32, textAlign: "center" }}>
          <h1>{error ?? "صفحه مورد نظر یافت نشد"}</h1>
          <p className="dv-muted">این صفحه ممکن است پیش‌نویس یا بایگانی شده باشد.</p>
          <Link href="/" className="dv-btn dv-btn-gold" style={{ display: "inline-flex", marginTop: 12 }}>
            بازگشت به خانه
          </Link>
        </div>
      </div>
    );
  }

  const sections = Array.isArray(page.sectionsJson) ? page.sectionsJson : [];

  return (
    <div className="dv-container dv-content-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 72 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 0 }}>
          <Link href="/">خانه</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{page.titleFa}</span>
        </nav>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/account#profile" className="dv-admin-tab" style={{ textDecoration: "none", fontSize: "0.8rem" }}>
            تطبیق با پروفایل پوست من ↗
          </Link>
          <button
            type="button"
            className="dv-admin-tab"
            style={{ fontSize: "0.8rem" }}
            onClick={() => {
              if (typeof window !== "undefined") {
                void navigator.clipboard?.writeText(window.location.href);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 2000);
              }
            }}
          >
            {copiedLink ? "لینک کپی شد ✓" : "کپی لینک راهنما"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gap: 28 }}>
        {sections.map((sec) => {
          if (sec.type === "hero_banner") {
            return (
              <section
                key={sec.id}
                style={{
                  background: "linear-gradient(135deg, #172343 0%, #2C1E2E 100%)",
                  color: "#FAF7F3",
                  borderRadius: 28,
                  padding: "clamp(28px, 5vw, 52px)",
                  border: "1px solid rgba(197, 160, 89, 0.35)",
                }}
              >
                {sec.badgeFa && (
                  <span style={{ display: "inline-block", padding: "4px 14px", borderRadius: 999, background: "rgba(244, 217, 150, 0.16)", color: "#F4D996", fontSize: "0.78rem", fontWeight: 700, marginBottom: 12 }}>
                    {sec.badgeFa}
                  </span>
                )}
                <h1 style={{ color: "#FFFFFF", fontSize: "clamp(1.6rem, 3vw, 2.3rem)", margin: "0 0 12px" }}>
                  {sec.titleFa || page.titleFa}
                </h1>
                {sec.subtitleFa && (
                  <p style={{ color: "#EFE5DE", fontSize: "1rem", maxWidth: 720, lineHeight: 1.8, margin: "0 0 20px" }}>
                    {sec.subtitleFa}
                  </p>
                )}
                {sec.ctaHref && (
                  <Link href={sec.ctaHref} className="dv-btn dv-btn-gold" style={{ display: "inline-flex", textDecoration: "none" }}>
                    {sec.ctaLabelFa || "مشاهده"}
                  </Link>
                )}
              </section>
            );
          }

          if (sec.type === "feature_grid") {
            return (
              <section key={sec.id} style={{ background: "#FFFFFF", borderRadius: 24, padding: 28, border: "1px solid var(--dv-sand, #D8C8BC)" }}>
                <h2 style={{ margin: "0 0 18px", color: "#172343", fontSize: "1.35rem" }}>{sec.titleFa}</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
                  {(sec.items ?? []).map((item, i) => (
                    <div key={`${sec.id}-${i}`} style={{ padding: 18, borderRadius: 16, background: "#FAF7F3", border: "1px solid #EFE5DE" }}>
                      {item.badge && (
                        <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 999, background: "rgba(122, 75, 96, 0.1)", color: "#7A4B60", fontSize: "0.75rem", fontWeight: 700, marginBottom: 8 }}>
                          {item.badge}
                        </span>
                      )}
                      <h3 style={{ margin: "0 0 6px", fontSize: "1rem", color: "#172343" }}>{item.title}</h3>
                      {item.description && <p style={{ margin: 0, fontSize: "0.86rem", color: "#5C473C", lineHeight: 1.7 }}>{item.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (sec.type === "product_showcase") {
            const skuSet = new Set((sec.skus ?? []).map((s) => s.toUpperCase()));
            const matched = products.filter((p) => p.variants.some((v) => skuSet.has(v.sku.toUpperCase())));
            const showcaseList = matched.length > 0 ? matched : products.slice(0, 4);
            return (
              <section key={sec.id} style={{ background: "#FAF7F3", borderRadius: 24, padding: 28, border: "1px solid var(--dv-sand, #D8C8BC)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
                  <div>
                    <h2 style={{ margin: 0, color: "#172343", fontSize: "1.35rem" }}>{sec.titleFa}</h2>
                    {sec.subtitleFa && <p style={{ margin: "4px 0 0", fontSize: "0.86rem", color: "#5C473C" }}>{sec.subtitleFa}</p>}
                  </div>
                  {showcaseList.length > 0 && (
                    <button
                      type="button"
                      disabled={addingAll}
                      onClick={async () => {
                        setAddingAll(true);
                        try {
                          for (const p of showcaseList) {
                            const v = p.variants[0];
                            if (v && v.availableToSell > 0) {
                              await add(v.id, 1);
                            }
                          }
                          openDrawer();
                        } finally {
                          setAddingAll(false);
                        }
                      }}
                      className="dv-btn dv-btn-gold"
                      style={{ minHeight: 44 }}
                    >
                      {addingAll ? "در حال افزودن پروتکل..." : "+ افزودن کل محصولات این پروتکل به سبد"}
                    </button>
                  )}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
                  {showcaseList.map((prod) => {
                    const v = prod.variants[0];
                    if (!v) return null;
                    return (
                      <div key={prod.id} style={{ background: "#FFFFFF", borderRadius: 20, padding: 18, border: "1px solid #EFE5DE", display: "grid", gap: 10, alignContent: "space-between" }}>
                        <div>
                          <div style={{ background: "#FAF7F3", borderRadius: 14, padding: 10, marginBottom: 10, display: "flex", justifyContent: "center", alignItems: "center", height: 130 }}>
                            <ProductMediaIllustration product={prod} size="card" />
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                            {prod.phLevel && (
                              <span style={{ fontSize: "0.72rem", padding: "2px 8px", borderRadius: 999, background: "#EFE5DE", color: "#172343", fontWeight: 700 }}>
                                pH {prod.phLevel}
                              </span>
                            )}
                            <span style={{ fontSize: "0.72rem", padding: "2px 8px", borderRadius: 999, background: v.availableToSell > 0 ? "#ECFDF5" : "#FEF2F2", color: v.availableToSell > 0 ? "#065F46" : "#991B1B", fontWeight: 700 }}>
                              {v.availableToSell > 0 ? `موجود (${formatFaNumber(v.availableToSell)})` : "ناموجود"}
                            </span>
                          </div>
                          <Link href={`/products/${prod.slug}`} style={{ fontWeight: 800, color: "#172343", textDecoration: "none", fontSize: "0.98rem", display: "block" }}>
                            {prod.nameFa}
                          </Link>
                          <div style={{ fontSize: "0.8rem", color: "#705649", marginTop: 2 }}>{v.titleFa} • کد {v.sku}</div>
                        </div>
                        <div style={{ display: "grid", gap: 8 }}>
                          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                            <strong style={{ fontWeight: 800, color: "#7A4B60" }}>{formatPrice(v.priceMinor, v.currency)}</strong>
                            {typeof v.compareAtPriceMinor === "number" && v.compareAtPriceMinor > v.priceMinor && (
                              <span style={{ fontSize: "0.78rem", color: "#8B786B", textDecoration: "line-through" }}>
                                {formatPrice(v.compareAtPriceMinor, v.currency)}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={v.availableToSell === 0}
                            onClick={async () => {
                              await add(v.id, 1);
                              openDrawer();
                            }}
                            className="dv-btn dv-btn-gold"
                            style={{ minHeight: 44 }}
                          >
                            {v.availableToSell > 0 ? "+ افزودن به سبد خرید" : "ناموجود"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (sec.type === "clinical_evidence") {
            return (
              <section key={sec.id} style={{ background: "#172343", color: "#FAF7F3", borderRadius: 24, padding: 28, border: "1px solid rgba(197, 160, 89, 0.35)" }}>
                <span style={{ display: "inline-block", fontSize: "0.75rem", fontWeight: 700, color: "#F4D996", marginBottom: 6 }}>
                  {sec.badgeFa || "EVIDENCE & ISO 22716"}
                </span>
                <h2 style={{ margin: "0 0 10px", color: "#FFFFFF", fontSize: "1.3rem" }}>{sec.titleFa}</h2>
                {(sec.bodyFa || sec.subtitleFa) && (
                  <p style={{ margin: 0, color: "#EFE5DE", lineHeight: 1.85 }}>{sec.bodyFa || sec.subtitleFa}</p>
                )}
              </section>
            );
          }

          if (sec.type === "cta_banner") {
            return (
              <section
                key={sec.id}
                style={{
                  background: "linear-gradient(135deg, #7A4B60 0%, #523244 100%)",
                  color: "#FAF7F3",
                  borderRadius: 24,
                  padding: "28px 32px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 16,
                }}
              >
                <div>
                  <h2 style={{ margin: "0 0 6px", color: "#FFFFFF", fontSize: "1.3rem" }}>{sec.titleFa}</h2>
                  {(sec.subtitleFa || sec.bodyFa) && (
                    <p style={{ margin: 0, color: "#EFE5DE", fontSize: "0.92rem" }}>{sec.subtitleFa || sec.bodyFa}</p>
                  )}
                </div>
                {sec.ctaHref && (
                  <Link href={sec.ctaHref} className="dv-btn dv-btn-gold" style={{ textDecoration: "none", background: "#FAF7F3", color: "#172343" }}>
                    {sec.ctaLabelFa || "مشاهده و اقدام"}
                  </Link>
                )}
              </section>
            );
          }

          return (
            <section key={sec.id} style={{ background: "#FFFFFF", borderRadius: 24, padding: 28, border: "1px solid var(--dv-sand, #D8C8BC)" }}>
              <h2 style={{ margin: "0 0 10px", color: "#172343", fontSize: "1.3rem" }}>{sec.titleFa}</h2>
              {(sec.bodyFa || sec.subtitleFa) && (
                <p style={{ margin: 0, color: "#492E22", lineHeight: 1.85 }}>{sec.bodyFa || sec.subtitleFa}</p>
              )}
              {sec.ctaHref && (
                <Link href={sec.ctaHref} className="dv-btn dv-btn-gold" style={{ display: "inline-flex", marginTop: 14, textDecoration: "none" }}>
                  {sec.ctaLabelFa || "مشاهده بیشتر"}
                </Link>
              )}
            </section>
          );
        })}

        {/* Connected Storefront Hierarchy & Live CMS Continuity */}
        {claims.length > 0 && (
          <section style={{ background: "#FFFFFF", borderRadius: 24, padding: 28, border: "1px solid var(--dv-sand, #D8C8BC)" }}>
            <h2 style={{ margin: "0 0 14px", color: "#172343", fontSize: "1.25rem" }}>
              ادعاهای علمی تاییدشده و سری‌های ساخت فعال (CMS Governance)
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
              {claims.slice(0, 4).map((cl) => (
                <div key={cl.id} style={{ padding: 14, borderRadius: 16, background: "#FAF7F3", border: "1px solid #EFE5DE", display: "grid", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", fontWeight: 700, color: "#7A4B60" }}>
                    <span dir="ltr">{cl.productSku || "CLINICAL"}</span>
                    <span dir="ltr">{cl.batchCode}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "#172343", fontWeight: 600, lineHeight: 1.65 }}>
                    {cl.claimStatementFa}
                  </p>
                  <small style={{ color: "#705649", fontSize: "0.74rem" }}>مستند آزمایشگاهی: {cl.evidenceRef}</small>
                </div>
              ))}
            </div>
          </section>
        )}

        {faqs.length > 0 && (
          <section style={{ background: "#FFFFFF", borderRadius: 24, padding: 28, border: "1px solid var(--dv-sand, #D8C8BC)" }}>
            <h2 style={{ margin: "0 0 14px", color: "#172343", fontSize: "1.25rem" }}>پرسش‌های متداول مرتبط</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {faqs.slice(0, 4).map((f) => (
                <details
                  key={f.id}
                  style={{
                    background: "#FAF7F3",
                    border: "1px solid #EFE5DE",
                    borderRadius: 14,
                    padding: "12px 16px",
                  }}
                >
                  <summary style={{ fontWeight: 700, color: "#172343", cursor: "pointer" }}>{f.questionFa}</summary>
                  <p style={{ margin: "10px 0 0", fontSize: "0.88rem", color: "#5C473C", lineHeight: 1.8 }}>{f.answerFa}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section
          aria-label="مسیرهای تکمیلی درمالایت"
          style={{
            background: "linear-gradient(135deg, #FAF7F3 0%, #EFE5DE 100%)",
            borderRadius: 24,
            padding: "24px 28px",
            border: "1px solid var(--dv-sand, #D8C8BC)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
          }}
        >
          <div>
            <strong style={{ display: "block", fontSize: "1.05rem", color: "#172343", marginBottom: 4 }}>
              نیاز به مقایسه ترکیبات یا مشاوره اختصاصی پوست دارید؟
            </strong>
            <span style={{ fontSize: "0.86rem", color: "#5C473C" }}>
              {articles.length > 0
                ? `${articles.length} مقاله تخصصی منتشرشده در مجله علمی آماده مطالعه است.`
                : "کاتالوگ علمی و میز مقایسه فرمولاسیون در دسترس شماست."}
            </span>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/products" className="dv-btn dv-btn-gold" style={{ textDecoration: "none" }}>
              کاتالوگ محصولات
            </Link>
            <Link href="/compare" className="dv-admin-tab" style={{ textDecoration: "none" }}>
              میز مقایسه فرمولاسیون
            </Link>
            <Link href="/magazine" className="dv-admin-tab" style={{ textDecoration: "none" }}>
              مجله علمی
            </Link>
            <Link href="/contact" className="dv-admin-tab" style={{ textDecoration: "none" }}>
              مشاوره و تماس
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
