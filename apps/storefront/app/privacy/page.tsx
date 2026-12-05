import Link from "next/link";
import type { Metadata } from "next";
import {
  ShieldCheck,
  Sparkles,
  Lock,
  BookOpen,
  HelpCircle,
  Truck,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "حریم خصوصی و قوانین استفاده | درمالایت",
  description:
    "سیاست حفظ حریم خصوصی کاربران، حفاظت از داده‌های مشاوره پوست و شرایط استفاده از فروشگاه درمالایت.",
};

const POLICY_SECTIONS = [
  {
    number: "۰۱",
    icon: ShieldCheck,
    tag: "داده‌های حساب",
    title: "۱. حفاظت از اطلاعات حساب و سفارش‌ها",
    body: "اطلاعات هویتی، نشانی ارسال و سابقه سفارش‌های شما صرفاً برای پردازش خرید، ارسال مرسوله و پشتیبانی پس از فروش استفاده می‌شود و تحت هیچ شرایطی به اشخاص ثالث غیرمرتبط واگذار نخواهد شد.",
    featured: true,
  },
  {
    number: "۰۲",
    icon: Sparkles,
    tag: "مشاوره پوست",
    title: "۲. محرمانگی داده‌های مشاوره پوست",
    body: "پاسخ‌هایی که در ابزار مشاوره پوست یا مقایسه فرمولاسیون وارد می‌کنید تنها برای پیشنهاد دقیق‌تر محصولات و بهبود تجربه کاربری شما کاربرد دارد و می‌توانید هر زمان از بخش حساب کاربری آن را ویرایش یا پاک کنید.",
    featured: false,
  },
  {
    number: "۰۳",
    icon: Lock,
    tag: "امنیت مالی",
    title: "۳. امنیت پرداخت و تراکنش‌ها",
    body: "تمامی پرداخت‌های آنلاین از طریق درگاه‌های بانکی معتبر با رمزنگاری استاندارد انجام می‌شود و فروشگاه درمالایت هیچ‌گونه اطلاعات کارت بانکی یا رمز دوم شما را ذخیره نمی‌کند.",
    featured: false,
  },
  {
    number: "۰۴",
    icon: BookOpen,
    tag: "محتوای علمی",
    title: "۴. قوانین استفاده و مالکیت محتوا",
    body: "محتوای علمی، راهنماهای مصرف، تصاویر و مستندات مجله درمالایت برای آگاهی‌بخشی کاربران تهیه شده و جایگزین تشخیص حضوری پزشک متخصص در موارد درمانی حاد نیست.",
    featured: true,
  },
];

export default function PrivacyPage() {
  return (
    <div className="dv-editorial-shell" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span>حریم خصوصی و قوانین استفاده</span>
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
          <ShieldCheck size={15} strokeWidth={1.8} />
          <span className="dv-editorial-kicker" style={{ margin: 0 }}>
            PRIVACY & TERMS OF SERVICE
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
          حریم خصوصی و قوانین استفاده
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
          شفافیت در جمع‌آوری، نگهداری و حفاظت از داده‌های مشتریان اصل بنیادین فعالیت درمالایت است.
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
            رمزنگاری استاندارد درگاه‌های بانکی
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <CheckCircle2 size={15} strokeWidth={1.8} />
            کنترل کامل بر داده‌های مشاوره پوست
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <CheckCircle2 size={15} strokeWidth={1.8} />
            عدم واگذاری اطلاعات به اشخاص ثالث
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
        {POLICY_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          return (
            <article
              key={sec.title}
              style={{
                backgroundColor: sec.featured ? "#FBF8F5" : "#F2EEE9",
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
                      backgroundColor: sec.featured ? "#5C2E42" : "#FFFFFF",
                      color: sec.featured ? "#FBF8F5" : "#3D1F2D",
                      border: sec.featured ? "none" : "1px solid rgba(61, 31, 45, 0.1)",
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
                    {sec.tag}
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
                  {sec.title}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.92rem",
                    color: "var(--dv-text-secondary, #594F53)",
                    lineHeight: 1.85,
                  }}
                >
                  {sec.body}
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
            نیاز به راهنمایی یا پیگیری درخواست حریم خصوصی دارید؟
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: "0.86rem",
              color: "var(--dv-text-secondary, #594F53)",
            }}
          >
            تیم پشتیبانی درمالایت آماده پاسخ‌گویی به پرسش‌های شما درباره حفاظت از داده‌هاست.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link
            href="/support"
            className="dv-pill-btn-primary"
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <HelpCircle size={16} strokeWidth={1.8} />
            <span>سوال درباره حریم خصوصی دارید؟</span>
          </Link>
          <Link
            href="/shipping-returns"
            className="dv-pill-btn-secondary"
            style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <Truck size={16} strokeWidth={1.8} />
            <span>مشاهده رویه ارسال و بازگشت</span>
            <ArrowLeft size={14} strokeWidth={1.8} />
          </Link>
        </div>
      </section>
    </div>
  );
}
