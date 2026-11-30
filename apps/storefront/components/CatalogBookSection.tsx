"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ThreeBookCanvas, { type BookSpreadData } from "./ThreeBookCanvas";
import { useCart } from "./cart/CartProvider";

interface SpreadShelfItem {
  sku: string;
  slug: string;
  name: string;
  role: string;
  image: string;
  accent: string;
}

interface SpreadEntry extends BookSpreadData {
  quickSku: string;
  quickSlug: string;
  quickLabel: string;
  shelfItems: SpreadShelfItem[];
}

const SPREADS: SpreadEntry[] = [
  {
    id: "spread-1",
    label: "گستره ۱ از ۳ — مراحل مراقبت و کلکسیون درمالایت",
    chapter: "فصل اول • آیین مراقبت",
    quickSku: "DMV-CLN-150",
    quickSlug: "ethereal-gentle-cleanser",
    quickLabel: "+ افزودن فوم شست‌وشوی ملایم",
    rightTitle: "مراحل مراقبت",
    rightLead:
      "ساختار راهنمای مراقبت پوست در این بخش نمایش داده می‌شود؛ مراحل و ترتیب مصرف نهایی پس از تایید دستورالعمل رسمی هر محصول تکمیل خواهند شد.",
    rightBullets: [
      "پاک‌سازی ملایم بدون آسیب به چربی مفید پوست",
      "مرحله آماده‌سازی؛ محصول منتخب پس از تایید کاتالوگ",
      "مرحله استفاده از سرم مطابق برچسب رسمی محصول",
      "ماساژ روبه‌بالای صورت برای جذب حداکثری",
    ],
    rightHighlightTitle: "فوم شست‌وشوی ملایم درمالایت",
    rightHighlightDesc: "پاک‌کننده ملایم با کف ابریشمی و pH متعادل مناسب پوست‌های حساس.",
    rightPageNum: "صفحه ۰۱",
    rightImage: "/images/hero/item_pump.png",
    leftTitle: "سرم اکسیر جوانی و کرم مغذی",
    leftLead:
      "معرفی ترکیبات و سازگاری محصولات در این بخش بر اساس فهرست رسمی INCI و اسناد تاییدشده برند تکمیل می‌شود.",
    leftProducts: [
      {
        name: "سرم هیالورونیک",
        desc: "آبرسان عمقی و روشن‌کننده سلولی برای درخشش طبیعی.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#7A4B60",
        image: "/images/hero/item_dropper.png",
      },
      {
        name: "کرم بازسازی‌کننده",
        desc: "ترمیم سد دفاعی پوست با سرامید و شی‌باتر ارگانیک.",
        btnLabel: "+ افزودن کرم",
        btnColor: "#172343",
        image: "/images/hero/item_jar.png",
      },
    ],
    leftPageNum: "صفحه ۰۲",
    leftFooter: "کلکسیون علمی درمالایت",
    shelfItems: [
      {
        sku: "DMV-CLN-150",
        slug: "ethereal-gentle-cleanser",
        name: "فوم شست‌وشوی ملایم درمالایت",
        role: "گام اول • پاک‌سازی ابریشمی",
        image: "/images/hero/item_pump.png",
        accent: "#7A4B60",
      },
      {
        sku: "DMV-SRM-30H",
        slug: "ethereal-hyaluronic-serum",
        name: "سرم هیالورونیک درمالایت",
        role: "گام دوم • آبرسانی عمقی",
        image: "/images/hero/item_dropper.png",
        accent: "#7A4B60",
      },
      {
        sku: "DMV-MST-50",
        slug: "ethereal-barrier-moisturizer",
        name: "کرم بازسازی‌کننده درمالایت",
        role: "گام سوم • قفل رطوبت",
        image: "/images/hero/item_jar.png",
        accent: "#172343",
      },
    ],
  },
  {
    id: "spread-2",
    label: "گستره ۲ از ۳ — فرمولاسیون و شفافیت اطلاعات",
    chapter: "فصل دوم • شواهد علمی",
    quickSku: "DMV-SRM-30H",
    quickSlug: "ethereal-hyaluronic-serum",
    quickLabel: "+ افزودن سرم هیالورونیک",
    rightTitle: "اطلاعات علمی و مستندات",
    rightLead:
      "این بخش پس از دریافت گزارش رسمی آزمون، شامل روش، جامعه آماری، بازه زمانی و محدودیت‌ها تکمیل می‌شود.",
    rightBullets: [
      "درصدها فقط پس از ارائه گزارش معتبر آزمایشگاهی درج می‌شوند",
      "فهرست کامل ترکیبات INCI بر پایه اسناد رسمی برند",
      "بررسی سازگاری پوستی و استاندارد ISO 22716",
      "شفافیت کامل در تاریخ انقضا و شرایط نگهداری",
    ],
    rightHighlightTitle: "سرم ویتامین C شفافیت",
    rightHighlightDesc: "ترکیبات آنتی‌اکسیدان برای محافظت روزانه در برابر آلودگی محیطی.",
    rightPageNum: "صفحه ۰۳",
    rightImage: "/images/hero/item_dropper.png",
    leftTitle: "سرم ویتامینه و ژل پاک‌کننده",
    leftLead:
      "ترکیبات فعال با جذب سلولی سریع و pH متعادل برای حفظ سد دفاعی پوست در روتین روزانه.",
    leftProducts: [
      {
        name: "پاک‌کننده کرمی ملایم",
        desc: "پاک‌کننده لطیف بدون حس کشیدگی یا خشکی پس از شست‌وشو.",
        btnLabel: "+ افزودن پاک‌کننده",
        btnColor: "#7A4B60",
        image: "/images/hero/item_pump.png",
      },
      {
        name: "ژل کرم آبرسان سبک",
        desc: "آبرسانی مداوم ۲۴ ساعته با بافت ابریشمی زودجذب.",
        btnLabel: "+ افزودن مرطوب‌کننده",
        btnColor: "#172343",
        image: "/images/hero/item_tube.png",
      },
    ],
    leftPageNum: "صفحه ۰۴",
    leftFooter: "استاندارد شفافیت INCI",
    shelfItems: [
      {
        sku: "DMV-SRM-30C",
        slug: "ethereal-vitamin-c-serum",
        name: "سرم ویتامین C شفافیت",
        role: "آنتی‌اکسیدان روزانه",
        image: "/images/hero/item_dropper.png",
        accent: "#7A4B60",
      },
      {
        sku: "DMV-CLN-200",
        slug: "ethereal-cream-cleanser",
        name: "پاک‌کننده کرمی ملایم",
        role: "محافظ سد لیپیدی",
        image: "/images/hero/item_pump.png",
        accent: "#7A4B60",
      },
      {
        sku: "DMV-MST-G50",
        slug: "ethereal-gel-moisturizer",
        name: "ژل کرم آبرسان سبک",
        role: "بافت ژل-کرم ۲۴ ساعته",
        image: "/images/hero/item_tube.png",
        accent: "#172343",
      },
    ],
  },
  {
    id: "spread-3",
    label: "گستره ۳ از ۳ — روتین شبانه و بازسازی سلولی",
    chapter: "فصل سوم • بازسازی شبانه",
    quickSku: "DMV-MST-50",
    quickSlug: "ethereal-barrier-moisturizer",
    quickLabel: "+ افزودن کرم بازساز شب",
    rightTitle: "پروتکل بازسازی شبانه",
    rightLead:
      "هماهنگی پپتیدها و سرامیدهای خالص در ساعات استراحت شبانه برای ترمیم بافت خسته و افزایش لطافت پوست.",
    rightBullets: [
      "گام اول شب: پاک‌سازی ملایم بدون آسیب به سد لیپیدی",
      "گام دوم شب: اعمال سرم پپتید و هیالورونیک اسید",
      "گام سوم شب: قفل رطوبت با کرم بازسازی‌کننده",
      "بیدار شدن با پوستی آرام، مرطوب و شفاف",
    ],
    rightHighlightTitle: "کرم بازسازی‌کننده شب",
    rightHighlightDesc: "غنی از سرامیدهای خالص برای ترمیم عمقی سد دفاعی در طول شب.",
    rightPageNum: "صفحه ۰۵",
    rightImage: "/images/hero/item_jar.png",
    leftTitle: "روتین کامل ۲۴ ساعته",
    leftLead:
      "انتخاب تخصصی متخصصان پوست برای بازگرداندن لطافت و کاهش حساسیت پوستی.",
    leftProducts: [
      {
        name: "سرم بازسازی شبانه",
        desc: "جذب فوری و تقویت‌کننده رطوبت عمقی و الاستیسیته شبانه.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#7A4B60",
        image: "/images/hero/item_dropper.png",
      },
      {
        name: "ضدآفتاب فلوئید روز",
        desc: "بافت فوق‌سبک بدون رد سفیدی برای تکمیل مراقبت صبح.",
        btnLabel: "+ افزودن ضدآفتاب",
        btnColor: "#172343",
        image: "/images/hero/item_tube.png",
      },
    ],
    leftPageNum: "صفحه ۰۶",
    leftFooter: "راهنمای جامع درمالایت",
    shelfItems: [
      {
        sku: "DMV-MST-50",
        slug: "ethereal-barrier-moisturizer",
        name: "کرم بازسازی‌کننده شب",
        role: "سرامید خالص • شبانه",
        image: "/images/hero/item_jar.png",
        accent: "#172343",
      },
      {
        sku: "DMV-SRM-30N",
        slug: "ethereal-night-serum",
        name: "سرم بازسازی شبانه",
        role: "پپتید ترمیم‌کننده",
        image: "/images/hero/item_dropper.png",
        accent: "#7A4B60",
      },
      {
        sku: "DMV-SUN-50",
        slug: "ethereal-sunscreen-spf50",
        name: "ضدآفتاب فلوئید SPF50",
        role: "محافظت صبحگاهی",
        image: "/images/hero/item_tube.png",
        accent: "#172343",
      },
    ],
  },
];

