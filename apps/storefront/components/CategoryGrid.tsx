"use client";

import React from "react";
import Link from "next/link";

interface CategoryItem {
  id: string;
  name: string;
  href: string;
  icon: React.ReactNode;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: "face",
    name: "مراقبت صورت",
    href: "/products?category=cleansers",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #7A4B60)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="2.6" />
        <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="2.6" />
      </svg>
    ),
  },
  {
    id: "moisturizers",
    name: "مرطوب‌کننده و ترمیم",
    href: "/products?category=moisturizers",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #7A4B60)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: "routine-guide",
    name: "راهنمای روتین پوست",
    href: "/p/skincare-guide",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #7A4B60)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        <path d="M7.5 12.5h2.2l1.3-2.5 1.8 5 1.4-2.5h2.3" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: "sun",
    name: "ضد آفتاب",
    href: "/products?category=sunscreens",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #7A4B60)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </svg>
    ),
  },
  {
    id: "serums",
    name: "سرم‌های درمانی",
    href: "/products?category=serums",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--dv-action, #7A4B60)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
  },
];

export default function CategoryGrid() {
  return (
    <section
      className="dermalight-categories-section"
      style={{
        position: "relative",
        zIndex: 10,
        backgroundColor: "#FFFFFF",
        paddingBlock: "clamp(56px, 8vw, 92px)",
        width: "100%",
      }}
    >
      <div className="container" style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px" }}>
        {/* Section Header */}
        <div style={{ textAlign: "right", marginBottom: "clamp(32px, 4.5vw, 48px)" }}>
          <h2
            style={{
              fontSize: "clamp(1.6rem, 2.5vw, 2.1rem)",
              fontWeight: 800,
              color: "var(--dv-navy, #172343)",
              marginBottom: 8,
              letterSpacing: "-0.02em",
            }}
          >
            دسته‌بندی محصولات
          </h2>
          <p
            style={{
              fontSize: "1rem",
              color: "var(--dv-muted, #705649)",
              margin: 0,
            }}
          >
            براساس نیاز و روتین پوستی خود انتخاب کنید
          </p>
        </div>

        {/* 5 Warm Clinical Luxury Category Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "clamp(20px, 2.8vw, 36px)",
          }}
        >
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              style={{
                backgroundColor: "var(--dv-paper, #FAF7F3)",
                borderRadius: "var(--dv-radius-card, 22px)",
                border: "1.5px solid var(--dv-sand, #D8C8BC)",
                minHeight: "clamp(230px, 26vw, 280px)",
                padding: "clamp(38px, 4.5vw, 56px) 20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 22,
                textDecoration: "none",
                transition: "all 0.28s cubic-bezier(0.16, 1, 0.3, 1)",
                boxShadow: "0 4px 16px rgba(35, 26, 21, 0.04)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.borderColor = "var(--dv-action, #7A4B60)";
                e.currentTarget.style.boxShadow = "0 18px 40px rgba(122, 75, 96, 0.14)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = "var(--dv-sand, #D8C8BC)";
                e.currentTarget.style.boxShadow = "0 4px 16px rgba(35, 26, 21, 0.04)";
              }}
            >
              {/* White Icon Circle Badge */}
              <div
                style={{
                  width: 86,
                  height: 86,
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  border: "1.5px solid rgba(226, 214, 203, 0.7)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 20px rgba(122, 75, 96, 0.06)",
                }}
              >
                {cat.icon}
              </div>

              {/* Title */}
              <span
                style={{
                  display: "block",
                  fontSize: "clamp(1.1rem, 1.35vw, 1.25rem)",
                  fontWeight: 800,
                  color: "var(--dv-navy, #172343)",
                  textAlign: "center",
                  letterSpacing: "-0.01em",
                }}
              >
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
