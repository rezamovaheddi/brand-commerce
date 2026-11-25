"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import type { Order, Ticket } from "@bc/contracts";
import SampleBadge from "../../components/SampleBadge";
import { formatFaDigits, formatFaNumber, formatPrice } from "../../lib/format";

type Tab = "orders" | "tickets" | "lookup";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "پیش‌نویس", color: "var(--dv-muted, #705649)" },
  AWAITING_PAYMENT: { label: "در انتظار پرداخت", color: "var(--dv-action, #7A4B60)" },
  PAID: { label: "پرداخت‌شده", color: "var(--dv-success, #276749)" },
  CANCELLED: { label: "لغو شده", color: "var(--dv-danger, #A12B2B)" },
  REFUNDED: { label: "بازگشت وجه", color: "var(--dv-action, #7A4B60)" },
  SHIPPED: { label: "ارسال‌شده", color: "var(--dv-navy, #172343)" },
  DELIVERED: { label: "تحویل داده شده", color: "var(--dv-success, #276749)" },
};

const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "در انتظار بررسی",
  IN_PROGRESS: "در حال بررسی",
  WAITING_CUSTOMER: "در انتظار پاسخ مشتری",
  RESOLVED: "پاسخ داده شده",
  CLOSED: "بسته شده",
};

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<Tab>("orders");
  const [phone, setPhone] = useState("");
  const [inputPhone, setInputPhone] = useState("");
  const [orderLookupId, setOrderLookupId] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  // Load saved phone from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("dermavia_customer_phone");
      if (saved) {
        setPhone(saved);
        setInputPhone(saved);
      }
    }
  }, []);

  const loadData = useCallback(async (currentPhone: string) => {
    if (!currentPhone) return;

    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await fetch(`/backend/orders/by-phone/${encodeURIComponent(currentPhone)}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } else {
        setOrdersError("خطا در دریافت فهرست سفارش‌ها");
      }
    } catch {
      setOrdersError("عدم برقراری ارتباط با سرویس سفارش‌ها");
    } finally {
      setLoadingOrders(false);
    }

    setLoadingTickets(true);
    try {
      const res = await fetch(`/backend/support/tickets/by-phone/${encodeURIComponent(currentPhone)}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data.items || []);
      }
    } catch {
      // non-critical
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  useEffect(() => {
    if (phone) {
      void loadData(phone);
    }
  }, [phone, loadData]);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputPhone.trim();
    if (!clean) return;
    setPhone(clean);
    if (typeof window !== "undefined") {
      localStorage.setItem("dermavia_customer_phone", clean);
    }
    void loadData(clean);
  };

  const handleClearPhone = () => {
    setPhone("");
    setInputPhone("");
    setOrders([]);
    setTickets([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem("dermavia_customer_phone");
    }
  };

  return (
    <div className="account-page" style={{ padding: "3rem 1.5rem", maxWidth: "1100px", margin: "0 auto", direction: "rtl" }}>
      {/* Header Banner */}
      <section style={{ textAlign: "center", marginBottom: "2.5rem" }}>
        <SampleBadge />
        <h1 style={{ fontSize: "2rem", color: "var(--dv-navy, #172343)", margin: "0.8rem 0 0.4rem", fontFamily: "var(--font-vazirmatn)" }}>
          پورتال مشتریان و پیگیری سفارشات
        </h1>
        <p style={{ color: "var(--dv-muted, #705649)", maxWidth: "600px", margin: "0 auto", fontSize: "0.95rem" }}>
          مشاهده تاریخچه سفارشات، رهگیری مرسولات، بررسی تیکت‌های پشتیبانی و اطلاعات کاربری درمالایت.
        </p>
      </section>

      {/* Phone Login / Verification Bar */}
      <section
        style={{
          background: "var(--dv-paper, #FAF7F3)",
          border: "1.5px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "22px",
          padding: "1.5rem",
          marginBottom: "2rem",
          boxShadow: "0 8px 24px rgba(35, 26, 21, 0.04)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <div>
            <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.25rem", color: "var(--dv-navy, #172343)" }}>
              {phone ? `ورود با شماره: ${formatFaDigits(phone)}` : "ورود سریع با شماره تلفن همراه"}
            </h2>
            <p style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", margin: 0 }}>
              {phone
                ? "سفارش‌ها و تیکت‌های مرتبط با این شماره بارگذاری شده‌اند."
                : "برای مشاهده سوابق خرید و پیام‌های پشتیبانی، شماره خود را وارد کنید."}
            </p>
          </div>

          {phone ? (
            <button
              type="button"
              onClick={handleClearPhone}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid var(--dv-sand, #D8C8BC)",
                borderRadius: "12px",
                padding: "0.6rem 1.25rem",
                minHeight: 44,
                color: "var(--dv-ink, #231A15)",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 600,
              }}
            >
              تغییر شماره / خروج
            </button>
          ) : (
            <form onSubmit={handlePhoneSubmit} style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
              <input
                type="tel"
                value={inputPhone}
                onChange={(e) => setInputPhone(e.target.value)}
                placeholder="مثلاً ۰۹۱۲۳۴۵۶۷۸۹"
                aria-label="شماره تلفن همراه"
                style={{
                  padding: "0.65rem 1rem",
                  minHeight: 44,
                  borderRadius: "12px",
                  border: "1.5px solid var(--dv-sand, #D8C8BC)",
                  fontSize: "0.95rem",
                  direction: "ltr",
                  width: "190px",
                  background: "#FFFFFF",
                  color: "var(--dv-ink, #231A15)",
                }}
              />
              <button
                type="submit"
                style={{
                  background: "var(--dv-action, #7A4B60)",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "12px",
                  padding: "0.65rem 1.35rem",
                  minHeight: 44,
                  fontSize: "0.9rem",
                  cursor: "pointer",
                  fontWeight: 700,
                  boxShadow: "0 4px 12px rgba(122, 75, 96, 0.22)",
                }}
              >
                ورود و بازیابی
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Tabs Navigation */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", borderBottom: "1.5px solid var(--dv-sand, #D8C8BC)", marginBottom: "2rem" }}>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          style={{
            padding: "0.75rem 1.5rem",
            minHeight: 44,
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "orders" ? "2.5px solid var(--dv-action, #7A4B60)" : "2.5px solid transparent",
            color: activeTab === "orders" ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: activeTab === "orders" ? 800 : 500,
            cursor: "pointer",
            fontSize: "0.95rem",
          }}
        >
          سفارش‌های من ({orders.length > 0 ? formatFaNumber(orders.length) : "۰"})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("tickets")}
          style={{
            padding: "0.75rem 1.5rem",
            minHeight: 44,
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "tickets" ? "2.5px solid var(--dv-action, #7A4B60)" : "2.5px solid transparent",
            color: activeTab === "tickets" ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: activeTab === "tickets" ? 800 : 500,
            cursor: "pointer",
            fontSize: "0.95rem",
          }}
        >
          تیکت‌های پشتیبانی ({tickets.length > 0 ? formatFaNumber(tickets.length) : "۰"})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("lookup")}
          style={{
            padding: "0.75rem 1.5rem",
            minHeight: 44,
            background: "transparent",
            border: "none",
            borderBottom: activeTab === "lookup" ? "2.5px solid var(--dv-action, #7A4B60)" : "2.5px solid transparent",
            color: activeTab === "lookup" ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
            fontWeight: activeTab === "lookup" ? 800 : 500,
            cursor: "pointer",
            fontSize: "0.95rem",
          }}
        >
          رهگیری با شناسه سفارش
        </button>
      </div>

      {/* Tab 1: Orders */}
      {activeTab === "orders" && (
        <section>
          {loadingOrders ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--dv-muted, #705649)" }}>
              در حال فراخوانی اطلاعات سفارش‌ها…
            </div>
          ) : ordersError ? (
            <div style={{ padding: "1.5rem", background: "var(--dv-danger-bg, #FDF2F2)", color: "var(--dv-danger, #A12B2B)", border: "1px solid rgba(161, 43, 43, 0.2)", borderRadius: "16px", textAlign: "center" }}>
              {ordersError}
            </div>
          ) : orders.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3.5rem 1.5rem",
                background: "var(--dv-paper, #FAF7F3)",
                border: "1.5px dashed var(--dv-sand, #D8C8BC)",
                borderRadius: "22px",
              }}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 1rem", color: "var(--dv-gold-rich, #C29340)" }}>
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
                <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.5L22 7H6" />
              </svg>
              <h3 style={{ fontSize: "1.2rem", margin: "0 0 0.5rem", color: "var(--dv-navy, #172343)" }}>
                {phone ? "سفارشی برای این شماره ثبت نشده است" : "شماره تماس خود را وارد نکرده‌اید"}
              </h3>
              <p style={{ color: "var(--dv-muted, #705649)", fontSize: "0.9rem", maxWidth: "450px", margin: "0 auto 1.5rem" }}>
                {phone
                  ? "می‌توانید کاتالوگ محصولات اثیری ما را مرور کرده و سفارش جدیدی ثبت کنید."
                  : "از بخش بالای صفحه شماره موبایل خود را وارد نمایید یا سفارش را با شناسه اختصاصی رهگیری کنید."}
              </p>
              <Link
                href="/products"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: 44,
                  background: "var(--dv-action, #7A4B60)",
                  color: "#ffffff",
                  padding: "0.75rem 1.75rem",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                }}
              >
                مشاهده محصولات درمالایت
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {orders.map((order) => {
                const statusMeta = STATUS_LABELS[order.status] || { label: order.status, color: "var(--dv-muted, #705649)" };
                return (
                  <article
                    key={order.id}
                    style={{
                      background: "var(--dv-paper, #FAF7F3)",
                      border: "1px solid var(--dv-sand, #D8C8BC)",
                      borderRadius: "18px",
                      padding: "1.5rem 1.75rem",
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1.5rem",
                      boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                        <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                          سفارش #{order.id.slice(-8)}
                        </span>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.7rem",
                            borderRadius: "9999px",
                            background: "var(--dv-surface, #EFE5DE)",
                            border: "1px solid var(--dv-line, rgba(70, 52, 31, 0.14))",
                            color: statusMeta.color,
                            fontWeight: 700,
                          }}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p style={{ margin: "0 0 0.35rem", fontSize: "0.86rem", color: "var(--dv-ink-soft, #584A3E)" }}>
                        تعداد اقلام: {formatFaNumber(order.itemCount)} قلم کالا | تحویل‌گیرنده: {order.address.fullName} ({order.address.city})
                      </p>
                      <p style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                        مبلغ سفارش: {formatPrice(order.subtotalMinor)}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Link
                        href={`/orders/${order.id}`}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          minHeight: 44,
                          background: "var(--dv-action, #7A4B60)",
                          color: "#ffffff",
                          padding: "0.6rem 1.35rem",
                          borderRadius: "12px",
                          textDecoration: "none",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                        }}
                      >
                        رهگیری و فاکتور
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Tickets */}
      {activeTab === "tickets" && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--dv-navy, #172343)" }}>
              پیام‌ها و تیکت‌های پشتیبانی
            </h2>
            <Link
              href="/support"
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: 44,
                background: "var(--dv-action, #7A4B60)",
                color: "#ffffff",
                padding: "0.55rem 1.2rem",
                borderRadius: "12px",
                textDecoration: "none",
                fontSize: "0.85rem",
                fontWeight: 700,
              }}
            >
              + ثبت تیکت جدید
            </Link>
          </div>

          {loadingTickets ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "var(--dv-muted, #705649)" }}>
              در حال دریافت تیکت‌های پشتیبانی…
            </div>
          ) : tickets.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 1.5rem",
                background: "var(--dv-paper, #FAF7F3)",
                border: "1.5px dashed var(--dv-sand, #D8C8BC)",
                borderRadius: "22px",
              }}
            >
              <p style={{ color: "var(--dv-muted, #705649)", margin: "0 0 1rem" }}>
                هیچ پیام یا تیکت فعالی با این شماره ثبت نشده است.
              </p>
              <Link
                href="/support"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: 44,
                  background: "var(--dv-action, #7A4B60)",
                  color: "#ffffff",
                  padding: "0.65rem 1.35rem",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                }}
              >
                تماس با واحد پشتیبانی و مشاوره
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {tickets.map((t) => (
                <article
                  key={t.id}
                  style={{
                    background: "var(--dv-paper, #FAF7F3)",
                    border: "1px solid var(--dv-sand, #D8C8BC)",
                    borderRadius: "18px",
                    padding: "1.35rem 1.65rem",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "1rem",
                    boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                        {t.subject || "بدون عنوان"}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          padding: "0.2rem 0.65rem",
                          borderRadius: "9999px",
                          background: t.status === "CLOSED" ? "var(--dv-surface, #EFE5DE)" : "var(--dv-success-bg, #EFF8F3)",
                          color: t.status === "CLOSED" ? "var(--dv-muted, #705649)" : "var(--dv-success, #276749)",
                          fontWeight: 700,
                        }}
                      >
                        {TICKET_STATUS_LABELS[t.status] || t.status}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>
                      شناسه: {t.id} | پیام‌ها: {formatFaNumber(t.messages.length)}
                    </p>
                  </div>

                  <Link
                    href={`/support?ticket=${t.id}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      minHeight: 44,
                      background: "#FFFFFF",
                      border: "1px solid var(--dv-sand, #D8C8BC)",
                      borderRadius: "12px",
                      padding: "0.55rem 1.15rem",
                      fontSize: "0.85rem",
                      textDecoration: "none",
                      color: "var(--dv-navy, #172343)",
                      fontWeight: 600,
                    }}
                  >
                    مشاهده گفتگو
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Quick Lookup */}
      {activeTab === "lookup" && (
        <section
          style={{
            background: "var(--dv-paper, #FAF7F3)",
            border: "1.5px solid var(--dv-sand, #D8C8BC)",
            borderRadius: "22px",
            padding: "2.25rem",
            maxWidth: "600px",
            margin: "0 auto",
            textAlign: "center",
            boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))",
          }}
        >
          <h2 style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", margin: "0 0 0.5rem" }}>
            رهگیری مستقیم مرسوله و فاکتور
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--dv-muted, #705649)", marginBottom: "1.5rem" }}>
            اگر کد پیگیری یا شناسه سفارش خود را در اختیار دارید، آن را وارد کنید تا مستقیم به صفحه رهگیری هدایت شوید.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = orderLookupId.trim();
              if (id) {
                window.location.href = `/orders/${encodeURIComponent(id)}`;
              }
            }}
            style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap", justifyContent: "center" }}
          >
            <input
              type="text"
              value={orderLookupId}
              onChange={(e) => setOrderLookupId(e.target.value)}
              placeholder="مثلاً ord_... یا شناسه پیگیری"
              style={{
                padding: "0.75rem 1rem",
                minHeight: 44,
                borderRadius: "12px",
                border: "1.5px solid var(--dv-sand, #D8C8BC)",
                fontSize: "0.95rem",
                direction: "ltr",
                width: "260px",
                background: "#FFFFFF",
                color: "var(--dv-ink, #231A15)",
              }}
            />
            <button
              type="submit"
              style={{
                background: "var(--dv-action, #7A4B60)",
                color: "#ffffff",
                border: "none",
                borderRadius: "12px",
                padding: "0.75rem 1.5rem",
                minHeight: 44,
                fontSize: "0.9rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              رهگیری سفارش
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
