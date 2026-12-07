"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  Headphones,
  MapPin,
  Package,
  PhoneCall,
  Printer,
  Receipt,
  RefreshCw,
  RotateCcw,
  Truck,
} from "lucide-react";
import type { Order } from "@bc/contracts";
import {
  CartApiError,
  OrderNotFoundSignal,
  cancelOrder,
  getOrder,
} from "../../../lib/order-client";
import { useCart } from "../../../components/cart/CartProvider";
import { customerCreateReturn, submitOrderReceipt } from "../../../lib/erp-client";
import { formatFaNumber, formatPrice } from "../../../lib/format";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "ثبت‌شده (در انتظار تماس کارشناس)",
  AWAITING_PAYMENT: "در انتظار تسویه و هماهنگی",
  PAID: "تأیید و تسویه‌شده",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل داده شده",
  CANCELLED: "لغو شده",
  REFUNDED: "بازگشت وجه",
};

function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

type LoadState = "loading" | "ready" | "notfound" | "error";

const SERVICE_UNAVAILABLE_MESSAGE =
  "سرویس سفارش‌ها در دسترس نیست. اتصال API (پورت ۳۰۰۱) را بررسی کنید.";

type OrderPageProps = {
  /** Next 15 App Router: params is a Promise (resolved with React.use). */
  params: Promise<{ id: string }>;
};

