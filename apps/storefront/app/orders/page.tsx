"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SampleBadge from "../../components/SampleBadge";

export default function OrdersIndexPage() {
  const [orderId, setOrderId] = useState("");
  const [recentOrders, setRecentOrders] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("dermalight_recent_orders");
      if (raw) {
        const list = JSON.parse(raw) as string[];
        if (Array.isArray(list)) setRecentOrders(list);
      }
    } catch {
      // Ignore
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = orderId.trim();
    if (clean) {
      window.location.href = `/orders/${encodeURIComponent(clean)}`;
    }
  };

  return (
    <div
      className="orders-lookup-page"
      style={{
        padding: "clamp(24px, 4vw, 48px) 1.5rem 4.5rem",
        maxWidth: "740px",
        margin: "0 auto",
        direction: "rtl",
      }}
    >
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">پیگیری سفارش‌ها</span>
      </nav>

      <div style={{ textAlign: "center" }}>
        <SampleBadge />
        <h1
          style={{
            fontSize: "clamp(1.6rem, 2.8vw, 2.1rem)",
            color: "var(--dv-navy, #172343)",
            margin: "1rem 0 0.5rem",
            fontFamily: "var(--font-vazirmatn)",
          }}
        >
          پیگیری وضعیت سفارش و فاکتور درمالایت
        </h1>
        <p
          style={{
            color: "var(--dv-muted, #705649)",
            fontSize: "0.95rem",
            marginBottom: "2.25rem",
            lineHeight: 1.7,
          }}
        >
          شناسه سفارش صادرشده را وارد کنید تا جزئیات اقلام، مراحل ارسال، پرداخت SANDBOX و امکان چاپ فاکتور نمایش داده شود.
        </p>
      </div>

      <section
        style={{
          background: "var(--dv-paper, #FAF7F3)",
          border: "1.5px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "22px",
          padding: "2.25rem 1.75rem",
          boxShadow: "0 8px 24px rgba(35, 26, 21, 0.04)",
          textAlign: "center",
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }}>
          <label htmlFor="order-id-input" style={{ fontSize: "0.9rem", color: "var(--dv-ink, #231A15)", fontWeight: 600 }}>
            کد رهگیری یا شناسه سفارش
          </label>
          <input
            id="order-id-input"
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="مثلاً ord_... یا شناسه CUID"
            aria-label="شناسه سفارش"
            style={{
              padding: "0.85rem 1.25rem",
              borderRadius: "12px",
              border: "1.5px solid var(--dv-sand, #D8C8BC)",
              fontSize: "1rem",
              direction: "ltr",
              textAlign: "center",
              width: "100%",
              maxWidth: "380px",
              background: "#FFFFFF",
            }}
          />
          <button
            type="submit"
            style={{
              background: "var(--dv-action, #7A4B60)",
              color: "#ffffff",
              border: "none",
              borderRadius: "12px",
              padding: "0.85rem 2rem",
              minHeight: 46,
              fontSize: "0.95rem",
              fontWeight: 700,
              cursor: "pointer",
              width: "100%",
              maxWidth: "380px",
              boxShadow: "0 6px 18px rgba(122, 75, 96, 0.25)",
            }}
          >
            مشاهده و رهگیری سفارش
          </button>
        </form>

        {recentOrders.length > 0 && (
          <div style={{ marginTop: "1.75rem", paddingTop: "1.25rem", borderTop: "1px solid var(--dv-sand, #D8C8BC)", textAlign: "right" }}>
            <strong style={{ display: "block", fontSize: "0.86rem", color: "var(--dv-navy, #172343)", marginBottom: 10 }}>
              سفارش‌های اخیر ثبت‌شده در این مرورگر:
            </strong>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {recentOrders.map((rid) => (
                <Link
                  key={rid}
                  href={`/orders/${encodeURIComponent(rid)}`}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: "var(--dv-surface, #EFE5DE)",
                    border: "1px solid var(--dv-sand, #D8C8BC)",
                    color: "var(--dv-navy, #172343)",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    fontFamily: "monospace",
                    textDecoration: "none",
                  }}
                >
                  #{rid.slice(-8)} ↗
                </Link>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: "1.75rem", paddingTop: "1.35rem", borderTop: "1px dashed var(--dv-sand, #D8C8BC)", display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
          <Link
            href="/account"
            style={{
              color: "var(--dv-action, #7A4B60)",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 700,
            }}
          >
            ورود به پنل کاربری و سوابق خرید ←
          </Link>
          <Link
            href="/support"
            style={{
              color: "var(--dv-navy, #172343)",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 600,
            }}
          >
            پشتیبانی سفارش ←
          </Link>
        </div>
      </section>
    </div>
  );
}
