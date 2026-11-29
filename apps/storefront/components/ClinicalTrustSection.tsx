"use client";

import React from "react";
import { useCms } from "./CmsContext";

interface TrustBadge {
  icon: React.ReactNode;
  title: string;
  description: string;
  badge: string;
}

const TRUST_BADGES: TrustBadge[] = [
  {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--dv-action, #7A4B60)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
    title: "ضمانت ۱۰۰٪ اصالت و شناسه TTAC",
    description: "تامین مستقیم از نمایندگی‌های رسمی با قابلیت استعلام کد رهگیری سازمان غذا و دارو",
    badge: "شناسه قانونی اصالت",
  },
  {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--dv-action, #7A4B60)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
        <path d="M12 15v-4" />
      </svg>
    ),
    title: "تضمین زنجیره سرد دارویی",
    description: "نگهداری تمامی سرم‌ها و کرم‌ها در انبارهای مجهز به دمای استاندارد فارماکوپه (۱۵ تا ۲۵ درجه)",
    badge: "انبار Cleanroom",
  },
  {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--dv-action, #7A4B60)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </svg>
    ),
    title: "۷ روز مهلت بررسی و بازگشت",
    description: "امکان عودت وجه یا تعویض کالا در صورت هرگونه مغایرت بسته‌بندی یا عدم انطباق فیزیکی",
    badge: "تضمین آرامش خاطر",
  },
  {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--dv-action, #7A4B60)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
      </svg>
    ),
    title: "پرداخت امن شبکه شاپرک",
    description: "تراکنش‌های رمزنگاری‌شده در بستر مستقیم درگاه‌های الکترونیک بانکی سراسر کشور",
    badge: "امنیت بانکی SSL",
  },
  {
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--dv-action, #7A4B60)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
        <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
        <circle cx="20" cy="10" r="2" />
      </svg>
    ),
    title: "مشاوره رایگان درماتولوژی",
    description: "پاسخگویی آنلاین و راهنمایی اختصاصی فرمولاسیون توسط پزشکان و متخصصان پوست",
    badge: "پشتیبانی ۲۴ ساعته",
  },
];

export default function ClinicalTrustSection() {
  const { blocks } = useCms();
  const cmsTrust = blocks["home.trust"] as
    | { pillars?: Array<{ title: string; detail: string }> }
    | undefined;
  const dynamicBadges =
    cmsTrust?.pillars && cmsTrust.pillars.length > 0
      ? cmsTrust.pillars.map((p, idx) => ({
          icon: TRUST_BADGES[idx % TRUST_BADGES.length]!.icon,
          title: p.title,
          description: p.detail,
          badge: "زنده از CMS",
        }))
      : TRUST_BADGES;

  return (
    <section
      aria-label="تعهدات و ضمانت‌های درموکازمتیک درمالایت"
      style={{
        width: "100%",
        padding: "clamp(36px, 6vw, 64px) 16px",
        backgroundColor: "var(--dv-canvas, #F7F0E9)",
        borderTop: "1px solid var(--dv-sand, #D8C8BC)",
        borderBottom: "1px solid var(--dv-sand, #D8C8BC)",
      }}
      dir="rtl"
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 800,
              padding: "4px 14px",
              borderRadius: 9999,
              backgroundColor: "var(--dv-rose-mist, #F2DDE6)",
              color: "var(--dv-action, #7A4B60)",
              display: "inline-block",
              marginBottom: 10,
              border: "1px solid var(--dv-sand, #D8C8BC)",
            }}
          >
            استانداردهای طلایی سلامت و توزیع درموکازمتیک
          </span>
          <h2
            style={{
              fontSize: "clamp(1.25rem, 2.5vw, 1.75rem)",
              fontWeight: 800,
              color: "var(--dv-navy, #172343)",
              letterSpacing: 0,
            }}
          >
            چرا متخصصان پوست به درمالایت اعتماد دارند؟
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
          }}
        >
          {dynamicBadges.map((b, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: "var(--dv-paper, #FAF7F3)",
                borderRadius: 20,
                border: "1px solid var(--dv-sand, #D8C8BC)",
                padding: "24px 20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 4px 16px rgba(35, 26, 21, 0.04)",
                transition: "all 0.25s ease",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: "var(--dv-rose-mist, #F2DDE6)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {b.icon}
                  </div>
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      color: "var(--dv-action, #7A4B60)",
                      padding: "2px 8px",
                      borderRadius: 9999,
                      backgroundColor: "var(--dv-rose-mist, #F2DDE6)",
                      border: "1px solid var(--dv-sand, #D8C8BC)",
                    }}
                  >
                    {b.badge}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: "0.92rem",
                    fontWeight: 800,
                    color: "var(--dv-ink, #231A15)",
                    marginBottom: 8,
                    letterSpacing: 0,
                  }}
                >
                  {b.title}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", lineHeight: 1.65 }}>
                  {b.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
