import Link from "next/link";
import { ArrowLeft, Building2, FileSpreadsheet, ShieldCheck, Sparkles } from "lucide-react";

export const metadata = {
  title: "درخواست استعلام قیمت و تولید OEM | پورتال B2B",
  description: "نقطه ورود ثبت درخواست استعلام قیمت (RFQ) و سفارش‌های عمده یا OEM.",
};

export default function B2BRfqPage() {
  return (
    <main className="dv-b2b-container" dir="rtl">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 16 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/b2b/apply">همکاری B2B</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">استعلام قیمت و OEM</span>
      </nav>

      <section
        style={{
          maxWidth: 820,
          margin: "0 auto",
          background: "#FBF8F5",
          border: "1px solid rgba(61, 31, 45, 0.12)",
          borderRadius: 24,
          padding: "40px 36px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            borderRadius: 999,
            background: "#F2EEE9",
            color: "#5C2E42",
            fontSize: "0.82rem",
            fontWeight: 700,
            marginBottom: 18,
          }}
        >
          <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
          <span>همکاری تجاری و عمده (B2B / OEM)</span>
        </div>

        <h1 style={{ margin: "0 0 12px", color: "#3D1F2D", fontSize: "clamp(1.5rem, 2.5vw, 2rem)", lineHeight: 1.35 }}>
          درخواست استعلام قیمت (RFQ) و تولید سفارشی
        </h1>
        <p style={{ margin: 0, color: "#594F53", lineHeight: 1.85, fontSize: "0.98rem" }}>
          برای ثبت درخواست استعلام قیمت عمده، سفارش‌های قراردادی یا تولید سفارشی (OEM)،
          ابتدا لازم است به عنوان همکار تجاری تایید شده وارد پورتال B2B شوید یا درخواست
          عضویت جدید ثبت کنید.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
            marginTop: 28,
            paddingTop: 24,
            borderTop: "1px solid rgba(61, 31, 45, 0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <FileSpreadsheet size={18} strokeWidth={1.7} color="#5C2E42" style={{ marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
            <div>
              <strong style={{ display: "block", color: "#3D1F2D", fontSize: "0.9rem" }}>پیش‌فاکتور رسمی</strong>
              <span style={{ color: "#705649", fontSize: "0.82rem" }}>قیمت‌گذاری پلکانی و زمان تحویل شفاف</span>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <ShieldCheck size={18} strokeWidth={1.7} color="#5C2E42" style={{ marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
            <div>
              <strong style={{ display: "block", color: "#3D1F2D", fontSize: "0.9rem" }}>تضمین محرمانگی (NDA)</strong>
              <span style={{ color: "#705649", fontSize: "0.82rem" }}>حفاظت از فرمولاسیون و مشخصات اختصاصی</span>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
          <Link
            href="/b2b/portal"
            className="dv-btn dv-btn-gold"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#5C2E42", color: "#FBF8F5", borderRadius: 14, padding: "12px 22px" }}
          >
            <Building2 size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>ورود به پورتال B2B</span>
            <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
          </Link>
          <Link
            href="/b2b/apply"
            className="dv-btn"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#FFFFFF", color: "#3D1F2D", border: "1px solid rgba(61, 31, 45, 0.2)", borderRadius: 14, padding: "12px 22px" }}
          >
            <span>ثبت درخواست همکاری جدید</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
