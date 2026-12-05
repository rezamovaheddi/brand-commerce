"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { HelpCircle, MessageSquare, Minus, Phone, Plus, Search, Sparkles } from "lucide-react";

const FAQ_CATEGORIES = [
  { id: "all", label: "همه موضوعات" },
  { id: "authenticity", label: "اصالت و زنجیره سرد" },
  { id: "shipping", label: "سفارش و ارسال" },
  { id: "skincare", label: "مشاوره و مصرف" },
  { id: "b2b", label: "همکاری کلینیکی و B2B" },
] as const;

const FAQ_ITEMS = [
  {
    id: "auth-1",
    cat: "authenticity",
    q: "چگونه از اصالت محصولات درمالایت مطمئن شویم؟",
    a: "تمامی محصولات عرضه‌شده در درمالایت دارای برچسب اصالت، بچ‌کد قابل استعلام و ثبت رسمی TTAC هستند. علاوه بر این، نگهداری و ارسال کالاها تحت کنترل دمایی انجام می‌شود تا کیفیت مواد مؤثره حفظ شود.",
  },
  {
    id: "auth-2",
    cat: "authenticity",
    q: "ارسال با زنجیره سرد شامل چه محصولاتی است؟",
    a: "فرمولاسیون‌های حساس به دما مانند سرم‌های ویتامین C پایدار، پپتیدها، محصولات کربوکسی‌تراپی و اکتیوهای کلینیکی در بسته‌بندی عایق‌دار و دماکنترل‌شده ارسال می‌شوند.",
  },
  {
    id: "ship-1",
    cat: "shipping",
    q: "شرایط ارسال رایگان درمالایت چیست؟",
    a: "سفارش‌های بالای ۲٬۵۰۰٬۰۰۰ تومان به‌صورت رایگان ارسال می‌شوند. برای سفارش‌های بالای ۴٬۵۰۰٬۰۰۰ تومان علاوه بر ارسال رایگان، هدیه نمونه تخصصی (سمپل کلینیکی) نیز به بسته اضافه می‌شود.",
  },
  {
    id: "ship-2",
    cat: "shipping",
    q: "چگونه می‌توانم وضعیت سفارش و فاکتور خود را پیگیری کنم؟",
    a: "از بخش پیگیری سفارش در منو (مسیر /orders) کافی است شناسه سفارش خود را وارد کنید تا وضعیت پردازش، کد مرسوله و فاکتور کامل نمایش داده شود.",
  },
  {
    id: "skin-1",
    cat: "skincare",
    q: "اگر نوع پوست یا روتین مناسب خود را ندانم چه کار کنم؟",
    a: "می‌توانید از ابزار مشاور هوشمند پوست در نوار بالا یا صفحه مقایسه فرمولاسیون (/compare) استفاده کنید و یا از طریق بخش پشتیبانی (/support) با کارشناسان پوست مشورت بگیرید.",
  },
  {
    id: "skin-2",
    cat: "skincare",
    q: "آیا امکان بازگشت محصول در صورت عدم تطابق با پوست وجود دارد؟",
    a: "به دلیل ماهیت بهداشتی و درموکازمتیک، کالاهای پلمب و بازنشده تا ۷ روز پس از تحویل قابل بازگشت هستند. در صورت بروز آسیب فیزیکی یا مغایرت ارسال، تعویض کامل و رایگان انجام می‌شود.",
  },
  {
    id: "b2b-1",
    cat: "b2b",
    q: "کلینیک‌ها و داروخانه‌ها چگونه می‌توانند خرید عمده انجام دهند؟",
    a: "از طریق مرکز همکاری B2B (/b2b) می‌توانید درخواست نمایندگی ثبت کنید یا مستقیماً از فرم استعلام قیمت (/b2b/rfq) پیش‌فاکتور عمده و شرایط تولید OEM دریافت نمایید.",
  },
];

