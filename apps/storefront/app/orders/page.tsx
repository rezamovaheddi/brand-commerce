"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  ChevronLeft,
  Clock,
  FileText,
  Headphones,
  PackageSearch,
  Search,
  UserCheck,
} from "lucide-react";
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
        padding: "clamp(28px, 4vw, 52px) 1.5rem 5rem",
        maxWidth: "760px",
        margin: "0 auto",
        direction: "rtl",
      }}
    >
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 24 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">پیگیری سفارش‌ها</span>
      </nav>

      <div style={{ textAlign: "center", marginBottom: "2.25rem" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <SampleBadge />
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 9999,
              background: "var(--dv-surface, #F2EEE9)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              color: "var(--dv-action, #5C2E42)",
              fontSize: "0.75rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
            }}
          >
            <PackageSearch size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>ORDER & INVOICE LOOKUP</span>
          </span>
        </div>

        <h1
          style={{
            fontSize: "clamp(1.65rem, 3vw, 2.2rem)",
            color: "var(--dv-plum-deep, #3D1F2D)",
            margin: "0 0 0.65rem",
            fontWeight: 800,
            fontFamily: "var(--font-vazirmatn)",
            letterSpacing: "-0.01em",
          }}
        >
          پیگیری وضعیت سفارش و فاکتور درمالایت
        </h1>
        <p
          style={{
            color: "var(--dv-muted, #705649)",
            fontSize: "0.95rem",
            maxWidth: 560,
            margin: "0 auto",
            lineHeight: 1.8,
          }}
        >
          شناسه سفارش صادرشده را وارد کنید تا جزئیات اقلام، مراحل ارسال، پرداخت SANDBOX و امکان چاپ فاکتور نمایش داده شود.
        </p>
      </div>

      <section
        style={{
          background: "var(--dv-canvas, #FBF8F5)",
          border: "1px solid var(--dv-hairline, #E8E2DC)",
          borderRadius: 24,
          padding: "clamp(1.75rem, 3vw, 2.5rem)",
          boxShadow: "0 8px 30px rgba(61, 31, 45, 0.04)",
          textAlign: "center",
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            alignItems: "center",
            background: "var(--dv-paper, #FFFFFF)",
            border: "1px solid var(--dv-hairline, #E8E2DC)",
            borderRadius: 20,
            padding: "1.75rem 1.5rem",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 9999,
              background: "var(--dv-surface, #F2EEE9)",
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--dv-action, #5C2E42)",
            }}
          >
            <FileText size={20} strokeWidth={1.75} aria-hidden="true" />
          </div>

          <label
            htmlFor="order-id-input"
            style={{
              fontSize: "0.92rem",
              color: "var(--dv-plum-deep, #3D1F2D)",
              fontWeight: 700,
            }}
          >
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
              padding: "0.9rem 1.25rem",
              borderRadius: 14,
              border: "1px solid var(--dv-hairline, #E8E2DC)",
              fontSize: "1rem",
              direction: "ltr",
              textAlign: "center",
              width: "100%",
              maxWidth: "400px",
              background: "var(--dv-canvas, #FBF8F5)",
              color: "var(--dv-plum-deep, #3D1F2D)",
            }}
          />

          <button
            type="submit"
            className="dv-btn"
            style={{
              width: "100%",
              maxWidth: "400px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              background: "var(--dv-action, #5C2E42)",
              color: "#FFFFFF",
              borderRadius: 14,
              minHeight: 48,
              fontWeight: 700,
            }}
          >
            <Search size={17} strokeWidth={1.9} aria-hidden="true" />
            <span>مشاهده و رهگیری سفارش</span>
          </button>
        </form>

        {recentOrders.length > 0 ? (
          <div
            style={{
              marginTop: "1.75rem",
              paddingTop: "1.5rem",
              borderTop: "1px solid var(--dv-hairline, #E8E2DC)",
              textAlign: "right",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontSize: "0.86rem",
                color: "var(--dv-plum-deep, #3D1F2D)",
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              <Clock size={15} strokeWidth={1.8} color="var(--dv-action, #5C2E42)" aria-hidden="true" />
              <span>سفارش‌های اخیر ثبت‌شده در این مرورگر</span>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {recentOrders.map((rid) => (
                <Link
                  key={rid}
                  href={`/orders/${encodeURIComponent(rid)}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    minHeight: 40,
                    padding: "6px 14px",
                    borderRadius: 9999,
                    background: "var(--dv-paper, #FFFFFF)",
                    border: "1px solid var(--dv-hairline, #E8E2DC)",
                    color: "var(--dv-plum-deep, #3D1F2D)",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    fontFamily: "monospace",
                    textDecoration: "none",
                  }}
                >
                  <span>#{rid.slice(-8)}</span>
                  <ArrowUpLeft size={14} strokeWidth={1.9} color="var(--dv-action, #5C2E42)" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <p
            role="status"
            style={{
              margin: "1.75rem 0 0",
              paddingTop: "1.35rem",
              borderTop: "1px solid var(--dv-hairline, #E8E2DC)",
              color: "var(--dv-muted, #705649)",
              fontSize: "0.86rem",
              lineHeight: 1.8,
            }}
          >
            هنوز سفارشی در این مرورگر ثبت نشده است. پس از ثبت اولین سفارش در
            تسویه‌حساب، شناسه آن اینجا برای پیگیری سریع نمایش داده می‌شود.
          </p>
        )}

        <div
          style={{
            marginTop: "1.75rem",
            paddingTop: "1.35rem",
            borderTop: "1px solid var(--dv-hairline, #E8E2DC)",
            display: "flex",
            justifyContent: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/account"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--dv-action, #5C2E42)",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 700,
            }}
          >
            <UserCheck size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>ورود به پنل کاربری و سوابق خرید</span>
            <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link
            href="/support"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "var(--dv-plum-deep, #3D1F2D)",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 600,
            }}
          >
            <Headphones size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>پشتیبانی سفارش</span>
            <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
