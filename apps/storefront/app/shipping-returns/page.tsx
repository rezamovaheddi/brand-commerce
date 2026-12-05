import Link from "next/link";
import type { Metadata } from "next";
import {
  ThermometerSnowflake,
  PackageCheck,
  Truck,
  Sparkles,
  RotateCcw,
  ShieldCheck,
  Clock,
  ArrowLeft,
  Headphones,
} from "lucide-react";

export const metadata: Metadata = {
  title: "ارسال زنجیره سرد و رویه بازگشت کالا | درمالایت",
  description:
    "جزئیات ارسال دماکنترل‌شده، سقف ارسال رایگان، زمان‌بندی تحویل و ضمانت ۷ روزه بازگشت کالا در فروشگاه درمالایت.",
};

const SHIPPING_TIERS = [
  {
    icon: Truck,
    title: "سفارش‌های استاندارد",
    threshold: "تا ۲٬۵۰۰٬۰۰۰ تومان",
    detail: "ارسال امن با بسته‌بندی محافظ ضربه و کد رهگیری آنلاین در تهران و سراسر کشور.",
    featured: false,
  },
  {
    icon: PackageCheck,
    title: "ارسال رایگان درمالایت",
    threshold: "بالای ۲٬۵۰۰٬۰۰۰ تومان",
    detail: "ارسال کاملاً رایگان همراه با کنترل کیفیت پیش از بسته‌بندی و بیمه مرسوله.",
    featured: false,
  },
  {
    icon: Sparkles,
    title: "ارسال VIP + سمپل کلینیکی",
    threshold: "بالای ۴٬۵۰۰٬۰۰۰ تومان",
    detail: "ارسال اولویت‌دار رایگان به‌همراه نمونه تخصصی متناسب با روتین پوستی شما.",
    featured: true,
  },
];

const RETURN_RULES = [
  {
    icon: ShieldCheck,
    text: "بازگشت کالا تا ۷ روز تقویمی پس از تحویل در صورت پلمب و بازنشدن بسته‌بندی امکان‌پذیر است.",
  },
  {
    icon: Truck,
    text: "در صورت آسیب فیزیکی هنگام ارسال یا مغایرت با فاکتور، هزینه ارسال مجدد بر عهده درمالایت است.",
  },
  {
    icon: Clock,
    text: "بازگشت وجه پس از تأیید کارشناسان انبار حداکثر ظرف ۴۸ تا ۷۲ ساعت کاری انجام می‌شود.",
  },
];

