/**
 * Global route-transition loading state — linen skeleton surfaces with the
 * shared shimmer (dv-skeleton), never a default spinner card.
 */
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری محتوای درمالایت"
      style={{
        paddingBlock: "clamp(40px, 6vw, 72px)",
        paddingInline: 16,
        maxWidth: 1080,
        margin: "0 auto",
      }}
    >
      {/* Editorial heading skeleton */}
      <span
        className="dv-skeleton"
        style={{ display: "block", width: "38%", minWidth: 160, height: 30, borderRadius: 10 }}
      />
      <span
        className="dv-skeleton"
        style={{ display: "block", width: "58%", maxWidth: 420, height: 16, marginTop: 14, borderRadius: 8 }}
      />

      {/* Card grid skeleton — linen surfaces, arch thumbs echo the cart/PDP */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 18,
          marginTop: 32,
        }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              padding: 16,
              background: "var(--dv-paper, #FFFFFF)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              borderRadius: "var(--dv-radius-card, 16px)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <span
              className="dv-skeleton"
              style={{
                display: "block",
                width: 84,
                aspectRatio: "3 / 4",
                borderRadius:
                  "var(--dv-radius-pill) var(--dv-radius-pill) var(--dv-radius-sm) var(--dv-radius-sm)",
                background:
                  "linear-gradient(90deg, var(--dv-surface) 25%, var(--dv-hairline) 50%, var(--dv-surface) 75%)",
                backgroundSize: "200% 100%",
              }}
            />
            <span className="dv-skeleton" style={{ display: "block", height: 14, width: "80%", borderRadius: 7 }} />
            <span className="dv-skeleton" style={{ display: "block", height: 14, width: "55%", borderRadius: 7 }} />
            <span
              className="dv-skeleton"
              style={{ display: "block", height: 34, width: "45%", borderRadius: "var(--dv-radius-pill)", marginTop: "auto" }}
            />
          </div>
        ))}
      </div>

      <span className="dv-sr-only">در حال آماده‌سازی اطلاعات…</span>
    </div>
  );
}
