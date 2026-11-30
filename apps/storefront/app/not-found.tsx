import Link from "next/link";

export const metadata = {
  title: "صفحه یافت نشد (۴۰۴) | درمالایت — DERMALIGHT",
};

/**
 * Calm editorial 404 on a linen band: champagne numeral + serif Latin kicker,
 * plum action back-to-home (canon: plum = action).
 */
export default function NotFound() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--dv-surface, #F2EEE9)",
        padding: "clamp(32px, 6vw, 72px) 16px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          maxWidth: 560,
          width: "100%",
          padding: "clamp(32px, 5vw, 56px) clamp(20px, 4vw, 40px)",
          background: "var(--dv-paper, #FFFFFF)",
          border: "1px solid var(--dv-hairline, #E8E2DC)",
          borderRadius: "var(--dv-radius-panel, 24px)",
          boxShadow: "var(--dv-shadow, 0 16px 40px rgba(31, 26, 28, 0.07))",
        }}
      >
        <span
          className="dv-num"
          aria-hidden="true"
          style={{
            display: "block",
            fontSize: "clamp(3.4rem, 9vw, 4.5rem)",
            fontWeight: 800,
            lineHeight: 1,
            color: "var(--dv-champagne, #C9A875)",
            marginBottom: 4,
          }}
        >
          ۴۰۴
        </span>
        <span
          aria-hidden="true"
          style={{
            display: "block",
            fontFamily: "var(--dv-font-display, 'Cormorant Garamond', Georgia, serif)",
            fontStyle: "italic",
            fontSize: "1.2rem",
            color: "var(--dv-champagne-text, #8A6B3F)",
            marginBottom: 18,
          }}
        >
          Page not found
        </span>

        <h1
          style={{
            fontSize: "clamp(1.35rem, 3vw, 1.7rem)",
            fontWeight: 800,
            color: "var(--dv-plum-deep, #3D1F2D)",
            letterSpacing: 0,
            margin: "0 0 14px",
          }}
        >
          صفحه مورد نظر در آزمایشگاه درمالایت یافت نشد
        </h1>

        <p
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
            className="dv-btn"
            style={{
              paddingInline: 28,
              borderRadius: "var(--dv-radius-pill, 9999px)",
              textDecoration: "none",
            }}
          >
            بازگشت به خانه
          </Link>
          <Link
            href="/products"
            className="dv-btn"
            style={{
              background: "var(--dv-paper, #FFFFFF)",
              color: "var(--dv-ink, #1F1A1C)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              paddingInline: 24,
              borderRadius: "var(--dv-radius-pill, 9999px)",
              textDecoration: "none",
            }}
          >
            مشاهده محصولات
          </Link>
          <Link
            href="/support"
            className="dv-btn"
            style={{
              background: "var(--dv-paper, #FFFFFF)",
              color: "var(--dv-ink, #1F1A1C)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              paddingInline: 24,
              borderRadius: "var(--dv-radius-pill, 9999px)",
              textDecoration: "none",
            }}
          >
            تماس با پشتیبانی
          </Link>
        </div>
      </div>
    </div>
  );
}