export default function OrderPage({ params }: OrderPageProps) {
  const { id } = use(params);
  const { add, openDrawer } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [reordering, setReordering] = useState(false);
  const [receiptCode, setReceiptCode] = useState("");
  const [receiptBankLast4, setReceiptBankLast4] = useState("");
  const [submittingReceipt, setSubmittingReceipt] = useState(false);
  const [rmaReason, setRmaReason] = useState("");
  const [rmaVariantId, setRmaVariantId] = useState("");
  const [rmaQty, setRmaQty] = useState(1);
  const [submittingRma, setSubmittingRma] = useState(false);
  const [showRmaBox, setShowRmaBox] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  /** Polite live announcement for cancel/state changes. */
  const [announcement, setAnnouncement] = useState("");

  const load = useCallback(async (): Promise<void> => {
    setLoadState("loading");
    setLoadError(null);
    try {
      const fetched = await getOrder(id);
      setOrder(fetched);
      if (fetched.lines.length > 0) {
        setRmaVariantId((prev) => prev || fetched.lines[0]!.variantId);
      }
      setLoadState("ready");
      try {
        const raw = localStorage.getItem("dermalight_recent_orders");
        const prev: string[] = raw ? JSON.parse(raw) : [];
        localStorage.setItem(
          "dermalight_recent_orders",
          JSON.stringify([fetched.id, ...prev.filter((x) => x !== fetched.id)].slice(0, 10)),
        );
      } catch {
        // Non-fatal
      }
    } catch (cause) {
      if (cause instanceof OrderNotFoundSignal) {
        setLoadState("notfound");
        return;
      }
      setLoadError(
        cause instanceof CartApiError
          ? cause.message
          : "خطای غیرمنتظره در دریافت سفارش رخ داد.",
      );
      setLoadState("error");
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  /** Confirms, then cancels the DRAFT order and re-renders with the result. */
  const handleCancel = async (): Promise<void> => {
    if (cancelling) {
      return;
    }
    if (!window.confirm("آیا از لغو این سفارش مطمئن هستید؟")) {
      return;
    }
    setCancelling(true);
    setCancelError(null);
    try {
      const updated = await cancelOrder(id);
      setOrder(updated);
      setAnnouncement("سفارش لغو شد.");
    } catch (cause) {
      setCancelError(
        cause instanceof CartApiError
          ? cause.message
          : "خطای غیرمنتظره در لغو سفارش رخ داد.",
      );
    } finally {
      setCancelling(false);
    }
  };

  // ---- load states --------------------------------------------------------
  if (loadState === "loading") {
    return (
      <div className="container dv-page">
        <h1>سفارش شما</h1>
        <div className="dv-empty">در حال دریافت سفارش…</div>
      </div>
    );
  }

  if (loadState === "notfound") {
    return (
      <div className="container dv-page">
        <h1>سفارش شما</h1>
        <div className="dv-empty dv-cart-empty" role="alert">
          <p>سفارش یافت نشد</p>
          <p className="dv-muted">
            ممکن است کد سفارش اشتباه باشد یا سفارش از سمت فروشگاه حذف شده باشد.
          </p>
          <Link href="/products" className="dv-btn">
            مشاهده محصولات
          </Link>
        </div>
      </div>
    );
  }

  if (loadState === "error") {
    return (
      <div className="container dv-page">
        <h1>سفارش شما</h1>
        <div className="dv-empty dv-cart-error" role="alert">
          <p>{loadError ?? SERVICE_UNAVAILABLE_MESSAGE}</p>
          <button type="button" className="dv-btn" onClick={() => void load()}>
            تلاش دوباره
          </button>
        </div>
      </div>
    );
  }

  // ---- ready --------------------------------------------------------------
  if (order === null) {
    return null;
  }

  const status = order.status;
  const statusTone =
    status === "CANCELLED" || status === "REFUNDED"
      ? "dv-order-status-cancelled"
      : status === "PAID"
        ? "dv-order-status-paid"
        : "dv-order-status";

  return (
    <div className="container dv-page">
      <nav className="dv-breadcrumb" aria-label="مسیر صفحه" style={{ marginBottom: 16 }}>
        <Link href="/">خانه</Link>
        <span aria-hidden="true">/</span>
        <Link href="/orders">پیگیری سفارش‌ها</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">سفارش #{order.id.slice(-8)}</span>
      </nav>

      <div className="dv-order-head">
        <h1>سفارش شما</h1>
        <span className={`dv-order-status ${statusTone}`}>
          {statusLabel(status)}
        </span>
      </div>
      <p className="dv-order-code dv-muted">
        کد سفارش: <span dir="ltr">{order.id}</span>
      </p>

      {/* Visual Order Progress Stepper — done=sage, current=champagne;
          cancelled/refunded orders swap it for the danger banner below. */}
      {status !== "CANCELLED" && status !== "REFUNDED" ? (
        <div
          className="dv-order-stepper"
          aria-label="مراحل وضعیت سفارش"
          style={{
            background: "#FBF8F5",
            border: "1px solid #E8E2DC",
            borderRadius: 24,
            padding: "20px 24px",
          }}
        >
          <div className="dv-step is-done">
            <span className="dv-step-circle">
              <Check size={15} strokeWidth={2.4} aria-hidden="true" />
            </span>
            <span className="dv-step-label">ثبت سفارش</span>
          </div>
          <div className={`dv-step ${status === "PAID" || status === "SHIPPED" || status === "DELIVERED" ? "is-done" : status === "DRAFT" || status === "AWAITING_PAYMENT" ? "is-active" : ""}`}>
            <span className="dv-step-circle">
              {status === "PAID" || status === "SHIPPED" || status === "DELIVERED" ? (
                <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <PhoneCall size={14} strokeWidth={1.8} aria-hidden="true" />
              )}
            </span>
            <span className="dv-step-label">تماس کارشناس و تسویه</span>
          </div>
          <div className={`dv-step ${status === "PAID" ? "is-active" : status === "SHIPPED" || status === "DELIVERED" ? "is-done" : ""}`}>
            <span className="dv-step-circle">
              {status === "SHIPPED" || status === "DELIVERED" ? (
                <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <Package size={14} strokeWidth={1.8} aria-hidden="true" />
              )}
            </span>
            <span className="dv-step-label">آماده‌سازی انبار</span>
          </div>
          <div className={`dv-step ${status === "SHIPPED" ? "is-active" : status === "DELIVERED" ? "is-done" : ""}`}>
            <span className="dv-step-circle">
              {status === "DELIVERED" ? (
                <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                <Truck size={14} strokeWidth={1.8} aria-hidden="true" />
              )}
            </span>
            <span className="dv-step-label">ارسال پستی</span>
          </div>
          <div className={`dv-step ${status === "DELIVERED" ? "is-done" : ""}`}>
            <span className="dv-step-circle">
              {status === "DELIVERED" ? (
                <Check size={15} strokeWidth={2.4} aria-hidden="true" />
              ) : (
                "۵"
              )}
            </span>
            <span className="dv-step-label">تحویل نهایی</span>
          </div>
        </div>
      ) : null}

      {/* Polite announcements: state changes land here without stealing focus. */}
      <p className="dv-order-announce" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Specialist consultation & settlement banner */}
      {status === "DRAFT" || status === "AWAITING_PAYMENT" ? (
        <div
          className="dv-order-banner"
          role="note"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            borderRadius: 18,
            background: "#EBF3EF",
            border: "1px solid rgba(43, 94, 75, 0.28)",
            color: "#2B5E4B",
          }}
        >
          <PhoneCall size={18} strokeWidth={1.8} style={{ color: "#2B5E4B", flexShrink: 0 }} aria-hidden="true" />
          <span>
            سفارش شما با موفقیت ثبت شد! کارشناسان تخصصی درمالایت به‌زودی با شماره{" "}
            <strong dir="ltr">{order.address.phone}</strong> تماس می‌گیرند تا نحوه تسویه حساب و راهنمای دقیق مصرف محصولات را توضیح دهند.
          </span>
        </div>
      ) : null}

      {cancelError !== null ? (
        <div className="dv-checkout-error-card" role="alert">
          {cancelError}
        </div>
      ) : null}
      {actionError !== null ? (
        <div className="dv-checkout-error-card" role="alert">
          {actionError}
        </div>
      ) : null}

      <div className="dv-order-layout">
        <section className="dv-order-lines" aria-label="اقلام سفارش">
          <h2>اقلام سفارش</h2>
          <ul className="dv-order-line-list">
            {order.lines.map((line) => (
              <li key={line.variantId} className="dv-order-line">
                <div className="dv-order-line-info">
                  <span className="dv-order-line-name">{line.productNameFa}</span>
                  <span className="dv-order-line-title dv-muted">{line.titleFa}</span>
                  <span className="dv-order-line-sku" dir="ltr">
                    SKU: {line.sku}
                  </span>
                  <span className="dv-order-line-qty dv-muted">
                    تعداد: {formatFaNumber(line.quantity)}
                  </span>
                </div>
                <span className="dv-order-line-total">
                  {formatPrice(line.lineTotalMinor, line.currency)}
                </span>
              </li>
            ))}
          </ul>

          <div className="dv-order-totals">
            <div className="dv-cart-totals-row">
              <span>تعداد اقلام</span>
              <span>{formatFaNumber(order.itemCount)}</span>
            </div>
            {(order.discountMinor ?? 0) > 0 && (
              <div className="dv-cart-totals-row">
                <span>تخفیف ({order.couponCode})</span>
                <span style={{ color: "#2B5E4B" }}>−{formatPrice(order.discountMinor ?? 0, order.currency)}</span>
              </div>
            )}
            {(order.shippingMinor ?? 0) > 0 && (
              <div className="dv-cart-totals-row">
                <span>هزینه ارسال</span>
                <span>{formatPrice(order.shippingMinor ?? 0, order.currency)}</span>
              </div>
            )}
            <div className="dv-cart-totals-row dv-cart-grand">
              <span>مبلغ نهایی سفارش</span>
              <span>{formatPrice(order.totalMinor ?? order.subtotalMinor, order.currency)}</span>
            </div>
            {order.trackingCode && (
              <div className="dv-cart-totals-row">
                <span>کد رهگیری مرسوله ({order.carrierName || "ارسال ویژه"})</span>
                <strong dir="ltr">{order.trackingCode}</strong>
              </div>
            )}
          </div>

          {(status === "DRAFT" || status === "AWAITING_PAYMENT") && (
            <div style={{ marginTop: 18, padding: 18, borderRadius: 20, background: "#FBF8F5", border: "1px solid #E8E2DC" }}>
              <strong style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, fontSize: "0.92rem", color: "#3D1F2D" }}>
                <Receipt size={17} strokeWidth={1.8} style={{ color: "#5C2E42" }} aria-hidden="true" />
                <span>ثبت فیش واریز کارت‌به‌کارت (تایید توسط واحد مالی ERP)</span>
              </strong>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input
                  type="text"
                  aria-label="کد پیگیری بانکی فیش"
                  placeholder="کد پیگیری / مرجع شاپرک"
                  value={receiptCode}
                  onChange={(e) => setReceiptCode(e.target.value)}
                  style={{ flex: 2, minWidth: 160, minHeight: 44, padding: "0 12px", borderRadius: 12, border: "1px solid #E8E2DC", background: "#FFFFFF" }}
                />
                <input
                  type="text"
                  aria-label="چهار رقم آخر کارت واریزکننده"
                  placeholder="۴ رقم آخر کارت"
                  value={receiptBankLast4}
                  onChange={(e) => setReceiptBankLast4(e.target.value)}
                  style={{ width: 130, minHeight: 44, padding: "0 12px", borderRadius: 12, border: "1px solid #E8E2DC", background: "#FFFFFF" }}
                />
                <button
                  type="button"
                  className="dv-btn"
                  disabled={submittingReceipt || !receiptCode.trim()}
                  onClick={async () => {
                    if (submittingReceipt || !receiptCode.trim()) return;
                    setSubmittingReceipt(true);
                    setActionError(null);
                    try {
                      await submitOrderReceipt(order.id, {
                        customerPhone: order.address.phone,
                        trackingCode: receiptCode.trim(),
                        amountMinor: order.totalMinor ?? order.subtotalMinor,
                        bankLast4: receiptBankLast4.trim() || undefined,
                      });
                      setReceiptCode("");
                      setReceiptBankLast4("");
                      setAnnouncement("فیش واریزی شما در واحد مالی ERP ثبت شد و پس از تایید، سفارش ارسال می‌شود.");
                    } catch {
                      setActionError("خطا در ثبت فیش واریزی.");
                    } finally {
                      setSubmittingReceipt(false);
                    }
                  }}
                >
                  {submittingReceipt ? "در حال ثبت فیش..." : "ارسال فیش برای تایید مالی"}
                </button>
              </div>
            </div>
          )}

          {(status === "PAID" || status === "SHIPPED" || status === "DELIVERED") && (
            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                className="dv-outline-btn"
                onClick={() => setShowRmaBox((prev) => !prev)}
                style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
              >
                <RotateCcw size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{showRmaBox ? "بستن فرم مرجوعی" : "ثبت درخواست مرجوعی کالا (RMA)"}</span>
              </button>
              {showRmaBox && (() => {
                const selectedRmaLine = order.lines.find((l) => l.variantId === rmaVariantId) ?? order.lines[0];
                const maxQty = selectedRmaLine?.quantity ?? 1;
                const clampedQty = Math.min(Math.max(1, rmaQty), maxQty);
                return (
                  <div style={{ marginTop: 12, padding: 18, borderRadius: 20, background: "#FBF8F5", border: "1px solid #E8E2DC", display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <select
                        aria-label="انتخاب قلم برای مرجوعی"
                        value={selectedRmaLine?.variantId ?? ""}
                        onChange={(e) => {
                          setRmaVariantId(e.target.value);
                          setRmaQty(1);
                        }}
                        style={{ flex: 2, minWidth: 180, minHeight: 44, padding: "0 12px", borderRadius: 12, border: "1px solid #E8E2DC", background: "#FFFFFF" }}
                      >
                        {order.lines.map((line) => (
                          <option key={line.variantId} value={line.variantId}>
                            {line.productNameFa} — {line.titleFa} (تعداد: {formatFaNumber(line.quantity)})
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="تعداد مرجوعی"
                        value={clampedQty}
                        onChange={(e) => setRmaQty(Number(e.target.value))}
                        style={{ width: 110, minHeight: 44, padding: "0 12px", borderRadius: 12, border: "1px solid #E8E2DC", background: "#FFFFFF" }}
                      >
                        {Array.from({ length: maxQty }, (_, idx) => idx + 1).map((q) => (
                          <option key={q} value={q}>
                            {formatFaNumber(q)} عدد
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      aria-label="دلیل درخواست مرجوعی"
                      placeholder="توضیح علت مرجوعی (مثلاً پلمب محصول باز نشده و قصد تعویض دارم)"
                      value={rmaReason}
                      onChange={(e) => setRmaReason(e.target.value)}
                      style={{ minHeight: 44, padding: "0 12px", borderRadius: 12, border: "1px solid #E8E2DC", background: "#FFFFFF" }}
                    />
                    <button
                      type="button"
                      className="dv-btn"
                      disabled={submittingRma || !selectedRmaLine || rmaReason.trim().length < 4}
                      onClick={async () => {
                        if (submittingRma || !selectedRmaLine || rmaReason.trim().length < 4) return;
                        setSubmittingRma(true);
                        setActionError(null);
                        try {
                          await customerCreateReturn({
                            orderId: order.id,
                            customerPhone: order.address.phone,
                            reasonFa: rmaReason.trim(),
                            items: [
                              {
                                variantId: selectedRmaLine.variantId,
                                sku: selectedRmaLine.sku,
                                quantity: clampedQty,
                                condition: "UNOPENED",
                              },
                            ],
                          });
                          setShowRmaBox(false);
                          setRmaReason("");
                          setRmaQty(1);
                          setAnnouncement("درخواست مرجوعی (RMA) در سیستم انبار و کنترل کیفیت ERP ثبت شد.");
                        } catch {
                          setActionError("خطا در ثبت درخواست مرجوعی.");
                        } finally {
                          setSubmittingRma(false);
                        }
                      }}
                    >
                      {submittingRma ? "در حال ثبت مرجوعی..." : "ارسال درخواست مرجوعی به QA"}
                    </button>
                  </div>
                );
              })()}
            </div>
          )}

        </section>

        <aside
          className="dv-order-address"
          aria-label="نشانی ارسال"
          style={{
            background: "#FBF8F5",
            border: "1px solid #E8E2DC",
            borderRadius: 24,
          }}
        >
          <h2 style={{ display: "flex", alignItems: "center", gap: 8, color: "#3D1F2D" }}>
            <MapPin size={18} strokeWidth={1.8} style={{ color: "#5C2E42" }} aria-hidden="true" />
            <span>نشانی ارسال</span>
          </h2>
          <dl className="dv-order-address-list">
            <div className="dv-order-address-row">
              <dt>نام گیرنده</dt>
              <dd>{order.address.fullName}</dd>
            </div>
            <div className="dv-order-address-row">
              <dt>شماره موبایل</dt>
              <dd dir="ltr">{order.address.phone}</dd>
            </div>
            <div className="dv-order-address-row">
              <dt>استان / شهر</dt>
              <dd>
                {order.address.province} / {order.address.city}
              </dd>
            </div>
            <div className="dv-order-address-row">
              <dt>کد پستی</dt>
              <dd dir="ltr">{order.address.postalCode}</dd>
            </div>
            <div className="dv-order-address-row">
              <dt>نشانی</dt>
              <dd>{order.address.addressLine}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <div className="dv-order-actions" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {order.status === "DRAFT" || order.status === "AWAITING_PAYMENT" ? (
          <button
            type="button"
            className="dv-order-cancel"
            onClick={() => void handleCancel()}
            disabled={cancelling}
            aria-busy={cancelling}
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <AlertCircle size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>{cancelling ? "در حال لغو…" : "لغو سفارش"}</span>
          </button>
        ) : null}
        <button
          type="button"
          className="dv-outline-btn"
          onClick={() => window.print()}
          style={{ minHeight: 44, padding: "8px 16px", fontSize: "0.84rem", display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <Printer size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>چاپ فاکتور سفارش</span>
        </button>
        <button
          type="button"
          className="dv-outline-btn"
          disabled={reordering}
          onClick={async () => {
            setReordering(true);
            try {
              for (const line of order.lines) {
                await add(line.variantId, line.quantity);
              }
              openDrawer();
            } catch {
              setActionError("برخی اقلام در حال حاضر قابل افزودن مجدد نیستند.");
            } finally {
              setReordering(false);
            }
          }}
          style={{ minHeight: 44, padding: "8px 16px", fontSize: "0.84rem", display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <RefreshCw size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>{reordering ? "در حال افزودن اقلام..." : "تکرار خرید مجدد"}</span>
        </button>
        <Link
          href={`/support?orderId=${encodeURIComponent(order.id)}`}
          className="dv-outline-btn"
          style={{ minHeight: 44, padding: "8px 16px", fontSize: "0.84rem", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <Headphones size={15} strokeWidth={1.8} aria-hidden="true" />
          <span>پشتیبانی برای این سفارش</span>
        </Link>
        <Link href="/orders" className="dv-order-back">
          فهرست سفارش‌ها
        </Link>
        <Link href="/products" className="dv-order-back">
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  );
}
