"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import type { Order, Ticket } from "@bc/contracts";
import SampleBadge from "../../components/SampleBadge";
import { useCart } from "../../components/cart/CartProvider";
import {
  getSavedAddresses,
  getSavedCustomerPhone,
  getSkinProfile,
  getWishlist,
  removeCustomerAddress,
  removeWishlistItem,
  saveCustomerAddress,
  saveSkinProfile,
  setSavedCustomerPhone,
  toggleWishlistItem,
  type CustomerAddress,
  type CustomerSkinProfile,
  type WishlistItem,
} from "../../lib/customer-prefs";
import { formatFaDigits, formatFaNumber, formatPrice, formatPriceMinor } from "../../lib/format";
import {
  fetchServerCustomerProfile,
  redeemLoyaltyToServerCoupon,
  saveServerCustomerProfile,
  type ServerCustomerProfile,
} from "../../lib/erp-client";
import type { Product as ApiProduct } from "@bc/contracts";

type Tab = "orders" | "wishlist" | "tickets" | "profile" | "lookup";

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

const SAMPLE_WISHLIST: Array<Omit<WishlistItem, "addedAt">> = [
  {
    sku: "DMV-SRM-30H",
    slug: "ethereal-hyaluronic-serum",
    name: "سرم آبرسان هیالورونیک اسید چندوزنی درمالایت",
    image: "/images/hero/item_dropper.png",
    priceMinor: 3_250_000,
    categoryName: "سرم‌های درمانی",
  },
  {
    sku: "DMV-CLN-150",
    slug: "ethereal-gentle-cleanser",
    name: "فوم شست‌وشوی ملایم درمالایت",
    image: "/images/hero/item_pump.png",
    priceMinor: 1_950_000,
    categoryName: "پاک‌کننده‌های ملایم",
  },
  {
    sku: "DMV-MST-50",
    slug: "ethereal-barrier-moisturizer",
    name: "کرم مرطوب‌کننده و بازسازی سد دفاعی",
    image: "/images/hero/item_jar.png",
    priceMinor: 2_390_000,
    categoryName: "مرطوب‌کننده‌های بالینی",
  },
];

