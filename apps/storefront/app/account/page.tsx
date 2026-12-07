"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import type { Order, Ticket } from "@bc/contracts";
import { useCart } from "../../components/cart/CartProvider";
import {
  getSavedAddresses,
  getSavedCustomerPhone,
  getSkinProfile,
  getWishlist,
  removeCustomerAddress,
  removeWishlistItem,
  saveCustomerAddress,
  saveCustomerPrefsToServer,
  saveSkinProfile,
  setSavedCustomerPhone,
  syncCustomerPrefsFromServer,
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
  AWAITING_PAYMENT: { label: "در انتظار پرداخت", color: "var(--dv-action, #5C2E42)" },
  PAID: { label: "پرداخت‌شده", color: "var(--dv-success, #2B5E4B)" },
  CANCELLED: { label: "لغو شده", color: "var(--dv-danger, #9E3B3B)" },
  REFUNDED: { label: "بازگشت وجه", color: "var(--dv-action, #5C2E42)" },
  SHIPPED: { label: "ارسال‌شده", color: "var(--dv-navy, #3D1F2D)" },
  DELIVERED: { label: "تحویل داده شده", color: "var(--dv-success, #2B5E4B)" },
};

const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "در انتظار بررسی",
  IN_PROGRESS: "در حال بررسی",
  WAITING_CUSTOMER: "در انتظار پاسخ مشتری",
  RESOLVED: "پاسخ داده شده",
  CLOSED: "بسته شده",
};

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
  /** Inline validation for the address form (same rules as checkout). */
  const [addrErrors, setAddrErrors] = useState<Record<string, string>>({});
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [busyReorderId, setBusyReorderId] = useState<string | null>(null);
  const [serverProfile, setServerProfile] = useState<ServerCustomerProfile | null>(null);
  const [redeemedCode, setRedeemedCode] = useState<string | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<ApiProduct[]>([]);
  const [otpStep, setOtpStep] = useState<"phone" | "code">("phone");
  const [otpCode, setOtpCode] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [registerName, setRegisterName] = useState("");
  const [referralCodeInput, setReferralCodeInput] = useState("");
  const [profileFullName, setProfileFullName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [referralCopied, setReferralCopied] = useState(false);
  const [authFieldError, setAuthFieldError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const getCustomerToken = useCallback(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem("dermalight_customer_token") || "";
    } catch {
      return "";
    }
  }, []);

  const syncPrefsFromToken = useCallback(async (token: string) => {
    if (!token) return;
    const synced = await syncCustomerPrefsFromServer(token).catch(() => null);
    if (!synced) return;
    setWishlist(synced.wishlist);
    setAddresses(synced.addresses);
    if (synced.skinProfile) {
      setSkinProfile(synced.skinProfile);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const refParam = new URLSearchParams(window.location.search).get("ref");
    if (refParam) {
      setReferralCodeInput(refParam.trim().toUpperCase());
    }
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

    const token = getCustomerToken();
    if (token) {
      void syncPrefsFromToken(token);
    }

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
        setProfileFullName(serverData.fullName || "");
        setProfileEmail(serverData.email || "");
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

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = inputPhone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    setAuthFieldError(null);
    setOtpError(null);

    if (authMode === "register") {
      if (registerName.trim().length < 2) {
        setAuthFieldError("لطفاً نام و نام خانوادگی خود را وارد کنید (حداقل ۲ حرف).");
        return;
      }
    }

    if (!/^09\d{9}$/.test(clean)) {
      setAuthFieldError("شماره همراه باید با ۰۹ شروع شود و ۱۱ رقم باشد (مثلاً ۰۹۱۲۳۴۵۶۷۸۹).");
      return;
    }

    if (authMode === "register" && registerName.trim()) {
      setAddrForm((prev) => ({ ...prev, fullName: prev.fullName || registerName.trim() }));
    }

    setOtpBusy(true);
    setDevOtpHint(null);
    try {
      const res = await fetch("/backend/customer/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setOtpError(data?.message || "خطا در ارسال کد تأیید");
        return;
      }
      if (data?.devOtp) {
        setDevOtpHint(String(data.devOtp));
      }
      setOtpStep("code");
    } catch {
      setOtpError("عدم برقراری ارتباط با سرویس احراز هویت");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = inputPhone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    const cleanCode = otpCode.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!cleanPhone || !cleanCode) return;
    setOtpBusy(true);
    setOtpError(null);
    try {
      const res = await fetch("/backend/customer/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          code: cleanCode,
          ...(authMode === "register"
            ? {
                fullName: registerName.trim() || undefined,
                referralCode: referralCodeInput.trim().toUpperCase() || undefined,
              }
            : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token) {
        setOtpError(data?.message || "کد تأیید نادرست است");
        return;
      }
      try {
        window.localStorage.setItem("dermalight_customer_token", String(data.token));
      } catch {
        // ignore storage error
      }
      const verifiedPhone = String(data.phone || cleanPhone);
      setPhone(verifiedPhone);
      setSavedCustomerPhone(verifiedPhone);
      setAddrForm((prev) => ({ ...prev, phone: prev.phone || verifiedPhone }));
      setOtpStep("phone");
      setOtpCode("");
      setDevOtpHint(null);
      void loadData(verifiedPhone);
      void syncPrefsFromToken(String(data.token));
    } catch {
      setOtpError("خطا در تأیید کد ورود");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleClearPhone = () => {
    setPhone("");
    setInputPhone("");
    setOrders([]);
    setTickets([]);
    setServerProfile(null);
    setRedeemedCode(null);
    setOtpStep("phone");
    setOtpCode("");
    setOtpError(null);
    setDevOtpHint(null);
    setSavedCustomerPhone("");
    try {
      window.localStorage.removeItem("dermalight_customer_token");
    } catch {
      // ignore
    }
  };

  const clubPoints = serverProfile?.loyaltyPoints ?? 0;
  const clubTier = serverProfile?.loyaltyTier ?? "PEARL";

  return (
    <div className="account-page" style={{ padding: "clamp(24px, 4vw, 48px) 1.5rem 4rem", maxWidth: "1140px", margin: "0 auto", direction: "rtl" }}>
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 20 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">پنل کاربری و کلینیک شخصی</span>
      </nav>

      {/* Header Banner */}
      <section style={{ textAlign: "center", marginBottom: "2.25rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "5px 14px",
            borderRadius: "999px",
            background: "rgba(92, 46, 66, 0.08)",
            color: "var(--dv-action, #5C2E42)",
            fontSize: "0.78rem",
            fontWeight: 700,
          }}
        >
          کلینیک شخصی و باشگاه مشتریان درمالایت
        </span>
        <h1 style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)", color: "var(--dv-navy, #3D1F2D)", margin: "0.85rem 0 0.45rem", fontFamily: "var(--font-vazirmatn)", fontWeight: 800 }}>
          فضای شخصی مراقبت از پوست شما
        </h1>
        <p style={{ color: "var(--dv-muted, #705649)", maxWidth: "640px", margin: "0 auto", fontSize: "0.95rem", lineHeight: 1.7 }}>
          پیگیری لحظه‌ای سفارش‌ها، پروفایل پوستی اختصاصی، امتیازهای باشگاه مشتریان و تکرار خرید سریع در یک فضای آرام و یکپارچه.
        </p>
      </section>

      {/* Phone Login / Identity Bar or Modern RTL Auth Split */}
      {!phone ? (
        <div
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
            gap: "24px",
            alignItems: "stretch",
            maxWidth: "980px",
            margin: "0 auto 2.5rem",
          }}
        >
          {/* Ambient Glassmorphism Orbs (Brand Palette) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -42,
              right: -36,
              width: 210,
              height: 210,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(201, 168, 117, 0.36) 0%, rgba(201, 168, 117, 0) 70%)",
              filter: "blur(24px)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: -48,
              left: -32,
              width: 240,
              height: 240,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(92, 46, 66, 0.22) 0%, rgba(92, 46, 66, 0) 70%)",
              filter: "blur(28px)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          />
          <section
            aria-label="ورود و ثبت‌نام حساب کاربری"
            style={{
              position: "relative",
              zIndex: 1,
              background:
                "linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(249, 244, 241, 0.72) 55%, rgba(246, 239, 242, 0.76) 100%)",
              backdropFilter: "blur(24px) saturate(160%)",
              WebkitBackdropFilter: "blur(24px) saturate(160%)",
              border: "1px solid rgba(255, 255, 255, 0.82)",
              borderRadius: "28px",
              padding: "clamp(1.5rem, 3.2vw, 2.4rem)",
              boxShadow:
                "0 24px 60px -16px rgba(61, 31, 45, 0.14), inset 0 1.5px 1px rgba(255, 255, 255, 0.92), inset 0 -1px 1px rgba(201, 168, 117, 0.18)",
              transition: "box-shadow 200ms ease, border-color 200ms ease",
            }}
          >
            <div style={{ marginBottom: "1.35rem" }}>
              <h2
                style={{
                  fontSize: "clamp(1.45rem, 2.4vw, 1.85rem)",
                  fontWeight: 900,
                  color: "var(--dv-plum-deep, #3D1F2D)",
                  margin: "0 0 0.35rem",
                  fontFamily: "var(--font-vazirmatn)",
                }}
              >
                خوش آمدید!
              </h2>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--dv-muted, #705649)", lineHeight: 1.6 }}>
                برای دسترسی به حساب کاربری، شماره موبایل خود را وارد کنید
              </p>
            </div>
          {/* Clean Tab Switcher (ورود / ثبت‌نام) */}
          <div
            role="tablist"
            aria-label="انتخاب نوع عملیات احراز هویت"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "6px",
              padding: "5px",
              background: "rgba(255, 255, 255, 0.52)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
              border: "1px solid rgba(201, 168, 117, 0.22)",
              borderRadius: "16px",
              marginBottom: "1.5rem",
            }}
          >
            {[
              { id: "login" as const, label: "ورود به حساب" },
              { id: "register" as const, label: "ثبت‌نام سریع" },
            ].map((tab) => {
              const active = authMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setAuthMode(tab.id);
                    setAuthFieldError(null);
                    setOtpError(null);
                  }}
                  style={{
                    minHeight: 44,
                    borderRadius: "10px",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.9rem",
                    background: active ? "var(--dv-paper, #FFFFFF)" : "transparent",
                    color: active ? "var(--dv-navy, #3D1F2D)" : "var(--dv-muted, #705649)",
                    boxShadow: active ? "0 2px 8px rgba(31, 26, 28, 0.08)" : "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {otpStep === "code" && (
            <div style={{ marginBottom: "1.25rem", textAlign: "right" }}>
              <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.3rem", color: "var(--dv-navy, #3D1F2D)", fontWeight: 700 }}>
                تأیید کد پیامکی
              </h2>
              <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: 0, lineHeight: 1.6 }}>
                {`کد ۶ رقمی ارسال‌شده به شماره ${formatFaDigits(inputPhone)} را وارد کنید.`}
              </p>
            </div>
          )}

          {otpStep === "phone" ? (
            <form onSubmit={handleRequestOtp} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {authMode === "register" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label htmlFor="auth-register-name" style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--dv-navy, #3D1F2D)" }}>
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="auth-register-name"
                    type="text"
                    value={registerName}
                    onChange={(e) => {
                      setRegisterName(e.target.value);
                      if (authFieldError) setAuthFieldError(null);
                    }}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="مثلاً سارا محمدی"
                    style={{
                      padding: "0.7rem 1rem",
                      minHeight: 46,
                      borderRadius: "12px",
                      border: `1.5px solid ${focusedField === "name" ? "var(--dv-action, #5C2E42)" : "var(--dv-sand, #E8E2DC)"}`,
                      boxShadow: focusedField === "name" ? "0 0 0 3px rgba(92, 46, 66, 0.12)" : "none",
                      fontSize: "0.92rem",
                      outline: "none",
                      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                      background: "var(--dv-paper, #FFFFFF)",
                    }}
                  />
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="auth-phone-input" style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--dv-navy, #3D1F2D)" }}>
                  شماره تلفن همراه
                </label>
                <input
                  id="auth-phone-input"
                  type="tel"
                  value={inputPhone}
                  onChange={(e) => {
                    setInputPhone(e.target.value);
                    if (authFieldError) setAuthFieldError(null);
                    if (otpError) setOtpError(null);
                  }}
                  onFocus={() => setFocusedField("phone")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  aria-label="شماره تلفن همراه"
                  style={{
                    padding: "0.7rem 1rem",
                    minHeight: 46,
                    borderRadius: "12px",
                    border: `1.5px solid ${
                      authFieldError && !/^09\d{9}$/.test(inputPhone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim())
                        ? "var(--dv-danger, #9E3B3B)"
                        : focusedField === "phone"
                          ? "var(--dv-action, #5C2E42)"
                          : "var(--dv-sand, #E8E2DC)"
                    }`,
                    boxShadow: focusedField === "phone" ? "0 0 0 3px rgba(92, 46, 66, 0.12)" : "none",
                    fontSize: "0.94rem",
                    direction: "ltr",
                    textAlign: "right",
                    outline: "none",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                    background: "var(--dv-paper, #FFFFFF)",
                  }}
                />
              </div>

              {authMode === "register" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label htmlFor="auth-register-referral" style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--dv-navy, #3D1F2D)" }}>
                    کد معرفی (اختیاری)
                  </label>
                  <input
                    id="auth-register-referral"
                    type="text"
                    dir="ltr"
                    value={referralCodeInput}
                    onChange={(e) => {
                      setReferralCodeInput(e.target.value);
                      if (authFieldError) setAuthFieldError(null);
                    }}
                    onFocus={() => setFocusedField("referral")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="مثلاً DL-123456"
                    style={{
                      width: "100%",
                      padding: "0.7rem 1rem",
                      minHeight: 46,
                      borderRadius: "12px",
                      border: `1.5px solid ${focusedField === "referral" ? "var(--dv-action, #5C2E42)" : "var(--dv-sand, #E8E2DC)"}`,
                      boxShadow: focusedField === "referral" ? "0 0 0 3px rgba(92, 46, 66, 0.12)" : "none",
                      fontSize: "0.92rem",
                      textAlign: "right",
                      outline: "none",
                      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                      background: "var(--dv-paper, #FFFFFF)",
                    }}
                  />
                </div>
              )}

              {(authFieldError || otpError) && (
                <div
                  role="alert"
                  style={{
                    padding: "0.65rem 0.9rem",
                    borderRadius: "10px",
                    background: "var(--dv-danger-bg, #FCEEEE)",
                    border: "1px solid rgba(158, 59, 59, 0.25)",
                    color: "var(--dv-danger, #9E3B3B)",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  {authFieldError || otpError}
                </div>
              )}

              <button
                type="submit"
                className="dv-btn"
                disabled={otpBusy}
                style={{
                  minHeight: 48,
                  width: "100%",
                  borderRadius: "12px",
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  opacity: otpBusy ? 0.75 : 1,
                  cursor: otpBusy ? "wait" : "pointer",
                }}
              >
                {otpBusy
                  ? "در حال ارسال کد تأیید..."
                  : authMode === "login"
                    ? "دریافت کد تأیید (OTP)"
                    : "ثبت‌نام و دریافت کد تأیید"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="auth-otp-input" style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--dv-navy, #3D1F2D)" }}>
                  کد تأیید ۶ رقمی
                </label>
                <input
                  id="auth-otp-input"
                  type="text"
                  inputMode="numeric"
                  value={otpCode}
                  onChange={(e) => {
                    setOtpCode(e.target.value);
                    if (otpError) setOtpError(null);
                  }}
                  onFocus={() => setFocusedField("otp")}
                  onBlur={() => setFocusedField(null)}
                  placeholder="مثلاً ۱۲۳۴۵۶"
                  aria-label="کد تأیید پیامکی"
                  style={{
                    padding: "0.75rem 1rem",
                    minHeight: 48,
                    borderRadius: "12px",
                    border: `1.5px solid ${focusedField === "otp" ? "var(--dv-action, #5C2E42)" : "var(--dv-sand, #E8E2DC)"}`,
                    boxShadow: focusedField === "otp" ? "0 0 0 3px rgba(92, 46, 66, 0.12)" : "none",
                    fontSize: "1.05rem",
                    letterSpacing: "0.25em",
                    direction: "ltr",
                    textAlign: "center",
                    outline: "none",
                    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                  }}
                />
              </div>

              {devOtpHint && (
                <div
                  style={{
                    padding: "0.55rem 0.85rem",
                    borderRadius: "10px",
                    background: "rgba(43, 94, 75, 0.08)",
                    border: "1px solid rgba(43, 94, 75, 0.25)",
                    fontSize: "0.8rem",
                    color: "var(--dv-success, #2B5E4B)",
                    fontWeight: 700,
                    textAlign: "center",
                  }}
                >
                  کد آزمایشی (Dev): <span dir="ltr">{devOtpHint}</span>
                </div>
              )}

              {otpError && (
                <div
                  role="alert"
                  style={{
                    padding: "0.65rem 0.9rem",
                    borderRadius: "10px",
                    background: "var(--dv-danger-bg, #FCEEEE)",
                    border: "1px solid rgba(158, 59, 59, 0.25)",
                    color: "var(--dv-danger, #9E3B3B)",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  {otpError}
                </div>
              )}

              <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
                <button
                  type="submit"
                  className="dv-btn"
                  disabled={otpBusy}
                  style={{ flex: 1, minHeight: 46, borderRadius: "12px", fontWeight: 700 }}
                >
                  {otpBusy ? "در حال بررسی..." : "تأیید و ورود"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep("phone");
                    setOtpError(null);
                  }}
                  className="dv-outline-btn"
                  style={{ minHeight: 46, padding: "0 16px", borderRadius: "12px" }}
                >
                  تغییر شماره
                </button>
              </div>
            </form>
          )}
          </section>

          <aside
            aria-label="مزایای عضویت در کلینیک شخصی درمالایت"
            style={{
              position: "relative",
              background: "linear-gradient(155deg, #FBF8F4 0%, #F1EAE2 55%, #E8DDD2 100%)",
              border: "1px solid rgba(201, 168, 117, 0.25)",
              borderRadius: "28px",
              padding: "clamp(1.5rem, 3vw, 2.25rem)",
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 18px 42px rgba(61, 31, 45, 0.08)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "1.5rem",
              overflow: "hidden",
            }}
          >
            <img
              src="/images/v6/product-serum.png"
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                left: -18,
                bottom: -14,
                width: "clamp(150px, 18vw, 210px)",
                height: "auto",
                opacity: 0.22,
                pointerEvents: "none",
                filter: "drop-shadow(0 12px 24px rgba(61, 31, 45, 0.18))",
              }}
            />
            <div>
              <span
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "var(--dv-action, #5C2E42)",
                  display: "inline-block",
                  marginBottom: "0.5rem",
                }}
              >
                تجربه اختصاصی اعضای درمالایت
              </span>
              <h2
                style={{
                  fontSize: "1.3rem",
                  fontWeight: 800,
                  color: "var(--dv-navy, #3D1F2D)",
                  margin: "0 0 0.65rem",
                  lineHeight: 1.4,
                }}
              >
                روتین پوستی شما، همیشه در دسترس و هوشمند
              </h2>
              <p style={{ fontSize: "0.9rem", color: "var(--dv-muted, #705649)", margin: "0 0 1.25rem", lineHeight: 1.7 }}>
                با ورود سریع از طریق شماره موبایل، تمام سفارش‌ها، امتیازهای باشگاه مشتریان و پیشنهادهای متناسب با نوع پوست شما همگام‌سازی می‌شوند.
              </p>

              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "0.85rem" }}>
                {[
                  { title: "امتیاز وفاداری و کد تخفیف", desc: "دریافت امتیاز با هر خرید و تبدیل آن به کد تخفیف اختصاصی." },
                  { title: "پروفایل و دغدغه پوستی", desc: "ثبت نوع پوست و هدف روتین برای انتخاب دقیق‌تر محصولات." },
                  { title: "تکرار خرید با یک کلیک", desc: "دسترسی سریع به محصولات همیشگی بدون جستجوی دوباره." },
                  { title: "پشتیبانی و مشاوره تخصصی", desc: "ارسال تیکت و پیگیری مستقیم با کارشناسان پوست درمالایت." },
                ].map((item) => (
                  <li
                    key={item.title}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      background: "rgba(255, 255, 255, 0.72)",
                      border: "1px solid rgba(232, 226, 220, 0.9)",
                      borderRadius: "14px",
                      padding: "0.75rem 0.95rem",
                    }}
                  >
                    <span style={{ color: "var(--dv-action, #5C2E42)", fontWeight: 800, fontSize: "0.95rem", lineHeight: 1.4 }}>✦</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--dv-navy, #3D1F2D)" }}>{item.title}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginTop: "2px", lineHeight: 1.5 }}>{item.desc}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ paddingTop: "0.75rem", borderTop: "1px solid rgba(112, 86, 73, 0.14)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
              <span style={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>هنوز محصولی انتخاب نکرده‌اید؟</span>
              <Link
                href="/products"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 16px",
                  borderRadius: "999px",
                  background: "var(--dv-paper, #FFFFFF)",
                  border: "1px solid rgba(92, 46, 66, 0.22)",
                  color: "var(--dv-action, #5C2E42)",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                مشاهده کاتالوگ محصولات ←
              </Link>
            </div>
          </aside>
        </div>
      ) : (
        <section
          style={{
            background: "linear-gradient(135deg, #fffdf9 0%, #f6efe8 100%)",
            border: "1px solid var(--dv-sand, #E8E2DC)",
            borderRadius: "24px",
            padding: "1.6rem 1.75rem",
            marginBottom: "1.5rem",
            boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 12px 32px rgba(61, 31, 45, 0.05)",
            transition: "box-shadow 200ms ease, border-color 200ms ease",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "1.1rem", margin: "0 0 0.25rem", color: "var(--dv-navy, #3D1F2D)" }}>
                حساب فعال: {formatFaDigits(phone)}
              </h2>
              <p style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", margin: 0 }}>
                سوابق سفارش و تیکت‌های پشتیبانی مرتبط با این شماره به صورت خودکار همگام‌سازی شده‌اند.
              </p>
            </div>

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
                  background: "var(--dv-danger-bg, #FCEEEE)",
                  border: "1px solid rgba(158, 59, 59, 0.35)",
                  borderRadius: "var(--dv-radius-sm, 12px)",
                  padding: "0.6rem 1.25rem",
                  minHeight: 44,
                  color: "var(--dv-danger, #9E3B3B)",
                  cursor: "pointer",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                }}
              >
                تغییر شماره / خروج
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Customer Summary KPI Strip */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
          gap: 14,
          marginBottom: "1.75rem",
        }}
      >
        <div style={{ padding: "16px 18px", borderRadius: 18, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 4px 14px rgba(31, 26, 28, 0.03)", transition: "box-shadow 200ms ease, border-color 200ms ease" }}>
          <span style={{ display: "block", fontSize: "0.78rem", color: "var(--dv-muted, #705649)", marginBottom: 4 }}>تعداد سفارش‌ها</span>
          <strong className="tnum" style={{ fontSize: "1.35rem", color: "var(--dv-navy, #3D1F2D)" }}>{formatFaNumber(orders.length)}</strong>
        </div>
        <div style={{ padding: "16px 18px", borderRadius: 18, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 4px 14px rgba(31, 26, 28, 0.03)", transition: "box-shadow 200ms ease, border-color 200ms ease" }}>
          <span style={{ display: "block", fontSize: "0.78rem", color: "var(--dv-muted, #705649)", marginBottom: 4 }}>اقلام لیست علاقه‌مندی</span>
          <strong className="tnum" style={{ fontSize: "1.35rem", color: "var(--dv-action, #5C2E42)" }}>{formatFaNumber(wishlist.length)}</strong>
        </div>
        <div style={{ padding: "16px 18px", borderRadius: 18, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 4px 14px rgba(31, 26, 28, 0.03)", transition: "box-shadow 200ms ease, border-color 200ms ease" }}>
          <span style={{ display: "block", fontSize: "0.78rem", color: "var(--dv-muted, #705649)", marginBottom: 4 }}>تیکت‌های پشتیبانی</span>
          <strong className="tnum" style={{ fontSize: "1.35rem", color: "var(--dv-navy, #3D1F2D)" }}>{formatFaNumber(tickets.length)}</strong>
        </div>
        <div style={{ padding: "16px 18px", borderRadius: 18, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 4px 14px rgba(31, 26, 28, 0.03)", transition: "box-shadow 200ms ease, border-color 200ms ease" }}>
          <span style={{ display: "block", fontSize: "0.78rem", color: "var(--dv-muted, #705649)", marginBottom: 4 }}>
            امتیاز درماکلاب ({clubTier})
          </span>
          <strong className="tnum" style={{ fontSize: "1.35rem", color: "var(--dv-action, #5C2E42)" }}>{formatFaNumber(clubPoints)} امتیاز</strong>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div role="tablist" aria-label="بخش‌های پنل کاربری" style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", borderBottom: "1px solid var(--dv-sand, #E8E2DC)", marginBottom: "2rem" }}>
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
            className="tnum"
            style={{
              padding: "0.75rem 1.25rem",
              minHeight: 44,
              background: "transparent",
              border: "none",
              borderBottom: activeTab === t.id ? "2px solid var(--dv-action, #5C2E42)" : "2px solid transparent",
              color: activeTab === t.id ? "var(--dv-action, #5C2E42)" : "var(--dv-muted, #705649)",
              fontWeight: activeTab === t.id ? 800 : 500,
              cursor: "pointer",
              fontSize: "0.92rem",
              transition: "color 200ms ease, border-color 200ms ease",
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
            <div style={{ padding: "1.5rem", background: "var(--dv-danger-bg, #FCEEEE)", color: "var(--dv-danger, #9E3B3B)", border: "1px solid rgba(158, 59, 59, 0.2)", borderRadius: "16px", textAlign: "center" }}>
              {ordersError}
            </div>
          ) : orders.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3.5rem 1.5rem",
                background: "var(--dv-paper, #FFFFFF)",
                border: "1.5px dashed var(--dv-sand, #E8E2DC)",
                borderRadius: "22px",
              }}
            >
              <h3 style={{ fontSize: "1.2rem", margin: "0 0 0.5rem", color: "var(--dv-navy, #3D1F2D)" }}>
                {phone ? "سفارشی برای این شماره ثبت نشده است" : "شماره تماس خود را وارد نکرده‌اید"}
              </h3>
              <p style={{ color: "var(--dv-muted, #705649)", fontSize: "0.9rem", maxWidth: "450px", margin: "0 auto 1.5rem" }}>
                {phone
                  ? "می‌توانید کاتالوگ محصولات درمالایت را مرور کرده و سفارش جدیدی ثبت کنید."
                  : "از بخش بالای صفحه شماره موبایل خود را وارد نمایید یا سفارش را با شناسه اختصاصی رهگیری کنید."}
              </p>
              <Link href="/products" className="dv-btn" style={{ textDecoration: "none" }}>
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
                      background: "var(--dv-paper, #FFFFFF)",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      borderRadius: "18px",
                      padding: "1.5rem 1.75rem",
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1.25rem",
                      boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
                      transition: "box-shadow 200ms ease, border-color 200ms ease",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                        <span className="tnum" style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                          سفارش #{order.id.slice(-8)}
                        </span>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.7rem",
                            borderRadius: "9999px",
                            background: "var(--dv-surface, #F2EEE9)",
                            border: "1px solid var(--dv-line, rgba(31, 26, 28, 0.14))",
                            color: statusMeta.color,
                            fontWeight: 700,
                          }}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="tnum" style={{ margin: "0 0 0.35rem", fontSize: "0.86rem", color: "var(--dv-ink-soft, #594F53)" }}>
                        اقلام: {formatFaNumber(order.itemCount)} عدد | گیرنده: {order.address.fullName} ({order.address.city})
                      </p>
                      <p className="tnum" style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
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
                        className="dv-btn"
                        style={{ minHeight: 44, padding: "6px 16px", fontSize: "0.85rem", textDecoration: "none" }}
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
            <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--dv-navy, #3D1F2D)" }}>
              محصولات و فرمولاسیون‌های نشان‌شده
            </h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Link href="/products" className="dv-btn" style={{ minHeight: 44, padding: "6px 14px", fontSize: "0.82rem", textDecoration: "none" }}>
                مرور کاتالوگ
              </Link>
            </div>
          </div>

          {wishlist.length === 0 ? (
            <div style={{ padding: "3rem 1.5rem", textAlign: "center", borderRadius: 22, background: "var(--dv-paper, #FFFFFF)", border: "1.5px dashed var(--dv-sand, #E8E2DC)" }}>
              <p style={{ color: "var(--dv-muted, #705649)", marginBottom: 14 }}>
                هنوز محصولی به لیست علاقه‌مندی‌های شما اضافه نشده است.
              </p>
              <Link href="/products" className="dv-btn" style={{ textDecoration: "none" }}>
                انتخاب محصول از کاتالوگ
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: 16 }}>
              {wishlist.map((item) => (
                <article
                  key={item.sku}
                  style={{
                    background: "var(--dv-paper, #FFFFFF)",
                    border: "1px solid var(--dv-sand, #E8E2DC)",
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
                      style={{ width: 56, height: 56, objectFit: "contain", borderRadius: 12, background: "var(--dv-surface, #F2EEE9)", padding: 4 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <span style={{ display: "block", fontSize: "0.74rem", color: "var(--dv-action, #5C2E42)", fontWeight: 700 }}>
                        {item.categoryName || "مراقبت تخصصی"}
                      </span>
                      <Link href={`/products/${item.slug}`} style={{ fontSize: "0.92rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)", textDecoration: "none" }}>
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
                      className="dv-btn"
                      style={{ flex: 1, minHeight: 44, fontSize: "0.82rem", padding: "6px 12px" }}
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
                      style={{ minHeight: 44, padding: "6px 12px", fontSize: "0.8rem" }}
                      onClick={() => {
                        const next = removeWishlistItem(item.sku);
                        setWishlist(next);
                        const token = getCustomerToken();
                        if (token) {
                          void saveCustomerPrefsToServer(token, { wishlist: next }).catch(() => null);
                        }
                      }}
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
            <h2 style={{ fontSize: "1.2rem", margin: 0, color: "var(--dv-navy, #3D1F2D)" }}>
              پیام‌ها و تیکت‌های پشتیبانی
            </h2>
            <Link href="/support" className="dv-btn" style={{ minHeight: 44, textDecoration: "none", fontSize: "0.85rem" }}>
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
                background: "var(--dv-paper, #FFFFFF)",
                border: "1.5px dashed var(--dv-sand, #E8E2DC)",
                borderRadius: "22px",
              }}
            >
              <p style={{ color: "var(--dv-muted, #705649)", margin: "0 0 1rem" }}>
                هیچ پیام یا تیکت فعالی با این شماره ثبت نشده است.
              </p>
              <Link href="/support" className="dv-btn" style={{ textDecoration: "none" }}>
                تماس با واحد پشتیبانی و مشاوره
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1rem" }}>
              {tickets.map((t) => (
                <article
                  key={t.id}
                  style={{
                    background: "var(--dv-paper, #FFFFFF)",
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    borderRadius: "18px",
                    padding: "1.35rem 1.65rem",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "1rem",
                    boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
                    transition: "box-shadow 200ms ease, border-color 200ms ease",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
                      <span style={{ fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                        {t.subject || "بدون عنوان"}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          padding: "0.2rem 0.65rem",
                          borderRadius: "9999px",
                          background: t.status === "CLOSED" ? "var(--dv-surface, #F2EEE9)" : "var(--dv-success-bg, #EBF3EF)",
                          color: t.status === "CLOSED" ? "var(--dv-muted, #705649)" : "var(--dv-success, #2B5E4B)",
                          fontWeight: 700,
                        }}
                      >
                        {TICKET_STATUS_LABELS[t.status] || t.status}
                      </span>
                    </div>
                    <p className="tnum" style={{ margin: 0, fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>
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
        <section id="profile" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 20 }}>
          {/* Skin Profile */}
          <div
            style={{
              background: "var(--dv-paper, #FFFFFF)",
              border: "1px solid var(--dv-sand, #E8E2DC)",
              borderRadius: 20,
              padding: 24,
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 4px 14px rgba(31, 26, 28, 0.03)",
              transition: "box-shadow 200ms ease, border-color 200ms ease",
            }}
          >
            <span className="dv-section-kicker">PERSONAL SKIN DOSSIER</span>
            <h2 style={{ fontSize: "1.15rem", color: "var(--dv-navy, #3D1F2D)", margin: "4px 0 14px" }}>
              پروفایل پوستی شخصی
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const updated = { ...skinProfile, updatedAt: new Date().toISOString() };
                saveSkinProfile(updated);
                setSkinProfile(updated);
                const token = getCustomerToken();
                if (token) {
                  void saveCustomerPrefsToServer(token, { skinProfile: updated }).catch(() => null);
                }
                if (phone) {
                  await saveServerCustomerProfile(phone, {
                    fullName: profileFullName.trim() || undefined,
                    email: profileEmail.trim() || undefined,
                    skinType: updated.skinType,
                    concernsJson: [updated.primaryConcern],
                    allergies: updated.sensitivityNote,
                  }).catch(() => null);
                }
                setProfileNotice("مشخصات فردی و پروفایل پوستی شما ذخیره و با سرور همگام‌سازی شد.");
                setTimeout(() => setProfileNotice(null), 3500);
              }}
              style={{ display: "grid", gap: 12 }}
            >
              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                نام و نام خانوادگی
                <input
                  type="text"
                  value={profileFullName}
                  onChange={(e) => setProfileFullName(e.target.value)}
                  placeholder="مثلاً سارا محمدی"
                  style={{ width: "100%", marginTop: 6, minHeight: 44, padding: "6px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)" }}
                />
              </label>

              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                ایمیل (اختیاری)
                <input
                  type="email"
                  dir="ltr"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  placeholder="name@example.com"
                  style={{ width: "100%", marginTop: 6, minHeight: 44, padding: "6px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", textAlign: "right" }}
                />
              </label>

              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                نوع پوست
                <select
                  value={skinProfile.skinType}
                  onChange={(e) => setSkinProfile((p) => ({ ...p, skinType: e.target.value as CustomerSkinProfile["skinType"] }))}
                  style={{ width: "100%", marginTop: 6, minHeight: 44, padding: "6px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)" }}
                >
                  <option value="normal">عادی و متعادل</option>
                  <option value="dry">خشک و دهیدراته</option>
                  <option value="oily">چرب و مستعد سبوم</option>
                  <option value="combination">مختلط (T-Zone چرب)</option>
                  <option value="sensitive">حساس و مستعد قرمزی</option>
                </select>
              </label>

              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                دغدغه اصلی مراقبت
                <select
                  value={skinProfile.primaryConcern}
                  onChange={(e) => setSkinProfile((p) => ({ ...p, primaryConcern: e.target.value as CustomerSkinProfile["primaryConcern"] }))}
                  style={{ width: "100%", marginTop: 6, minHeight: 44, padding: "6px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)" }}
                >
                  <option value="hydration">آبرسانی عمقی و رفع کشیدگی</option>
                  <option value="barrier">ترمیم سد دفاعی و التهاب</option>
                  <option value="brightening">شفافیت و یکنواختی تناژ</option>
                  <option value="blemish">کنترل منافذ و جوش</option>
                  <option value="antiaging">استحکام و جوان‌سازی پپتیدی</option>
                </select>
              </label>

              <label style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--dv-navy, #3D1F2D)" }}>
                هدف روتین و یادداشت حساسیت‌ها
                <textarea
                  rows={3}
                  value={skinProfile.sensitivityNote}
                  onChange={(e) => setSkinProfile((p) => ({ ...p, sensitivityNote: e.target.value }))}
                  placeholder="مثلاً: حساسیت به اسانس، مصرف شبانه‌ی سرم هیالورونیک..."
                  style={{ width: "100%", marginTop: 6, padding: "8px 12px", borderRadius: 10, border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)" }}
                />
              </label>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 4 }}>
                <button type="submit" className="dv-btn" style={{ minHeight: 44, fontSize: "0.86rem" }}>
                  ذخیره پروفایل پوستی
                </button>
                <Link href="/products" className="dv-outline-btn" style={{ minHeight: 44, fontSize: "0.82rem", textDecoration: "none" }}>
                  مشاهده محصولات سازگار ←
                </Link>
              </div>
              {profileNotice && (
                <p role="status" style={{ margin: 0, fontSize: "0.82rem", fontWeight: 700, color: "var(--dv-success, #2B5E4B)" }}>
                  ✓ {profileNotice}
                </p>
              )}
            </form>
          </div>

          {/* Address Book */}
          <div style={{ background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", borderRadius: 20, padding: 24 }}>
            <span className="dv-section-kicker">SHIPPING ADDRESS BOOK</span>
            <h2 style={{ fontSize: "1.15rem", color: "var(--dv-navy, #3D1F2D)", margin: "4px 0 14px" }}>
              دفترچه نشانی‌های تحویل (تکمیل خودکار در تسویه)
            </h2>

            {addresses.length > 0 && (
              <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
                {addresses.map((a) => (
                  <div key={a.id} style={{ padding: 12, borderRadius: 12, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ fontSize: "0.84rem" }}>
                      <strong style={{ color: "var(--dv-navy, #3D1F2D)" }}>{a.label} — {a.fullName}</strong>
                      <div style={{ color: "var(--dv-ink-soft, #594F53)", marginTop: 2 }}>
                        {a.province}، {a.city} — {a.addressLine}
                      </div>
                      <small style={{ color: "var(--dv-muted, #705649)" }} dir="ltr">
                        {a.phone} | پستی: {a.postalCode}
                      </small>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = removeCustomerAddress(a.id);
                        setAddresses(next);
                        const token = getCustomerToken();
                        if (token) {
                          void saveCustomerPrefsToServer(token, { addresses: next }).catch(() => null);
                        }
                      }}
                      style={{ background: "none", border: "none", color: "var(--dv-danger, #9E3B3B)", cursor: "pointer", fontSize: "0.78rem", fontWeight: 700, minHeight: 44, minWidth: 44, padding: "0 10px" }}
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
                // Same rules as checkout — one validation language across forms.
                const errors: Record<string, string> = {};
                if (addrForm.fullName.trim().length < 2) {
                  errors.fullName = "نام تحویل‌گیرنده باید حداقل ۲ نویسه باشد.";
                }
                const cleanPhone = addrForm.phone.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
                if (cleanPhone && !/^09\d{9}$/.test(cleanPhone)) {
                  errors.phone = "شماره همراه باید ۱۱ رقم بوده و با ۰۹ آغاز شود.";
                }
                const cleanPostal = addrForm.postalCode.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
                if (cleanPostal && !/^\d{10}$/.test(cleanPostal)) {
                  errors.postalCode = "کد پستی باید دقیقاً ۱۰ رقم باشد.";
                }
                if (addrForm.addressLine.trim().length < 5) {
                  errors.addressLine = "نشانی کامل پستی باید حداقل ۵ نویسه باشد.";
                }
                if (Object.keys(errors).length > 0) {
                  setAddrErrors(errors);
                  return;
                }
                setAddrErrors({});
                const next = saveCustomerAddress({
                  label: addrForm.label.trim() || "نشانی",
                  fullName: addrForm.fullName.trim(),
                  phone: cleanPhone || phone || "09120000000",
                  province: addrForm.province.trim() || "تهران",
                  city: addrForm.city.trim() || "تهران",
                  postalCode: cleanPostal || "نامشخص",
                  addressLine: addrForm.addressLine.trim(),
                  isDefault: true,
                });
                setAddresses(next);
                setAddrForm((prev) => ({ ...prev, addressLine: "", postalCode: "" }));
                const token = getCustomerToken();
                if (token) {
                  void saveCustomerPrefsToServer(token, { addresses: next }).catch(() => null);
                }
                if (phone) {
                  void saveServerCustomerProfile(phone, { addressesJson: next }).catch(() => null);
                }
              }}
              style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: 10 }}
              noValidate
            >
              {/* Baymard form rules: visible label per field, error copy below the
                  input, autofill-friendly names/types, 44px+ touch height. */}
              {(
                [
                  {
                    id: "addrLabel",
                    label: "عنوان نشانی",
                    required: false,
                    key: "label" as const,
                    type: "text",
                    placeholder: "مثلاً منزل / مطب",
                    autoComplete: undefined,
                    ltr: false,
                  },
                  {
                    id: "addrFullName",
                    label: "نام تحویل‌گیرنده",
                    required: true,
                    key: "fullName" as const,
                    type: "text",
                    placeholder: "نام و نام خانوادگی",
                    autoComplete: "name",
                    ltr: false,
                  },
                  {
                    id: "addrPhone",
                    label: "شماره همراه",
                    required: false,
                    key: "phone" as const,
                    type: "tel",
                    placeholder: "۰۹۱۲۱۲۳۴۵۶۷",
                    autoComplete: "tel",
                    ltr: false,
                  },
                  {
                    id: "addrPostal",
                    label: "کد پستی ۱۰ رقمی",
                    required: false,
                    key: "postalCode" as const,
                    type: "text",
                    placeholder: "۱۹۶۶۷۳۴۵۱۱",
                    autoComplete: "postal-code",
                    ltr: true,
                  },
                ]
              ).map((f) => (
                <div key={f.id} className="dv-field" style={{ gridColumn: f.id === "addrPostal" ? "1 / -1" : "auto" }}>
                  <label htmlFor={f.id}>
                    {f.label}
                    {f.required && <span aria-hidden="true"> *</span>}
                  </label>
                  <input
                    id={f.id}
                    name={f.id}
                    type={f.type}
                    inputMode={f.id === "addrPostal" ? "numeric" : f.id === "addrPhone" ? "tel" : undefined}
                    autoComplete={f.autoComplete}
                    dir={f.ltr ? "ltr" : undefined}
                    placeholder={f.placeholder}
                    aria-invalid={addrErrors[f.key] ? true : undefined}
                    aria-describedby={addrErrors[f.key] ? `${f.id}Error` : undefined}
                    value={addrForm[f.key]}
                    onChange={(e) => setAddrForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  />
                  {addrErrors[f.key] && (
                    <small className="dv-field-error" id={`${f.id}Error`}>
                      {addrErrors[f.key]}
                    </small>
                  )}
                </div>
              ))}
              <div className="dv-field" style={{ gridColumn: "auto" }}>
                <label htmlFor="addrProvince">استان</label>
                <input
                  id="addrProvince"
                  name="addrProvince"
                  type="text"
                  autoComplete="address-level1"
                  value={addrForm.province}
                  onChange={(e) => setAddrForm((p) => ({ ...p, province: e.target.value }))}
                />
              </div>
              <div className="dv-field">
                <label htmlFor="addrCity">شهر</label>
                <input
                  id="addrCity"
                  name="addrCity"
                  type="text"
                  autoComplete="address-level2"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div className="dv-field dv-field-span">
                <label htmlFor="addrLine">
                  نشانی کامل پستی <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="addrLine"
                  name="addrLine"
                  rows={2}
                  autoComplete="street-address"
                  aria-invalid={addrErrors.addressLine ? true : undefined}
                  aria-describedby={addrErrors.addressLine ? "addrLineError" : undefined}
                  value={addrForm.addressLine}
                  onChange={(e) => setAddrForm((p) => ({ ...p, addressLine: e.target.value }))}
                />
                {addrErrors.addressLine && (
                  <small className="dv-field-error" id="addrLineError">
                    {addrErrors.addressLine}
                  </small>
                )}
              </div>
              <button type="submit" className="dv-outline-btn" style={{ gridColumn: "1 / -1", minHeight: 44, fontSize: "0.84rem" }}>
                + افزودن نشانی جدید
              </button>
            </form>
          </div>

          {/* Live Loyalty Ledger + Skin-Matched Product Suggestions */}
          <div style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 20 }}>
            <div style={{ background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", borderRadius: 20, padding: 24 }}>
              <span className="dv-section-kicker">LIVE LOYALTY LEDGER</span>
              <h2 style={{ fontSize: "1.12rem", color: "var(--dv-navy, #3D1F2D)", margin: "4px 0 10px" }}>
                دفتر کل امتیازهای درماکلاب و تبدیل به کد تخفیف
              </h2>
              <p style={{ fontSize: "0.84rem", color: "var(--dv-muted, #705649)", margin: "0 0 12px" }}>
                موجودی فعلی: <strong>{formatFaNumber(clubPoints)} امتیاز</strong>
                {` • سطح ${clubTier}`}
              </p>
              {serverProfile?.referralCode && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 8,
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "var(--dv-surface, #F2EEE9)",
                    border: "1px solid var(--dv-sand, #E8E2DC)",
                    marginBottom: 12,
                  }}
                >
                  <div style={{ fontSize: "0.82rem", color: "var(--dv-navy, #3D1F2D)" }}>
                    کد معرف شما: <strong dir="ltr">{serverProfile.referralCode}</strong>
                  </div>
                  <button
                    type="button"
                    className="dv-outline-btn"
                    style={{ minHeight: 36, padding: "4px 12px", fontSize: "0.78rem" }}
                    onClick={() => {
                      navigator.clipboard?.writeText(serverProfile.referralCode || "");
                      setReferralCopied(true);
                      setTimeout(() => setReferralCopied(false), 2500);
                    }}
                  >
                    {referralCopied ? "✓ کپی شد" : "کپی کد معرف"}
                  </button>
                </div>
              )}
              {phone && (serverProfile?.loyaltyPoints ?? 0) >= 50 && (
                <button
                  type="button"
                  className="dv-btn"
                  style={{ minHeight: 44, fontSize: "0.82rem", marginBottom: 12 }}
                  onClick={async () => {
                    try {
                      const res = await redeemLoyaltyToServerCoupon(phone, 50, "کوپن اختصاصی پنل کاربری (۵٪)");
                      setRedeemedCode(res.code);
                      if (typeof window !== "undefined") {
                        localStorage.setItem("dermavia_v6_selected_coupon", res.code);
                      }
                      await loadData(phone);
                    } catch (err) {
                      setProfileNotice(err instanceof Error ? err.message : "خطا در تبدیل امتیاز به کد تخفیف");
                    }
                  }}
                >
                  تبدیل ۵۰ امتیاز به کد تخفیف ۵٪ در تسویه‌حساب
                </button>
              )}
              {redeemedCode && (
                <div style={{ padding: "8px 12px", borderRadius: 12, background: "var(--dv-success-bg, #EBF3EF)", border: "1px solid var(--dv-sage-border, #CFE3D9)", color: "var(--dv-sage, #2B5E4B)", fontSize: "0.84rem", marginBottom: 12 }}>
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
                    <div key={tx.id} style={{ padding: "8px 10px", borderRadius: 10, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-surface, #F2EEE9)", fontSize: "0.8rem", display: "flex", justifyContent: "space-between" }}>
                      <span>{tx.note || tx.reason}</span>
                      <strong dir="ltr" style={{ color: tx.deltaPoints >= 0 ? "var(--dv-sage, #2B5E4B)" : "var(--dv-danger, #9E3B3B)" }}>
                        {tx.deltaPoints >= 0 ? `+${tx.deltaPoints}` : tx.deltaPoints}
                      </strong>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div style={{ background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-sand, #E8E2DC)", borderRadius: 20, padding: 24 }}>
              <span className="dv-section-kicker">SKIN-MATCHED ROUTINE</span>
              <h2 style={{ fontSize: "1.12rem", color: "var(--dv-navy, #3D1F2D)", margin: "4px 0 12px" }}>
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
                      <div key={p.id} style={{ padding: 12, borderRadius: 12, background: "var(--dv-paper, #FFFFFF)", border: "1px solid var(--dv-surface, #F2EEE9)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                        <div style={{ fontSize: "0.83rem" }}>
                          <Link href={`/products/${p.slug}`} style={{ fontWeight: 700, color: "var(--dv-plum-deep, #3D1F2D)", textDecoration: "none" }}>
                            {p.nameFa}
                          </Link>
                          {v && <div style={{ color: "var(--dv-muted, #705649)" }}>{formatPrice(v.priceMinor, v.currency)}</div>}
                        </div>
                        {v && (
                          <button
                            type="button"
                            className="dv-outline-btn"
                            style={{ minHeight: 44, padding: "0 12px", fontSize: "0.78rem" }}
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
            background: "var(--dv-paper, #FFFFFF)",
            border: "1.5px solid var(--dv-sand, #E8E2DC)",
            borderRadius: "22px",
            padding: "2.25rem",
            maxWidth: "600px",
            margin: "0 auto",
            textAlign: "center",
            boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))",
          }}
        >
          <h2 style={{ fontSize: "1.25rem", color: "var(--dv-navy, #3D1F2D)", margin: "0 0 0.5rem" }}>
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
                border: "1.5px solid var(--dv-sand, #E8E2DC)",
                fontSize: "0.95rem",
                direction: "ltr",
                width: "min(280px, 100%)",
                background: "var(--dv-paper, #FFFFFF)",
                color: "var(--dv-ink, #1F1A1C)",
              }}
            />
            <button
              type="submit"
              style={{
                background: "var(--dv-action, #5C2E42)",
                color: "var(--dv-canvas, #F9F7F4)",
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
