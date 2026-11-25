"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../../components/cart/CartProvider";
import { formatFaNumber, formatPriceMinor } from "../../lib/format";

interface CartItemData {
  id: string;
  name: string;
  priceMinor: number;
  qty: number;
  volume: string;
}

const DEFAULT_SAMPLE_ITEMS: CartItemData[] = [
  {
    id: "elixir-gold",
    name: "اکسیر جوانساز سلولی",
    priceMinor: 2_850_000,
    qty: 1,
    volume: "۵۰ میلی‌لیتر",
  },
  {
    id: "caviar-cream",
    name: "کرم مغذی بازسازنده خاویار",
    priceMinor: 2_390_000,
    qty: 1,
    volume: "۵۰ گرم",
  },
];

export default function CheckoutPage() {
  const { cart } = useCart();
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Cart items in checkout state (fallback to sample if cart is empty for preview)
  const [checkoutItems, setCheckoutItems] = useState<CartItemData[]>(DEFAULT_SAMPLE_ITEMS);
  const [savedForLater, setSavedForLater] = useState<CartItemData[]>([]);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponStatus, setCouponStatus] = useState("کدی انتخاب نشده است.");

  // Guest details state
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

  // Sync with CartProvider items if available
  useEffect(() => {
    if (cart && cart.items && cart.items.length > 0) {
      const mapped = cart.items.map((it) => ({
        id: it.variantId,
        name: it.productNameFa || it.titleFa || "محصول درمالایت",
        priceMinor: it.unitPriceMinor || 2_500_000,
        qty: it.quantity || 1,
        volume: "۵۰ میلی‌لیتر",
      }));
      setCheckoutItems(mapped);
    }
  }, [cart]);

  // Load coupon from localStorage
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
  }, []);

  const totalMinor = checkoutItems.reduce((sum, it) => sum + it.priceMinor * it.qty, 0);
  const totalItemCount = checkoutItems.reduce((sum, it) => sum + it.qty, 0);

  // 2-stage milestone: Stage 1 = 2,500,000 IRR, Stage 2 = 4,500,000 IRR
  const milestoneStage1 = 2_500_000;
  const milestoneStage2 = 4_500_000;
  const progressPercent = Math.min(100, Math.round((totalMinor / milestoneStage2) * 100));

  let shippingGoalMsg = "";
  if (totalMinor < milestoneStage1) {
    shippingGoalMsg = `با افزودن ${formatPriceMinor(milestoneStage1 - totalMinor)} دیگر به سبد، ارسال اکسپرس برای شما رایگان خواهد شد.`;
  } else if (totalMinor < milestoneStage2) {
    shippingGoalMsg = `تبریک! ارسال اکسپرس رایگان فعال شد. با ${formatPriceMinor(milestoneStage2 - totalMinor)} دیگر، بسته هدیه سمپل ۱۰ میل دریافت کنید.`;
  } else {
    shippingGoalMsg = "تبریک! سبد شما به بالاترین سقف رسیده است: ارسال رایگان و هدیه ویژه سمپل ۱۰ میل برای شما فعال گردید.";
  }

  const handleQtyChange = (id: string, delta: number) => {
    setCheckoutItems((prev) =>
      prev
        .map((it) => {
          if (it.id === id) {
            const newQty = Math.max(1, it.qty + delta);
            return { ...it, qty: newQty };
          }
          return it;
        })
        .filter((it) => it.qty > 0)
    );
  };

  const handleSaveForLater = (item: CartItemData) => {
    setCheckoutItems((prev) => prev.filter((it) => it.id !== item.id));
    setSavedForLater((prev) => [...prev, item]);
  };

  const handleMoveBackToCart = (item: CartItemData) => {
    setSavedForLater((prev) => prev.filter((it) => it.id !== item.id));
    setCheckoutItems((prev) => [...prev, item]);
  };

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === "DERMAVIA10" || code === "GOLDVIP15") {
      setAppliedCoupon(code);
      setCouponStatus(`کد ${code} با موفقیت تایید شد. (در این پیش‌نمایش اثر مالی نمونه است)`);
      try {
        localStorage.setItem("dermavia_v6_selected_coupon", code);
      } catch {
        // Ignore
      }
    } else {
      setCouponStatus("کد واردشده معتبر نیست. کدهای شناخته‌شده نمونه: DERMAVIA10 و GOLDVIP15");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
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

    if (!guestForm.fullName.trim() || guestForm.fullName.trim().length < 3) {
      errors.fullName = "نام و نام خانوادگی باید حداقل ۳ نویسه باشد.";
    }

    const cleanMobile = guestForm.mobile.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^09\d{9}$/.test(cleanMobile)) {
      errors.mobile = "شماره همراه باید ۱۱ رقم بوده و با ۰۹ آغاز شود.";
    }

    if (!guestForm.province.trim()) {
      errors.province = "لطفاً استان را وارد کنید.";
    }

    if (!guestForm.city.trim()) {
      errors.city = "لطفاً شهر را وارد کنید.";
    }

    const cleanPostal = guestForm.postalCode.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
    if (!/^\d{10}$/.test(cleanPostal)) {
      errors.postalCode = "کد پستی باید دقیقاً ۱۰ رقم باشد.";
    }

    if (!guestForm.address.trim() || guestForm.address.trim().length < 10) {
      errors.address = "نشانی کامل پستی باید حداقل ۱۰ نویسه باشد.";
    }

    if (Object.keys(errors).length > 0) {
      setGuestErrors(errors);
      return;
    }

    setGuestErrors({});
    setCurrentStep(3);
  };

  return (
    <div className="dv-container dv-commerce-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">تسویه‌حساب</span>
      </nav>

      {/* Intro */}
      <section className="dv-page-intro">
        <span className="dv-section-kicker">SECURE CHECKOUT FLOW</span>
        <h1>تسویه‌حساب مهمان</h1>
        <p>بدون نیاز به ساخت حساب کاربری. این نسخه مسیر و اعتبارسنجی را پیش‌نمایش می‌دهد؛ هیچ سفارش یا پرداختی ثبت نمی‌شود.</p>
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
            <span>بازبینی</span>
          </span>
        </li>
      </ol>

      {/* Checkout Grid */}
      <div className="dv-checkout-grid">
        <div className="dv-checkout-main">
          {/* STEP 1: CART REVIEW */}
          {currentStep === 1 && (
            <section id="checkoutStep1" className="dv-checkout-step" aria-labelledby="checkoutStepHeading">
              <h2 id="checkoutStepHeading" tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", marginBottom: 14 }}>
                بررسی سبد خرید
              </h2>
              <div className="dv-preview-note">
                قیمت‌ها از داده‌های نمونه خوانده می‌شوند. هزینه ارسال، موجودی، مالیات یا تخفیف در این نسخه به‌صورت مالی محاسبه نمی‌شود.
              </div>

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
                    <b>۲٬۵۰۰٬۰۰۰ تومان</b>
                    <span>ارسال اکسپرس رایگان*</span>
                  </div>
                  <div id="shippingGoalTwo">
                    <b>۴٬۵۰۰٬۰۰۰ تومان</b>
                    <span>سمپل ۱۰ میل + جعبه مخملی*</span>
                  </div>
                </div>

                <p id="shippingGoalMessage" className="dv-muted" aria-live="polite">
                  {shippingGoalMsg}
                </p>
                <small>* مزایا مطابق طرح v6.0 هستند و پیش از انتشار باید با سیاست فروش، موجودی و مناطق ارسال تأیید شوند.</small>
              </section>

              {/* Cart Items List */}
              <div className="dv-checkout-section-head">
                <h3>اقلام سبد شما</h3>
                <Link href="/products">بازگشت به محصولات</Link>
              </div>

              <div id="checkoutCartItems" className="dv-checkout-items" aria-live="polite">
                {checkoutItems.length === 0 ? (
                  <p style={{ textAlign: "center", color: "var(--dv-muted, #705649)", padding: "20px 0" }}>سبد خرید شما خالی است.</p>
                ) : (
                  checkoutItems.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "16px 0",
                        borderBottom: "1px solid var(--dv-sand, #D8C8BC)",
                      }}
                    >
                      <div>
                        <strong style={{ display: "block", color: "var(--dv-navy, #172343)", fontSize: "0.96rem" }}>{item.name}</strong>
                        <span style={{ fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>{item.volume}</span>
                        <div style={{ marginTop: 6, fontSize: "0.9rem", color: "var(--dv-action, #7A4B60)", fontWeight: 700 }}>
                          {formatPriceMinor(item.priceMinor)}
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.id, -1)}
                            style={{ width: 38, height: 38, borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "var(--dv-paper, #FAF7F3)", color: "var(--dv-ink, #231A15)", fontWeight: 700, cursor: "pointer" }}
                            aria-label="کاهش تعداد"
                          >
                            -
                          </button>
                          <span style={{ fontWeight: 700, fontSize: "0.95rem", minWidth: 20, textAlign: "center" }}>{formatFaNumber(item.qty)}</span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.id, 1)}
                            style={{ width: 38, height: 38, borderRadius: 10, border: "1px solid var(--dv-sand, #D8C8BC)", background: "var(--dv-paper, #FAF7F3)", color: "var(--dv-ink, #231A15)", fontWeight: 700, cursor: "pointer" }}
                            aria-label="افزایش تعداد"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="dv-text-btn"
                          onClick={() => handleSaveForLater(item)}
                          style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", cursor: "pointer", background: "none", border: "none", minHeight: 44 }}
                        >
                          ذخیره برای بعد
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Saved For Later Section */}
              {savedForLater.length > 0 && (
                <section className="dv-saved-later" style={{ marginTop: 24 }}>
                  <div className="dv-checkout-section-head">
                    <h3>ذخیره برای بعد</h3>
                    <span className="dv-muted">محصولات منتقل‌شده از سبد</span>
                  </div>
                  <div id="savedForLaterItems" className="dv-checkout-items">
                    {savedForLater.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "12px 0",
                          borderBottom: "1px dashed var(--dv-sand, #D8C8BC)",
                        }}
                      >
                        <div>
                          <strong style={{ color: "var(--dv-navy, #172343)" }}>{item.name}</strong>
                          <span style={{ display: "block", fontSize: "0.82rem", color: "var(--dv-muted, #705649)" }}>{formatPriceMinor(item.priceMinor)}</span>
                        </div>
                        <button
                          type="button"
                          className="dv-soft-btn"
                          onClick={() => handleMoveBackToCart(item)}
                        >
                          انتقال به سبد خرید
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Coupon Disclosure */}
              <details className="dv-coupon-disclosure" id="checkoutCouponDisclosure" style={{ marginTop: 20 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--dv-navy, #172343)" }}>کد تخفیف دارید؟</summary>
                <div className="dv-coupon-row" style={{ marginTop: 10 }}>
                  <label className="dv-sr-only" htmlFor="checkoutCouponInput">کد باشگاه مشتریان یا تخفیف</label>
                  <input
                    id="checkoutCouponInput"
                    type="text"
                    autoComplete="off"
                    placeholder="کد را وارد کنید (مثلاً DERMAVIA10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    aria-describedby="checkoutCouponStatus"
                  />
                  <button type="button" className="dv-soft-btn" id="applyCheckoutCoupon" onClick={handleApplyCoupon}>
                    بررسی کد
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
                <p className="dv-coupon-note" style={{ fontSize: "0.78rem", color: "var(--dv-muted, #705649)", marginTop: 8 }}>
                  کدهای شناخته‌شده نمونه: DERMAVIA10 و GOLDVIP15. درصد، شرایط و اثر مالی تخفیف هنوز در منبع قیمت‌گذاری تعریف نشده‌اند؛ بنابراین جمع مبلغ تغییر نمی‌کند.
                </p>
              </details>

              <button
                type="button"
                className="dv-primary-btn dv-wide-cta"
                id="checkoutToDetails"
                onClick={() => setCurrentStep(2)}
                disabled={checkoutItems.length === 0}
                style={{ width: "100%", marginTop: 24 }}
              >
                ادامه به اطلاعات ارسال
              </button>
            </section>
          )}

          {/* STEP 2: GUEST SHIPPING DETAILS */}
          {currentStep === 2 && (
            <section id="checkoutStep2" className="dv-checkout-step" aria-labelledby="checkoutStepHeading">
              <h2 id="checkoutStepHeading" tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", marginBottom: 14 }}>
                اطلاعات ارسال سفارش
              </h2>
              <div className="dv-preview-note">
                <strong>تسویه مهمان:</strong> برای ادامه نیازی به ثبت‌نام نیست. اطلاعات زیر فقط در حافظه همین صفحه نگهداری می‌شود و به سرور ارسال یا در localStorage ذخیره نمی‌شود.
              </div>

              <form id="guestCheckoutForm" onSubmit={handleGuestSubmit} noValidate>
                <div className="dv-form-grid">
                  <div className="dv-field dv-field-span">
                    <label htmlFor="fullName">
                      نام و نام خانوادگی <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      minLength={3}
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
                    <small id="mobileHelp" className="dv-field-help">فقط جهت هماهنگی پیک و ارسال کد پیگیری</small>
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
                      placeholder="مثلاً ۱۹۶۶۷۳۴۵۱۱"
                      required
                      value={guestForm.postalCode}
                      onChange={(e) => setGuestForm({ ...guestForm, postalCode: e.target.value })}
                      aria-describedby="postalCodeError"
                    />
                    {guestErrors.postalCode && <small className="dv-field-error" id="postalCodeError">{guestErrors.postalCode}</small>}
                  </div>

                  <div className="dv-field dv-field-span">
                    <label htmlFor="address">
                      نشانی کامل <span aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      autoComplete="street-address"
                      minLength={10}
                      required
                      value={guestForm.address}
                      onChange={(e) => setGuestForm({ ...guestForm, address: e.target.value })}
                      aria-describedby="addressError"
                    />
                    {guestErrors.address && <small className="dv-field-error" id="addressError">{guestErrors.address}</small>}
                  </div>
                </div>

                <details className="dv-gift-note" style={{ marginTop: 16 }}>
                  <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--dv-navy, #172343)" }}>یادداشت هدیه (اختیاری)</summary>
                  <div className="dv-field" style={{ marginTop: 10 }}>
                    <label htmlFor="giftNote">پیام روی کارت هدیه</label>
                    <textarea
                      id="giftNote"
                      name="giftNote"
                      rows={3}
                      maxLength={240}
                      placeholder="متن دلخواه شما برای گیرنده هدیه"
                      value={guestForm.giftNote}
                      onChange={(e) => setGuestForm({ ...guestForm, giftNote: e.target.value })}
                    />
                    <small className="dv-field-help">حداکثر ۲۴۰ نویسه؛ این متن در این پیش‌نمایش ذخیره یا ارسال نمی‌شود.</small>
                  </div>
                </details>

                <div className="dv-return-policy-note" style={{ marginTop: 20 }}>
                  <strong>مرجوعی ۱۴ روزه در طرح تجربه خرید:</strong> نمایش سیاست اجرایی منوط به تأیید حقوقی، شرایط محصول و فرایند عملیاتی برند است؛ این متن فعلاً تعهد فعال فروشگاه نیست.
                </div>

                <div className="dv-checkout-actions" style={{ display: "flex", gap: 12, marginTop: 24 }}>
                  <button type="button" className="dv-outline-btn" id="backToCart" onClick={() => setCurrentStep(1)}>
                    بازگشت به سبد
                  </button>
                  <button type="submit" className="dv-primary-btn">
                    ادامه به بازبینی
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* STEP 3: REVIEW & OFFLINE PAYMENT NOTICE */}
          {currentStep === 3 && (
            <section id="checkoutStep3" className="dv-checkout-step" aria-labelledby="checkoutStepHeading">
              <h2 id="checkoutStepHeading" tabIndex={-1} style={{ fontSize: "1.25rem", color: "var(--dv-navy, #172343)", marginBottom: 14 }}>
                بازبینی نهایی سفارش
              </h2>
              <div className="dv-preview-note">
                بازبینی نهایی پیش از پرداخت. اطلاعات تماس و نشانی فقط تا زمان بسته‌بودن این صفحه در حافظه موقت هستند.
              </div>

              <div className="dv-review-card" style={{ padding: "20px 22px", backgroundColor: "var(--dv-paper, #FAF7F3)", borderRadius: 18, border: "1px solid var(--dv-sand, #D8C8BC)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))", marginBottom: 16 }}>
                <h3 style={{ fontSize: "1rem", color: "var(--dv-navy, #172343)", marginBottom: 12 }}>اقلام سفارش</h3>
                <div id="checkoutReviewItems" className="dv-review-lines">
                  {checkoutItems.map((item) => (
                    <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: "0.88rem" }}>
                      <span>{item.name} × {formatFaNumber(item.qty)}</span>
                      <strong style={{ color: "var(--dv-action, #7A4B60)" }}>{formatPriceMinor(item.priceMinor * item.qty)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dv-review-card" style={{ padding: "20px 22px", backgroundColor: "var(--dv-paper, #FAF7F3)", borderRadius: 18, border: "1px solid var(--dv-sand, #D8C8BC)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(35, 26, 21, 0.04))", marginBottom: 16 }}>
                <h3 style={{ fontSize: "1rem", color: "var(--dv-navy, #172343)", marginBottom: 8 }}>اطلاعات ارسال</h3>
                <div id="checkoutReviewCustomer" className="dv-review-customer" style={{ fontSize: "0.88rem", lineHeight: 1.8, color: "var(--dv-ink-soft, #584A3E)" }}>
                  <div><strong>گیرنده:</strong> {guestForm.fullName} ({guestForm.mobile})</div>
                  <div><strong>مقصد:</strong> {guestForm.province}، {guestForm.city}، {guestForm.address}</div>
                  <div><strong>کد پستی:</strong> {guestForm.postalCode}</div>
                  {guestForm.giftNote && <div><strong>پیام هدیه:</strong> {guestForm.giftNote}</div>}
                </div>
              </div>

              <div className="dv-return-policy-note">
                <strong>هزینه نهایی:</strong> جمع زیر بر اساس قیمت‌های نمونه است. ارسال، تخفیف و هرگونه هزینه دیگر تا اتصال سیستم‌های رسمی محاسبه نشده‌اند.
              </div>

              <div className="dv-checkout-summary compact" style={{ marginTop: 14 }}>
                <div>
                  <span>جمع اقلام نمونه</span>
                  <strong id="checkoutReviewSubtotal">{formatPriceMinor(totalMinor)}</strong>
                </div>
                <div>
                  <span>ارسال</span>
                  <strong id="checkoutReviewShipping">{totalMinor >= milestoneStage1 ? "رایگان (طرح تشویقی)" : "۵۵٬۰۰۰ تومان"}</strong>
                </div>
                <div>
                  <span>کد باشگاه</span>
                  <strong id="checkoutReviewCoupon">{appliedCoupon ? appliedCoupon : "بدون کد"}</strong>
                </div>
                <div className="is-total">
                  <span>جمع نمونه</span>
                  <strong id="checkoutReviewTotal">{formatPriceMinor(totalMinor)}</strong>
                </div>
              </div>

              <div className="dv-payment-offline" style={{ marginTop: 20 }}>
                <strong>درگاه پرداخت هنوز متصل نیست</strong>
                <p>برای جلوگیری از ثبت سفارش یا پرداخت غیرواقعی، پرداخت در این نسخه پیش‌نمایش غیرفعال است.</p>
              </div>

              <div className="dv-checkout-actions" style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
                <button type="button" className="dv-outline-btn" id="backToDetails" onClick={() => setCurrentStep(2)}>
                  ویرایش اطلاعات
                </button>
                <button type="button" className="dv-outline-btn" id="editCartFromReview" onClick={() => setCurrentStep(1)}>
                  ویرایش سبد
                </button>
                <button type="button" className="dv-primary-btn" id="checkoutPaymentPreview" disabled aria-disabled="true" style={{ opacity: 0.65, cursor: "not-allowed" }}>
                  پرداخت آنلاین (پیش‌نمایش غیرفعال)
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Aside Summary */}
        <aside className="dv-checkout-aside" aria-label="خلاصه مبلغ">
          <div className="dv-checkout-summary">
            <h3>خلاصه سبد</h3>
            <div>
              <span>جمع اقلام نمونه</span>
              <strong id="checkoutSubtotal">{formatPriceMinor(totalMinor)}</strong>
            </div>
            <div>
              <span>هزینه ارسال</span>
              <strong id="checkoutShipping">{totalMinor >= milestoneStage1 ? "رایگان" : "۵۵٬۰۰۰ تومان"}</strong>
            </div>
            <div>
              <span>کد باشگاه</span>
              <strong id="checkoutCoupon">{appliedCoupon ? appliedCoupon : "بدون کد"}</strong>
            </div>
            <div className="is-total">
              <span>جمع نمونه</span>
              <strong id="checkoutTotal">{formatPriceMinor(totalMinor)}</strong>
            </div>
            <small>قیمت نمونه است؛ قیمت نهایی باید از سرور فروش تأیید شود.</small>
          </div>
          <div className="dv-preview-note" style={{ marginTop: 16 }}>
            برای پیشنهاد عضویت، پرداخت موفق لازم است. خرید مهمان در این مسیر به ساخت حساب وابسته نشده است.
          </div>
        </aside>
      </div>
    </div>
  );
}
