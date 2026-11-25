"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatFaNumber } from "../../lib/format";
import { useCart } from "../../components/cart/CartProvider";

interface Article {
  id: string;
  topic: "science" | "routine" | "ingredients";
  category: string;
  title: string;
  summary: string;
  minutes: number;
  tone: "navy" | "warm" | "lilac";
  glyph: string;
  products: Array<{ id: string; name: string; volume: string; slug: string }>;
  body: Array<[string, string]>;
}

const ARTICLES: Article[] = [
  {
    id: "skin-barrier-basics",
    topic: "science",
    category: "علم پوست",
    title: "سد دفاعی پوست؛ از واژه تا شناخت روزمره",
    summary: "نگاهی عمومی به نقش سد پوستی، رطوبت و عواملی که می‌توانند تجربه پوست را تغییر دهند.",
    minutes: 5,
    tone: "navy",
    glyph: "✧",
    products: [{ id: "caviar-cream", name: "کرم مغذی بازسازنده خاویار", volume: "۵۰ گرم", slug: "ethereal-cream-cleanser" }],
    body: [
      ["شروع از یک مفهوم ساده", "سطح پوست فقط یک پوشش ظاهری نیست. لایه بیرونی پوست در کنار چربی‌های طبیعی و ساختار سلولی، بخشی از سد دفاعی بدن را شکل می‌دهد. این مطلب یک مرور عمومی است و درباره وضعیت پوست هیچ فردی تشخیص ارائه نمی‌کند."],
      ["چه چیزهایی را ثبت کنیم؟", "احساس کشیدگی، خشکی، قرمزی یا تغییرات فصلی را در یک بازه زمانی یادداشت کنید. تغییر هم‌زمان چند محصول، شناسایی عامل احتمالی را دشوار می‌کند؛ در صورت واکنش شدید یا پایدار، ارزیابی متخصص سلامت اولویت دارد."],
      ["یک رویکرد محتاطانه", "به جای افزودن هم‌زمان چند محصول جدید، ترکیبات و دستور مصرف را از برچسب رسمی بخوانید و هر تغییر را با احتیاط انجام دهید. فهرست INCI و داده‌های ایمنی هر محصول باید از پرونده رسمی آن دریافت شود."],
    ],
  },
  {
    id: "build-simple-routine",
    topic: "routine",
    category: "راهنمای روتین",
    title: "چطور یک روتین ساده و قابل‌پیگیری بسازیم؟",
    summary: "یک چارچوب ساده برای ثبت مراحل، زمان استفاده و واکنش پوست؛ بدون وعده نتیجه یکسان برای همه.",
    minutes: 4,
    tone: "warm",
    glyph: "◌",
    products: [
      { id: "elixir-gold", name: "اکسیر جوانساز سلولی", volume: "۵۰ میلی‌لیتر", slug: "ethereal-hyaluronic-serum" },
      { id: "caviar-cream", name: "کرم مغذی بازسازنده خاویار", volume: "۵۰ گرم", slug: "ethereal-cream-cleanser" },
    ],
    body: [
      ["کمتر، اما قابل‌پیگیری", "برای شروع، مراحل فعلی مراقبت را بنویسید و مشخص کنید هر محصول چه نقشی دارد. روتین پیچیده، اگر قابل‌پیگیری نباشد، ارزیابی تجربه شخصی را دشوار می‌کند."],
      ["ترتیب و دستور مصرف", "ترتیب و دفعات استفاده باید از برچسب و راهنمای رسمی هر محصول پیروی کند. از تعمیم یک روش مصرف به همه فرمولاسیون‌ها خودداری کنید."],
      ["ثبت تغییرات", "زمان شروع، دفعات استفاده و هر واکنش قابل‌توجه را ثبت کنید. در صورت بروز حساسیت یا تحریک، استفاده را متوقف و در صورت نیاز با متخصص مشورت کنید."],
    ],
  },
  {
    id: "read-inci",
    topic: "ingredients",
    category: "ترکیبات",
    title: "خواندن فهرست INCI بدون گم‌شدن در نام‌ها",
    summary: "INCI چیست، چرا نام علمی اهمیت دارد و هنگام بررسی ترکیبات به چه مواردی باید دقت کرد؟",
    minutes: 6,
    tone: "lilac",
    glyph: "⌘",
    products: [{ id: "elixir-gold", name: "اکسیر جوانساز سلولی", volume: "۵۰ میلی‌لیتر", slug: "ethereal-hyaluronic-serum" }],
    body: [
      ["INCI چه چیزی را نشان می‌دهد؟", "INCI سامانه نام‌گذاری بین‌المللی برای درج نام مواد آرایشی و بهداشتی است. این فهرست به شناسایی نام مواد کمک می‌کند، اما به‌تنهایی اثربخشی، غلظت دقیق یا سازگاری محصول با یک فرد را ثابت نمی‌کند."],
      ["نام ماده را با ادعای محصول یکی نکنید", "وجود نام یک ماده در فهرست، به‌تنهایی به معنی نتیجه بالینی خاص نیست. غلظت، فرمول نهایی، روش آزمون و شواهد پشتیبان باید جداگانه بررسی شوند."],
      ["اطلاعاتی که باید در PDP ببینید", "نام INCI، نقش اعلام‌شده، هشدارهای رسمی، اطلاعات سازنده و روش مصرف باید دقیق و با مدارک محصول هماهنگ باشند. در این نسخه داده‌های ترکیبی نمونه‌اند و برای تصمیم خرید قابل استناد نیستند."],
    ],
  },
  {
    id: "patch-test-awareness",
    topic: "science",
    category: "علم پوست",
    title: "آزمون موضعی؛ یک ملاحظه احتیاطی، نه تضمین ایمنی",
    summary: "چرا بررسی راهنمای رسمی و توجه به واکنش پوست اهمیت دارد و محدودیت آزمون خانگی چیست.",
    minutes: 4,
    tone: "warm",
    glyph: "◇",
    products: [],
    body: [
      ["یک آزمون ساده همه‌چیز را پیش‌بینی نمی‌کند", "آزمون موضعی خانگی جایگزین تست ایمنی رسمی، ارزیابی متخصص یا توصیه پزشکی نیست. واکنش‌ها می‌توانند به فرمولاسیون، شرایط فرد و نحوه استفاده وابسته باشند."],
      ["به راهنمای محصول رجوع کنید", "محل و مدت آزمون، دفعات مصرف و هشدارها را تنها از راهنمای رسمی همان محصول دریافت کنید. یک دستور عمومی را نمی‌توان برای تمام مواد یا محصولات معتبر دانست."],
      ["در صورت واکنش", "در صورت بروز واکنش، مصرف را متوقف کنید و برای علائم شدید یا ماندگار به متخصص سلامت مراجعه کنید. این مطلب تشخیص یا درمان ارائه نمی‌کند."],
    ],
  },
  {
    id: "ingredient-transparency",
    topic: "ingredients",
    category: "ترکیبات",
    title: "شفافیت ترکیبات یعنی چه اطلاعاتی باید منتشر شود؟",
    summary: "از نام ماده تا منبع ادعا؛ چک‌لیستی برای صفحه محصولی که به اعتماد کمک می‌کند.",
    minutes: 5,
    tone: "navy",
    glyph: "✦",
    products: [{ id: "lumina-essence", name: "اسانس پمپی درخشان‌کننده طلا", volume: "۶۰ میلی‌لیتر", slug: "ethereal-fluid-sunscreen-spf50" }],
    body: [
      ["فهرست مواد کافی نیست", "کاربر برای ارزیابی محصول به نام رسمی مواد، نقش اعلام‌شده، محدودیت‌ها، هشدارها و دستور مصرف نیاز دارد. اطلاعات باید به همان SKU و فرمولاسیون متصل باشد."],
      ["ادعا باید قابل ردیابی باشد", "هر ادعای بالینی باید روش آزمون، تعداد نمونه، بازه زمانی، معیار سنجش و منبع گزارش را روشن کند. بدون این داده‌ها، عدد یا وعده عملکردی نباید منتشر شود."],
      ["مستندات در کنار تجربه", "تجربه بصری و محتوای تحریریه‌ای می‌تواند به فهم کمک کند؛ اما جایگزین داده تأییدشده، گواهی یا اطلاعات ایمنی نیست."],
    ],
  },
  {
    id: "morning-evening",
    topic: "routine",
    category: "راهنمای روتین",
    title: "ثبت روتین صبح و شب در یک دفترچه شخصی",
    summary: "یک الگوی ساده برای جداکردن مراحل روزانه و بررسی تغییرات در طول زمان.",
    minutes: 3,
    tone: "lilac",
    glyph: "☼",
    products: [
      { id: "caviar-cream", name: "کرم مغذی بازسازنده خاویار", volume: "۵۰ گرم", slug: "ethereal-cream-cleanser" },
      { id: "lumina-essence", name: "اسانس پمپی درخشان‌کننده طلا", volume: "۶۰ میلی‌لیتر", slug: "ethereal-fluid-sunscreen-spf50" },
    ],
    body: [
      ["روتین را به زبان خود بنویسید", "نام محصول، زمان استفاده و دستور روی بسته‌بندی را یادداشت کنید. اگر محصولی فقط برای زمان یا شرایط خاص طراحی شده است، همان راهنمای رسمی را دنبال کنید."],
      ["تغییر را آرام انجام دهید", "افزودن هم‌زمان چند محصول می‌تواند تشخیص عامل تغییر را دشوار کند. در مورد ترکیب مواد فعال، حساسیت یا شرایط خاص، از متخصص راهنمایی بگیرید."],
      ["هدف، مشاهده دقیق‌تر است", "این دفترچه برای منظم‌کردن تجربه شخصی است و به‌تنهایی نشان‌دهنده اثربخشی یا ایمنی محصول نیست."],
    ],
  },
];

