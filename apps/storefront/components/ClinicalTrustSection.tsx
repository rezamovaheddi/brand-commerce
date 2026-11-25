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
        backgroundColor: "rgba(247, 240, 233, 0.45)",
        borderTop: "1px solid rgba(226, 214, 203, 0.6)",
        borderBottom: "1px solid rgba(226, 214, 203, 0.6)",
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
              backgroundColor: "rgba(122, 75, 96, 0.08)",
              color: "var(--dv-action, #7A4B60)",
              display: "inline-block",
              marginBottom: 10,
              border: "1px solid rgba(122, 75, 96, 0.15)",
            }}
          >
            استانداردهای طلایی سلامت و توزیع درموکازمتیک
          </span>
          <h2 style={{ fontSize: "clamp(1.25rem, 2.5vw, 1.75rem)", fontWeight: 800, color: "var(--dv-navy, #172343)" }}>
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
                border: "1px solid rgba(226, 214, 203, 0.6)",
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
                      backgroundColor: "rgba(195, 138, 163, 0.12)",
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
                      color: "var(--dv-action, #7A4B60)",
                      padding: "2px 8px",
                      borderRadius: 9999,
                      backgroundColor: "rgba(122, 75, 96, 0.06)",
                      border: "1px solid rgba(122, 75, 96, 0.12)",
                    }}
                  >
                    {b.badge}
                  </span>
                </div>

                <h3 style={{ fontSize: "0.92rem", fontWeight: 800, color: "var(--dv-ink, #231A15)", marginBottom: 8 }}>
                  {b.title}
                </h3>
                <p style={{ fontSize: "0.8rem", color: "rgba(35, 26, 21, 0.65)", lineHeight: 1.65 }}>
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
