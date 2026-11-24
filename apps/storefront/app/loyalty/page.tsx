"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatFaNumber } from "../../lib/format";

export default function LoyaltyPage() {
  const [points] = useState(450);
  const [selectedCoupon, setSelectedCoupon] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Sync coupon with localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem("dermavia_v6_selected_coupon");
      if (saved) setSelectedCoupon(saved);
    } catch {
      // Ignore in restricted environments
    }
  }, []);

  const handleSelectCoupon = (code: string) => {
    const nextCode = selectedCoupon === code ? null : code;
    setSelectedCoupon(nextCode);
    try {
      if (nextCode) {
        localStorage.setItem("dermavia_v6_selected_coupon", nextCode);
      } else {
        localStorage.removeItem("dermavia_v6_selected_coupon");
      }
    } catch {
      // Ignore
    }
  };

  const handleCopyCoupon = () => {
    if (!selectedCoupon) return;
    navigator.clipboard?.writeText(selectedCoupon).then(() => {
      setCopyFeedback("کد با موفقیت کپی شد!");
      setTimeout(() => setCopyFeedback(null), 2500);
    });
  };

  const handleClearCoupon = () => {
    setSelectedCoupon(null);
    try {
      localStorage.removeItem("dermavia_v6_selected_coupon");
    } catch {
      // Ignore
    }
  };

  // Determine current tier based on points
  const currentTier = points >= 2000 ? "اثیری VIP" : points >= 1000 ? "طلایی" : "مروارید";
  const nextTierPoints = points >= 2000 ? 2000 : points >= 1000 ? 2000 : 1000;
  const progressPercent = Math.min(100, Math.round((points / nextTierPoints) * 100));

  return (
    <div className="dv-container dv-commerce-page" style={{ paddingTop: "clamp(24px, 4vw, 40px)", paddingBottom: 64 }}>
      {/* Breadcrumb */}
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">باشگاه مشتریان</span>
      </nav>

      {/* Intro */}
      <section className="dv-page-intro">
        <span className="dv-section-kicker">THE ETHEREAL CLUB</span>
        <h1>باشگاه مشتریان اثیری درماویا</h1>
        <p>
          ساختار سطح‌بندی و کدهای باشگاه بر اساس طرح v6.0 نمایش داده می‌شوند. امتیاز فقط پس از رویداد معتبر و تأییدشده باید به حساب افزوده شود.
        </p>
      </section>

      {/* Loyalty Hero */}
      <section className="dv-loyalty-hero" aria-labelledby="loyaltyWelcome">
        <div className="dv-loyalty-hero-copy">
          <span className="dv-loyalty-eyebrow">DERMAVIA MEMBERSHIP</span>
          <h2 id="loyaltyWelcome">هر تجربه خرید، یک گام در مسیر عضویت اختصاصی</h2>
          <p>
            در این نسخه امتیاز ساختگی یا خرید آزمایشی به حساب شما اضافه نمی‌شود. مانده امتیاز از ذخیره معتبر مرورگر خوانده می‌شود.
          </p>
          <Link className="dv-primary-btn" href="/products">
            مشاهده مجموعه محصولات
          </Link>
        </div>

        {/* Member Card */}
        <div className="dv-member-card">
          <div className="dv-member-card-top">
            <span>DERMAVIA ETHEREAL</span>
            <span aria-hidden="true">✧</span>
          </div>
          <div className="dv-member-label">امتیاز ثبت‌شده</div>
          <strong id="loyaltyPoints">{formatFaNumber(points)}</strong>
          <div className="dv-member-tier">
            <span>سطح فعلی</span>
            <b id="loyaltyTierName">{currentTier}</b>
          </div>
          <div className="dv-loyalty-progress">
            <span id="loyaltyProgressFill" style={{ width: `${progressPercent}%` }} />
          </div>
          <small id="loyaltyNextText">
            {points >= 2000 ? "شما در بالاترین سطح عضویت قرار دارید" : `${formatFaNumber(nextTierPoints - points)} امتیاز تا سطح بعدی`}
          </small>
        </div>
      </section>

      {/* 3 Tiers Grid */}
      <section className="dv-loyalty-section">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">MEMBERSHIP TIERS</span>
            <h2>سه سطح عضویت</h2>
          </div>
          <p>آستانه‌ها از سند معماری v6.0 آمده‌اند؛ مزایای مالی هر سطح نیازمند سیاست کسب‌وکار مصوب است.</p>
        </div>
        <div className="dv-tier-grid">
          <article className="dv-tier-card tier-pearl">
            <span className="dv-tier-gem">✧</span>
            <h3>مروارید</h3>
            <strong>کمتر از ۱٬۰۰۰ امتیاز</strong>
            <p>سطح آغازین باشگاه و نقطه ورود به برنامه وفاداری.</p>
          </article>
          <article className="dv-tier-card tier-gold">
            <span className="dv-tier-gem">✦</span>
            <h3>طلایی</h3>
            <strong>۱٬۰۰۰ تا ۱٬۹۹۹ امتیاز</strong>
            <p>سطح میانی عضویت؛ مزایای نهایی در انتظار تعریف رسمی.</p>
          </article>
          <article className="dv-tier-card tier-vip">
            <span className="dv-tier-gem">✺</span>
            <h3>اثیری VIP</h3>
            <strong>۲٬۰۰۰ امتیاز و بیشتر</strong>
            <p>سطح بالای برنامه وفاداری با پیشنهادهای اختصاصی پس از تأیید سیاست‌ها.</p>
          </article>
        </div>
      </section>

      {/* Coupons Section */}
      <section className="dv-loyalty-section dv-coupon-section">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">MEMBER COUPONS</span>
            <h2>کدهای باشگاه</h2>
          </div>
          <p>یک کد را انتخاب کنید تا در پیش‌نمایش تسویه‌حساب همراه سبد شما بماند.</p>
        </div>

        <div className="dv-coupon-grid">
          <article className="dv-coupon-card">
            <span className="dv-coupon-icon">◇</span>
            <div>
              <h3>کد DERMAVIA10</h3>
              <code dir="ltr">DERMAVIA10</code>
              <p>کد شناخته‌شده باشگاه؛ میزان تخفیف ۱۰٪ روی سفارش‌های بالای ۲ میلیون تومان.</p>
            </div>
            <button
              type="button"
              className="dv-soft-btn"
              data-coupon-code="DERMAVIA10"
              aria-pressed={selectedCoupon === "DERMAVIA10"}
              onClick={() => handleSelectCoupon("DERMAVIA10")}
            >
              <span data-coupon-status>{selectedCoupon === "DERMAVIA10" ? "انتخاب‌شده ✓" : "انتخاب کد"}</span>
            </button>
          </article>

          <article className="dv-coupon-card coupon-vip">
            <span className="dv-coupon-icon">✧</span>
            <div>
              <h3>کد GOLDVIP15</h3>
              <code dir="ltr">GOLDVIP15</code>
              <p>کد سطح VIP در طرح؛ ۱۵٪ تخفیف ویژه همراه با بسته هدیه نمونه سرم B5.</p>
            </div>
            <button
              type="button"
              className="dv-soft-btn"
              data-coupon-code="GOLDVIP15"
              aria-pressed={selectedCoupon === "GOLDVIP15"}
              onClick={() => handleSelectCoupon("GOLDVIP15")}
            >
              <span data-coupon-status>{selectedCoupon === "GOLDVIP15" ? "انتخاب‌شده ✓" : "انتخاب کد"}</span>
            </button>
          </article>
        </div>

        {/* Selected Coupon Panel */}
        <div className="dv-selected-coupon">
          <div>
            <small>کد انتخاب‌شده برای تسویه</small>
            <strong id="loyaltySelectedCoupon">
              {selectedCoupon ? selectedCoupon : "هیچ کدی انتخاب نشده است"}
            </strong>
          </div>
          <div className="dv-selected-coupon-actions">
            {selectedCoupon && (
              <>
                <button type="button" className="dv-outline-btn" id="copyLoyaltyCoupon" onClick={handleCopyCoupon}>
                  کپی کد
                </button>
                <button type="button" className="dv-text-btn" id="clearLoyaltyCoupon" onClick={handleClearCoupon}>
                  حذف انتخاب
                </button>
              </>
            )}
          </div>
        </div>
        {copyFeedback && (
          <p style={{ color: "#16A34A", fontSize: "0.82rem", fontWeight: 700, marginTop: 8 }}>
            {copyFeedback}
          </p>
        )}

        <p className="dv-preview-note">
          انتخاب کد فقط مقدار کد را بین صفحات همگام می‌کند. تا تعریف قوانین قیمت‌گذاری و اعتبارسنجی سمت سرور، تخفیف از جمع مبلغ کسر نمی‌شود.
        </p>
      </section>

      {/* Points History */}
      <section className="dv-loyalty-section dv-points-section">
        <div className="dv-section-heading">
          <div>
            <span className="dv-section-kicker">POINTS ACTIVITY</span>
            <h2>تاریخچه امتیازها</h2>
          </div>
        </div>
        <div className="dv-history-empty">
          <span aria-hidden="true">✧</span>
          <p id="loyaltyHistory">هنوز سفارش پرداخت‌شده‌ای برای محاسبه امتیاز در این نمونه ثبت نشده است.</p>
          <small>امتیاز خرید پس از تأیید پرداخت و امتیاز آزمون پوست پس از تکمیل آزمون معتبر ثبت خواهد شد.</small>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="dv-loyalty-bottom">
        <div>
          <h2>برای شروع، مجموعه را مرور کنید</h2>
          <p>عضویت اجباری نیست؛ مسیر خرید مهمان از صفحه تسویه‌حساب در دسترس است.</p>
        </div>
        <div>
          <Link className="dv-primary-btn" href="/products">مرور محصولات</Link>
          <Link className="dv-outline-btn" href="/checkout">رفتن به تسویه‌حساب</Link>
        </div>
      </section>
    </div>
  );
}
