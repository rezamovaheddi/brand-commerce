"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SampleBadge from "../../components/SampleBadge";

/**
 * Orders index / tracking lookup: enter an order id or pick one of the recent
 * ids saved in this browser, then jump to the invoice & sandbox payment page.
 */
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
            color: "var(--dv-plum-deep, #3D1F2D)",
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
          background: "var(--dv-paper, #FFFFFF)",
          border: "1.5px solid var(--dv-hairline, #E8E2DC)",
          borderRadius: "var(--dv-radius-panel, 24px)",
          padding: "2.25rem 1.75rem",
          boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
          textAlign: "center",
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }}>
          <label htmlFor="order-id-input" style={{ fontSize: "0.9rem", color: "var(--dv-ink, #1F1A1C)", fontWeight: 600 }}>
            کد رهگیری یا شناسه سفارش
          </label>
          <input
            id="order-id-input"
            name="orderId"
            type="text"
            autoComplete="off"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="مثلاً ord_... یا شناسه CUID"
            style={{
              padding: "0.85rem 1.25rem",
              borderRadius: "var(--dv-radius-sm, 12px)",
              border: "1.5px solid var(--dv-hairline, #E8E2DC)",
              fontSize: "1rem",
              direction: "ltr",
              textAlign: "center",
              width: "100%",
              maxWidth: "380px",
              background: "var(--dv-paper, #FFFFFF)",
            }}
          />
          <button type="submit" className="dv-btn" style={{ width: "100%", maxWidth: "380px" }}>
            مشاهده و رهگیری سفارش
          </button>
        </form>

        {recentOrders.length > 0 ? (
          <div style={{ marginTop: "1.75rem", paddingTop: "1.25rem", borderTop: "1px solid var(--dv-hairline, #E8E2DC)", textAlign: "right" }}>
            <strong style={{ display: "block", fontSize: "0.86rem", color: "var(--dv-plum-deep, #3D1F2D)", marginBottom: 10 }}>
              سفارش‌های اخیر ثبت‌شده در این مرورگر:
            </strong>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {recentOrders.map((rid) => (
                <Link
                  key={rid}
                  href={`/orders/${encodeURIComponent(rid)}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: 44,
                    padding: "8px 16px",
                    borderRadius: "var(--dv-radius-pill, 9999px)",
                    background: "var(--dv-surface, #F2EEE9)",
                    border: "1px solid var(--dv-hairline, #E8E2DC)",
                    color: "var(--dv-plum-deep, #3D1F2D)",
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
        ) : (
          <p
            role="status"
            style={{
              margin: "1.75rem 0 0",
              paddingTop: "1.25rem",
              borderTop: "1px dashed var(--dv-hairline, #E8E2DC)",
              color: "var(--dv-muted, #705649)",
              fontSize: "0.84rem",
              lineHeight: 1.8,
            }}
          >
            هنوز سفارشی در این مرورگر ثبت نشده است. پس از ثبت اولین سفارش در
            تسویه‌حساب، شناسه آن اینجا برای پیگیری سریع نمایش داده می‌شود.
          </p>
        )}

        <div style={{ marginTop: "1.75rem", paddingTop: "1.35rem", borderTop: "1px dashed var(--dv-hairline, #E8E2DC)", display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
          <Link
            href="/account"
            style={{
              color: "var(--dv-action, #5C2E42)",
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
              color: "var(--dv-plum-deep, #3D1F2D)",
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
