import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "حریم خصوصی و قوانین استفاده | درمالایت",
  description:
    "سیاست حفظ حریم خصوصی کاربران، حفاظت از داده‌های مشاوره پوست و شرایط استفاده از فروشگاه درمالایت.",
};

const POLICY_SECTIONS = [
  {
    title: "۱. حفاظت از اطلاعات حساب و سفارش‌ها",
    body: "اطلاعات هویتی، نشانی ارسال و سابقه سفارش‌های شما صرفاً برای پردازش خرید، ارسال مرسوله و پشتیبانی پس از فروش استفاده می‌شود و تحت هیچ شرایطی به اشخاص ثالث غیرمرتبط واگذار نخواهد شد.",
  },
  {
    title: "۲. محرمانگی داده‌های مشاوره پوست",
    body: "پاسخ‌هایی که در ابزار مشاوره پوست یا مقایسه فرمولاسیون وارد می‌کنید تنها برای پیشنهاد دقیق‌تر محصولات و بهبود تجربه کاربری شما کاربرد دارد و می‌توانید هر زمان از بخش حساب کاربری آن را ویرایش یا پاک کنید.",
  },
  {
    title: "۳. امنیت پرداخت و تراکنش‌ها",
    body: "تمامی پرداخت‌های آنلاین از طریق درگاه‌های بانکی معتبر با رمزنگاری استاندارد انجام می‌شود و فروشگاه درمالایت هیچ‌گونه اطلاعات کارت بانکی یا رمز دوم شما را ذخیره نمی‌کند.",
  },
  {
    title: "۴. قوانین استفاده و مالکیت محتوا",
    body: "محتوای علمی، راهنماهای مصرف، تصاویر و مستندات مجله درمالایت برای آگاهی‌بخشی کاربران تهیه شده و جایگزین تشخیص حضوری پزشک متخصص در موارد درمانی حاد نیست.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 18 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>حریم خصوصی و قوانین استفاده</span>
      </nav>

      <section className="dv-editorial-hero">
        <span className="dv-editorial-kicker">PRIVACY & TERMS OF SERVICE</span>
        <h1 style={{ marginBottom: 12, color: "var(--dv-plum-deep, #3D1F2D)" }}>
          حریم خصوصی و قوانین استفاده
        </h1>
        <p style={{ maxWidth: "66ch", color: "var(--dv-text-secondary, #594F53)", margin: 0 }}>
          شفافیت در جمع‌آوری، نگهداری و حفاظت از داده‌های مشتریان اصل بنیادین فعالیت درمالایت است.
        </p>
      </section>

      <section style={{ display: "grid", gap: 16 }}>
        {POLICY_SECTIONS.map((sec) => (
          <article key={sec.title} className="dv-surface-card">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 8, color: "var(--dv-plum-deep, #3D1F2D)" }}>
              {sec.title}
            </h2>
            <p style={{ margin: 0, fontSize: "0.92rem", color: "var(--dv-text-secondary, #594F53)", lineHeight: 1.8 }}>
              {sec.body}
            </p>
          </article>
        ))}
      </section>

      <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Link href="/support" className="dv-pill-btn-primary">
          سوال درباره حریم خصوصی دارید؟
        </Link>
        <Link href="/shipping-returns" className="dv-pill-btn-secondary">
          مشاهده رویه ارسال و بازگشت
        </Link>
      </div>
    </div>
  );
}
