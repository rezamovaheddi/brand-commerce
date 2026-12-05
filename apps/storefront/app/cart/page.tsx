"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import type { CartItem } from "@bc/contracts";
import { FREE_GIFT_THRESHOLD_MINOR, FREE_SHIPPING_THRESHOLD_MINOR } from "@bc/contracts";
import PriceTag from "../../components/PriceTag";
import { useCart } from "../../components/cart/CartProvider";
import { CartApiError } from "../../lib/cart-client";
import { formatFaNumber, formatPrice } from "../../lib/format";

/** Maximum quantity the contract allows per line (AddCartItemSchema max). */
const MAX_LINE_QUANTITY = 99;

/** Shipping milestones — the published rule shared with the API (@bc/contracts commerce-rules). */
const MILESTONE_STAGE_1 = FREE_SHIPPING_THRESHOLD_MINOR;
const MILESTONE_STAGE_2 = FREE_GIFT_THRESHOLD_MINOR;

/** Honest default copy for the global cart failure card. */
const SERVICE_UNAVAILABLE_MESSAGE =
  "سرویس سبد خرید در دسترس نیست. اتصال API (پورت ۳۰۰۱) را بررسی کنید.";

/** Maps any thrown value to an honest Persian message for inline feedback. */
function describeActionError(cause: unknown): string {
  return cause instanceof CartApiError
    ? cause.message
    : "خطای غیرمنتظره در سرویس سبد خرید رخ داد.";
}

/** Decorative 3:4 arch thumb — cart lines carry no image in the contract. */
function CartLineThumb({ label }: { label: string }) {
  return (
    <span className="dv-cart-thumb" aria-hidden="true">
      <svg
        viewBox="0 0 24 32"
        width="30"
        height="40"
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
      <span className="dv-sr-only">{label}</span>
    </span>
  );
}

/**
 * Cart page (client): restores the persisted cart via CartProvider, lists
 * lines with a keyboard-reachable quantity stepper, computes nothing locally
 * (all totals are server-authoritative), and offers a plum checkout CTA with
 * an undo affordance for removed lines.
 */
