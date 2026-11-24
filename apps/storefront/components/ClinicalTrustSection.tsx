"use client";

import React from "react";

interface TrustBadge {
  icon: string;
  title: string;
  description: string;
  badge: string;
}

const TRUST_BADGES: TrustBadge[] = [
  {
    icon: "🛡️",
    title: "ضمانت ۱۰۰٪ اصالت و شناسه TTAC",
    description: "تامین مستقیم از نمایندگی‌های رسمی با قابلیت استعلام کد رهگیری سازمان غذا و دارو",
    badge: "شناسه قانونی اصالت",
  },
  {
    icon: "❄️",
    title: "تضمین زنجیره سرد دارویی",
    description: "نگهداری تمامی سرم‌ها و کرم‌ها در انبارهای مجهز به دمای استاندارد فارماکوپه (۱۵ تا ۲۵ درجه)",
    badge: "انبار Cleanroom",
  },
  {
    icon: "↩️",
    title: "۷ روز مهلت بررسی و بازگشت",
    description: "امکان عودت وجه یا تعویض کالا در صورت هرگونه مغایرت بسته‌بندی یا عدم انطباق فیزیکی",
    badge: "تضمین آرامش خاطر",
  },
  {
    icon: "💳",
    title: "پرداخت امن شبکه شاپرک",
    description: "تراکنش‌های رمزنگاری‌شده در بستر مستقیم درگاه‌های الکترونیک بانکی سراسر کشور",
    badge: "امنیت بانکی SSL",
  },
  {
    icon: "🩺",
    title: "مشاوره رایگان درماتولوژی",
    description: "پاسخگویی آنلاین و راهنمایی اختصاصی فرمولاسیون توسط پزشکان و متخصصان پوست",
    badge: "پشتیبانی ۲۴ ساعته",
  },
];

export default function ClinicalTrustSection() {
  return (
    <section
      aria-label="تعهدات و ضمانت‌های درموکازمتیک درمالایت"
      style={{
        width: "100%",
        padding: "clamp(36px, 6vw, 64px) 16px",
        backgroundColor: "#F8FAFC",
        borderTop: "1px solid #E2E8F0",
        borderBottom: "1px solid #E2E8F0",
      }}
      dir="rtl"
    >
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 800,
              padding: "4px 12px",
              borderRadius: 9999,
              backgroundColor: "#F3E8FF",
              color: "#763E75",
              display: "inline-block",
              marginBottom: 8,
            }}
          >
            استانداردهای طلایی سلامت و توزیع درموکازمتیک
          </span>
          <h2 style={{ fontSize: "clamp(1.25rem, 2.5vw, 1.75rem)", fontWeight: 800, color: "#1A2254" }}>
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
          {TRUST_BADGES.map((b, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 20,
                border: "1px solid #E2E8F0",
                padding: "24px 20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.03)",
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
                      backgroundColor: "#F3E8FF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.3rem",
                    }}
                  >
                    {b.icon}
                  </div>
                  <span
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      color: "#763E75",
                      padding: "2px 8px",
                      borderRadius: 9999,
                      backgroundColor: "#FAF5FF",
                      border: "1px solid #F3E8FF",
                    }}
                  >
                    {b.badge}
                  </span>
                </div>

                <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "#1A2254", marginBottom: 8 }}>
                  {b.title}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "#64748B", lineHeight: 1.65 }}>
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
