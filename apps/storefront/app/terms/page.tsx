import Link from "next/link";
import type { Metadata } from "next";
import {
  FileCheck2,
  ShieldCheck,
  Building2,
  RotateCcw,
  Scale,
  Truck,
  HelpCircle,
  Lock,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

export const metadata: Metadata = {
  title: "قوانین و مقررات خرید | درمالایت",
  description:
    "شرایط ثبت سفارش، قیمت‌گذاری، ارسال زنجیره سرد، ضمانت اصالت و مقررات استفاده از فروشگاه درمالایت.",
};

const TERMS = [
  {
    icon: FileCheck2,
    tag: "ثبت سفارش",
    title: "۱. ثبت و تأیید سفارش",
    body: "ثبت سفارش در فروشگاه درمالایت به منزله مطالعه و پذیرش شرایط ارسال، نگهداری و بازگشت کالاست. پس از پرداخت موفق، فاکتور رسمی و کد پیگیری از طریق صفحه سفارش‌ها (/orders) در دسترس خواهد بود.",
    featured: true,
  },
  {
    icon: ShieldCheck,
    tag: "اصالت و نگهداری",
    title: "۲. اصالت کالا و شرایط نگهداری",
    body: "تمامی محصولات با ضمانت اصالت و تاریخ انقضای معتبر عرضه می‌شوند. مسئولیت نگهداری صحیح پس از تحویل (به‌ویژه در خصوص سرم‌های حساس به نور و دما) مطابق دستورالعمل روی بسته‌بندی بر عهده خریدار است.",
    featured: false,
  },
  {
    icon: Building2,
    tag: "سفارش‌های B2B",
    title: "۳. قیمت‌گذاری و سفارش‌های عمده (B2B)",
    body: "قیمت‌های درج‌شده در کاتالوگ برای خرید مصرف‌کننده نهایی است. سفارش‌های عمده، کلینیکی و داروخانه‌ای مشمول قیمت‌گذاری پلکانی در پورتال B2B و استعلام قیمت (/b2b/rfq) هستند.",
    featured: false,
  },
  {
    icon: RotateCcw,
    tag: "لغو و مرجوعی",
    title: "۴. لغو سفارش و بازگشت کالا",
    body: "پیش از تحویل مرسوله به واحد ارسال، امکان لغو سفارش از طریق پشتیبانی وجود دارد. پس از تحویل، بازگشت کالا صرفاً تا ۷ روز و در صورت بازنشدن پلمب بهداشتی مطابق صفحه ارسال و بازگشت کالا انجام می‌شود.",
    featured: true,
  },
];

export default function TermsPage() {
  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>قوانین و مقررات خرید</span>
      </nav>

      <section
        className="dv-editorial-hero"
        style={{
          background: "linear-gradient(135deg, #FBF8F5 0%, #F2EEE9 100%)",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
          padding: "32px 28px",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: 999,
            backgroundColor: "rgba(92, 46, 66, 0.08)",
            color: "#5C2E42",
            fontSize: "0.75rem",
            fontWeight: 600,
            letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          <Scale size={15} strokeWidth={1.8} />
          <span className="dv-editorial-kicker" style={{ margin: 0 }}>
            TERMS & CONDITIONS
          </span>
        </div>

        <h1
          style={{
            marginBottom: 12,
            color: "var(--dv-plum-deep, #3D1F2D)",
            fontSize: "clamp(1.6rem, 2.6vw, 2.2rem)",
            lineHeight: 1.3,
          }}
        >
          قوانین و مقررات خرید از درمالایت
        </h1>
        <p
          style={{
            maxWidth: "66ch",
            color: "var(--dv-text-secondary, #594F53)",
            margin: 0,
            lineHeight: 1.85,
            fontSize: "0.98rem",
          }}
        >
          چارچوب شفاف حقوق خریدار و تعهدات فروشنده در تمامی مراحل ثبت سفارش، ارسال دماکنترل‌شده و خدمات پس از فروش.
        </p>

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: "1px solid rgba(61, 31, 45, 0.08)",
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            fontSize: "0.84rem",
            color: "#5C2E42",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <CheckCircle2 size={15} strokeWidth={1.8} />
            ضمانت اصالت و تاریخ انقضای معتبر
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <CheckCircle2 size={15} strokeWidth={1.8} />
            بازگشت کالا تا ۷ روز با پلمب دست‌نخورده
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <CheckCircle2 size={15} strokeWidth={1.8} />
            فاکتور رسمی و رهگیری لحظه‌ای
          </span>
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 18,
        }}
      >
        {TERMS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              style={{
                backgroundColor: item.featured ? "#FBF8F5" : "#F2EEE9",
                border: "1px solid rgba(61, 31, 45, 0.1)",
                borderRadius: 24,
                padding: "24px 24px 26px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 14,
                      backgroundColor: item.featured ? "#5C2E42" : "#FFFFFF",
                      color: item.featured ? "#FBF8F5" : "#3D1F2D",
                      border: item.featured ? "none" : "1px solid rgba(61, 31, 45, 0.1)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={20} strokeWidth={1.75} />
                  </div>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: "#5C2E42",
                      padding: "4px 10px",
                      borderRadius: 999,
                      border: "1px solid rgba(92, 46, 66, 0.16)",
                      backgroundColor: "rgba(255, 255, 255, 0.65)",
                    }}
                  >
                    {item.tag}
                  </span>
                </div>

                <h2
                  style={{
                    fontSize: "1.1rem",
                    marginBottom: 10,
                    color: "var(--dv-plum-deep, #3D1F2D)",
                    lineHeight: 1.5,
                  }}
                >
                  {item.title}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.92rem",
                    color: "var(--dv-text-secondary, #594F53)",
                    lineHeight: 1.85,
                  }}
                >
                  {item.body}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      <section
        style={{
          marginTop: 24,
          backgroundColor: "#FBF8F5",
          border: "1px solid rgba(61, 31, 45, 0.1)",
          borderRadius: 24,
          padding: "22px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h3
            style={{
              margin: "0 0 4px 0",
              fontSize: "1rem",
              color: "var(--dv-plum-deep, #3D1F2D)",
            }}
          >
            مستندات تکمیلی و پشتیبانی سفارش
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: "0.86rem",
              color: "var(--dv-text-secondary, #594F53)",
            }}
          >
            برای بررسی جزئیات ارسال زنجیره سرد، حریم خصوصی یا طرح سوال با ما در ارتباط باشید.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link
            href="/privacy"
            className="dv-pill-btn-secondary"
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <Lock size={16} strokeWidth={1.8} />
            <span>سیاست حریم خصوصی</span>
          </Link>
          <Link
            href="/shipping-returns"
            className="dv-pill-btn-secondary"
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <Truck size={16} strokeWidth={1.8} />
            <span>رویه ارسال و بازگشت کالا</span>
            <ArrowLeft size={14} strokeWidth={1.8} />
          </Link>
          <Link
            href="/support"
            className="dv-pill-btn-primary"
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <HelpCircle size={16} strokeWidth={1.8} />
            <span>تماس با پشتیبانی</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
