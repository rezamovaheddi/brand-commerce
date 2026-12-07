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
        stroke="var(--dv-action, #5C2E42)"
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
        stroke="var(--dv-action, #5C2E42)"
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
        stroke="var(--dv-action, #5C2E42)"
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
        stroke="var(--dv-action, #5C2E42)"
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
        stroke="var(--dv-action, #5C2E42)"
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
          badge: TRUST_BADGES[idx % TRUST_BADGES.length]!.badge,
        }))
      : TRUST_BADGES;

  return (
    <section
      aria-label="تعهدات و ضمانت‌های درموکازمتیک درمالایت"
      style={{
        width: "100%",
        padding: "clamp(40px, 6vw, 68px) 16px",
        background: "linear-gradient(180deg, #FBF8F5 0%, #F5EFEA 100%)",
        borderTop: "1px solid var(--dv-sand, #E8E2DC)",
        borderBottom: "1px solid var(--dv-sand, #E8E2DC)",
      }}
      dir="rtl"
    >
      <style>{`
        .dv-trust-card {
          background: linear-gradient(180deg, #FFFFFF 0%, #FCF9F6 100%);
          border-radius: 22px;
          border: 1px solid rgba(201, 168, 117, 0.24);
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 8px 24px -12px rgba(61, 31, 45, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.9);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease;
          position: relative;
          overflow: hidden;
        }
        .dv-trust-card::before {
          content: "";
          position: absolute;
          top: 0;
          right: 20px;
          left: 20px;
          height: 2px;
          border-radius: 0 0 4px 4px;
          background: linear-gradient(90deg, transparent, rgba(201, 168, 117, 0.55), transparent);
          opacity: 0.7;
          transition: opacity 0.28s ease;
        }
        .dv-trust-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 36px -14px rgba(61, 31, 45, 0.14);
          border-color: rgba(201, 168, 117, 0.5);
        }
        .dv-trust-card:hover::before {
          opacity: 1;
        }
      `}</style>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 38 }}>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 800,
              padding: "5px 16px",
              borderRadius: 9999,
              background: "linear-gradient(135deg, #F8EFF3 0%, #F3E9DF 100%)",
              color: "var(--dv-action, #5C2E42)",
              display: "inline-block",
              marginBottom: 12,
              border: "1px solid rgba(201, 168, 117, 0.32)",
            }}
          >
            استانداردهای طلایی سلامت و توزیع درموکازمتیک
          </span>
          <h2
            style={{
              fontSize: "clamp(1.3rem, 2.5vw, 1.8rem)",
              fontWeight: 900,
              color: "var(--dv-navy, #3D1F2D)",
              letterSpacing: 0,
            }}
          >
            شفافیت کامل، از ترکیبات تا بچ ساخت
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
            <div key={idx} className="dv-trust-card">
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 15,
                      background: "linear-gradient(135deg, #F8EFF3 0%, #F3E8DC 100%)",
                      border: "1px solid rgba(201, 168, 117, 0.28)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 4px 10px -4px rgba(92, 46, 66, 0.12)",
                    }}
                  >
                    {b.icon}
                  </div>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      color: "var(--dv-action, #5C2E42)",
                      padding: "3px 10px",
                      borderRadius: 9999,
                      backgroundColor: "rgba(246, 239, 242, 0.85)",
                      border: "1px solid rgba(201, 168, 117, 0.28)",
                    }}
                  >
                    {b.badge}
                  </span>
                </div>

                <h3
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 800,
                    color: "var(--dv-plum-deep, #3D1F2D)",
                    marginBottom: 8,
                    lineHeight: 1.45,
                    letterSpacing: 0,
                  }}
                >
                  {b.title}
                </h3>
                <p style={{ fontSize: "0.81rem", color: "var(--dv-muted, #6A5045)", lineHeight: 1.75, margin: 0 }}>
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