export default function AccountPage() {
  const { add, openDrawer } = useCart();
  const [activeTab, setActiveTab] = useState<Tab>("orders");
  const [phone, setPhone] = useState("");
  const [inputPhone, setInputPhone] = useState("");
  const [orderLookupId, setOrderLookupId] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [skinProfile, setSkinProfile] = useState<CustomerSkinProfile>({
    skinType: "combination",
    primaryConcern: "hydration",
    sensitivityNote: "",
    routineGoal: "تقویت سد دفاعی و آبرسانی متعادل صبح و شب",
    updatedAt: "",
  });

  const [addrForm, setAddrForm] = useState({
    label: "منزل",
    fullName: "",
    phone: "",
    province: "تهران",
    city: "تهران",
    postalCode: "",
    addressLine: "",
  });
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [busyReorderId, setBusyReorderId] = useState<string | null>(null);
  const [serverProfile, setServerProfile] = useState<ServerCustomerProfile | null>(null);
  const [redeemedCode, setRedeemedCode] = useState<string | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<ApiProduct[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = getSavedCustomerPhone();
    if (saved) {
      setPhone(saved);
      setInputPhone(saved);
      setAddrForm((prev) => ({ ...prev, phone: saved }));
    }
    setWishlist(getWishlist());
    setAddresses(getSavedAddresses());
    const storedSkin = getSkinProfile();
    if (storedSkin) setSkinProfile(storedSkin);

    const syncHash = () => {
      const hash = window.location.hash.replace("#", "") as Tab;
      if (["orders", "wishlist", "tickets", "profile", "lookup"].includes(hash)) {
        setActiveTab(hash);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const switchTab = (tab: Tab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${tab}`);
    }
  };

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
      const serverData = await fetchServerCustomerProfile(currentPhone).catch(() => null);
      if (serverData) {
        setServerProfile(serverData);
        if (serverData.skinType) {
          setSkinProfile((prev) => ({
            ...prev,
            skinType: (serverData.skinType as CustomerSkinProfile["skinType"]) || prev.skinType,
          }));
        }
        if (serverData.loyaltyPoints > 0) {
          setProfileNotice(
            `همگام‌سازی زنده با پروفایل سرور انجام شد — امتیاز وفاداری شما: ${formatFaNumber(serverData.loyaltyPoints)} (${serverData.loyaltyTier})`,
          );
        }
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

  useEffect(() => {
    fetch("/backend/products?limit=12")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) {
          setRecommendedProducts(d.items as ApiProduct[]);
        }
      })
      .catch(() => null);
  }, []);

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputPhone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!clean) return;
    setPhone(clean);
    setSavedCustomerPhone(clean);
    setAddrForm((prev) => ({ ...prev, phone: prev.phone || clean }));
    void loadData(clean);
  };

  const handleClearPhone = () => {
    setPhone("");
    setInputPhone("");
    setOrders([]);
    setTickets([]);
    setServerProfile(null);
    setRedeemedCode(null);
    setSavedCustomerPhone("");
  };

  const totalSpentMinor = orders
    .filter((o) => o.status !== "CANCELLED" && o.status !== "REFUNDED")
    .reduce((sum, o) => sum + o.subtotalMinor, 0);
  const estimatedClubPoints = serverProfile ? serverProfile.loyaltyPoints : Math.floor(totalSpentMinor / 10000);

  return (
    <div className="account-page" style={{ padding: "clamp(24px, 4vw, 48px) 1.5rem 4rem", maxWidth: "1140px", margin: "0 auto", direction: "rtl" }}>
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">پنل کاربری و کلینیک شخصی</span>
      </nav>

      {/* Header Banner */}
      <section style={{ textAlign: "center", marginBottom: "2rem" }}>
        <SampleBadge />
        <h1 style={{ fontSize: "clamp(1.6rem, 2.8vw, 2.1rem)", color: "var(--dv-navy, #172343)", margin: "0.8rem 0 0.4rem", fontFamily: "var(--font-vazirmatn)" }}>
          پورتال مشتریان و کلینیک شخصی درمالایت
        </h1>
        <p style={{ color: "var(--dv-muted, #705649)", maxWidth: "660px", margin: "0 auto", fontSize: "0.95rem" }}>
          مدیریت یکپارچه سفارش‌ها، تکرار خرید سریع، لیست علاقه‌مندی‌ها، پروفایل پوستی، دفترچه آدرس و پیگیری تیکت‌ها.
        </p>
      </section>

      {/* Phone Login / Identity Bar */}
      <section
        style={{
          background: "var(--dv-paper, #FAF7F3)",
          border: "1.5px solid var(--dv-sand, #D8C8BC)",
          borderRadius: "22px",
          padding: "1.5rem",
          marginBottom: "1.5rem",
          boxShadow: "0 8px 24px rgba(35, 26, 21, 0.04)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
          <div>
            <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.25rem", color: "var(--dv-navy, #172343)" }}>
              {phone ? `حساب فعال: ${formatFaDigits(phone)}` : "ورود سریع با شماره تلفن همراه"}
            </h2>
            <p style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", margin: 0 }}>
              {phone
                ? "سوابق سفارش و تیکت‌های پشتیبانی مرتبط با این شماره به صورت خودکار همگام‌سازی شده‌اند."
                : "شماره همراه خود را وارد کنید تا تاریخچه سفارش‌ها، فاکتورها و تیکت‌ها بازیابی شوند."}
            </p>
          </div>

          {phone ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link href="/loyalty" className="dv-outline-btn" style={{ minHeight: 44, padding: "8px 14px", fontSize: "0.84rem", textDecoration: "none" }}>
                باشگاه درماکلاب ✦
              </Link>
              <Link href="/b2b/portal" className="dv-outline-btn" style={{ minHeight: 44, padding: "8px 14px", fontSize: "0.84rem", textDecoration: "none" }}>
                پورتال سازمانی B2B
              </Link>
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
            </div>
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
                  width: "min(220px, 100%)",
                  flex: "1 1 180px",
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

      {/* Customer Summary KPI Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          marginBottom: "1.75rem",
        }}
      >
        <div style={{ padding: "14px 16px", borderRadius: 16, background: "var(--dv-surface, #EFE5DE)", border: "1px solid var(--dv-sand, #D8C8BC)" }}>
          <span style={{ display: "block", fontSize: "0.76rem", color: "var(--dv-muted, #705649)" }}>تعداد سفارش‌ها</span>
          <strong style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)" }}>{formatFaNumber(orders.length)}</strong>
        </div>
        <div style={{ padding: "14px 16px", borderRadius: 16, background: "var(--dv-surface, #EFE5DE)", border: "1px solid var(--dv-sand, #D8C8BC)" }}>
          <span style={{ display: "block", fontSize: "0.76rem", color: "var(--dv-muted, #705649)" }}>اقلام لیست علاقه‌مندی</span>
          <strong style={{ fontSize: "1.25rem", color: "var(--dv-action, #7A4B60)" }}>{formatFaNumber(wishlist.length)}</strong>
        </div>
        <div style={{ padding: "14px 16px", borderRadius: 16, background: "var(--dv-surface, #EFE5DE)", border: "1px solid var(--dv-sand, #D8C8BC)" }}>
          <span style={{ display: "block", fontSize: "0.76rem", color: "var(--dv-muted, #705649)" }}>تیکت‌های پشتیبانی</span>
          <strong style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)" }}>{formatFaNumber(tickets.length)}</strong>
        </div>
        <div style={{ padding: "14px 16px", borderRadius: 16, background: "var(--dv-surface, #EFE5DE)", border: "1px solid var(--dv-sand, #D8C8BC)" }}>
          <span style={{ display: "block", fontSize: "0.76rem", color: "var(--dv-muted, #705649)" }}>
            امتیاز درماکلاب {serverProfile?.loyaltyTier ? `(${serverProfile.loyaltyTier})` : ""}
          </span>
          <strong style={{ fontSize: "1.25rem", color: "var(--dv-action, #7A4B60)" }}>{formatFaNumber(estimatedClubPoints)} امتیاز</strong>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div role="tablist" aria-label="بخش‌های پنل کاربری" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", borderBottom: "1.5px solid var(--dv-sand, #D8C8BC)", marginBottom: "2rem" }}>
        {[
          { id: "orders" as const, label: `سفارش‌های من (${formatFaNumber(orders.length)})` },
          { id: "wishlist" as const, label: `علاقه‌مندی‌ها (${formatFaNumber(wishlist.length)})` },
          { id: "tickets" as const, label: `تیکت‌های پشتیبانی (${formatFaNumber(tickets.length)})` },
          { id: "profile" as const, label: "پروفایل پوستی و آدرس‌ها" },
          { id: "lookup" as const, label: "رهگیری با شناسه سفارش" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => switchTab(t.id)}
            style={{
              padding: "0.75rem 1.25rem",
              minHeight: 44,
              background: "transparent",
              border: "none",
              borderBottom: activeTab === t.id ? "2.5px solid var(--dv-action, #7A4B60)" : "2.5px solid transparent",
              color: activeTab === t.id ? "var(--dv-action, #7A4B60)" : "var(--dv-muted, #705649)",
              fontWeight: activeTab === t.id ? 800 : 500,
              cursor: "pointer",
              fontSize: "0.92rem",
            }}
          >
            {t.label}
          </button>
        ))}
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
              <h3 style={{ fontSize: "1.2rem", margin: "0 0 0.5rem", color: "var(--dv-navy, #172343)" }}>
                {phone ? "سفارشی برای این شماره ثبت نشده است" : "شماره تماس خود را وارد نکرده‌اید"}
              </h3>
              <p style={{ color: "var(--dv-muted, #705649)", fontSize: "0.9rem", maxWidth: "450px", margin: "0 auto 1.5rem" }}>
                {phone
                  ? "می‌توانید کاتالوگ محصولات درمالایت را مرور کرده و سفارش جدیدی ثبت کنید."
                  : "از بخش بالای صفحه شماره موبایل خود را وارد نمایید یا سفارش را با شناسه اختصاصی رهگیری کنید."}
              </p>
              <Link href="/products" className="dv-primary-btn" style={{ textDecoration: "none" }}>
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
                      gap: "1.25rem",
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
                        اقلام: {formatFaNumber(order.itemCount)} عدد | گیرنده: {order.address.fullName} ({order.address.city})
                      </p>
                      <p style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                        مبلغ سفارش: {formatPrice(order.subtotalMinor, order.currency)}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        disabled={busyReorderId === order.id}
                        className="dv-outline-btn"
                        style={{ minHeight: 44, padding: "8px 14px", fontSize: "0.84rem" }}
                        onClick={async () => {
                          setBusyReorderId(order.id);
                          try {
                            for (const l of order.lines) {
                              await add(l.variantId, l.quantity);
                            }
                            openDrawer();
                          } finally {
                            setBusyReorderId(null);
                          }
                        }}
                      >
                        {busyReorderId === order.id ? "در حال افزودن..." : "تکرار خرید"}
                      </button>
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

      {/* Tab 2: Wishlist & Saved Formulations */}
      {activeTab === "wishlist" && (
        <section id="wishlist" aria-label="لیست علاقه‌مندی‌ها">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
            <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--dv-navy, #172343)" }}>
              محصولات و فرمولاسیون‌های نشان‌شده
            </h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="dv-outline-btn"
                style={{ minHeight: 40, padding: "6px 14px", fontSize: "0.82rem" }}
                onClick={() => {
                  SAMPLE_WISHLIST.forEach((s) => {
                    if (!wishlist.some((w) => w.sku === s.sku)) toggleWishlistItem(s);
                  });
                  setWishlist(getWishlist());
                }}
              >
                + افزودن بسته منتخب درمالایت به لیست
              </button>
              <Link href="/products" className="dv-primary-btn" style={{ minHeight: 40, padding: "6px 14px", fontSize: "0.82rem", textDecoration: "none" }}>
                مرور کاتالوگ
              </Link>
            </div>
          </div>

          {wishlist.length === 0 ? (
            <div style={{ padding: "3rem 1.5rem", textAlign: "center", borderRadius: 22, background: "var(--dv-paper, #FAF7F3)", border: "1.5px dashed var(--dv-sand, #D8C8BC)" }}>
              <p style={{ color: "var(--dv-muted, #705649)", marginBottom: 14 }}>
                هنوز محصولی به لیست علاقه‌مندی‌های شما اضافه نشده است.
              </p>
              <Link href="/products" className="dv-primary-btn" style={{ textDecoration: "none" }}>
                انتخاب محصول از کاتالوگ
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
              {wishlist.map((item) => (
                <article
                  key={item.sku}
                  style={{
                    background: "var(--dv-paper, #FAF7F3)",
                    border: "1px solid var(--dv-sand, #D8C8BC)",
                    borderRadius: 18,
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <img
                      src={item.image || "/images/hero/item_dropper.png"}
                      alt={item.name}
                      width={56}
                      height={56}
                      style={{ width: 56, height: 56, objectFit: "contain", borderRadius: 12, background: "var(--dv-surface, #EFE5DE)", padding: 4 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: "0.74rem", color: "var(--dv-action, #7A4B60)", fontWeight: 700 }}>
                        {item.categoryName || "مراقبت تخصصی"}
                      </span>
                      <Link href={`/products/${item.slug}`} style={{ fontSize: "0.92rem", fontWeight: 800, color: "var(--dv-navy, #172343)", textDecoration: "none" }}>
                        {item.name}
                      </Link>
                      {typeof item.priceMinor === "number" && (
                        <div style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", marginTop: 2 }}>
                          {formatPriceMinor(item.priceMinor)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="dv-primary-btn"
                      style={{ flex: 1, minHeight: 40, fontSize: "0.82rem", padding: "6px 12px" }}
                      onClick={async () => {
                        await add(item.sku, 1);
                        openDrawer();
                      }}
                    >
                      + افزودن به سبد
                    </button>
                    <button
                      type="button"
                      className="dv-outline-btn"
                      style={{ minHeight: 40, padding: "6px 12px", fontSize: "0.8rem" }}
                      onClick={() => setWishlist(removeWishlistItem(item.sku))}
                    >
                      حذف
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Tickets */}
      {activeTab === "tickets" && (
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--dv-navy, #172343)" }}>
              پیام‌ها و تیکت‌های پشتیبانی
            </h2>
            <Link href="/support" className="dv-primary-btn" style={{ minHeight: 44, textDecoration: "none", fontSize: "0.85rem" }}>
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
              <Link href="/support" className="dv-primary-btn" style={{ textDecoration: "none" }}>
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
                    href={`/support?ticket=${encodeURIComponent(t.id)}`}
                    className="dv-outline-btn"
                    style={{ minHeight: 44, padding: "8px 16px", fontSize: "0.85rem", textDecoration: "none" }}
                  >
                    مشاهده و ادامه گفتگو
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab 4: Skin Profile & Saved Address Book */}
      {activeTab === "profile" && (
        <section id="profile" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 20 }}>
          {/* Skin Profile */}
          <div style={{ background: "var(--dv-paper, #FAF7F3)", border: "1px solid var(--dv-sand, #D8C8BC)", borderRadius: 20, padding: 24 }}>
            <span className="dv-section-kicker">PERSONAL SKIN DOSSIER</span>
            <h2 style={{ fontSize: "1.15rem", color: "var(--dv-navy, #172343)", margin: "4px 0 14px" }}>
              پروفایل پوستی شخصی
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const updated = { ...skinProfile, updatedAt: new Date().toISOString() };
                saveSkinProfile(updated);
                setSkinProfile(updated);
                if (phone) {
                  void saveServerCustomerProfile(phone, {
                    skinType: updated.skinType,
                    concernsJson: [updated.primaryConcern],
                    allergies: updated.sensitivityNote,
                  }).catch(() => null);
                }
                setProfileNotice("پروفایل پوستی شما ذخیره و با سرور همگام‌سازی شد.");
                setTimeout(() => setProfileNotice(null), 3500);
              }}
              style={{ display: "grid", gap: 12 }}
            >
              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                نوع پوست
                <select
                  value={skinProfile.skinType}
                  onChange={(e) => setSkinProfile((p) => ({ ...p, skinType: e.target.value as CustomerSkinProfile["skinType"] }))}
                  style={{ width: "100%", marginTop: 6, minHeight: 42, padding: "6px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                >
                  <option value="normal">عادی و متعادل</option>
                  <option value="dry">خشک و دهیدراته</option>
                  <option value="oily">چرب و مستعد سبوم</option>
                  <option value="combination">مختلط (T-Zone چرب)</option>
                  <option value="sensitive">حساس و مستعد قرمزی</option>
                </select>
              </label>

              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                دغدغه اصلی مراقبت
                <select
                  value={skinProfile.primaryConcern}
                  onChange={(e) => setSkinProfile((p) => ({ ...p, primaryConcern: e.target.value as CustomerSkinProfile["primaryConcern"] }))}
                  style={{ width: "100%", marginTop: 6, minHeight: 42, padding: "6px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                >
                  <option value="hydration">آبرسانی عمقی و رفع کشیدگی</option>
                  <option value="barrier">ترمیم سد دفاعی و التهاب</option>
                  <option value="brightening">شفافیت و یکنواختی تناژ</option>
                  <option value="blemish">کنترل منافذ و جوش</option>
                  <option value="antiaging">استحکام و جوان‌سازی پپتیدی</option>
                </select>
              </label>

              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>
                هدف روتین و یادداشت حساسیت‌ها
                <textarea
                  rows={3}
                  value={skinProfile.sensitivityNote}
                  onChange={(e) => setSkinProfile((p) => ({ ...p, sensitivityNote: e.target.value }))}
                  placeholder="مثلاً: حساسیت به اسانس، مصرف شبانه‌ی سرم هیالورونیک..."
                  style={{ width: "100%", marginTop: 6, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
                />
              </label>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 4 }}>
                <button type="submit" className="dv-primary-btn" style={{ minHeight: 44, fontSize: "0.86rem" }}>
                  ذخیره پروفایل پوستی
                </button>
                <Link href="/products" className="dv-outline-btn" style={{ minHeight: 44, fontSize: "0.82rem", textDecoration: "none" }}>
                  مشاهده محصولات سازگار ←
                </Link>
              </div>
              {profileNotice && (
                <p role="status" style={{ margin: 0, fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-success, #276749)" }}>
                  ✓ {profileNotice}
                </p>
              )}
            </form>
          </div>

          {/* Address Book */}
          <div style={{ background: "var(--dv-paper, #FAF7F3)", border: "1px solid var(--dv-sand, #D8C8BC)", borderRadius: 20, padding: 24 }}>
            <span className="dv-section-kicker">SHIPPING ADDRESS BOOK</span>
            <h2 style={{ fontSize: "1.15rem", color: "var(--dv-navy, #172343)", margin: "4px 0 14px" }}>
              دفترچه نشانی‌های تحویل (تکمیل خودکار در تسویه)
            </h2>

            {addresses.length > 0 && (
              <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
                {addresses.map((a) => (
                  <div key={a.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid var(--dv-sand, #D8C8BC)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ fontSize: "0.84rem" }}>
                      <strong style={{ color: "var(--dv-navy, #172343)" }}>{a.label} — {a.fullName}</strong>
                      <div style={{ color: "var(--dv-ink-soft, #584A3E)", marginTop: 2 }}>
                        {a.province}، {a.city} — {a.addressLine}
                      </div>
                      <small style={{ color: "var(--dv-muted, #705649)" }} dir="ltr">
                        {a.phone} | پستی: {a.postalCode}
                      </small>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddresses(removeCustomerAddress(a.id))}
                      style={{ background: "none", border: "none", color: "var(--dv-danger, #A12B2B)", cursor: "pointer", fontSize: "0.78rem", fontWeight: 700 }}
                    >
                      حذف
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!addrForm.fullName.trim() || !addrForm.addressLine.trim()) return;
                const cleanPhone = addrForm.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
                const cleanPostal = addrForm.postalCode.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
                const next = saveCustomerAddress({
                  label: addrForm.label.trim() || "نشانی",
                  fullName: addrForm.fullName.trim(),
                  phone: cleanPhone || phone || "09120000000",
                  province: addrForm.province.trim() || "تهران",
                  city: addrForm.city.trim() || "تهران",
                  postalCode: /^\d{10}$/.test(cleanPostal) ? cleanPostal : "1966734511",
                  addressLine: addrForm.addressLine.trim(),
                  isDefault: true,
                });
                setAddresses(next);
                setAddrForm((prev) => ({ ...prev, addressLine: "", postalCode: "" }));
                if (phone) {
                  void saveServerCustomerProfile(phone, { addressesJson: next }).catch(() => null);
                }
              }}
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}
            >
              <input
                type="text"
                placeholder="عنوان (مثلاً منزل / مطب)"
                value={addrForm.label}
                onChange={(e) => setAddrForm((p) => ({ ...p, label: e.target.value }))}
                style={{ minHeight: 40, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <input
                type="text"
                required
                placeholder="نام تحویل‌گیرنده"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm((p) => ({ ...p, fullName: e.target.value }))}
                style={{ minHeight: 40, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <input
                type="text"
                placeholder="استان"
                value={addrForm.province}
                onChange={(e) => setAddrForm((p) => ({ ...p, province: e.target.value }))}
                style={{ minHeight: 40, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <input
                type="text"
                placeholder="شهر"
                value={addrForm.city}
                onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                style={{ minHeight: 40, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <input
                type="text"
                dir="ltr"
                placeholder="کد پستی ۱۰ رقمی"
                value={addrForm.postalCode}
                onChange={(e) => setAddrForm((p) => ({ ...p, postalCode: e.target.value }))}
                style={{ gridColumn: "1 / -1", minHeight: 40, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <input
                type="text"
                required
                placeholder="نشانی کامل پستی"
                value={addrForm.addressLine}
                onChange={(e) => setAddrForm((p) => ({ ...p, addressLine: e.target.value }))}
                style={{ gridColumn: "1 / -1", minHeight: 40, padding: "6px 10px", borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "#FFFFFF" }}
              />
              <button type="submit" className="dv-outline-btn" style={{ gridColumn: "1 / -1", minHeight: 42, fontSize: "0.84rem" }}>
                + افزودن نشانی جدید
              </button>
            </form>
          </div>

          {/* Live Loyalty Ledger + Skin-Matched Product Suggestions */}
          <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
            <div style={{ background: "var(--dv-paper, #FAF7F3)", border: "1px solid var(--dv-sand, #D8C8BC)", borderRadius: 20, padding: 24 }}>
              <span className="dv-section-kicker">LIVE LOYALTY LEDGER</span>
              <h2 style={{ fontSize: "1.12rem", color: "var(--dv-navy, #172343)", margin: "4px 0 10px" }}>
                دفتر کل امتیازهای درماکلاب و تبدیل به کد تخفیف
              </h2>
              <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: "0 0 12px" }}>
                موجودی فعلی: <strong>{formatFaNumber(estimatedClubPoints)} امتیاز</strong>
                {serverProfile?.loyaltyTier ? ` • سطح ${serverProfile.loyaltyTier}` : ""}
              </p>
              {phone && (serverProfile?.loyaltyPoints ?? 0) >= 50 && (
                <button
                  type="button"
                  className="dv-primary-btn"
                  style={{ minHeight: 40, fontSize: "0.82rem", marginBottom: 12 }}
                  onClick={async () => {
                    try {
                      const res = await redeemLoyaltyToServerCoupon(phone, 50, "کوپن اختصاصی پنل کاربری (۵٪)");
                      setRedeemedCode(res.code);
                      if (typeof window !== "undefined") {
                        localStorage.setItem("dermavia_v6_selected_coupon", res.code);
                      }
                      await loadData(phone);
                    } catch {
                      /* handled cleanly */
                    }
                  }}
                >
                  تبدیل ۵۰ امتیاز به کد تخفیف ۵٪ در تسویه‌حساب
                </button>
              )}
              {redeemedCode && (
                <div style={{ padding: "8px 12px", borderRadius: 12, background: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46", fontSize: "0.84rem", marginBottom: 12 }}>
                  کد تخفیف فعال‌شده: <strong dir="ltr">{redeemedCode}</strong> (در تسویه‌حساب ذخیره شد)
                </div>
              )}
              <div style={{ display: "grid", gap: 6, maxHeight: 180, overflowY: "auto" }}>
                {(serverProfile?.loyaltyLedger ?? []).length === 0 ? (
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>
                    با اولین پرداخت سفارش یا ورود با شماره ثبت‌شده، تراکنش‌های امتیاز در این بخش نمایش داده می‌شوند.
                  </p>
                ) : (
                  (serverProfile?.loyaltyLedger ?? []).map((tx) => (
                    <div key={tx.id} style={{ padding: "8px 10px", borderRadius: 10, background: "#FFFFFF", border: "1px solid #EFE5DE", fontSize: "0.8rem", display: "flex", justifyContent: "space-between" }}>
                      <span>{tx.note || tx.reason}</span>
                      <strong dir="ltr" style={{ color: tx.deltaPoints >= 0 ? "#276749" : "#991B1B" }}>
                        {tx.deltaPoints >= 0 ? `+${tx.deltaPoints}` : tx.deltaPoints}
                      </strong>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div style={{ background: "var(--dv-paper, #FAF7F3)", border: "1px solid var(--dv-sand, #D8C8BC)", borderRadius: 20, padding: 24 }}>
              <span className="dv-section-kicker">SKIN-MATCHED ROUTINE</span>
              <h2 style={{ fontSize: "1.12rem", color: "var(--dv-navy, #172343)", margin: "4px 0 12px" }}>
                پیشنهاد زنده متناسب با پروفایل پوستی شما
              </h2>
              <div style={{ display: "grid", gap: 10 }}>
                {recommendedProducts
                  .filter((p) => {
                    const skinFa =
                      skinProfile.skinType === "dry"
                        ? "خشک"
                        : skinProfile.skinType === "oily"
                          ? "چرب"
                          : skinProfile.skinType === "sensitive"
                            ? "حساس"
                            : skinProfile.skinType === "combination"
                              ? "مختلط"
                              : "نرمال";
                    const st = Array.isArray(p.skinTypes) ? p.skinTypes : [];
                    return st.length === 0 || st.includes(skinFa);
                  })
                  .slice(0, 3)
                  .map((p) => {
                    const v = p.variants[0];
                    return (
                      <div key={p.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #EFE5DE", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                        <div style={{ fontSize: "0.83rem" }}>
                          <Link href={`/products/${p.slug}`} style={{ fontWeight: 700, color: "#172343", textDecoration: "none" }}>
                            {p.nameFa}
                          </Link>
                          {v && <div style={{ color: "#705649" }}>{formatPrice(v.priceMinor, v.currency)}</div>}
                        </div>
                        {v && (
                          <button
                            type="button"
                            className="dv-outline-btn"
                            style={{ minHeight: 36, padding: "0 12px", fontSize: "0.78rem" }}
                            onClick={async () => {
                              await add(v.id, 1);
                              openDrawer();
                            }}
                          >
                            + سبد خرید
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab 5: Quick Lookup */}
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
            کد پیگیری یا شناسه سفارش خود را وارد کنید تا مستقیم به صفحه رهگیری و چاپ فاکتور هدایت شوید.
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
                width: "min(280px, 100%)",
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
