"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Product as ApiProduct } from "@bc/contracts";
import { useCms } from "./CmsContext";
import { formatPrice } from "../lib/format";

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: "محصولات" | "خدمات و امکانات" | "دسته‌بندی‌ها" | "دسترسی سریع";
  href: string;
  badge?: string;
  action?: () => void;
}

const COMMAND_ITEMS: CommandItem[] = [
  // Products
  {
    id: "p-serum-b5",
    title: "سرم آبرسان هیالورونیک اسید B5 لاروش پوزای",
    subtitle: "فرمولاسیون غنی از هیالورونیک اسید خالص و ویتامین B5 برای ترمیم سد دفاعی",
    category: "محصولات",
    href: "/products/ethereal-hyaluronic-serum",
    badge: "۳,۲۵۰,۰۰۰ ریال",
  },
  {
    id: "p-sunscreen",
    title: "کرم ضد آفتاب فلوئید فاقد چربی مدال اس ویشی SPF50",
    subtitle: "محافظت کامل طیف وسیع با فیلترهای معدنی و بافت مات بدون رد سفیدی",
    category: "محصولات",
    href: "/products/ethereal-fluid-sunscreen-spf50",
    badge: "۲,۸۹۰,۰۰۰ ریال",
  },
  {
    id: "p-cleanser",
    title: "ژل و فوم شست‌وشوی ملایم صورت بایودرما Sensibio",
    subtitle: "پاک‌کننده فاقد صابون با pH فیزیولوژیک برای پوست‌های فوق‌حساس و کم‌آب",
    category: "محصولات",
    href: "/products/ethereal-gentle-cleanser",
    badge: "۱,۹۵۰,۰۰۰ ریال",
  },
  {
    id: "p-peeling",
    title: "سرم لایه‌بردار و شفاف‌کننده AHA 30% + BHA 2% اوردینری",
    subtitle: "پیلینگ ۱۰ دقیقه‌ای برای بازسازی سطح اپیدرم و کاهش مشهود لک‌ها",
    category: "محصولات",
    href: "/products/ethereal-barrier-cream",
    badge: "۲,۴۵۰,۰۰۰ ریال",
  },
  // Categories
  {
    id: "c-serums",
    title: "سرم‌های درمانی و کنسانتره‌ها",
    subtitle: "فرمولاسیون‌های هدفمند برای جوانسازی، آبرسانی و رفع لک",
    category: "دسته‌بندی‌ها",
    href: "/products?category=serums",
    badge: "۲۴ محصول",
  },
  {
    id: "c-cleansers",
    title: "پاک‌کننده‌ها و شوینده‌های تخصصی",
    subtitle: "ژل‌ها، فوم‌ها و میسلارهای فاقد سولفات با pH متعادل",
    category: "دسته‌بندی‌ها",
    href: "/products?category=cleansers",
    badge: "۱۸ محصول",
  },
  {
    id: "c-sunscreens",
    title: "ضد آفتاب‌های درموکازمتیک",
    subtitle: "فلوئیدها و کرم‌های محافظت‌کننده پوست با استاندارد PA++++",
    category: "دسته‌بندی‌ها",
    href: "/products?category=sunscreen",
    badge: "۱۵ محصول",
  },
  // Actions
  {
    id: "a-consultation",
    title: "مشاوره هوشمند تشخیص نوع پوست و فرمولاسیون",
    subtitle: "آزمون بالینی ۴ مرحله‌ای با پیشنهاد روتین اختصاصی پوست شما",
    category: "خدمات و امکانات",
    href: "/#consultation",
  },
  {
    id: "a-compare",
    title: "میز مقایسه فرمولاسیون‌ها و ترکیبات INCI",
    subtitle: "مقایسه همزمان تا ۴ محصول از نظر درصد مواد موثره و سازگاری پوست",
    category: "خدمات و امکانات",
    href: "/compare",
    badge: "ویژه",
  },
  {
    id: "a-club",
    title: "باشگاه مشتریان VIP درمالایت (Derma Club)",
    subtitle: "گردونه شانس روزانه، امتیازات خرید، و هدایای اختصاصی اعضا",
    category: "خدمات و امکانات",
    href: "/loyalty",
    badge: "VIP",
  },
  {
    id: "a-b2b",
    title: "پورتال سفارش عمده داروخانه‌ها و کلینیک‌ها (B2B RFQ)",
    subtitle: "ثبت استعلام قیمت، پیش‌فاکتور رسمی و تامین مستقیم درموکازمتیک",
    category: "دسترسی سریع",
    href: "/b2b/portal",
    badge: "همکاران",
  },
  {
    id: "a-orders",
    title: "پیگیری سفارش‌ها و استعلام وضعیت ارسال",
    subtitle: "مشاهده شناسه رهگیری پستی و فاکتور رسمی سفارش‌ها",
    category: "دسترسی سریع",
    href: "/orders",
  },
  {
    id: "a-magazine",
    title: "مجله تخصصی درماتولوژی و سلامت پوست",
    subtitle: "مقاله‌های علمی پیرامون میکروبیوم، پپتیدها و بازسازی سد دفاعی",
    category: "دسترسی سریع",
    href: "/magazine",
  },
  {
    id: "a-account",
    title: "پنل کاربری، لیست علاقه‌مندی‌ها و پروفایل پوستی",
    subtitle: "مشاهده سوابق خرید، دفترچه نشانی و تکرار سریع سفارش‌های قبلی",
    category: "دسترسی سریع",
    href: "/account",
  },
  {
    id: "a-support",
    title: "پشتیبانی انسانی و مرکز تیکت CRM",
    subtitle: "ثبت یا پیگیری تیکت پشتیبانی سفارش و مشاوره تخصصی پوست",
    category: "دسترسی سریع",
    href: "/support",
  },
  {
    id: "a-admin",
    title: "کنسول مدیریت عملیات ERP و حاکمیت CMS",
    subtitle: "مدیریت سفارش‌ها، انبارداری، قیمت‌گذاری و استودیو انتشار محتوا",
    category: "دسترسی سریع",
    href: "/admin",
  },
];