export default function FaqPage() {
  const [activeCat, setActiveCat] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catOk = activeCat === "all" || item.cat === activeCat;
      const qOk = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [activeCat, query]);

  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>پرسش‌های متداول</span>
      </nav>

      <section
        className="dv-editorial-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
        }}
      >
        <span className="dv-editorial-kicker" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
          راهنمای خرید و استانداردهای بالینی
        </span>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>پرسش‌های متداول (FAQ)</h1>
        <p style={{ maxWidth: "60ch", color: "var(--dv-text-secondary, #594F53)", marginBottom: 20 }}>
          پاسخ شفاف درباره اصالت محصولات، زنجیره سرد، ارسال، بازگشت کالا و همکاری کلینیکی درمالایت.
        </p>

        <div style={{ maxWidth: 480, position: "relative" }}>
          <label htmlFor="faq-search" className="dv-sr-only">
            جستجو در پرسش‌های متداول
          </label>
          <Search
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 14,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--dv-plum, #5C2E42)",
              pointerEvents: "none",
            }}
          />
          <input
            id="faq-search"
            type="search"
            className="dv-field-input"
            placeholder="عبارت مورد نظر را جستجو کنید (مثلاً: زنجیره سرد، اصالت، ارسال)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingRight: 42, borderRadius: 14 }}
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
          {FAQ_CATEGORIES.map((c) => {
            const active = activeCat === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCat(c.id)}
                style={{
                  minHeight: 38,
                  padding: "6px 14px",
                  borderRadius: 9999,
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  background: active ? "var(--dv-plum, #5C2E42)" : "var(--dv-paper, #FFFFFF)",
                  color: active ? "var(--dv-paper, #FFFFFF)" : "var(--dv-ink, #1F1A1C)",
                  border: `1px solid ${active ? "var(--dv-plum, #5C2E42)" : "var(--dv-sand, #E8E2DC)"}`,
                }}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="فهرست پرسش‌ها" style={{ display: "grid", gap: 12 }}>
        {filtered.length === 0 ? (
          <div className="dv-surface-card" style={{ textAlign: "center", padding: 32 }}>
            <p style={{ color: "var(--dv-muted, #705649)", marginBottom: 14 }}>
              پرسشی مطابق با عبارت جستجوشده یافت نشد.
            </p>
            <Link href="/support" className="dv-pill-btn-primary">
              ثبت پرسش مستقیم در پشتیبانی
            </Link>
          </div>
        ) : (
          filtered.map((item) => {
            const isOpen = openId === item.id;
            return (
              <article
                key={item.id}
                className="dv-surface-card"
                style={{
                  padding: 0,
                  overflow: "hidden",
                  borderRadius: 24,
                  background: "#FBF8F5",
                  border: "1px solid rgba(61, 31, 45, 0.1)",
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "18px 22px",
                    textAlign: "right",
                    fontWeight: 800,
                    fontSize: "0.98rem",
                    color: "var(--dv-plum-deep, #3D1F2D)",
                  }}
                >
                  <span>{item.q}</span>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: isOpen ? "var(--dv-plum, #5C2E42)" : "var(--dv-whisper, #F6EFF2)",
                      color: isOpen ? "#FFFFFF" : "var(--dv-plum, #5C2E42)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {isOpen ? <Minus size={16} strokeWidth={2} /> : <Plus size={16} strokeWidth={2} />}
                  </span>
                </button>
                {isOpen && (
                  <div
                    style={{
                      padding: "0 22px 20px",
                      color: "var(--dv-text-secondary, #594F53)",
                      fontSize: "0.92rem",
                      borderTop: "1px solid var(--dv-sand, #E8E2DC)",
                      paddingTop: 14,
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      <section
        className="dv-surface-card"
        style={{
          marginTop: 28,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          background: "#F2EEE9",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.15rem", marginBottom: 4, color: "var(--dv-plum-deep, #3D1F2D)", display: "inline-flex", alignItems: "center", gap: 8 }}>
            <HelpCircle size={18} strokeWidth={1.8} aria-hidden="true" style={{ color: "var(--dv-plum, #5C2E42)" }} />
            <span>پاسخ خود را پیدا نکردید؟</span>
          </h2>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--dv-text-secondary, #594F53)" }}>
            کارشناسان پشتیبانی و مشاوران درموکازمتیک آماده پاسخ‌گویی به شما هستند.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link href="/support" className="dv-pill-btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <MessageSquare size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>ثبت تیکت پشتیبانی</span>
          </Link>
          <Link href="/contact" className="dv-pill-btn-secondary" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Phone size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>تماس با ما</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
