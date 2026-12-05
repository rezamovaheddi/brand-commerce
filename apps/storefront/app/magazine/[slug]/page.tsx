"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Clock,
  Plus,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { useCart } from "../../../components/cart/CartProvider";
import { formatFaNumber } from "../../../lib/format";
import {
  DEFAULT_ARTICLES,
  getBookmarkedArticleIds,
  loadPublishedArticles,
  toggleArticleBookmark,
  type MagazineArticle,
} from "../../../lib/magazine-data";
import { fetchPublicArticles, type CmsArticleDto } from "../../../lib/cms-client";

function mapCmsArticleToDetail(a: CmsArticleDto, idx: number): MagazineArticle {
  const tones = ["navy", "warm", "lilac"] as const;
  const paragraphs = a.bodyMd
    .split(/\n{2,}/)
    .map((block): [string, string] => {
      const lines = block.trim().split("\n");
      const heading = lines[0]?.startsWith("#") ? lines[0].replace(/^#+\s*/, "").trim() : "توضیح تخصصی";
      const bodyText = lines[0]?.startsWith("#") ? lines.slice(1).join(" ").trim() || heading : block.trim();
      return [heading, bodyText];
    })
    .filter((pair) => pair[1].length > 0);
  const skus = Array.isArray(a.relatedSkusJson) ? a.relatedSkusJson : [];
  return {
    id: a.slug,
    category: a.category,
    topic: "science",
    title: a.titleFa,
    summary: a.excerptFa,
    minutes: a.readTimeMin,
    author: a.authorName,
    publishedAt: a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("fa-IR") : "۱۴۰۵/۰۸/۰۱",
    tone: tones[idx % tones.length],
    glyph: "✦",
    body: paragraphs.length > 0 ? paragraphs : [["نمای کلی", a.excerptFa]],
    products: skus.map((sku) => ({
      name: `محصول مرتبط (${sku})`,
      volume: "نسخه استاندارد",
      sku,
      slug: sku.includes("CLN-150")
        ? "ethereal-gentle-cleanser"
        : sku.includes("SRM-30H")
          ? "ethereal-hyaluronic-serum"
          : sku.includes("SRM-30C")
            ? "ethereal-vitamin-c-serum"
            : sku.includes("SUN-50")
              ? "ethereal-sunscreen-spf50"
              : "ethereal-barrier-moisturizer",
    })),
    status: "PUBLISHED",
  };
}

export default function MagazineArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { add, openDrawer } = useCart();

  const [articles, setArticles] = useState<MagazineArticle[]>(DEFAULT_ARTICLES);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [addingSku, setAddingSku] = useState<string | null>(null);
  const [dbChecked, setDbChecked] = useState(false);

  useEffect(() => {
    setArticles(loadPublishedArticles());
    setBookmarks(getBookmarkedArticleIds());
    fetchPublicArticles()
      .then((res) => {
        if (res.items.length > 0) {
          setArticles((prev) => {
            const dbList = res.items.map(mapCmsArticleToDetail);
            const dbSlugs = new Set(dbList.map((d) => d.id));
            return [...dbList, ...prev.filter((p) => !dbSlugs.has(p.id))];
          });
        }
      })
      .catch(() => null)
      .finally(() => setDbChecked(true));
  }, []);

  const articleIdx = articles.findIndex((a) => a.id === slug);
  const article = articleIdx >= 0 ? articles[articleIdx] : null;

  if (!article) {
    if (!dbChecked) {
      return (
        <div className="container dv-page" style={{ padding: "56px 20px", textAlign: "center" }}>
          در حال بارگذاری مقاله از CMS درمالایت...
        </div>
      );
    }
    notFound();
  }

  const prevArticle = articleIdx > 0 ? articles[articleIdx - 1] : null;
  const nextArticle = articleIdx < articles.length - 1 ? articles[articleIdx + 1] : null;
  const relatedArticles = articles.filter((a) => a.id !== article.id).slice(0, 2);
  const isSaved = bookmarks.includes(article.id);

  return (
    <div
      className="dv-container dv-content-page"
      style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 72, maxWidth: 960 }}
    >
      {/* Breadcrumb Hierarchy */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/magazine">مجله</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{article.title}</span>
      </nav>

      {/* Article Header */}
      <article
        style={{
          background: "var(--dv-paper, #FFFFFF)",
          border: "1px solid var(--dv-sand, #E8E2DC)",
          borderRadius: 24,
          overflow: "hidden",
          boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
        }}
      >
        <div
          className="dv-article-art"
          data-tone={article.tone}
          style={{
            minHeight: 168,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px clamp(20px, 4vw, 40px)",
          }}
        >
          <div>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 14px",
                borderRadius: 999,
                background: "rgba(251, 248, 245, 0.92)",
                color: "var(--dv-action, #5C2E42)",
                fontSize: "0.78rem",
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              <Sparkles size={13} strokeWidth={2} aria-hidden="true" />
              <span>{article.category}</span>
            </span>
            <p
              style={{
                margin: 0,
                fontSize: "0.84rem",
                color: "var(--dv-paper, #FBF8F5)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 14,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <User size={14} strokeWidth={1.8} aria-hidden="true" />
                {article.author}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Calendar size={14} strokeWidth={1.8} aria-hidden="true" />
                {article.publishedAt}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Clock size={14} strokeWidth={1.8} aria-hidden="true" />
                {formatFaNumber(article.minutes)} دقیقه مطالعه
              </span>
            </p>
          </div>
          <span className="dv-article-glyph" aria-hidden="true" style={{ fontSize: "2.4rem" }}>
            {article.glyph}
          </span>
        </div>

        <div style={{ padding: "clamp(22px, 4vw, 42px)" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 14,
              marginBottom: 20,
            }}
          >
            <h1
              style={{
                fontSize: "clamp(1.4rem, 2.5vw, 2rem)",
                fontWeight: 800,
                color: "var(--dv-navy, #3D1F2D)",
                lineHeight: 1.45,
                margin: 0,
                flex: "1 1 420px",
              }}
            >
              {article.title}
            </h1>

            <button
              type="button"
              onClick={() => setBookmarks(toggleArticleBookmark(article.id))}
              className={isSaved ? "dv-primary-btn" : "dv-outline-btn"}
              style={{
                minHeight: 44,
                paddingInline: 16,
                fontSize: "0.84rem",
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck size={16} strokeWidth={2} aria-hidden="true" />
                  <span>ذخیره‌شده در لیست مطالعه</span>
                </>
              ) : (
                <>
                  <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>ذخیره برای مطالعه بعدی</span>
                </>
              )}
            </button>
          </div>

          <p
            style={{
              fontSize: "1.02rem",
              lineHeight: 1.85,
              color: "var(--dv-ink-soft, #594F53)",
              padding: "16px 20px",
              borderRadius: 16,
              background: "var(--dv-surface, #F2EEE9)",
              borderRight: "3px solid var(--dv-action, #5C2E42)",
              marginBottom: 28,
            }}
          >
            {article.summary}
          </p>

          <div style={{ display: "grid", gap: 24 }}>
            {article.body.map(([heading, text], idx) => (
              <section key={idx}>
                <h2
                  style={{
                    fontSize: "1.12rem",
                    fontWeight: 800,
                    color: "var(--dv-navy, #3D1F2D)",
                    marginBottom: 8,
                  }}
                >
                  {formatFaNumber(idx + 1)}. {heading}
                </h2>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.95, color: "var(--dv-ink, #1F1A1C)", margin: 0 }}>
                  {text}
                </p>
              </section>
            ))}
          </div>

          {/* Shoppable Referenced Formulations */}
          {article.products.length > 0 && (
            <section
              style={{
                marginTop: 34,
                paddingTop: 24,
                borderTop: "1px solid var(--dv-sand, #E8E2DC)",
              }}
              aria-label="فرمولاسیون‌های مرتبط"
            >
              <span className="dv-section-kicker">REFERENCED FORMULATIONS</span>
              <h2 style={{ fontSize: "1.08rem", color: "var(--dv-navy, #3D1F2D)", margin: "4px 0 14px" }}>
                محصولات تخصصی اشاره‌شده در این پرونده
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
                {article.products.map((p) => (
                  <div
                    key={p.sku}
                    style={{
                      background: "var(--dv-paper)",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      borderRadius: 16,
                      padding: 16,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div>
                      <strong style={{ display: "block", fontSize: "0.94rem", color: "var(--dv-navy, #3D1F2D)" }}>
                        {p.name}
                      </strong>
                      <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)" }}>
                        {p.volume} • کد {p.sku}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Link
                        href={`/products/${p.slug}`}
                        className="dv-outline-btn"
                        style={{ minHeight: 40, fontSize: "0.8rem", padding: "6px 14px", display: "inline-flex", alignItems: "center", gap: 6 }}
                      >
                        <ShoppingBag size={14} strokeWidth={1.8} aria-hidden="true" />
                        <span>بررسی محصول</span>
                      </Link>
                      <button
                        type="button"
                        className="dv-primary-btn"
                        disabled={addingSku === p.sku}
                        style={{ minHeight: 40, fontSize: "0.8rem", padding: "6px 14px", display: "inline-flex", alignItems: "center", gap: 5 }}
                        onClick={async () => {
                          setAddingSku(p.sku);
                          try {
                            await add(p.sku, 1);
                            openDrawer();
                          } catch {
                            window.location.href = `/products/${p.slug}`;
                          } finally {
                            setAddingSku(null);
                          }
                        }}
                      >
                        <Plus size={14} strokeWidth={2} aria-hidden="true" />
                        <span>{addingSku === p.sku ? "در حال افزودن..." : "افزودن به سبد"}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      {/* Prev / Next Editorial Continuation */}
      <nav
        aria-label="ناوبری بین مقالات"
        style={{
          marginTop: 24,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 14,
        }}
      >
        {prevArticle ? (
          <Link
            href={`/magazine/${prevArticle.id}`}
            style={{
              padding: "18px 20px",
              borderRadius: 24,
              background: "#FBF8F5",
              border: "1px solid #E8E2DC",
              textDecoration: "none",
            }}
          >
            <small style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--dv-muted, #705649)", marginBottom: 6 }}>
              <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>مقاله قبلی</span>
            </small>
            <strong style={{ display: "block", color: "var(--dv-navy, #3D1F2D)", fontSize: "0.9rem" }}>{prevArticle.title}</strong>
          </Link>
        ) : (
          <div />
        )}
        {nextArticle ? (
          <Link
            href={`/magazine/${nextArticle.id}`}
            style={{
              padding: "18px 20px",
              borderRadius: 24,
              background: "#FBF8F5",
              border: "1px solid #E8E2DC",
              textDecoration: "none",
              textAlign: "left",
            }}
          >
            <small style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "var(--dv-muted, #705649)", marginBottom: 6 }}>
              <span>مقاله بعدی</span>
              <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
            </small>
            <strong style={{ display: "block", color: "var(--dv-navy, #3D1F2D)", fontSize: "0.9rem" }}>{nextArticle.title}</strong>
          </Link>
        ) : (
          <div />
        )}
      </nav>

      {/* Related Reading Shelf */}
      {relatedArticles.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ fontSize: "1.1rem", color: "var(--dv-navy, #3D1F2D)", margin: 0 }}>
              ادامه مطالعه در مجله درمالایت
            </h2>
            <Link href="/magazine" style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--dv-action, #5C2E42)" }}>
              بازگشت به آرشیو مجله ←
            </Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                href={`/magazine/${rel.id}`}
                style={{
                  padding: 18,
                  borderRadius: 18,
                  background: "var(--dv-paper, #FFFFFF)",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  textDecoration: "none",
                }}
              >
                <span className="dv-section-kicker" style={{ display: "block", marginBottom: 6 }}>{rel.category}</span>
                <strong style={{ display: "block", color: "var(--dv-navy, #3D1F2D)", fontSize: "0.94rem", marginBottom: 6 }}>
                  {rel.title}
                </strong>
                <span style={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>
                  {formatFaNumber(rel.minutes)} دقیقه مطالعه
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
