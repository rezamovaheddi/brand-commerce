"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";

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
];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Filter items based on query
  const filteredItems = query.trim() === ""
    ? COMMAND_ITEMS
    : COMMAND_ITEMS.filter((item) =>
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
        backgroundColor: "rgba(15, 23, 42, 0.55)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      onClick={() => setIsOpen(false)}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 640,
          backgroundColor: "#FFFFFF",
          borderRadius: 24,
          border: "1px solid #E2E8F0",
          boxShadow: "0 25px 60px -15px rgba(26, 34, 84, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)",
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
            borderBottom: "1px solid #F1F5F9",
            gap: 12,
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#763E75" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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
              color: "#1A2254",
              background: "transparent",
              fontFamily: "var(--font-vazir), Vazirmatn, sans-serif",
            }}
          />

          <kbd
            style={{
              padding: "3px 8px",
              borderRadius: 6,
              background: "#F1F5F9",
              border: "1px solid #E2E8F0",
              fontSize: "0.72rem",
              fontWeight: 700,
              color: "#64748B",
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
              cursor: "pointer",
              padding: 4,
              color: "#94A3B8",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>

        {/* Results List */}
        <div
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
            <div style={{ padding: "36px 16px", textAlign: "center", color: "#64748B", fontSize: "0.9rem" }}>
              نتیجه‌ای برای جستجوی شما یافت نشد. می‌توانید نام بیماری، نوع پوست یا ترکیب فعال مورد نظر را جستجو کنید.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    borderRadius: 14,
                    cursor: "pointer",
                    backgroundColor: isSelected ? "#F8FAFC" : "transparent",
                    border: isSelected ? "1px solid #E2E8F0" : "1px solid transparent",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, paddingLeft: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          fontSize: "0.88rem",
                          fontWeight: 700,
                          color: isSelected ? "#763E75" : "#1A2254",
                        }}
                      >
                        {item.title}
                      </span>
                      {item.badge && (
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            padding: "2px 7px",
                            borderRadius: 9999,
                            backgroundColor: "#F3E8FF",
                            color: "#763E75",
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: "0.78rem", color: "#64748B", lineHeight: 1.4 }}>
                      {item.subtitle}
                    </span>
                  </div>

                  <span style={{ fontSize: "0.72rem", color: "#94A3B8", fontWeight: 600 }}>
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
            background: "#F8FAFC",
            borderTop: "1px solid #F1F5F9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "0.75rem",
            color: "#64748B",
            fontWeight: 600,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span>
              <kbd style={{ padding: "2px 5px", borderRadius: 4, background: "#FFFFFF", border: "1px solid #E2E8F0", marginRight: 4 }}>↵</kbd>
              ورود
            </span>
            <span>
              <kbd style={{ padding: "2px 5px", borderRadius: 4, background: "#FFFFFF", border: "1px solid #E2E8F0", marginRight: 4 }}>↑↓</kbd>
              پیمایش
            </span>
          </div>
          <span style={{ color: "#763E75", fontWeight: 700 }}>
            درمالایت • جستجوی هوشمند فرمولاسیون
          </span>
        </div>
      </div>
    </div>
  );
}
