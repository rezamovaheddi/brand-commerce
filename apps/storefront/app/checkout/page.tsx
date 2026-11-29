"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "../../components/cart/CartProvider";
import { CartApiError, checkout } from "../../lib/order-client";
import {
  getSavedAddresses,
  getSavedCustomerPhone,
  saveCustomerAddress,
  setSavedCustomerPhone,
  type CustomerAddress,
} from "../../lib/customer-prefs";
import { formatFaNumber, formatPrice } from "../../lib/format";
import { validateServerCoupon } from "../../lib/erp-client";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, status, add, update, remove, refresh } = useCart();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Coupon state (server-authoritative via POST /promos/validate)
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [serverDiscountMinor, setServerDiscountMinor] = useState(0);
  const [serverShippingMinor, setServerShippingMinor] = useState<number | null>(null);
  const [couponStatus, setCouponStatus] = useState("کدی انتخاب نشده است.");

  // Guest shipping state
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [saveAddressForFuture, setSaveAddressForFuture] = useState(true);
  const [guestForm, setGuestForm] = useState({
    fullName: "",
    mobile: "",
    province: "",
    city: "",
    postalCode: "",
    address: "",
    giftNote: "",
  });
  const [guestErrors, setGuestErrors] = useState<Record<string, string>>({});

  // Live API submission state
  const [busyAction, setBusyAction] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dermavia_v6_selected_coupon");
      if (saved) {
        setAppliedCoupon(saved);
        setCouponInput(saved);
        setCouponStatus(`کد ${saved} از باشگاه مشتریان انتخاب شده است.`);
      }
    } catch {
      // Ignore
    }

    const addrs = getSavedAddresses();
    setSavedAddresses(addrs);
    const savedPhone = getSavedCustomerPhone();
    const defaultAddr = addrs.find((a) => a.isDefault) ?? addrs[0];
    if (defaultAddr) {
      setGuestForm((prev) => ({
        ...prev,
        fullName: defaultAddr.fullName,
        mobile: defaultAddr.phone,
        province: defaultAddr.province,
        city: defaultAddr.city,
        postalCode: defaultAddr.postalCode,
        address: defaultAddr.addressLine,
      }));
    } else if (savedPhone) {
      setGuestForm((prev) => ({ ...prev, mobile: savedPhone }));
    }
  }, []);

  const items = cart?.items ?? [];
  const totalMinor = cart?.subtotalMinor ?? 0;
  const totalItemCount = cart?.itemCount ?? 0;
  const currency = cart?.currency ?? "IRR";

  useEffect(() => {
    if (!appliedCoupon || totalMinor <= 0 || serverDiscountMinor > 0) return;
    void validateServerCoupon(appliedCoupon, totalMinor)
      .then((res) => {
        if (res.valid) {
          setServerDiscountMinor(res.discountMinor);
          setServerShippingMinor(res.shippingMinor);
          setCouponStatus(`کد ${appliedCoupon} اعمال شد — ${res.titleFa ?? ""}`);
        }
      })
      .catch(() => null);
  }, [appliedCoupon, totalMinor, serverDiscountMinor]);

  // 2-stage milestone: Stage 1 = 2,500,000 IRR, Stage 2 = 4,500,000 IRR
  const milestoneStage1 = 2_500_000;
  const milestoneStage2 = 4_500_000;
  const progressPercent = Math.min(100, Math.round((totalMinor / milestoneStage2) * 100));

  let shippingGoalMsg = "";
  if (totalMinor < milestoneStage1) {
    shippingGoalMsg = `با افزودن ${formatPrice(milestoneStage1 - totalMinor, currency)} دیگر به سبد، ارسال اکسپرس رایگان خواهد شد.`;
  } else if (totalMinor < milestoneStage2) {
    shippingGoalMsg = `ارسال اکسپرس رایگان فعال شد. با ${formatPrice(milestoneStage2 - totalMinor, currency)} دیگر، بسته سمپل هدیه دریافت کنید.`;
  } else {
    shippingGoalMsg = "سفارش شما شامل ارسال اکسپرس رایگان و بسته هدیه ویژه درمالایت است.";
  }

  const handleLoadStarterKit = async () => {
    setBusyAction(true);
    setSubmitError(null);
    try {
      await add("DMV-CLN-150", 1);
      await add("DMV-SRM-30H", 1);
    } catch (cause) {
      setSubmitError(cause instanceof CartApiError ? cause.message : "خطا در افزودن بسته پیشنهادی به سبد.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleQtyUpdate = async (variantId: string, nextQty: number) => {
    if (busyAction) return;
    setBusyAction(true);
    setSubmitError(null);
    try {
      if (nextQty <= 0) {
        await remove(variantId);
      } else {
        await update(variantId, nextQty);
      }
    } catch (cause) {
      setSubmitError(cause instanceof CartApiError ? cause.message : "خطا در به‌روزرسانی تعداد.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponStatus("ابتدا کد تخفیف را وارد کنید.");
      return;
    }
    try {
      const validated = await validateServerCoupon(code, totalMinor);
      setAppliedCoupon(validated.code);
      setServerDiscountMinor(validated.discountMinor);
      setServerShippingMinor(validated.shippingMinor);
      setCouponStatus(
        `${validated.titleFa} تایید شد (${formatPrice(validated.discountMinor, currency)} کسر می‌گردد).`,
      );
      try {
        localStorage.setItem("dermavia_v6_selected_coupon", validated.code);
      } catch {
        // Ignore
      }
    } catch (err) {
      setAppliedCoupon(null);
      setServerDiscountMinor(0);
      setServerShippingMinor(null);
      setCouponStatus(err instanceof Error ? err.message : "کد تخفیف معتبر نیست.");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setServerDiscountMinor(0);
    setServerShippingMinor(null);
    setCouponInput("");
    setCouponStatus("کدی انتخاب نشده است.");
    try {
      localStorage.removeItem("dermavia_v6_selected_coupon");
    } catch {
      // Ignore
    }
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!guestForm.fullName.trim() || guestForm.fullName.trim().length < 2) {
      errors.fullName = "نام و نام خانوادگی باید حداقل ۲ نویسه باشد.";
    }

    const cleanMobile = guestForm.mobile.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^09\d{9}$/.test(cleanMobile)) {
      errors.mobile = "شماره همراه باید ۱۱ رقم بوده و با ۰۹ آغاز شود.";
    }

    if (!guestForm.province.trim() || guestForm.province.trim().length < 2) {
      errors.province = "لطفاً استان معتبر وارد کنید.";
    }

    if (!guestForm.city.trim() || guestForm.city.trim().length < 2) {
      errors.city = "لطفاً شهر معتبر وارد کنید.";
    }

    const cleanPostal = guestForm.postalCode.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^\d{10}$/.test(cleanPostal)) {
      errors.postalCode = "کد پستی باید دقیقاً ۱۰ رقم باشد.";
    }

    if (!guestForm.address.trim() || guestForm.address.trim().length < 5) {
      errors.address = "نشانی کامل پستی باید حداقل ۵ نویسه باشد.";
    }

    if (Object.keys(errors).length > 0) {
      setGuestErrors(errors);
      return;
    }

    setGuestErrors({});
    setSavedCustomerPhone(cleanMobile);
    if (saveAddressForFuture) {
      const next = saveCustomerAddress({
        label: "آدرس ارسال",
        fullName: guestForm.fullName.trim(),
        phone: cleanMobile,
        province: guestForm.province.trim(),
        city: guestForm.city.trim(),
        postalCode: cleanPostal,
        addressLine: guestForm.address.trim(),
        isDefault: true,
      });
      setSavedAddresses(next);
    }
    setCurrentStep(3);
  };

  const handleSubmitOrder = async () => {
    if (busyAction || !cart || items.length === 0) return;
    setBusyAction(true);
    setSubmitError(null);

    const cleanMobile = guestForm.mobile.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    const cleanPostal = guestForm.postalCode.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();

    try {
      const created = await checkout({
        cartId: cart.id,
        ...(appliedCoupon ? { couponCode: appliedCoupon } : {}),
        address: {
          fullName: guestForm.fullName.trim(),
          phone: cleanMobile,
          province: guestForm.province.trim(),
          city: guestForm.city.trim(),
          postalCode: cleanPostal,
          addressLine: guestForm.address.trim(),
        },
      });
      try {
        const recentRaw = localStorage.getItem("dermalight_recent_orders");
        const recent: string[] = recentRaw ? JSON.parse(recentRaw) : [];
        const updatedRecent = [created.id, ...recent.filter((id) => id !== created.id)].slice(0, 10);
        localStorage.setItem("dermalight_recent_orders", JSON.stringify(updatedRecent));
      } catch {
        // Non-fatal
      }
      await refresh().catch(() => {});
      router.push(`/orders/${encodeURIComponent(created.id)}`);
    } catch (cause) {
      setSubmitError(
        cause instanceof CartApiError
          ? cause.message
          : "خطای غیرمنتظره در ثبت سفارش. لطفاً اتصال API را بررسی کنید.",
      );
      setBusyAction(false);
    }
  };

  return (
    <div className="dv-container dv-commerce-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/cart">سبد خرید</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">تسویه‌حساب و ثبت سفارش</span>
      </nav>

      {/* Intro */}
      <section className="dv-page-intro">
        <span className="dv-section-kicker">SECURE CHECKOUT & SANDBOX PAY</span>
        <h1>تسویه‌حساب و ثبت سفارش</h1>
        <p>سبد خرید خود را مرور کنید، نشانی ارسال را ثبت نمایید و سفارش را مستقیم برای پرداخت آزمایشی (SANDBOX) صادر کنید.</p>
      </section>

      {/* Stepper */}
      <ol className="dv-checkout-stepper" aria-label="مراحل تسویه‌حساب">
        <li>
          <span data-step-marker="1" className={currentStep === 1 ? "is-current" : ""} aria-current={currentStep === 1 ? "step" : "false"}>
            <b>۱</b>
            <span>سبد خرید</span>
          </span>
        </li>
        <li>
          <span data-step-marker="2" className={currentStep === 2 ? "is-current" : ""} aria-current={currentStep === 2 ? "step" : "false"}>
            <b>۲</b>
            <span>اطلاعات ارسال</span>
          </span>
        </li>
        <li>
          <span data-step-marker="3" className={currentStep === 3 ? "is-current" : ""} aria-current={currentStep === 3 ? "step" : "false"}>
            <b>۳</b>
            <span>بازبینی و ثبت نهایی</span>
          </span>
        </li>
      </ol>

      {submitError && (
        <div
          role="alert"
          style={{
            marginBottom: 20,
            padding: "14px 18px",
            borderRadius: 14,
            background: "var(--dv-danger-bg, #FDF2F2)",
            border: "1px solid rgba(161, 43, 43, 0.35)",
            color: "var(--dv-danger, #A12B2B)",
            fontWeight: 700,
            fontSize: "0.88rem",
          }}
        >
          {submitError}
        </div>
      )}

      {/* Checkout Grid */}
      <div className="dv-checkout-grid">
        <div className="dv-checkout-main">
          {/* STEP 1: CART REVIEW */}
          {currentStep === 1 && (
            <section id="checkoutStep1" className="dv-checkout-step" aria-labelledby="checkoutStepHeading">
              <h2 id="checkoutStepHeading" tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", marginBottom: 14 }}>
                بررسی سبد خرید فعال
              </h2>

              {/* 2-stage milestone goal */}
              <section className="dv-shipping-goals" aria-labelledby="shippingGoalTitle">
                <div className="dv-shipping-goal-head">
                  <div>
                    <span className="dv-section-kicker">ORDER MILESTONES</span>
                    <h3 id="shippingGoalTitle">نوار هدف دومرحله‌ای سبد</h3>
                  </div>
                  <strong id="checkoutItemCount">{formatFaNumber(totalItemCount)} قلم</strong>
                </div>

                <div
                  className="dv-shipping-track"
                  role="progressbar"
                  aria-label="پیشرفت سبد تا هدیه مرحله دوم"
                  aria-valuenow={totalMinor}
                  aria-valuemin={0}
                  aria-valuemax={milestoneStage2}
                >
                  <span id="shippingGoalFill" style={{ width: `${progressPercent}%` }} />
                </div>

                <div className="dv-shipping-milestones">
                  <div id="shippingGoalOne">
                    <b>۲٬۵۰۰٬۰۰۰ ریال</b>
                    <span>ارسال اکسپرس رایگان</span>
                  </div>
                  <div id="shippingGoalTwo">
                    <b>۴٬۵۰۰٬۰۰۰ ریال</b>
                    <span>سمپل ۱۰ میل + جعبه مخملی</span>
                  </div>
                </div>

                <p id="shippingGoalMessage" className="dv-muted" aria-live="polite">
                  {shippingGoalMsg}
                </p>
              </section>

              {/* Cart Items List */}
              <div className="dv-checkout-section-head">
                <h3>اقلام سبد شما</h3>
                <Link href="/products">افزودن محصول بیشتر ←</Link>
              </div>

              <div id="checkoutCartItems" className="dv-checkout-items" aria-live="polite">
                {status === "loading" && items.length === 0 ? (
                  <p style={{ textAlign: "center", color: "var(--dv-muted, #705649)", padding: "24px 0" }}>
                    در حال بازیابی سبد خرید از سرور...
                  </p>
                ) : items.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "28px 18px",
                      borderRadius: 16,
                      background: "var(--dv-paper, #FAF7F3)",
                      border: "1.5px dashed var(--dv-sand, #D8C8BC)",
                    }}
                  >
                    <p style={{ color: "var(--dv-muted, #705649)", marginBottom: 14 }}>
                      سبد خرید شما در حال حاضر خالی است.
                    </p>
                    <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="dv-primary-btn"
                        disabled={busyAction}
                        onClick={() => void handleLoadStarterKit()}
                      >
                        {busyAction ? "در حال افزودن..." : "+ افزودن روتین پیشنهادی (پاک‌کننده + سرم)"}
                      </button>
                      <Link href="/products" className="dv-outline-btn">
                        انتخاب از کاتالوگ
                      </Link>
                    </div>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.variantId}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: 12,
                        padding: "16px 0",
                        borderBottom: "1px solid var(--dv-sand, #D8C8BC)",
                      }}
                    >
                      <div>
                        <strong style={{ display: "block", color: "var(--dv-navy, #172343)", fontSize: "0.96rem" }}>
                          {item.productNameFa}
                        </strong>
                        <span style={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>
                          {item.titleFa} • SKU: {item.sku}
                        </span>
                        <div style={{ marginTop: 6, fontSize: "0.9rem", color: "var(--dv-action, #7A4B60)", fontWeight: 700 }}>
                          {formatPrice(item.lineTotalMinor, item.currency)}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleQtyUpdate(item.variantId, item.quantity - 1)}
                            style={{ width: 38, height: 38, borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "var(--dv-paper, #FAF7F3)", color: "var(--dv-ink, #231A15)", fontWeight: 700, cursor: "pointer" }}
                            aria-label="کاهش تعداد"
                          >
                            −
                          </button>
                          <span style={{ fontWeight: 700, fontSize: "0.95rem", minWidth: 22, textAlign: "center" }}>
                            {formatFaNumber(item.quantity)}
                          </span>
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => void handleQtyUpdate(item.variantId, item.quantity + 1)}
                            style={{ width: 38, height: 38, borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "var(--dv-paper, #FAF7F3)", color: "var(--dv-ink, #231A15)", fontWeight: 700, cursor: "pointer" }}
                            aria-label="افزایش تعداد"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => void handleQtyUpdate(item.variantId, 0)}
                          style={{ fontSize: "0.8rem", color: "var(--dv-danger, #A12B2B)", cursor: "pointer", background: "none", border: "none", minHeight: 44 }}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Coupon Disclosure */}
              <details className="dv-coupon-disclosure" id="checkoutCouponDisclosure" style={{ marginTop: 20 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>کد تخفیف یا باشگاه مشتریان دارید؟</summary>
                <div className="dv-coupon-row" style={{ marginTop: 10 }}>
                  <label className="dv-sr-only" htmlFor="checkoutCouponInput">کد باشگاه مشتریان یا تخفیف</label>
                  <input
                    id="checkoutCouponInput"
                    type="text"
                    autoComplete="off"
                    placeholder="کد را وارد کنید (مثلاً DERMALIGHT10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    aria-describedby="checkoutCouponStatus"
                  />
                  <button type="button" className="dv-soft-btn" id="applyCheckoutCoupon" onClick={handleApplyCoupon}>
                    اعمال کد
                  </button>
                </div>
                <p id="checkoutCouponStatus" className="dv-muted" role="status" aria-live="polite" style={{ marginTop: 6, fontSize: "0.82rem" }}>
                  {couponStatus}
                </p>
                {appliedCoupon && (
                  <button type="button" className="dv-text-btn" id="removeCheckoutCoupon" onClick={handleRemoveCoupon} style={{ marginTop: 4 }}>
                    حذف کد انتخاب‌شده
                  </button>
                )}
              </details>

              <button
                type="button"
                className="dv-primary-btn dv-wide-cta"
                id="checkoutToDetails"
                onClick={() => setCurrentStep(2)}
                disabled={items.length === 0 || busyAction}
                style={{ width: "100%", marginTop: 24 }}
              >
                ادامه به اطلاعات ارسال ←
              </button>
            </section>
          )}

          {/* STEP 2: SHIPPING DETAILS */}
          {currentStep === 2 && (
            <section id="checkoutStep2" className="dv-checkout-step" aria-labelledby="checkoutStepHeading">
              <h2 id="checkoutStepHeading" tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", marginBottom: 14 }}>
                اطلاعات ارسال سفارش
              </h2>

              {savedAddresses.length > 0 && (
                <div style={{ marginBottom: 18, padding: 14, borderRadius: 14, background: "var(--dv-surface, #EFE5DE)", border: "1px solid var(--dv-sand, #D8C8BC)" }}>
                  <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--dv-navy, #172343)", marginBottom: 8 }}>
                    انتخاب از آدرس‌های ذخیره‌شده پروفایل:
                  </span>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {savedAddresses.map((addr) => (
                      <button
                        key={addr.id}
                        type="button"
                        className="dv-outline-btn"
                        style={{ minHeight: 38, padding: "5px 12px", fontSize: "0.78rem" }}
                        onClick={() =>
                          setGuestForm((prev) => ({
                            ...prev,
                            fullName: addr.fullName,
                            mobile: addr.phone,
                            province: addr.province,
                            city: addr.city,
                            postalCode: addr.postalCode,
                            address: addr.addressLine,
                          }))
                        }
                      >
                        {addr.label}: {addr.city} — {addr.fullName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form id="guestCheckoutForm" onSubmit={handleGuestSubmit} noValidate>
                <div className="dv-form-grid">
                  <div className="dv-field dv-field-span">
                    <label htmlFor="fullName">
                      نام و نام خانوادگی گیرنده <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      minLength={2}
                      value={guestForm.fullName}
                      onChange={(e) => setGuestForm({ ...guestForm, fullName: e.target.value })}
                      aria-describedby="fullNameError"
                    />
                    {guestErrors.fullName && <small className="dv-field-error" id="fullNameError">{guestErrors.fullName}</small>}
                  </div>

                  <div className="dv-field dv-field-span">
                    <label htmlFor="mobile">
                      شماره همراه <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="mobile"
                      name="mobile"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="۰۹۱۲۱۲۳۴۵۶۷"
                      required
                      value={guestForm.mobile}
                      onChange={(e) => setGuestForm({ ...guestForm, mobile: e.target.value })}
                      aria-describedby="mobileHelp mobileError"
                    />
                    <small id="mobileHelp" className="dv-field-help">برای اتصال سفارش به پنل کاربری و پیگیری پیامکی مرسوله</small>
                    {guestErrors.mobile && <small className="dv-field-error" id="mobileError">{guestErrors.mobile}</small>}
                  </div>

                  <div className="dv-field">
                    <label htmlFor="province">
                      استان <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="province"
                      name="province"
                      type="text"
                      autoComplete="address-level1"
                      required
                      value={guestForm.province}
                      onChange={(e) => setGuestForm({ ...guestForm, province: e.target.value })}
                      aria-describedby="provinceError"
                    />
                    {guestErrors.province && <small className="dv-field-error" id="provinceError">{guestErrors.province}</small>}
                  </div>

                  <div className="dv-field">
                    <label htmlFor="city">
                      شهر <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      autoComplete="address-level2"
                      required
                      value={guestForm.city}
                      onChange={(e) => setGuestForm({ ...guestForm, city: e.target.value })}
                      aria-describedby="cityError"
                    />
                    {guestErrors.city && <small className="dv-field-error" id="cityError">{guestErrors.city}</small>}
                  </div>

                  <div className="dv-field dv-field-span">
                    <label htmlFor="postalCode">
                      کد پستی ۱۰ رقمی <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="postalCode"
                      name="postalCode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={12}
                      placeholder="۱۹۶۶۷۳۴۵۱۱"
                      required
                      value={guestForm.postalCode}
                      onChange={(e) => setGuestForm({ ...guestForm, postalCode: e.target.value })}
                      aria-describedby="postalCodeError"
                    />
                    {guestErrors.postalCode && <small className="dv-field-error" id="postalCodeError">{guestErrors.postalCode}</small>}
                  </div>

                  <div className="dv-field dv-field-span">
                    <label htmlFor="address">
                      نشانی کامل پستی <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      autoComplete="street-address"
                      minLength={5}
                      required
                      value={guestForm.address}
                      onChange={(e) => setGuestForm({ ...guestForm, address: e.target.value })}
                      aria-describedby="addressError"
                    />
                    {guestErrors.address && <small className="dv-field-error" id="addressError">{guestErrors.address}</small>}
                  </div>
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, fontSize: "0.84rem", color: "var(--dv-ink-soft, #584A3E)", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    aria-label="ذخیره این نشانی در دفترچه آدرس‌های پنل کاربری من"
                    checked={saveAddressForFuture}
                    onChange={(e) => setSaveAddressForFuture(e.target.checked)}
                    style={{ width: 16, height: 16, accentColor: "var(--dv-action, #7A4B60)" }}
                  />
                  ذخیره این نشانی در دفترچه آدرس‌های پنل کاربری من
                </label>

                <div className="dv-checkout-actions" style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button type="button" className="dv-outline-btn" id="backToCart" onClick={() => setCurrentStep(1)}>
                    بازگشت به سبد
                  </button>
                  <button type="submit" className="dv-primary-btn">
                    ادامه به بازبینی نهایی
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* STEP 3: REVIEW & LIVE ORDER CREATION */}
          {currentStep === 3 && (
            <section id="checkoutStep3" className="dv-checkout-step" aria-labelledby="checkoutStepHeading">
              <h2 id="checkoutStepHeading" tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", marginBottom: 14 }}>
                بازبینی نهایی و صدور سفارش
              </h2>

              <div className="dv-review-card" style={{ padding: "20px 22px", backgroundColor: "var(--dv-paper, #FAF7F3)", borderRadius: 18, border: "1px solid var(--dv-sand, #D8C8BC)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))", marginBottom: 16 }}>
                <h3 style={{ fontSize: "1rem", color: "var(--dv-navy, #172343)", marginBottom: 12 }}>اقلام سفارش</h3>
                <div id="checkoutReviewItems" className="dv-review-lines">
                  {items.map((item) => (
                    <div key={item.variantId} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: "0.88rem" }}>
                      <span>{item.productNameFa} × {formatFaNumber(item.quantity)}</span>
                      <strong style={{ color: "var(--dv-action, #7A4B60)" }}>{formatPrice(item.lineTotalMinor, item.currency)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dv-review-card" style={{ padding: "20px 22px", backgroundColor: "var(--dv-paper, #FAF7F3)", borderRadius: 18, border: "1px solid var(--dv-sand, #D8C8BC)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))", marginBottom: 16 }}>
                <h3 style={{ fontSize: "1rem", color: "var(--dv-navy, #172343)", marginBottom: 8 }}>مشخصات گیرنده</h3>
                <div id="checkoutReviewCustomer" className="dv-review-customer" style={{ fontSize: "0.88rem", lineHeight: 1.8, color: "var(--dv-ink-soft, #584A3E)" }}>
                  <div><strong>گیرنده:</strong> {guestForm.fullName} (<span dir="ltr">{guestForm.mobile}</span>)</div>
                  <div><strong>مقصد:</strong> {guestForm.province}، {guestForm.city}، {guestForm.address}</div>
                  <div><strong>کد پستی:</strong> <span dir="ltr">{guestForm.postalCode}</span></div>
                </div>
              </div>

              <div className="dv-payment-offline" style={{ marginTop: 18 }}>
                <strong>درگاه پرداخت آزمایشی (SANDBOX Gateway)</strong>
                <p>با زدن دکمه زیر، سفارش در پایگاه‌داده ثبت شده و مستقیماً به صفحه‌ی فاکتور و پرداخت آزمایشی (/orders/[id]) منتقل می‌شوید.</p>
              </div>

              <div className="dv-checkout-actions" style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
                <button type="button" className="dv-outline-btn" id="backToDetails" disabled={busyAction} onClick={() => setCurrentStep(2)}>
                  ویرایش نشانی
                </button>
                <button type="button" className="dv-outline-btn" id="editCartFromReview" disabled={busyAction} onClick={() => setCurrentStep(1)}>
                  ویرایش سبد
                </button>
                <button
                  type="button"
                  className="dv-primary-btn"
                  id="checkoutCreateOrderBtn"
                  disabled={busyAction || items.length === 0}
                  onClick={() => void handleSubmitOrder()}
                  style={{ minHeight: 46, paddingInline: 24 }}
                >
                  {busyAction ? "در حال ثبت سفارش در سرور..." : "ثبت نهایی سفارش و انتقال به پرداخت SANDBOX ←"}
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Aside Summary */}
        <aside className="dv-checkout-aside" aria-label="خلاصه مبلغ">
          <div className="dv-checkout-summary">
            <h3>خلاصه مالی سفارش</h3>
            <div>
              <span>جمع اقلام</span>
              <strong id="checkoutSubtotal">{formatPrice(totalMinor, currency)}</strong>
            </div>
            {serverDiscountMinor > 0 && (
              <div>
                <span>تخفیف سرور ({appliedCoupon})</span>
                <strong style={{ color: "#166534" }}>−{formatPrice(serverDiscountMinor, currency)}</strong>
              </div>
            )}
            <div>
              <span>هزینه ارسال</span>
              <strong id="checkoutShipping">
                {serverShippingMinor !== null
                  ? serverShippingMinor === 0
                    ? "رایگان"
                    : formatPrice(serverShippingMinor, currency)
                  : totalMinor >= milestoneStage1
                    ? "رایگان"
                    : "۵۵۰٬۰۰۰ ریال"}
              </strong>
            </div>
            <div>
              <span>کد باشگاه</span>
              <strong id="checkoutCoupon">{appliedCoupon ? appliedCoupon : "بدون کد"}</strong>
            </div>
            <div className="is-total">
              <span>مبلغ قابل تایید</span>
              <strong id="checkoutTotal">
                {formatPrice(
                  Math.max(0, totalMinor - serverDiscountMinor) + (serverShippingMinor ?? 0),
                  currency,
                )}
              </strong>
            </div>
            <small>مبالغ مستقیماً از قیمت‌گذاری سرور (Catalog API) محاسبه شده‌اند.</small>
          </div>
          <div className="dv-preview-note" style={{ marginTop: 16 }}>
            <Link href="/account" style={{ color: "var(--dv-action, #7A4B60)", fontWeight: 700, textDecoration: "none" }}>
              مشاهده سفارش‌های قبلی در پنل کاربری ←
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
