import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ارسال زنجیره سرد و رویه بازگشت کالا | درمالایت",
  description:
    "جزئیات ارسال دماکنترل‌شده، سقف ارسال رایگان، زمان‌بندی تحویل و ضمانت ۷ روزه بازگشت کالا در فروشگاه درمالایت.",
};

const SHIPPING_TIERS = [
  {
    title: "سفارش‌های استاندارد",
    threshold: "تا ۲٬۵۰۰٬۰۰۰ تومان",
    detail: "ارسال امن با بسته‌بندی محافظ ضربه و کد رهگیری آنلاین در تهران و سراسر کشور.",
  },
  {
    title: "ارسال رایگان درمالایت",
    threshold: "بالای ۲٬۵۰۰٬۰۰۰ تومان",
    detail: "ارسال کاملاً رایگان همراه با کنترل کیفیت پیش از بسته‌بندی و بیمه مرسوله.",
  },
  {
    title: "ارسال VIP + سمپل کلینیکی",
    threshold: "بالای ۴٬۵۰۰٬۰۰۰ تومان",
    detail: "ارسال اولویت‌دار رایگان به‌همراه نمونه تخصصی متناسب با روتین پوستی شما.",
  },
];

export default function ShippingReturnsPage() {
  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>ارسال و بازگشت کالا</span>
      </nav>

      <section className="dv-editorial-hero">
        <span className="dv-editorial-kicker">COLD-CHAIN LOGISTICS & GUARANTEE</span>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          ارسال زنجیره سرد و ضمانت بازگشت کالا
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>
          پایداری ترکیبات فعال درموکازمتیک به شرایط نگهداری و حمل وابسته است. تمامی سفارش‌های درمالایت از لحظه
          بسته‌بندی تا تحویل، با استانداردهای دمایی و اصالت تضمین‌شده کنترل می‌شوند.
        </p>
      </section>

      <section aria-labelledby="shipping-tiers-title" style={{ marginBottom: 32 }}>
        <h2 id="shipping-tiers-title" style={{ marginBottom: 16, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          سطوح ارسال و مزایای سبد خرید
        </h2>
        <div className="dv-resp-grid-3">
          {SHIPPING_TIERS.map((tier) => (
            <div key={tier.title} className="dv-surface-card">
              <span
                style={{
                  display: "inline-block",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  color: "var(--dv-sage, #2B5E4B)",
                  background: "var(--dv-sage-bg, #EBF3EF)",
                  padding: "4px 10px",
                  borderRadius: 9999,
                  marginBottom: 10,
                }}
              >
                {tier.threshold}
              </span>
              <h3 style={{ marginBottom: 8, color: "var(--dv-plum-deep, #3D1F2D)" }}>{tier.title}</h3>
              <p style={{ fontSize: "0.88rem", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>{tier.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="dv-resp-grid-2" aria-label="جزئیات بازگشت و زنجیره سرد">
        <article className="dv-surface-card">
          <h2 style={{ fontSize: "1.2rem", marginBottom: 10, color: "var(--dv-plum-deep, #3D1F2D)" }}>
            شرایط ضمانت ۷ روزه بازگشت کالا
          </h2>
          <ul style={{ display: "grid", gap: 10, padding: 0, margin: 0, color: "var(--dv-text-secondary, #594F53)", fontSize: "0.9rem" }}>
            <li>• بازگشت کالا تا ۷ روز تقویمی پس از تحویل در صورت پلمب و بازنشدن بسته‌بندی امکان‌پذیر است.</li>
            <li>• در صورت آسیب فیزیکی هنگام ارسال یا مغایرت با فاکتور، هزینه ارسال مجدد بر عهده درمالایت است.</li>
            <li>• بازگشت وجه پس از تأیید کارشناسان انبار حداکثر ظرف ۴۸ تا ۷۲ ساعت کاری انجام می‌شود.</li>
          </ul>
        </article>

        <article className="dv-surface-card">
          <h2 style={{ fontSize: "1.2rem", marginBottom: 10, color: "var(--dv-plum-deep, #3D1F2D)" }}>
            نحوه ثبت درخواست پیگیری یا مرجوعی
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--dv-text-secondary, #594F53)", marginBottom: 16 }}>
            کافی است شماره سفارش خود را در بخش پشتیبانی ثبت کنید یا از صفحه پیگیری سفارش وضعیت بسته را مشاهده نمایید.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link href="/orders" className="dv-pill-btn-primary">
              پیگیری سفارش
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
