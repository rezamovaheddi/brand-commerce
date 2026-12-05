"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowUpLeft, Bookmark, BookOpen, Clock, Search, X } from "lucide-react";
import { formatFaNumber } from "../../lib/format";
import { useCart } from "../../components/cart/CartProvider";
import {
  DEFAULT_ARTICLES,
  getBookmarkedArticleIds,
  loadPublishedArticles,
  toggleArticleBookmark,
  type MagazineArticle,
} from "../../lib/magazine-data";
import { fetchPublicArticles, type CmsArticleDto } from "../../lib/cms-client";

function mapCmsArticleToMagazine(a: CmsArticleDto, idx: number): MagazineArticle {
  const tones = ["navy", "warm", "lilac"] as const;
  const paragraphs = a.bodyMd
    .split(/\n{2,}/)
    .map((block): [string, string] => {
      const lines = block.trim().split("\n");
      const heading = lines[0]?.startsWith("#") ? lines[0].replace(/^#+\s*/, "").trim() : "تحلیل علمی";
      const bodyText = lines[0]?.startsWith("#") ? lines.slice(1).join(" ").trim() || heading : block.trim();
      return [heading, bodyText];
    })
    .filter((pair) => pair[1].length > 0);
  const skus = Array.isArray(a.relatedSkusJson) ? a.relatedSkusJson : [];
  return {
    id: a.slug,
    category: a.category,
    topic: a.category.includes("آبرسان") || a.category.includes("صبح") ? "routine" : "science",
    title: a.titleFa,
    summary: a.excerptFa,
    minutes: a.readTimeMin,
    author: a.authorName,
    publishedAt: a.publishedAt ? new Date(a.publishedAt).toLocaleDateString("fa-IR") : "۱۴۰۵/۰۸/۰۱",
    tone: tones[idx % tones.length],
    glyph: "✦",
    body: paragraphs.length > 0 ? paragraphs : [["نمای کلی", a.excerptFa]],
    products: skus.map((sku) => ({
      name: `فرمولاسیون درمالایت (${sku})`,
      volume: "نسخه استاندارد کلینیکی",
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

export default function MagazinePage() {
  const { add, openDrawer } = useCart();
  const [articles, setArticles] = useState<MagazineArticle[]>(DEFAULT_ARTICLES);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [activeTopic, setActiveTopic] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [readingArticle, setReadingArticle] = useState<MagazineArticle | null>(null);
  const [addingSku, setAddingSku] = useState<string | null>(null);

  useEffect(() => {
    setArticles(loadPublishedArticles());
    setBookmarks(getBookmarkedArticleIds());
    fetchPublicArticles()
      .then((res) => {
        if (res.items.length > 0) {
          setArticles(res.items.map(mapCmsArticleToMagazine));
        }
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!readingArticle) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setReadingArticle(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [readingArticle]);

  const filteredArticles = articles.filter((a) => {
    const topicOk =
      activeTopic === "all" ||
      (activeTopic === "saved" ? bookmarks.includes(a.id) : a.topic === activeTopic);
    const q = searchTerm.trim();
    const qOk =
      !q ||
      a.title.includes(q) ||
      a.summary.includes(q) ||
      a.category.includes(q);
    return topicOk && qOk;
  });

  return (
    <div className="dv-container dv-content-page dv-magazine-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">مجله علمی</span>
      </nav>

      {/* Editorial Warm Hero */}
      <section className="dv-editorial-hero" aria-label="معرفی مجله علمی درمالایت" style={{ marginBottom: 28 }}>
        <div className="dv-editorial-hero-copy">
          <span className="dv-section-kicker">EDITORIAL & SKINCARE SCIENCE</span>
          <h1>مجله مراقبت و علم پوست درمالایت</h1>
          <p>
            مقالاتی برای شناخت دقیق‌تر، تصمیم‌گیری آگاهانه و مراقبت اصولی از پوست. محتوای این مجله با پرونده‌های CMS حاکمیت بالینی همگام است.
          </p>
          <div className="dv-editorial-hero-meta">
            <span>تحلیل علمی ترکیبات INCI</span>
            <span>روتین‌های برپایه شواهد</span>
            <span>بازبینی تخصصی داروسازی</span>
          </div>
        </div>
        <div className="dv-editorial-hero-art" aria-hidden="true">
          <div className="dv-journal-orbit orbit-one" />
          <div className="dv-journal-orbit orbit-two" />
          <div className="dv-journal-paper">
            <span>DERMALIGHT</span>
            <strong>Skin<br />Science</strong>
            <small>CLINICAL JOURNAL</small>
          </div>
          <span className="dv-journal-star star-a">✦</span>
          <span className="dv-journal-star star-b">✧</span>
        </div>
      </section>

      {/* Filter Chips & Instant Search */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 28,
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            { id: "all", label: `همه مقالات (${formatFaNumber(articles.length)})` },
            { id: "science", label: "علم پوست" },
            { id: "routine", label: "راهنمای روتین" },
            { id: "ingredients", label: "ترکیبات INCI" },
            { id: "saved", label: `ذخیره‌شده (${formatFaNumber(bookmarks.length)})` },
          ].map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={activeTopic === chip.id ? "dv-primary-btn" : "dv-outline-btn"}
              onClick={() => setActiveTopic(chip.id)}
              style={{ fontSize: "0.84rem", padding: "6px 16px", minHeight: 42, borderRadius: 9999 }}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", width: "min(300px, 100%)" }}>
          <Search
            size={16}
            color="#705649"
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 14,
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
            }}
          />
          <input
            type="search"
            aria-label="جستجو در مقالات مجله"
            placeholder="جستجو در عنوان یا ترکیبات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              minHeight: 42,
              padding: "8px 40px 8px 14px",
              borderRadius: 9999,
              border: "1px solid var(--dv-sand, #E8E2DC)",
              background: "#FFFFFF",
              color: "var(--dv-ink, #1F1A1C)",
              fontSize: "0.86rem",
              width: "100%",
            }}
          />
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div
          style={{
            padding: "48px 24px",
            textAlign: "center",
            borderRadius: 22,
            background: "var(--dv-paper, #FFFFFF)",
            border: "1px dashed var(--dv-sand, #E8E2DC)",
          }}
        >
          <p style={{ color: "var(--dv-muted, #705649)", marginBottom: 14 }}>
            مقاله‌ای با این فیلتر یافت نشد.
          </p>
          <button
            type="button"
            className="dv-outline-btn"
            onClick={() => {
              setActiveTopic("all");
              setSearchTerm("");
            }}
          >
            نمایش همه مقالات
          </button>
        </div>
      ) : (
        <div className="dv-magazine-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 22 }}>
          {filteredArticles.map((article) => {
            const isSaved = bookmarks.includes(article.id);
            return (
              <article
                key={article.id}
                className="dv-article-card"
                style={{
                  backgroundColor: "var(--dv-paper, #FFFFFF)",
                  borderRadius: 24,
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
                }}
              >
                <div className="dv-article-art" data-tone={article.tone} aria-hidden="true">
                  <span className="dv-article-glyph">{article.glyph}</span>
                </div>

                <div style={{ padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        paddingBottom: 10,
                        marginBottom: 12,
                        borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
                      }}
                    >
                      <span className="dv-section-kicker" style={{ margin: 0, color: "#5C2E42" }}>{article.category}</span>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          fontSize: "0.78rem",
                          color: "var(--dv-muted, #705649)",
                        }}
                      >
                        <Clock size={13} aria-hidden="true" />
                        {formatFaNumber(article.minutes)} دقیقه مطالعه
                      </span>
                    </div>
                    <h2 style={{ fontSize: "1.14rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)", marginBottom: 10, lineHeight: 1.5 }}>
                      <Link href={`/magazine/${article.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                        {article.title}
                      </Link>
                    </h2>
                    <p style={{ fontSize: "0.86rem", color: "var(--dv-ink-soft, #594F53)", lineHeight: 1.7, marginBottom: 18 }}>
                      {article.summary}
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button
                      type="button"
                      className="dv-soft-btn"
                      onClick={() => setReadingArticle(article)}
                      style={{
                        flex: 1,
                        minHeight: 42,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                      }}
                    >
                      <BookOpen size={15} aria-hidden="true" />
                      <span>مطالعه سریع</span>
                    </button>
                    <Link
                      href={`/magazine/${article.id}`}
                      className="dv-outline-btn"
                      style={{
                        minHeight: 42,
                        paddingInline: 14,
                        fontSize: "0.8rem",
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <span>صفحه مقاله</span>
                      <ArrowUpLeft size={14} aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      aria-label={isSaved ? "حذف از ذخیره‌شده‌ها" : "ذخیره مقاله"}
                      onClick={() => setBookmarks(toggleArticleBookmark(article.id))}
                      style={{
                        minWidth: 42,
                        minHeight: 42,
                        borderRadius: 12,
                        border: "1px solid var(--dv-sand, #E8E2DC)",
                        background: isSaved ? "#FBF8F5" : "#FFFFFF",
                        color: "var(--dv-action, #5C2E42)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                    >
                      <Bookmark size={16} fill={isSaved ? "#5C2E42" : "none"} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Editorial Continuation Strip */}
      <section
        className="dv-editorial-cta"
        style={{ marginTop: 40 }}
        aria-label="ادامه مسیر علمی و انتخاب محصول"
      >
        <div>
          <span className="dv-section-kicker">CLINICAL CONTINUATION</span>
          <h2>از مطالعه علمی تا انتخاب دقیق فرمولاسیون</h2>
          <p>ترکیبات فعال هر محصول را در میز آزمایشگاهی مقایسه کنید یا با مشاوران بالینی درمالایت گفتگو کنید.</p>
        </div>
        <div className="dv-inline-actions">
          <Link className="dv-primary-btn" href="/products">مرور کاتالوگ محصولات</Link>
          <Link className="dv-outline-btn" href="/compare">میز مقایسه فرمولاسیون</Link>
          <Link className="dv-outline-btn" href="/contact">مشاوره و تماس</Link>
        </div>
      </section>

      {/* Article Quick Reading Dialog Modal */}
      {readingArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="articleDialogTitle"
          onClick={() => setReadingArticle(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9995,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(61, 31, 45, 0.55)",
            backdropFilter: "blur(8px)",
            padding: 16,
          }}
        >
          <div
            className="dv-dialog dv-article-dialog"
            onClick={(e) => e.stopPropagation()}
            style={{
              display: "block",
              width: "100%",
              maxWidth: 720,
              maxHeight: "90vh",
              overflowY: "auto",
              backgroundColor: "var(--dv-paper, #FFFFFF)",
              borderRadius: 24,
              border: "1px solid var(--dv-sand, #E8E2DC)",
              boxShadow: "var(--dv-shadow-lg, 0 24px 60px rgba(31, 26, 28, 0.14))",
            }}
          >
            <div className="dv-dialog-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid var(--dv-sand, #E8E2DC)" }}>
              <div>
                <span className="dv-section-kicker">{readingArticle.category}</span>
                <h2 id="articleDialogTitle" style={{ margin: 0, fontSize: "1.2rem", color: "var(--dv-navy, #3D1F2D)" }}>
                  {readingArticle.title}
                </h2>
              </div>
              <button
                type="button"
                className="dv-dialog-close"
                onClick={() => setReadingArticle(null)}
                aria-label="بستن مقاله"
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "var(--dv-muted, #705649)", minWidth: 44, minHeight: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="dv-dialog-body" style={{ padding: "24px 28px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", alignItems: "center", gap: 10, color: "var(--dv-muted, #705649)", fontSize: "0.82rem", marginBottom: 20 }}>
                <span>مدت مطالعه: {formatFaNumber(readingArticle.minutes)} دقیقه • {readingArticle.author}</span>
                <Link href={`/magazine/${readingArticle.id}`} onClick={() => setReadingArticle(null)} style={{ color: "var(--dv-action, #5C2E42)", fontWeight: 700 }}>
                  باز کردن صفحه اختصاصی ↗
                </Link>
              </div>

              {readingArticle.body.map(([heading, text], idx) => (
                <div key={idx} style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: "1rem", color: "var(--dv-navy, #3D1F2D)", marginBottom: 8, fontWeight: 700 }}>
                    {heading}
                  </h3>
                  <p style={{ fontSize: "0.92rem", color: "var(--dv-ink, #1F1A1C)", lineHeight: 1.85, margin: 0 }}>
                    {text}
                  </p>
                </div>
              ))}

              {/* Shoppable Products Card using verified SKUs */}
              {readingArticle.products.length > 0 && (
                <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--dv-sand, #E8E2DC)" }}>
                  <span className="dv-section-kicker">SHOPPABLE ROUTINE</span>
                  <h4 style={{ fontSize: "0.95rem", color: "var(--dv-navy, #3D1F2D)", marginBottom: 12 }}>محصولات اشاره‌شده در این مقاله:</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                    {readingArticle.products.map((p) => (
                      <div
                        key={p.sku}
                        className="dv-shoppable-card"
                        style={{
                          backgroundColor: "var(--dv-paper)",
                          border: "1px solid var(--dv-sand, #E8E2DC)",
                          borderRadius: 16,
                          padding: 16,
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        <strong style={{ fontSize: "0.9rem", color: "var(--dv-navy, #3D1F2D)" }}>{p.name}</strong>
                        <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)" }}>{p.volume} • کیفیت گرید دارویی</span>
                        <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                          <Link href={`/products/${p.slug}`} className="dv-outline-btn" style={{ fontSize: "0.78rem", padding: "6px 12px" }}>
                            مشاهده محصول
                          </Link>
                          <button
                            type="button"
                            className="dv-primary-btn"
                            disabled={addingSku === p.sku}
                            style={{ fontSize: "0.78rem", padding: "6px 12px" }}
                            onClick={async () => {
                              setAddingSku(p.sku);
                              try {
                                await add(p.sku, 1);
                                setReadingArticle(null);
                                openDrawer();
                              } catch {
                                setReadingArticle(null);
                                window.location.href = `/products/${p.slug}`;
                              } finally {
                                setAddingSku(null);
                              }
                            }}
                          >
                            {addingSku === p.sku ? "در حال افزودن..." : "افزودن به سبد"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
