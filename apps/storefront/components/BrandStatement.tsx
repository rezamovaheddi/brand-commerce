import Reveal from "./Reveal";

/**
 * BrandStatement — editorial trust band (round-010 premium layer).
 * Sits between the quicknav strip and the 3D book on the homepage: one
 * calm, magazine-grade statement of the brand's clinical promise, with
 * verifiable proof chips (counts mirror the real catalog/film sections).
 * Copy claims mirror existing on-site trust copy — nothing invented.
 */

const STATS = [
  { icon: "shelf" as const, title: "۵ قفسهٔ موضوعی", desc: "کاتالوگ اتیریال، دسته‌بندی‌شده بر اساس نیاز پوست" },
  { icon: "film" as const, title: "۳ فصل علمی متحرک", desc: "پیوست کتاب کاتالوگ؛ مکانیزم اثر را ببینید" },
  { icon: "lab" as const, title: "کلین‌روم ISO 22716", desc: "تمام فرمولاسیون‌ها در کلین‌روم تولید می‌شوند" },
  { icon: "cold" as const, title: "زنجیرهٔ سرد", desc: "ارسال دماکنترل‌شده برای پایداری مواد مؤثره" },
];

function StatIcon({ icon }: { icon: "shelf" | "film" | "lab" | "cold" }) {
  const glyphs = { shelf: "📚", film: "🎞️", lab: "🧪", cold: "❄️" } as const;
  return <span aria-hidden="true">{glyphs[icon]}</span>;
}

export default function BrandStatement() {
  return (
    <section
      className="dv-aurora dv-grain dv-brandband"
      aria-labelledby="dv-brand-heading"
      style={{
        maxWidth: "1240px",
        marginInline: "auto",
        padding: "72px 24px 56px",
      }}
    >
      <Reveal className="dv-brand__head" >
        <span className="dv-kicker">DERMALIGHT ATELIER</span>
        <h2
          id="dv-brand-heading"
          style={{
            fontSize: "clamp(1.9rem, 3.4vw, 2.5rem)",
            fontWeight: 800,
            color: "var(--dv-navy, #172343)",
            lineHeight: 1.4,
            margin: "14px 0 10px",
            maxWidth: "30ch",
          }}
        >
          صحتِ بالینی، در قالبِ یک{" "}
          <span className="dv-display-en" style={{ color: "var(--dv-action, #7a4b60)", fontSize: "1.12em" }}>
            Atelier
          </span>{" "}
          آرایشی‌ـ‌دارویی
        </h2>
        <p
          style={{
            color: "var(--dv-text-secondary, #55493e)",
            maxWidth: "62ch",
            fontSize: "1.02rem",
            margin: 0,
          }}
        >
          ما فروشگاه نیستیم؛ ناظرِ کیفیت هستیم. هر فرمولاسیون پیش از رسیدن به قفسه، از
          استاندارد تولید GMP، شمارش میکروبی بچ و ثبت رسمی TTAC عبور می‌کند — و با
          همان زنجیرهٔ سرد به دست شما می‌رسد.
        </p>
      </Reveal>

      <div
        className="dv-brandband__stats"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "16px",
          marginTop: "36px",
        }}
      >
        {STATS.map((stat, i) => (
          <Reveal key={stat.title} delay={i * 90}>
            <div
              className="dv-glass dv-brand__stat"
              style={{
                borderRadius: "18px",
                padding: "20px",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <StatIcon icon={stat.icon} />
              <div style={{ fontWeight: 800, color: "var(--dv-navy, #172343)" }}>{stat.title}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>{stat.desc}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