export default function CatalogBookSection() {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [addingSku, setAddingSku] = useState<string | null>(null);
  const { add, openDrawer } = useCart();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const spread = SPREADS[spreadIndex];
  const isFirstSpread = spreadIndex === 0;
  const isLastSpread = spreadIndex === SPREADS.length - 1;

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current || !stageRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from(stageRef.current, {
        y: 18,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 94%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleTurnPage = useCallback((delta: number) => {
    setSpreadIndex((prev) => Math.max(0, Math.min(SPREADS.length - 1, prev + delta)));
  }, []);

  // RTL Keyboard turning support when user is focused inside catalog book section
  const handleSectionKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleTurnPage(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleTurnPage(-1);
    }
  };

  const handleQuickAdd = async (sku: string, slug: string) => {
    setAddingSku(sku);
    try {
      await add(sku, 1);
      openDrawer();
    } catch {
      window.location.href = `/products/${slug}`;
    } finally {
      setAddingSku(null);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="catalog-book"
      aria-label="کاتالوگ کتابی سه‌بعدی Three.js درمالایت"
      tabIndex={0}
      onKeyDown={handleSectionKeyDown}
      style={{
        background: "linear-gradient(180deg, var(--dv-canvas, #F7F0E9) 0%, var(--dv-paper, #FAF7F3) 100%)",
        paddingBlock: "clamp(42px, 5vw, 72px)",
        borderTop: "1px solid var(--dv-sand, #D8C8BC)",
        borderBottom: "1px solid var(--dv-sand, #D8C8BC)",
        overflow: "hidden",
        scrollMarginTop: 92,
        outline: "none",
      }}
    >
      <div
        className="container"
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          paddingInline: 24,
        }}
      >
        {/* Top Toolbar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 16px",
              borderRadius: 999,
              background: "var(--dv-surface, #EFE5DE)",
              color: "var(--dv-action, #7A4B60)",
              fontSize: "0.84rem",
              fontWeight: 700,
              border: "1px solid var(--dv-sand, #D8C8BC)",
            }}
          >
            {spread.label}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.78rem", color: "var(--dv-muted, #705649)" }}>
              گوشه صفحه را بکشید، روی کتاب کلیک کنید یا با کلیدهای جهت‌دار ورق بزنید
            </span>
            <button
              type="button"
              onClick={() => setIsZoomed((z) => !z)}
              aria-pressed={isZoomed}
              style={{
                minHeight: 44,
                padding: "8px 18px",
                borderRadius: 999,
                border: "1px solid var(--dv-sand, #D8C8BC)",
                background: isZoomed ? "var(--dv-action, #7A4B60)" : "var(--dv-white, #FFFFFF)",
                color: isZoomed ? "#FFFFFF" : "var(--dv-navy, #172343)",
                fontSize: "0.82rem",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {isZoomed ? "حالت عادی" : "بزرگ‌نمایی سه‌بعدی"}
            </button>
          </div>
        </div>

        {/* Pure Three.js 3D WebGL Book with Studio Pedestal Halo */}
        <div
          ref={stageRef}
          style={{
            position: "relative",
            borderRadius: 28,
            background:
              "radial-gradient(ellipse at 50% 56%, rgba(239, 229, 222, 0.72) 0%, rgba(250, 247, 243, 0.28) 65%, transparent 100%)",
          }}
        >
          <ThreeBookCanvas
            spreads={SPREADS}
            spreadIndex={spreadIndex}
            isZoomed={isZoomed}
            onTurnPage={handleTurnPage}
          />
        </div>

        {/* Bottom Pager Navigation */}
        <nav
          aria-label="پیمایش صفحات کاتالوگ کتابی"
          style={{
            marginTop: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            disabled={isFirstSpread}
            onClick={() => handleTurnPage(-1)}
            style={{
              minHeight: 44,
              padding: "10px 18px",
              borderRadius: 999,
              border: "1px solid var(--dv-sand, #D8C8BC)",
              background: "var(--dv-white, #FFFFFF)",
              color: isFirstSpread ? "var(--dv-muted, #705649)" : "var(--dv-navy, #172343)",
              fontWeight: 700,
              fontSize: "0.84rem",
              opacity: isFirstSpread ? 0.45 : 1,
              cursor: isFirstSpread ? "not-allowed" : "pointer",
            }}
          >
            ‹ صفحه قبلی
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
            {SPREADS.map((s, idx) => {
              const active = idx === spreadIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`گستره ${idx + 1}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setSpreadIndex(idx)}
                  style={{
                    minWidth: 44,
                    minHeight: 44,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: active ? 28 : 10,
                      height: 10,
                      borderRadius: 99,
                      background: active ? "var(--dv-action, #7A4B60)" : "var(--dv-sand, #D8C8BC)",
                      transition: "all 0.25s ease",
                    }}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isLastSpread}
            onClick={() => handleTurnPage(1)}
            style={{
              minHeight: 44,
              padding: "10px 18px",
              borderRadius: 999,
              border: isLastSpread ? "1px solid var(--dv-sand, #D8C8BC)" : "none",
              background: isLastSpread ? "var(--dv-surface, #EFE5DE)" : "var(--dv-action, #7A4B60)",
              color: isLastSpread ? "var(--dv-muted, #705649)" : "#FFFFFF",
              fontWeight: 700,
              fontSize: "0.84rem",
              opacity: isLastSpread ? 0.55 : 1,
              cursor: isLastSpread ? "not-allowed" : "pointer",
            }}
          >
            صفحه بعدی ›
          </button>

          <button
            type="button"
            onClick={() => handleQuickAdd(spread.quickSku, spread.quickSlug)}
            style={{
              minHeight: 44,
              padding: "10px 18px",
              borderRadius: 999,
              border: "none",
              background: "var(--dv-navy, #172343)",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer",
            }}
          >
            {spread.quickLabel}
          </button>

          <Link
            href="/products"
            style={{
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              paddingInline: 8,
              fontSize: "0.84rem",
              fontWeight: 700,
              color: "var(--dv-action, #7A4B60)",
            }}
          >
            مشاهده کاتالوگ کامل ←
          </Link>
        </nav>

        {/* Live Synchronized Quick-Shop Shelf for Open Spread */}
        <div
          aria-label="محصولات معرفی‌شده در این گستره"
          style={{
            marginTop: 22,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 12,
          }}
        >
          {spread.shelfItems.map((item) => (
            <div
              key={`${spread.id}-${item.sku}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 14px",
                borderRadius: 18,
                background: "rgba(255, 255, 255, 0.84)",
                border: "1px solid var(--dv-sand, #D8C8BC)",
                boxShadow: "0 8px 22px rgba(23, 35, 67, 0.05)",
              }}
            >
              <Link
                href={`/products/${item.slug}`}
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 12,
                  background: "var(--dv-surface, #EFE5DE)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  overflow: "hidden",
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  width={44}
                  height={44}
                  style={{ width: 44, height: 44, objectFit: "contain" }}
                />
              </Link>

              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  style={{
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    color: item.accent,
                    marginBottom: 2,
                  }}
                >
                  {item.role}
                </p>
                <Link
                  href={`/products/${item.slug}`}
                  style={{
                    display: "block",
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    lineHeight: 1.4,
                    color: "var(--dv-navy, #172343)",
                    textDecoration: "none",
                  }}
                >
                  {item.name}
                </Link>
              </div>

              <button
                type="button"
                disabled={addingSku === item.sku}
                onClick={() => handleQuickAdd(item.sku, item.slug)}
                style={{
                  minHeight: 38,
                  padding: "7px 14px",
                  borderRadius: 999,
                  border: "none",
                  background: item.accent,
                  color: "#FFFFFF",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: addingSku === item.sku ? "wait" : "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {addingSku === item.sku ? "..." : "+ افزودن"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
