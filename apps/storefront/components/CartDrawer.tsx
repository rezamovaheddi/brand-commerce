"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "./cart/CartProvider";
import { formatFaNumber, formatPriceMinor } from "../lib/format";
import { validateServerCoupon } from "../lib/erp-client";
import { FREE_GIFT_THRESHOLD_MINOR, FREE_SHIPPING_THRESHOLD_MINOR } from "@bc/contracts";

// Published thresholds — single source in @bc/contracts (commerce-rules), IRR minor units.
const FREE_SHIPPING_THRESHOLD_IRR = FREE_SHIPPING_THRESHOLD_MINOR; // 2,500,000 Toman
const FREE_GIFT_THRESHOLD_IRR = FREE_GIFT_THRESHOLD_MINOR; // 4,500,000 Toman

export default function CartDrawer() {
  const { cart, status, error, isDrawerOpen, closeDrawer, update, remove } = useCart();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountMinor, setDiscountMinor] = useState(0);
  const [couponTitle, setCouponTitle] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isDrawerOpen) {
        closeDrawer();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen]);

  if (!isDrawerOpen) return null;

  const totalMinor = cart?.subtotalMinor ?? 0;
  const shippingProgress = Math.min(100, Math.round((totalMinor / FREE_SHIPPING_THRESHOLD_IRR) * 100));
  const remainingForShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_IRR - totalMinor);

  const giftProgress = Math.min(100, Math.round((totalMinor / FREE_GIFT_THRESHOLD_IRR) * 100));
  const remainingForGift = Math.max(0, FREE_GIFT_THRESHOLD_IRR - totalMinor);

  // Coupon application logic (server-authoritative)
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (couponBusy) return;
    const clean = coupon.trim().toUpperCase();
    if (!clean) {
      setCouponError("ابتدا کد تخفیف را وارد کنید.");
      return;
    }
    setCouponBusy(true);
    try {
      const validated = await validateServerCoupon(clean, totalMinor);
      setAppliedCoupon(validated.code);
      setDiscountMinor(validated.discountMinor);
      setCouponTitle(validated.titleFa ?? null);
      setCouponError(null);
    } catch (err) {
      setAppliedCoupon(null);
      setDiscountMinor(0);
      setCouponTitle(null);
      setCouponError(err instanceof Error ? err.message : "کد تخفیف واردشده نامعتبر است.");
    } finally {
      setCouponBusy(false);
    }
  };

  const finalTotalMinor = Math.max(0, totalMinor - discountMinor);

  return (
    <div className="cart-drawer-backdrop" onClick={closeDrawer} role="dialog" aria-modal="true" aria-labelledby="cartDrawerTitle">
      <div className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="cart-drawer-header">
          <div className="cart-drawer-header-title">
            <h2 id="cartDrawerTitle" style={{ letterSpacing: 0 }}>سبد خرید</h2>
            <span className="cart-drawer-count">
              {cart?.itemCount ? `${formatFaNumber(cart.itemCount)} محصول انتخابی` : "سبد خالی است"}
            </span>
          </div>
          <button
            type="button"
            className="cart-drawer-close"
            onClick={closeDrawer}
            aria-label="بستن سبد خرید"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Threshold Milestone Bars */}
        <div className="cart-milestones">
          {/* Free Shipping Milestone */}
          <div className="milestone-box">
            <div className="milestone-label">
              <span>ارسال رایگان اکسپرس</span>
              <span>{shippingProgress}%</span>
            </div>
            <div className="milestone-bar-bg">
              <div className="milestone-bar-fill" style={{ width: `${shippingProgress}%` }} />
            </div>
            <p className="milestone-sub">
              {remainingForShipping === 0 ? (
                <span className="milestone-done">✓ تبریک! سفارش شما مشمول ارسال رایگان اکسپرس شد.</span>
              ) : (
                <>فقط <strong className="dv-num">{formatPriceMinor(remainingForShipping)}</strong> تا ارسال رایگان</>
              )}
            </p>
          </div>

          {/* Deluxe Gift Milestone */}
          <div className="milestone-box milestone-gift">
            <div className="milestone-label">
              <span>هدیه اکسیر نمونه لوکس</span>
              <span>{giftProgress}%</span>
            </div>
            <div className="milestone-bar-bg">
              <div className="milestone-bar-fill gold-fill" style={{ width: `${giftProgress}%` }} />
            </div>
            <p className="milestone-sub">
              {remainingForGift === 0 ? (
                <span className="milestone-done gold-text">هدیه اکسیر سلولی ۵۰ml به سفارش شما افزوده شد!</span>
              ) : (
                <>فقط <strong className="dv-num">{formatPriceMinor(remainingForGift)}</strong> تا دریافت هدیه</>
              )}
            </p>
          </div>
        </div>

        {/* Cart Body */}
        <div className="cart-drawer-body">
          {error && <div className="cart-drawer-error">{error}</div>}

          {!cart || cart.items.length === 0 ? (
            <div className="cart-empty-state">
              <div className="cart-empty-icon">✧</div>
              <p>هنوز محصولی به سبد خرید خود اضافه نکرده‌اید.</p>
              <Link href="/products" className="dv-btn" onClick={closeDrawer}>
                مشاهده کلکسیون محصولات
              </Link>
            </div>
          ) : (
            <div className="cart-items-list">
              {cart.items.map((item) => (
                <div key={item.variantId} className="cart-item-card">
                  {/* Same arch-thumb language as the full cart page. */}
                  <span className="dv-cart-thumb" style={{ width: 48 }} aria-hidden="true">
                    <svg
                      viewBox="0 0 24 32"
                      width="22"
                      height="30"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 2h6" />
                      <path d="M10 2v4l-2 3v19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V9l-2-3V2" />
                      <path d="M8 15h8" />
                      <path d="M8 20h8" />
                    </svg>
                  </span>
                  <div className="cart-item-info" style={{ minWidth: 0 }}>
                    <h4 className="cart-item-title">{item.productNameFa}</h4>
                    <span className="cart-item-variant">{item.titleFa}</span>
                    <span className="cart-item-price dv-num">{formatPriceMinor(item.unitPriceMinor)}</span>
                  </div>

                  <div className="cart-item-actions">
                    <div className="cart-stepper">
                      <button
                        type="button"
                        onClick={() => update(item.variantId, item.quantity - 1)}
                        disabled={status === "loading" || item.quantity <= 1}
                        aria-label="کاهش تعداد"
                      >
                        -
                      </button>
                      <span className="dv-num">{formatFaNumber(item.quantity)}</span>
                      <button
                        type="button"
                        onClick={() => update(item.variantId, item.quantity + 1)}
                        disabled={status === "loading" || item.quantity >= 99}
                        aria-label="افزایش تعداد"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="cart-item-remove"
                      onClick={() => remove(item.variantId)}
                      disabled={status === "loading"}
                      aria-label="حذف این مورد"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer / Checkout Section */}
        {cart && cart.items.length > 0 && (
          <div className="cart-drawer-footer">
            {/* Coupon input */}
            <form onSubmit={handleApplyCoupon} className="coupon-form">
              <input
                type="text"
                placeholder="کد تخفیف را وارد کنید"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                className="coupon-input"
                dir="ltr"
                aria-label="کد تخفیف (مثال: DERMALIGHT10)"
              />
              <button type="submit" className="coupon-btn" disabled={couponBusy}>اعمال</button>
            </form>
            {couponError && <p className="coupon-msg error">{couponError}</p>}
            {appliedCoupon && (
              <p className="coupon-msg success">
                ✓ کد {appliedCoupon} اعمال شد{couponTitle ? ` — ${couponTitle}` : ""}
              </p>
            )}

            {/* Price Breakdown */}
            <div className="cart-summary-lines">
              <div className="summary-line">
                <span>جمع کل اقلام:</span>
                <span className="dv-num">{formatPriceMinor(totalMinor)}</span>
              </div>
              {discountMinor > 0 && (
                <div className="summary-line discount">
                  <span>تخفیف باشگاه:</span>
                  <span className="dv-num">- {formatPriceMinor(discountMinor)}</span>
                </div>
              )}
              <div className="summary-line total">
                <strong>مبلغ قابل پرداخت:</strong>
                <strong className="dv-num">{formatPriceMinor(finalTotalMinor)}</strong>
              </div>
            </div>

            <div className="cart-footer-actions">
              <Link
                href="/checkout"
                className="dv-btn dv-checkout-cta"
                onClick={closeDrawer}
              >
                تکمیل سفارش و تسویه‌حساب
              </Link>
              <Link
                href="/cart"
                className="dv-cart-full-link"
                onClick={closeDrawer}
              >
                مشاهده صفحه کامل سبد خرید
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