export default function ShippingReturnsPage() {
  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>ارسال و بازگشت کالا</span>
      </nav>

      <section
        className="dv-editorial-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
          padding: "32px 28px",
          marginBottom: 32,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 12px",
            borderRadius: 9999,
            background: "rgba(92, 46, 66, 0.08)",
            color: "#5C2E42",
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          <ThermometerSnowflake size={15} strokeWidth={2} />
          <span>COLD-CHAIN LOGISTICS &amp; GUARANTEE</span>
        </div>
        <h1 style={{ marginBottom: 12, color: "#3D1F2D" }}>
          ارسال زنجیره سرد و ضمانت بازگشت کالا
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", margin: 0, lineHeight: 1.75 }}>
          پایداری ترکیبات فعال درموکازمتیک به شرایط نگهداری و حمل وابسته است. تمامی سفارش‌های درمالایت از لحظه
          بسته‌بندی تا تحویل، با استانداردهای دمایی و اصالت تضمین‌شده کنترل می‌شوند.
        </p>
      </section>

      <section aria-labelledby="shipping-tiers-title" style={{ marginBottom: 32 }}>
        <h2 id="shipping-tiers-title" style={{ marginBottom: 18, color: "#3D1F2D" }}>
          سطوح ارسال و مزایای سبد خرید
        </h2>
        <div className="dv-resp-grid-3" style={{ gap: 20 }}>
          {SHIPPING_TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.title}
                className="dv-surface-card"
                style={{
                  background: tier.featured ? "#3D1F2D" : "#FBF8F5",
                  color: tier.featured ? "#FBF8F5" : "inherit",
                  border: tier.featured ? "1px solid rgba(251, 248, 245, 0.14)" : "1px solid rgba(61, 31, 45, 0.1)",
                  borderRadius: 24,
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "0.76rem",
                      fontWeight: 800,
                      color: tier.featured ? "#3D1F2D" : "var(--dv-sage, #2B5E4B)",
                      background: tier.featured ? "#F2EEE9" : "var(--dv-sage-bg, #EBF3EF)",
                      padding: "4px 12px",
                      borderRadius: 9999,
                    }}
                  >
                    {tier.threshold}
                  </span>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 12,
                      background: tier.featured ? "rgba(251, 248, 245, 0.12)" : "#F2EEE9",
                      color: tier.featured ? "#FBF8F5" : "#5C2E42",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                  </div>
                </div>
                <h3 style={{ margin: 0, color: tier.featured ? "#FBF8F5" : "#3D1F2D", fontSize: "1.06rem" }}>
                  {tier.title}
                </h3>
                <p
                  style={{
                    fontSize: "0.88rem",
                    color: tier.featured ? "rgba(251, 248, 245, 0.82)" : "var(--dv-text-secondary, #594F53)",
                    margin: 0,
                    lineHeight: 1.65,
                  }}
                >
                  {tier.detail}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="dv-resp-grid-2" aria-label="جزئیات بازگشت و زنجیره سرد" style={{ gap: 24 }}>
        <article
          className="dv-surface-card"
          style={{
            background: "#FBF8F5",
            border: "1px solid rgba(61, 31, 45, 0.1)",
            borderRadius: 24,
            padding: 26,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <RotateCcw size={20} color="#5C2E42" strokeWidth={1.8} />
            <h2 style={{ fontSize: "1.18rem", margin: 0, color: "#3D1F2D" }}>
              شرایط ضمانت ۷ روزه بازگشت کالا
            </h2>
          </div>
          <div style={{ display: "grid", gap: 14 }}>
            {RETURN_RULES.map((rule, idx) => {
              const Icon = rule.icon;
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    paddingBottom: idx < RETURN_RULES.length - 1 ? 14 : 0,
                    borderBottom: idx < RETURN_RULES.length - 1 ? "1px solid rgba(61, 31, 45, 0.08)" : "none",
                  }}
                >
                  <Icon size={17} color="#5C2E42" style={{ flexShrink: 0, marginTop: 3 }} />
                  <p style={{ margin: 0, color: "var(--dv-text-secondary, #594F53)", fontSize: "0.89rem", lineHeight: 1.65 }}>
                    {rule.text}
                  </p>
                </div>
              );
            })}
          </div>
        </article>

        <article
          className="dv-surface-card"
          style={{
            background: "#F2EEE9",
            border: "1px solid rgba(61, 31, 45, 0.1)",
            borderRadius: 24,
            padding: 26,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <Headphones size={20} color="#5C2E42" strokeWidth={1.8} />
              <h2 style={{ fontSize: "1.18rem", margin: 0, color: "#3D1F2D" }}>
                نحوه ثبت درخواست پیگیری یا مرجوعی
              </h2>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--dv-text-secondary, #594F53)", marginBottom: 20, lineHeight: 1.7 }}>
              کافی است شماره سفارش خود را در بخش پشتیبانی ثبت کنید یا از صفحه پیگیری سفارش وضعیت بسته را مشاهده نمایید.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link
              href="/orders"
              className="dv-pill-btn-primary"
              style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
            >
              <span>پیگیری سفارش</span>
              <ArrowLeft size={15} />
            </Link>
            <Link href="/support" className="dv-pill-btn-secondary">
              ثبت درخواست پشتیبانی
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
