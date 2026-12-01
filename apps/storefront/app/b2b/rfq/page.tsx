import Link from "next/link";

export const metadata = {
  title: "درخواست استعلام قیمت و تولید OEM | پورتال B2B",
  description: "نقطه ورود ثبت درخواست استعلام قیمت (RFQ) و سفارش‌های عمده یا OEM.",
};

export default function B2BRfqPage() {
  return (
    <main className="page-shell" dir="rtl">
      <section className="panel" style={{ maxWidth: 760, margin: "2rem auto", padding: "2rem" }}>
        <p className="eyebrow">همکاری تجاری و عمده (B2B / OEM)</p>
        <h1>درخواست استعلام قیمت (RFQ) و تولید سفارشی</h1>
        <p className="muted" style={{ marginTop: "0.75rem", lineHeight: 1.8 }}>
          برای ثبت درخواست استعلام قیمت عمده، سفارش‌های قراردادی یا تولید سفارشی (OEM)،
          ابتدا لازم است به عنوان همکار تجاری تایید شده وارد پورتال B2B شوید یا درخواست
          عضویت جدید ثبت کنید.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.5rem" }}>
          <Link href="/b2b/portal" className="btn btn-primary">
            ورود به پورتال B2B
          </Link>
          <Link href="/b2b/apply" className="btn btn-secondary">
            ثبت درخواست همکاری جدید
          </Link>
        </div>
      </section>
    </main>
  );
}