export default function CommandPalette() {
  const { articles } = useCms();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [liveItems, setLiveItems] = useState<CommandItem[]>([]);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch("/backend/products?limit=20")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.items)) return;
        const dbProds: CommandItem[] = (data.items as ApiProduct[]).map((p) => {
          const v = p.variants[0];
          return {
            id: `db-${p.id}`,
            title: p.nameFa,
            subtitle: p.descriptionFa || p.nameEn,
            category: "محصولات",
            href: `/products/${p.slug}`,
            badge: v ? formatPrice(v.priceMinor, v.currency) : undefined,
          };
        });
        setLiveItems(dbProds);
      })
      .catch(() => null);
  }, [isOpen]);

  // Global shortcut: Ctrl+K / Cmd+K and custom event
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }

    function handleOpenEvent() {
      setIsOpen(true);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("dermalight:open-command-palette", handleOpenEvent);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("dermalight:open-command-palette", handleOpenEvent);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const cmsArticleItems: CommandItem[] = articles.map((a) => ({
    id: `art-${a.slug}`,
    title: a.titleFa,
    subtitle: a.excerptFa,
    category: "خدمات و امکانات",
    href: `/magazine/${a.slug}`,
    badge: a.category,
  }));

  const combinedItems: CommandItem[] = [
    ...(liveItems.length > 0 ? liveItems : []),
    ...cmsArticleItems,
    ...COMMAND_ITEMS.filter((c) => liveItems.length === 0 || c.category !== "محصولات"),
  ];

  // Filter items based on query
  const filteredItems = query.trim() === ""
    ? combinedItems
    : combinedItems.filter((item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      );

  const handleSelect = useCallback((item: CommandItem) => {
    setIsOpen(false);
    if (item.action) {
      item.action();
    } else {
      router.push(item.href);
    }
  }, [router]);

  // Keyboard navigation within list
  useEffect(() => {
    function handleNavKeys(e: KeyboardEvent) {
      if (!isOpen || filteredItems.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = filteredItems[selectedIndex];
        if (selected) handleSelect(selected);
      }
    }

    window.addEventListener("keydown", handleNavKeys);
    return () => window.removeEventListener("keydown", handleNavKeys);
  }, [isOpen, filteredItems, selectedIndex, handleSelect]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="جستجوی سریع درمالایت"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "clamp(40px, 12vh, 120px)",
        paddingLeft: 16,
        paddingRight: 16,
        backgroundColor: "rgba(61, 31, 45, 0.52)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={() => setIsOpen(false)}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 640,
          backgroundColor: "var(--dv-paper, #FFFFFF)",
          borderRadius: 24,
          border: "1px solid var(--dv-sand, #E8E2DC)",
          boxShadow: "0 25px 60px -15px rgba(61, 31, 45, 0.25), 0 0 0 1px rgba(31, 26, 28, 0.08)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Search Input Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "16px 20px",
            borderBottom: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
            gap: 12,
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #5C2E42)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="جستجوی محصول، ترکیبات، دسته‌بندی یا خدمت... (Esc برای بستن)"
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              fontSize: "0.95rem",
              fontWeight: 600,
              letterSpacing: 0,
              color: "var(--dv-ink, #1F1A1C)",
              background: "transparent",
              fontFamily: "var(--font-vazir), Vazirmatn, sans-serif",
            }}
          />

          <kbd
            style={{
              padding: "3px 8px",
              borderRadius: 6,
              background: "var(--dv-surface, #F2EEE9)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
              fontSize: "0.72rem",
              fontWeight: 700,
              color: "var(--dv-muted, #705649)",
            }}
          >
            ESC
          </kbd>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="بستن پنجره جستجو"
            style={{
              background: "none",
              border: "none",
              borderRadius: "50%",
              width: 44,
              height: 44,
              cursor: "pointer",
              padding: 4,
              color: "var(--dv-muted, #705649)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Results List */}
        <div
          role="listbox"
          aria-label="نتایج جستجو"
          style={{
            maxHeight: 400,
            overflowY: "auto",
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          {filteredItems.length === 0 ? (
            <div style={{ padding: "36px 16px", textAlign: "center", color: "var(--dv-muted, #705649)", fontSize: "0.9rem", letterSpacing: 0 }}>
              نتیجه‌ای برای جستجوی شما یافت نشد. می‌توانید نام بیماری، نوع پوست یا ترکیب فعال مورد نظر را جستجو کنید.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    borderRadius: 14,
                    cursor: "pointer",
                    backgroundColor: isSelected ? "var(--dv-surface, #F2EEE9)" : "transparent",
                    border: isSelected ? "1px solid var(--dv-sand, #E8E2DC)" : "1px solid transparent",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, paddingLeft: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          fontSize: "0.88rem",
                          fontWeight: 700,
                          letterSpacing: 0,
                          color: isSelected ? "var(--dv-action, #5C2E42)" : "var(--dv-navy, #3D1F2D)",
                        }}
                      >
                        {item.title}
                      </span>
                      {item.badge && (
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            letterSpacing: 0,
                            padding: "2px 7px",
                            borderRadius: 9999,
                            backgroundColor: "var(--dv-rose-mist, #F6EFF2)",
                            color: "var(--dv-action, #5C2E42)",
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: "0.78rem", color: "var(--dv-ink-soft, #594F53)", lineHeight: 1.4, letterSpacing: 0 }}>
                      {item.subtitle}
                    </span>
                  </div>

                  <span style={{ fontSize: "0.72rem", color: "var(--dv-muted, #705649)", fontWeight: 600, letterSpacing: 0 }}>
                    {item.category}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div
          style={{
            padding: "10px 20px",
            background: "var(--dv-surface, #F2EEE9)",
            borderTop: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.75rem",
            color: "var(--dv-muted, #705649)",
            fontWeight: 600,
            letterSpacing: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span>
              <kbd style={{ padding: "2px 5px", borderRadius: 4, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", marginRight: 4 }}>↵</kbd>
              ورود
            </span>
            <span>
              <kbd style={{ padding: "2px 5px", borderRadius: 4, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", marginRight: 4 }}>↑↓</kbd>
              پیمایش
            </span>
          </div>
          <span style={{ color: "var(--dv-action, #5C2E42)", fontWeight: 700, letterSpacing: 0 }}>
            درمالایت • جستجوی هوشمند فرمولاسیون
          </span>
        </div>
      </div>
    </div>
  );
}
