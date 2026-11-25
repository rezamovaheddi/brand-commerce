import Link from "next/link";

export const metadata = {
  title: "صفحه یافت نشد (۴۰۴) | درمالایت — DERMALIGHT",
};

/**
 * Luxury 404 Not Found page with Warm Clinical Luxury tokens and helpful navigation.
 */
export default function NotFound() {
  return (
    <div className="dv-b2b-container" style={{ textAlign: "center", paddingBlock: "80px 120px" }}>
      <div
        className="dv-b2b-card"
        style={{
          maxWidth: 580,
          margin: "0 auto",
          padding: "48px 36px",
          background: "var(--dv-paper, #FAF7F3)",
          border: "1px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "var(--dv-radius-card, 18px)",
          boxShadow: "0 16px 40px rgba(35, 26, 21, 0.07)",
        }}
      >
        <span
          className="dv-num"
          style={{
            fontSize: "4.5rem",
            fontWeight: 800,
            color: "var(--dv-gold, #6F4A14)",
            display: "block",
            lineHeight: 1,
            marginBottom: 16,
            textShadow: "0 4px 18px rgba(194, 147, 64, 0.22)",
          }}
        >
          ۴۰۴
        </span>

        <h1
          style={{
            fontSize: "1.5rem",
            fontWeight: 800,
            color: "var(--dv-navy, #172343)",
            letterSpacing: 0,
            margin: "0 0 14px",
          }}
        >
          صفحه مورد نظر در آزمایشگاه درمالایت یافت نشد
        </h1>

        <p
          className="dv-muted"
          style={{
            fontSize: "0.95rem",
            lineHeight: 1.85,
            color: "var(--dv-muted, #705649)",
            marginBottom: 28,
          }}
        >
          نشانی واردشده ممکن است تغییر یافته باشد، یا محصول موردنظر از فهرست خارج شده باشد.
          می‌توانید به صفحه اصلی بازگردید یا کاتالوگ محصولات بالینی درمالایت را جستجو کنید.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
          <Link
            href="/"
            className="dv-btn dv-btn-gold"
            style={{
              paddingInline: 28,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 9999,
            }}
          >
            بازگشت به خانه
          </Link>
          <Link
            href="/products"
            className="dv-btn"
            style={{
              background: "#FFFFFF",
              color: "var(--dv-ink, #231A15)",
              border: "1px solid var(--dv-sand, #D8C8BC)",
              paddingInline: 24,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 9999,
            }}
          >
            مشاهده محصولات
          </Link>
          <Link
            href="/support"
            className="dv-btn"
            style={{
              background: "#FFFFFF",
              color: "var(--dv-ink, #231A15)",
              border: "1px solid var(--dv-sand, #D8C8BC)",
              paddingInline: 24,
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: 9999,
            }}
          >
            تماس با پشتیبانی
          </Link>
        </div>
      </div>
    </div>
  );
}