export default function MagazinePage() {
  const { add, openDrawer } = useCart();
  const [activeTopic, setActiveTopic] = useState<string>("all");
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);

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

  const filteredArticles =
    activeTopic === "all" ? ARTICLES : ARTICLES.filter((a) => a.topic === activeTopic);

  return (
    <div className="dv-container dv-content-page dv-magazine-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">مجله</span>
      </nav>

      {/* Editorial Warm Hero */}
      <section className="dv-editorial-hero" aria-label="معرفی مجله علمی درمالایت" style={{ marginBottom: 32 }}>
        <div className="dv-editorial-hero-copy">
          <span className="dv-section-kicker">EDITORIAL & SKINCARE SCIENCE</span>
          <h1>مجله مراقبت و علم پوست درمالایت</h1>
          <p>
            مقالاتی برای شناخت دقیق‌تر، تصمیم‌گیری آگاهانه و مراقبت اصولی از پوست. این مطالب آموزشی هستند و جایگزین تشخیص یا درمان تخصصی نیستند.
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

      {/* Filter Chips */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 32 }}>
        {[
          { id: "all", label: "همه مقالات" },
          { id: "science", label: "علم پوست" },
          { id: "routine", label: "راهنمای روتین" },
          { id: "ingredients", label: "ترکیبات INCI" },
        ].map((chip) => (
          <button
            key={chip.id}
            type="button"
            className={activeTopic === chip.id ? "dv-primary-btn" : "dv-outline-btn"}
            onClick={() => setActiveTopic(chip.id)}
            style={{ fontSize: "0.84rem", padding: "6px 16px", borderRadius: 9999 }}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      <div className="dv-magazine-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
        {filteredArticles.map((article) => (
          <article
            key={article.id}
            className="dv-article-card"
            style={{
              backgroundColor: "var(--dv-paper, #FAF7F3)",
              borderRadius: 22,
              border: "1px solid var(--dv-sand, #D8C8BC)",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))",
            }}
          >
            <div className="dv-article-art" data-tone={article.tone} aria-hidden="true">
              <span className="dv-article-glyph">{article.glyph}</span>
            </div>

            <div style={{ padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className="dv-section-kicker" style={{ margin: 0 }}>{article.category}</span>
                  <span style={{ fontSize: "0.78rem", color: "var(--dv-muted, #705649)" }}>
                    {formatFaNumber(article.minutes)} دقیقه مطالعه
                  </span>
                </div>
                <h2 style={{ fontSize: "1.18rem", fontWeight: 700, color: "var(--dv-navy, #172343)", marginBottom: 10, lineHeight: 1.5 }}>
                  {article.title}
                </h2>
                <p style={{ fontSize: "0.88rem", color: "var(--dv-ink-soft, #584A3E)", lineHeight: 1.7, marginBottom: 20 }}>
                  {article.summary}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  className="dv-soft-btn"
                  onClick={() => setReadingArticle(article)}
                  style={{ width: "100%", textAlign: "center" }}
                >
                  مطالعه کامل مقاله ←
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Article Reading Dialog Modal */}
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
            backgroundColor: "rgba(23, 35, 67, 0.55)",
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
              backgroundColor: "var(--dv-paper, #FAF7F3)",
              borderRadius: 24,
              border: "1px solid var(--dv-sand, #D8C8BC)",
              boxShadow: "var(--dv-shadow-lg, 0 24px 60px rgba(35, 26, 21, 0.14))",
            }}
          >
            <div className="dv-dialog-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: "1px solid var(--dv-sand, #D8C8BC)" }}>
              <div>
                <span className="dv-section-kicker">{readingArticle.category}</span>
                <h2 id="articleDialogTitle" style={{ margin: 0, fontSize: "1.2rem", color: "var(--dv-navy, #172343)" }}>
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
                ✕
              </button>
            </div>

            <div className="dv-dialog-body" style={{ padding: "24px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--dv-muted, #705649)", fontSize: "0.82rem", marginBottom: 20 }}>
                <span>مدت مطالعه: {formatFaNumber(readingArticle.minutes)} دقیقه</span>
                <span>•</span>
                <span>تحریریه علمی درمالایت</span>
              </div>

              {readingArticle.body.map(([heading, text], idx) => (
                <div key={idx} style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: "1rem", color: "var(--dv-navy, #172343)", marginBottom: 8, fontWeight: 700 }}>
                    {heading}
                  </h3>
                  <p style={{ fontSize: "0.92rem", color: "var(--dv-ink, #231A15)", lineHeight: 1.85, margin: 0 }}>
                    {text}
                  </p>
                </div>
              ))}

              {/* Shoppable Products Card */}
              {readingArticle.products.length > 0 && (
                <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--dv-sand, #D8C8BC)" }}>
                  <span className="dv-section-kicker">SHOPPABLE ROUTINE</span>
                  <h4 style={{ fontSize: "0.95rem", color: "var(--dv-navy, #172343)", marginBottom: 12 }}>محصولات اشاره‌شده در این مقاله:</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                    {readingArticle.products.map((p) => (
                      <div
                        key={p.id}
                        className="dv-shoppable-card"
                        style={{
                          backgroundColor: "#FFFFFF",
                          border: "1px solid var(--dv-sand, #D8C8BC)",
                          borderRadius: 16,
                          padding: 16,
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                        }}
                      >
                        <strong style={{ fontSize: "0.9rem", color: "var(--dv-navy, #172343)" }}>{p.name}</strong>
                        <span style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)" }}>{p.volume} • کیفیت گرید دارویی</span>
                        <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                          <Link href={`/products/${p.slug}`} className="dv-outline-btn" style={{ fontSize: "0.78rem", padding: "6px 12px" }}>
                            مشاهده محصول
                          </Link>
                          <button
                            type="button"
                            className="dv-primary-btn"
                            disabled={addingProductId === p.id}
                            style={{ fontSize: "0.78rem", padding: "6px 12px" }}
                            onClick={async () => {
                              setAddingProductId(p.id);
                              try {
                                await add(p.slug, 1);
                                setReadingArticle(null);
                              } catch {
                                setReadingArticle(null);
                                openDrawer();
                              } finally {
                                setAddingProductId(null);
                              }
                            }}
                          >
                            {addingProductId === p.id ? "در حال افزودن..." : "افزودن به سبد"}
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
