import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "قوانین و مقررات خرید | درمالایت",
  description: "شرایط ثبت سفارش، قیمت‌گذاری، ارسال زنجیره سرد، ضمانت اصالت و مقررات استفاده از فروشگاه درمالایت.",
};

const TERMS = [
  {
    title: "۱. ثبت و تأیید سفارش",
    body: "ثبت سفارش در فروشگاه درمالایت به منزله مطالعه و پذیرش شرایط ارسال، نگهداری و بازگشت کالاست. پس از پرداخت موفق، فاکتور رسمی و کد پیگیری از طریق صفحه سفارش‌ها (/orders) در دسترس خواهد بود.",
  },
  {
    title: "۲. اصالت کالا و شرایط نگهداری",
    body: "تمامی محصولات با ضمانت اصالت و تاریخ انقضای معتبر عرضه می‌شوند. مسئولیت نگهداری صحیح پس از تحویل (به‌ویژه در خصوص سرم‌های حساس به نور و دما) مطابق دستورالعمل روی بسته‌بندی بر عهده خریدار است.",
  },
  {
    title: "۳. قیمت‌گذاری و سفارش‌های عمده (B2B)",
    body: "قیمت‌های درج‌شده در کاتالوگ برای خرید مصرف‌کننده نهایی است. سفارش‌های عمده، کلینیکی و داروخانه‌ای مشمول قیمت‌گذاری پلکانی در پورتال B2B و استعلام قیمت (/b2b/rfq) هستند.",
  },
  {
    title: "۴. لغو سفارش و بازگشت کالا",
    body: "پیش از تحویل مرسوله به واحد ارسال، امکان لغو سفارش از طریق پشتیبانی وجود دارد. پس از تحویل، بازگشت کالا صرفاً تا ۷ روز و در صورت بازنشدن پلمب بهداشتی مطابق صفحه ارسال و بازگشت کالا انجام می‌شود.",
  },
];

export default function TermsPage() {
  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>قوانین و مقررات خرید</span>
      </nav>

      <section className="dv-editorial-hero">
        <span className="dv-editorial-kicker">TERMS & CONDITIONS</span>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          قوانین و مقررات خرید از درمالایت
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>
          چارچوب شفاف حقوق خریدار و تعهدات فروشنده در تمامی مراحل ثبت سفارش، ارسال دماکنترل‌شده و خدمات پس از فروش.
        </p>
      </section>

      <section style={{ display: "grid", gap: 16 }}>
        {TERMS.map((item) => (
          <article key={item.title} className="dv-surface-card">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 8, color: "var(--dv-plum-deep, #3D1F2D)" }}>
              {item.title}
            </h2>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--dv-text-secondary, #594F53)", lineHeight: 1.8 }}>
              {item.body}
            </p>
          </article>
        ))}
      </section>

      <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/privacy" className="dv-pill-btn-secondary">
          سیاست حریم خصوصی
        </Link>
        <Link href="/shipping-returns" className="dv-pill-btn-secondary">
          رویه ارسال و بازگشت کالا
        </Link>
        <Link href="/support" className="dv-pill-btn-primary">
          تماس با پشتیبانی
        </Link>
      </div>
    </div>
  );
}