export default function CartPage() {
  const { cart, status, error, add, update, remove, refresh, clearError } = useCart();
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  /** Last removed line kept for the undo affordance (Baymard: reversible delete). */
  const [lastRemoved, setLastRemoved] = useState<{
    variantId: string;
    quantity: number;
    name: string;
  } | null>(null);

  const handleRetry = async (): Promise<void> => {
    setRetrying(true);
    try {
      clearError();
      await refresh();
    } finally {
      setRetrying(false);
    }
  };

  /** Serializes stepper/remove actions and surfaces failures inline. */
  const runAction = async (
    variantId: string,
    action: () => Promise<void>,
  ): Promise<void> => {
    if (pendingVariantId !== null) {
      return;
    }
    setPendingVariantId(variantId);
    setActionError(null);
    try {
      await action();
    } catch (cause) {
      setActionError(describeActionError(cause));
    } finally {
      setPendingVariantId(null);
    }
  };

  const changeQuantity = (item: CartItem, quantity: number): Promise<void> =>
    runAction(item.variantId, () => update(item.variantId, quantity));

  const removeLine = (item: CartItem): Promise<void> =>
    runAction(item.variantId, () =>
      remove(item.variantId).then(() => {
        setLastRemoved({
          variantId: item.variantId,
          quantity: item.quantity,
          name: item.productNameFa,
        });
      }),
    );

  /** Re-adds the removed line with its previous quantity, then clears the strip. */
  const undoRemove = async (): Promise<void> => {
    if (lastRemoved === null) return;
    setActionError(null);
    try {
      await add(lastRemoved.variantId, lastRemoved.quantity);
      setLastRemoved(null);
    } catch (cause) {
      setActionError(describeActionError(cause));
    }
  };

  const subtotalMinor = cart?.subtotalMinor ?? 0;
  let milestoneCopy = "";
  let milestoneTone = "pending";
  if (subtotalMinor > 0 && subtotalMinor < MILESTONE_STAGE_1) {
    milestoneCopy = `با ${formatPrice(MILESTONE_STAGE_1 - subtotalMinor, cart?.currency ?? "IRR")} خرید بیشتر، ارسال اکسپرس رایگان فعال می‌شود.`;
  } else if (subtotalMinor >= MILESTONE_STAGE_1 && subtotalMinor < MILESTONE_STAGE_2) {
    milestoneCopy = "ارسال اکسپرس رایگان فعال شد؛ تا بسته سمپل هدیه فقط کمی مانده.";
  } else if (subtotalMinor >= MILESTONE_STAGE_2) {
    milestoneCopy = "ارسال اکسپرس رایگان و بسته سمپل هدیه هر دو فعال شدند.";
    milestoneTone = "done";
  }

  return (
    <div className="container dv-page">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 16 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">محصولات</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">سبد خرید</span>
      </nav>

      <div className="dv-page-intro" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span
          aria-hidden="true"
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            background: "rgba(92, 46, 66, 0.08)",
            color: "var(--dv-action, #5C2E42)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <ShoppingBag size={20} />
        </span>
        <div>
          <span className="dv-section-kicker">انتخاب‌های روتین شما</span>
          <h1 style={{ margin: 0 }}>سبد خرید</h1>
        </div>
      </div>

      <div className="dv-cart-layout">
        {status === "error" ? (
          <div className="dv-empty dv-cart-error" role="alert" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <p style={{ margin: 0, fontWeight: 700, color: "var(--dv-ink-cocoa, #3D1F2D)" }}>
              سبد خرید شما در حال حاضر خالی است یا اتصال موقتاً برقرار نشد
            </p>
            <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--dv-muted, #635B58)" }}>
              {error ?? SERVICE_UNAVAILABLE_MESSAGE}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
              <Link href="/products" className="dv-btn dv-btn-gold">
                مشاهده محصولات
              </Link>
              <button
                type="button"
                className="dv-outline-btn"
                onClick={handleRetry}
                disabled={retrying}
                style={{ minHeight: 46, paddingInline: 20, borderRadius: 12, border: "1px solid var(--dv-sand, #E8E2DC)" }}
              >
                {retrying ? "در حال تلاش…" : "تلاش دوباره"}
              </button>
            </div>
          </div>
        ) : status === "loading" && cart === null ? (
          <div className="dv-cart-skeleton" aria-hidden="true">
            {[0, 1].map((row) => (
              <div key={row} className="dv-cart-line dv-cart-line-skeleton">
                <span className="dv-skeleton dv-cart-thumb" />
                <span className="dv-skeleton dv-cart-skeleton-text" />
                <span className="dv-skeleton dv-cart-skeleton-cta" />
              </div>
            ))}
            <span className="dv-sr-only" role="status">
              در حال بازیابی سبد خرید…
            </span>
          </div>
        ) : cart === null || cart.items.length === 0 ? (
          <div className="dv-empty dv-cart-empty">
            <p>سبد خرید شما خالی است</p>
            <Link href="/products" className="dv-btn">
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <>
            {/* Inline feedback for failed stepper/remove actions. */}
            {actionError && (
              <p
                className="dv-cart-feedback dv-cart-feedback-error"
                role="status"
                aria-live="polite"
              >
                {actionError}
              </p>
            )}

            <section className="dv-cart-lines-col" aria-label="اقلام سبد خرید">
              {lastRemoved !== null && (
                <div className="dv-cart-undo" role="status" aria-live="polite">
                  <span>
                    «{lastRemoved.name}» از سبد حذف شد.
                  </span>
                  <button type="button" style={{ minHeight: 44 }} onClick={() => void undoRemove()}>
                    بازگرداندن
                  </button>
                </div>
              )}

              <ul className="dv-cart-list">
                {cart.items.map((item) => {
                  const pending = pendingVariantId === item.variantId;
                  return (
                    <li key={item.variantId} className="dv-cart-line">
                      <CartLineThumb label={item.productNameFa} />

                      <div className="dv-cart-line-info">
                        <span className="dv-cart-line-title">{item.productNameFa}</span>
                        <span className="dv-cart-line-sku" dir="ltr">
                          SKU: {item.sku}
                        </span>
                        <span className="dv-cart-line-unit dv-muted">
                          {item.titleFa} — قیمت واحد:{" "}
                          <PriceTag
                            priceMinor={item.unitPriceMinor}
                            currency={item.currency}
                          />
                        </span>
                      </div>

                      <div className="dv-cart-line-side">
                        <div
                          className="dv-qty-stepper"
                          role="group"
                          aria-label={`تعداد ${item.productNameFa}`}
                        >
                          <button
                            type="button"
                            className="dv-qty-btn"
                            onClick={() => changeQuantity(item, item.quantity - 1)}
                            disabled={pending || item.quantity <= 1}
                            aria-label={`کاهش تعداد ${item.productNameFa}`}
                          >
                            −
                          </button>
                          {/* Live region: announces quantity changes politely. */}
                          <span className="dv-qty-value tnum" aria-live="polite">
                            {formatFaNumber(item.quantity)}
                          </span>
                          <button
                            type="button"
                            className="dv-qty-btn"
                            onClick={() => changeQuantity(item, item.quantity + 1)}
                            disabled={pending || item.quantity >= MAX_LINE_QUANTITY}
                            aria-label={`افزایش تعداد ${item.productNameFa}`}
                          >
                            +
                          </button>
                        </div>

                        <span className="dv-cart-line-total tnum">
                          {formatPrice(item.lineTotalMinor, item.currency)}
                        </span>

                        <button
                          type="button"
                          className="dv-cart-remove"
                          onClick={() => removeLine(item)}
                          disabled={pending}
                          aria-label={`حذف ${item.productNameFa} از سبد خرید`}
                        >
                          حذف
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Summary column: sticky on desktop, stacked card on mobile. */}
            <aside className="dv-cart-aside" aria-label="خلاصه سفارش">
              <div className="dv-cart-totals">
                <h2>خلاصه سفارش</h2>
                <div className="dv-cart-totals-row">
                  <span>تعداد اقلام</span>
                  <span className="tnum" aria-live="polite">{formatFaNumber(cart.itemCount)}</span>
                </div>
                <div className="dv-cart-totals-row dv-cart-grand">
                  <span>جمع کل</span>
                  <span className="tnum">{formatPrice(cart.subtotalMinor, cart.currency)}</span>
                </div>

                {milestoneCopy !== "" && (
                  <p
                    className={`dv-cart-milestone is-${milestoneTone}`}
                    aria-live="polite"
                  >
                    {milestoneCopy}
                  </p>
                )}

                <Link
                  href="/checkout"
                  className="dv-btn dv-btn-block"
                  style={{ textAlign: "center", textDecoration: "none" }}
                >
                  ادامه و ثبت سفارش
                </Link>
                <p className="dv-cart-note">
                  ثبت سفارش امن با نشانی پستی و شبیه‌ساز پرداخت سندباکس
                </p>
                <p className="dv-cart-trust">
                  <svg
                    aria-hidden="true"
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                  </svg>
                  هزینه ارسال پیش از پرداخت، شفاف نمایش داده می‌شود.
                </p>
              </div>
            </aside>
          </>
        )}
      </div>
    </div>
  );
}
