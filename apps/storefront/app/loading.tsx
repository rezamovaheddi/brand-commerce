/**
 * Global route-transition loading state in the Warm Clinical Luxury palette.
 */
export default function Loading() {
  return (
    <div
      className="dv-container"
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری محتوای درمالایت"
      style={{
        paddingBlock: "clamp(48px, 8vw, 96px)",
        minHeight: "50vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "min(440px, 100%)",
          background: "var(--dv-paper, #FAF7F3)",
          border: "1px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "var(--dv-radius-card, 18px)",
          padding: "32px 24px",
          textAlign: "center",
          boxShadow: "0 12px 32px rgba(35, 26, 21, 0.05)",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: "var(--dv-rose-mist, #F2DDE6)",
            border: "1px solid var(--dv-dusty-rose, #C38AA3)",
            color: "var(--dv-action, #7A4B60)",
            marginBottom: 14,
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2v4" />
            <path d="m16.2 7.8 2.9-2.9" />
            <path d="M18 12h4" />
            <path d="m16.2 16.2 2.9 2.9" />
            <path d="M12 18v4" />
            <path d="m4.9 19.1 2.9-2.9" />
            <path d="M2 12h4" />
            <path d="m4.9 4.9 2.9 2.9" />
          </svg>
        </span>
        <p
          style={{
            margin: "0 0 6px",
            fontWeight: 800,
            fontSize: "1rem",
            color: "var(--dv-navy, #172343)",
            letterSpacing: 0,
          }}
        >
          در حال آماده‌سازی اطلاعات…
        </p>
        <p
          style={{
            margin: 0,
            fontSize: "0.84rem",
            color: "var(--dv-muted, #705649)",
            letterSpacing: 0,
          }}
        >
          آزمایشگاه درموکازمتیک درمالایت
        </p>
      </div>
    </div>
  );
}
