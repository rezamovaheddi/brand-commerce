"use client";

import { useState } from "react";
import Link from "next/link";
import SampleBadge from "../../components/SampleBadge";

export default function OrdersIndexPage() {
  const [orderId, setOrderId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = orderId.trim();
    if (clean) {
      window.location.href = `/orders/${encodeURIComponent(clean)}`;
    }
  };

  return (
    <main
      className="orders-lookup-page"
      style={{
        padding: "4rem 1.5rem",
        maxWidth: "700px",
        margin: "0 auto",
        direction: "rtl",
        textAlign: "center",
      }}
    >
      <SampleBadge />
      <h1
        style={{
          fontSize: "2rem",
          color: "var(--dv-navy, #172343)",
          margin: "1rem 0 0.5rem",
          fontFamily: "var(--font-vazirmatn)",
        }}
      >
        پیگیری وضعیت سفارش درمالایت
      </h1>
      <p
        style={{
          color: "var(--dv-muted, #705649)",
          fontSize: "0.95rem",
          marginBottom: "2.5rem",
          lineHeight: 1.6,
        }}
      >
        شناسه سفارش صادرشده پس از پرداخت یا پیش‌نویس سبد خرید خود را وارد کنید تا جزئیات اقلام، وضعیت ارسال و فاکتور برای شما نمایش داده شود.
      </p>

      <section
        style={{
          background: "var(--dv-paper, #FAF7F3)",
          border: "1.5px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "22px",
          padding: "2.5rem 2rem",
          boxShadow: "0 8px 24px rgba(35, 26, 21, 0.04)",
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
              fontSize: "0.95rem",
              fontWeight: 700,
              cursor: "pointer",
              width: "100%",
              maxWidth: "380px",
              boxShadow: "0 6px 18px rgba(122, 75, 96, 0.25)",
              transition: "all 0.2s ease",
            }}
          >
            مشاهده و رهگیری سفارش
          </button>
        </form>

        <div style={{ marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px dashed var(--dv-sand, #D8C8BC)" }}>
          <p style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", margin: "0 0 0.75rem" }}>
            یا برای مشاهده تاریخچه کلیه سفارش‌های خود با شماره تماس وارد شوید:
          </p>
          <Link
            href="/account"
            style={{
              color: "var(--dv-action, #7A4B60)",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 700,
            }}
          >
            ورود به حساب کاربری و سوابق خرید ←
          </Link>
        </div>
      </section>
    </main>
  );
}
