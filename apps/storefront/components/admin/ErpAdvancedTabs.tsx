"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  ExternalLink,
  GripVertical,
  Package,
  Search,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import {
  adminListCatalogProducts,
  adminTransitionOrder,
  assignOrderSpecialist,
  type AdminCatalogProduct,
  type AdminOrderList,
} from "../../lib/admin-client";
import {
  downloadUtf8BomCsv,
  erpAdjustCustomerLoyalty,
  erpCreateGlJournal,
  erpCreateProduct,
  erpCreatePurchaseOrder,
  erpCreateSpecialist,
  erpCreateStaff,
  erpCreateSupplier,
  erpCreateVariant,
  erpCreateWarehouse,
  erpDeleteCategory,
  erpDeleteLoyaltyReward,
  erpDeleteProduct,
  erpDeletePromoCoupon,
  erpDeleteSpecialist,
  erpGetAnalytics,
  erpGetChanges,
  erpGetCouponHistory,
  erpGetTrialBalance,
  erpListCategories,
  erpListCoupons,
  erpListCustomers,
  erpListGlAccounts,
  erpListGlJournals,
  erpListLots,
  erpListLoyaltyRewards,
  erpListPurchaseOrders,
  erpListReceipts,
  erpListReturns,
  erpListSpecialists,
  erpListStaff,
  erpListSuppliers,
  erpListWarehouses,
  erpRecallLot,
  erpReceiveLot,
  erpReceivePurchaseOrder,
  erpReleaseLot,
  erpResolveReturn,
  erpReviewReceipt,
  erpShipOrder,
  erpStockCsvExchange,
  erpToggleStaff,
  erpUpdateCategory,
  erpUpdateCustomer,
  erpUpdateProduct,
  erpUpdatePromoCoupon,
  erpUpdateSpecialist,
  erpUpdateSupplier,
  erpUpdateVariant,
  erpUpdateWarehouse,
  erpUpsertCategory,
  erpUpsertCoupon,
  erpUpsertCustomer,
  erpUpsertLoyaltyReward,
  erpUploadProductImage,
  type CouponHistoryDto,
  type ErpAnalyticsDto,
  type GlJournalEntryDto,
  type InventoryLotDto,
  type LoyaltyRewardItem,
  type PaymentReceiptDto,
  type PromoCouponDto,
  type PurchaseOrderDto,
  type ReturnRequestDto,
  type ServerCustomerProfile,
  type SpecialistItem,
  type StaffUserDto,
  type WarehouseDto,
} from "../../lib/erp-client";
import { formatFaNumber, formatPrice } from "../../lib/format";

const cardStyle: React.CSSProperties = {
  background: "#FFFFFF",
  border: "1px solid var(--dv-sand, #E8E2DC)",
  borderRadius: 18,
  padding: "18px 20px",
  boxShadow: "0 8px 24px rgba(31, 26, 28, 0.05)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  minHeight: 44,
  padding: "8px 12px",
  borderRadius: 12,
  border: "1px solid #E8E2DC",
  background: "#FFFFFF",
  fontFamily: "inherit",
  fontSize: "0.86rem",
};

const btnPrimary: React.CSSProperties = {
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 999,
  border: "none",
  background: "#5C2E42",
  color: "#FFFFFF",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.84rem",
};

const btnSecondary: React.CSSProperties = {
  minHeight: 44,
  padding: "0 14px",
  borderRadius: 999,
  border: "1px solid #E8E2DC",
  background: "#FFFFFF",
  color: "#3D1F2D",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.82rem",
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  AWAITING_PAYMENT: "در انتظار پرداخت",
  PAID: "پرداخت‌شده",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغو",
  REFUNDED: "مرجوع مالی",
};

export function OrdersKanbanPanel({
  orders,
  onRefresh,
  flash,
}: {
  orders: AdminOrderList | null;
  onRefresh: () => Promise<void>;
  flash: (ok: boolean, msg: string) => void;
}) {
  const [receipts, setReceipts] = useState<PaymentReceiptDto[]>([]);
  const [specialists, setSpecialists] = useState<SpecialistItem[]>([]);
  const [trackingOrder, setTrackingOrder] = useState<string | null>(null);
  const [carrierName, setCarrierName] = useState("پست ویژه کلین‌روم درمالایت");
  const [trackingCode, setTrackingCode] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [draggingOrderId, setDraggingOrderId] = useState<string | null>(null);
  const [dragOverLane, setDragOverLane] = useState<string | null>(null);
  const [transitioningId, setTransitioningId] = useState<string | null>(null);
  const [receiptFilter, setReceiptFilter] = useState<"ALL" | "PENDING">("PENDING");

  const loadReceipts = useCallback(async () => {
    try {
      const [res, specRes] = await Promise.all([
        erpListReceipts(),
        erpListSpecialists().catch(() => ({ items: [] as SpecialistItem[] })),
      ]);
      setReceipts(res.items);
      setSpecialists(specRes.items);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void loadReceipts();
  }, [loadReceipts]);

  const qOrder = orderSearch.trim().toLowerCase();
  const allItems = orders?.items ?? [];
  const items = allItems.filter(
    (o) =>
      !qOrder ||
      o.customerName.toLowerCase().includes(qOrder) ||
      o.customerPhone.includes(qOrder) ||
      o.id.toLowerCase().includes(qOrder) ||
      (o.specialist?.fullName ?? "").toLowerCase().includes(qOrder),
  );

  const lanes = [
    {
      key: "DRAFT",
      title: "ثبت جدید / پیش‌نویس",
      statuses: ["DRAFT"],
      targetStatus: "DRAFT" as const,
      accent: "#705649",
      bg: "#FBF8F5",
    },
    {
      key: "AWAITING_PAYMENT",
      title: "در انتظار پرداخت",
      statuses: ["AWAITING_PAYMENT"],
      targetStatus: "AWAITING_PAYMENT" as const,
      accent: "#9C6B2F",
      bg: "#FDF9F3",
    },
    {
      key: "PAID",
      title: "آماده بسته‌بندی و ارسال",
      statuses: ["PAID"],
      targetStatus: "PAID" as const,
      accent: "#2B5E4B",
      bg: "#F4FAF7",
    },
    {
      key: "SHIPPED",
      title: "ارسال‌شده",
      statuses: ["SHIPPED"],
      targetStatus: "SHIPPED" as const,
      accent: "#5C2E42",
      bg: "#FAF5F7",
    },
    {
      key: "DONE",
      title: "تحویل / خاتمه‌یافته",
      statuses: ["DELIVERED", "CANCELLED", "REFUNDED"],
      targetStatus: "DELIVERED" as const,
      accent: "#3D1F2D",
      bg: "#F7F4F1",
    },
  ];

  const pendingReceiptsCount = receipts.filter((r) => r.status === "PENDING").length;
  const displayedReceipts = receiptFilter === "PENDING" ? receipts.filter((r) => r.status === "PENDING") : receipts;

  async function handleDropOnLane(laneKey: string) {
    const orderId = draggingOrderId;
    setDraggingOrderId(null);
    setDragOverLane(null);
    if (!orderId) return;
    const order = allItems.find((o) => o.id === orderId);
    if (!order) return;

    const currentLane = lanes.find((l) => l.statuses.includes(order.status))?.key;
    if (currentLane === laneKey) return;

    if (laneKey === "SHIPPED") {
      if (order.status !== "PAID") {
        flash(false, "برای ثبت ارسال و کد رهگیری، سفارش ابتدا باید در وضعیت «پرداخت‌شده» باشد.");
        return;
      }
      setTrackingOrder(order.id);
      setTrackingCode(`TRK-${order.id.slice(-6).toUpperCase()}`);
      return;
    }

    const targetMap: Record<string, "AWAITING_PAYMENT" | "PAID" | "DELIVERED" | "CANCELLED" | undefined> = {
      AWAITING_PAYMENT: "AWAITING_PAYMENT",
      PAID: "PAID",
      DONE: "DELIVERED",
    };
    const nextStatus = targetMap[laneKey];
    if (!nextStatus) {
      flash(false, "امکان بازگشت سفارش به وضعیت پیش‌نویس وجود ندارد.");
      return;
    }

    const allowedFrom: Record<string, string[]> = {
      AWAITING_PAYMENT: ["DRAFT"],
      PAID: ["AWAITING_PAYMENT"],
      DELIVERED: ["PAID", "SHIPPED"],
    };
    if (!allowedFrom[nextStatus]?.includes(order.status)) {
      flash(
        false,
        `انتقال مستقیم از «${STATUS_LABEL[order.status] ?? order.status}» به «${STATUS_LABEL[nextStatus] ?? nextStatus}» مجاز نیست.`,
      );
      return;
    }

    setTransitioningId(order.id);
    try {
      await adminTransitionOrder(order.id, nextStatus);
      flash(true, `سفارش #${order.id.slice(-6)} با موفقیت به «${STATUS_LABEL[nextStatus] ?? nextStatus}» منتقل شد.`);
      await onRefresh();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در تغییر وضعیت سفارش");
    } finally {
      setTransitioningId(null);
    }
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* Summary KPI Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8 }}>
        {[
          { label: "کل سفارش‌ها", count: allItems.length, icon: <Package size={15} />, color: "#3D1F2D", bg: "#FFFFFF" },
          { label: "در انتظار پرداخت", count: allItems.filter((o) => o.status === "DRAFT" || o.status === "AWAITING_PAYMENT").length, icon: <Clock size={15} />, color: "#9C6B2F", bg: "#FDF9F3" },
          { label: "آماده بسته‌بندی", count: allItems.filter((o) => o.status === "PAID").length, icon: <CreditCard size={15} />, color: "#2B5E4B", bg: "#F4FAF7" },
          { label: "در حال ارسال", count: allItems.filter((o) => o.status === "SHIPPED").length, icon: <Truck size={15} />, color: "#5C2E42", bg: "#FAF5F7" },
          { label: "تحویل‌شده", count: allItems.filter((o) => o.status === "DELIVERED").length, icon: <CheckCircle2 size={15} />, color: "#2B5E4B", bg: "#FFFFFF" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              background: kpi.bg,
              border: "1px solid #E8E2DC",
              borderRadius: 12,
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "0.73rem", color: "#594F53", fontWeight: 600 }}>{kpi.label}</div>
              <div style={{ fontSize: "1.1rem", fontWeight: 800, color: kpi.color }}>{formatFaNumber(kpi.count)}</div>
            </div>
            <div style={{ width: 30, height: 30, borderRadius: 9, background: "rgba(92,46,66,0.08)", color: kpi.color, display: "grid", placeItems: "center", flexShrink: 0 }}>
              {kpi.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Drag & Drop Kanban Board */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16, alignItems: "center" }}>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800, color: "#3D1F2D", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span>برد هوشمند سفارش‌ها و ارسال</span>
              <span
                dir="ltr"
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: "#F6EEF2",
                  color: "#5C2E42",
                  border: "1px solid rgba(92, 46, 66, 0.16)",
                }}
              >
                Drag &amp; Drop
              </span>
            </h3>
            <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: "#705649" }}>
              کارت هر سفارش را بگیرید و به ستون بعدی بکشید؛ کشیدن به ستون «ارسال‌شده» فرم کد رهگیری را باز می‌کند.
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <Search size={15} style={{ position: "absolute", right: 10, color: "#705649", pointerEvents: "none" }} />
              <input
                aria-label="جستجوی سفارش"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="جستجوی نام، موبایل، کارشناس یا کد..."
                style={{ ...inputStyle, width: 245, minHeight: 38, paddingRight: 32 }}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                downloadUtf8BomCsv(
                  "dermalight-orders.csv",
                  ["شناسه", "مشتری", "موبایل", "وضعیت", "اقلام", "مبلغ کل (ریال)", "کارشناس", "تاریخ"],
                  items.map((o) => [
                    o.id,
                    o.customerName,
                    o.customerPhone,
                    o.status,
                    o.itemCount,
                    o.totalMinor ?? o.subtotalMinor,
                    o.specialist?.fullName ?? "",
                    o.createdAt,
                  ]),
                )
              }
              style={{ ...btnSecondary, display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Download size={14} />
              خروجی اکسل CSV
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 12, alignItems: "start" }}>
          {lanes.map((lane) => {
            const laneOrders = items.filter((o) => lane.statuses.includes(o.status));
            const isDropTarget = dragOverLane === lane.key;
            return (
              <div
                key={lane.key}
                data-kanban-lane={lane.key}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverLane !== lane.key) setDragOverLane(lane.key);
                }}
                onDragLeave={() => {
                  if (dragOverLane === lane.key) setDragOverLane(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleDropOnLane(lane.key);
                }}
                style={{
                  background: isDropTarget ? "#F4ECF0" : lane.bg,
                  border: isDropTarget ? `2px dashed ${lane.accent}` : "1px solid #E8E2DC",
                  borderRadius: 16,
                  padding: 12,
                  minHeight: 240,
                  display: "grid",
                  gap: 10,
                  alignContent: "start",
                  transition: "border-color 0.15s ease, background-color 0.15s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 8, borderBottom: `2px solid ${lane.accent}` }}>
                  <span style={{ fontWeight: 800, fontSize: "0.84rem", color: lane.accent }}>{lane.title}</span>
                  <span style={{ fontSize: "0.74rem", fontWeight: 800, background: "#FFFFFF", color: lane.accent, border: "1px solid #E8E2DC", borderRadius: 999, padding: "2px 8px" }}>
                    {formatFaNumber(laneOrders.length)}
                  </span>
                </div>

                {laneOrders.length === 0 ? (
                  <div style={{ padding: "24px 10px", textAlign: "center", fontSize: "0.76rem", color: "#8B776D", border: "1px dashed #DFD6CE", borderRadius: 12 }}>
                    {isDropTarget ? "اینجا رها کنید" : "سفارشی در این ستون نیست"}
                  </div>
                ) : (
                  laneOrders.map((o) => {
                    const isDragging = draggingOrderId === o.id;
                    const isBusy = transitioningId === o.id;
                    return (
                      <div
                        key={o.id}
                        draggable={!isBusy}
                        onDragStart={(e) => {
                          setDraggingOrderId(o.id);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", o.id);
                        }}
                        onDragEnd={() => {
                          setDraggingOrderId(null);
                          setDragOverLane(null);
                        }}
                        style={{
                          background: "#FFFFFF",
                          border: isDragging ? "1.5px dashed #5C2E42" : "1px solid #E8E2DC",
                          borderRadius: 14,
                          padding: 12,
                          display: "grid",
                          gap: 8,
                          fontSize: "0.8rem",
                          cursor: isBusy ? "wait" : "grab",
                          opacity: isDragging ? 0.55 : 1,
                          boxShadow: "0 2px 8px rgba(31, 26, 28, 0.04)",
                          transition: "transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease",
                        }}
                      >
                        {/* Card Top: Drag Handle + Order Code + Status */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <GripVertical size={14} style={{ color: "#9B8A82", flexShrink: 0 }} />
                            <strong style={{ color: "#1F1A1C", fontSize: "0.86rem" }}>{o.customerName}</strong>
                          </div>
                          <span style={{ fontSize: "0.68rem", color: lane.accent, background: "#FBF8F5", border: "1px solid #E8E2DC", borderRadius: 999, padding: "2px 7px", fontWeight: 700, whiteSpace: "nowrap" }}>
                            {STATUS_LABEL[o.status] ?? o.status}
                          </span>
                        </div>

                        {/* Phone, Code & Price */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", color: "#594F53" }}>
                          <span dir="ltr">#{o.id.slice(-6)} • {o.customerPhone}</span>
                          <span style={{ fontWeight: 700, color: "#3D1F2D" }}>{formatFaNumber(o.itemCount)} قلم</span>
                        </div>
                        <div style={{ fontWeight: 800, fontSize: "0.86rem", color: "#3D1F2D" }}>
                          {formatPrice(o.totalMinor ?? o.subtotalMinor, o.currency)}
                        </div>

                        {/* Specialist Assignment */}
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <UserCheck size={13} style={{ color: "#5C2E42", flexShrink: 0 }} />
                          <select
                            aria-label={`کارشناس سفارش ${o.id.slice(-6)}`}
                            value={o.specialistId ?? ""}
                            onChange={async (e) => {
                              try {
                                const sid = e.target.value || null;
                                await assignOrderSpecialist(o.id, sid);
                                flash(true, sid ? "کارشناس سفارش تخصیص یافت." : "تخصیص کارشناس لغو شد.");
                                await onRefresh();
                              } catch (err) {
                                flash(false, err instanceof Error ? err.message : "خطا در تخصیص کارشناس");
                              }
                            }}
                            style={{ ...inputStyle, minHeight: 30, padding: "2px 8px", fontSize: "0.73rem", flex: 1 }}
                          >
                            <option value="">تخصیص کارشناس...</option>
                            {specialists.map((s) => (
                              <option key={s.id} value={s.id}>{s.fullName}</option>
                            ))}
                          </select>
                        </div>

                        {/* Card Footer Actions */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, paddingTop: 6, borderTop: "1px solid #F2EEE9", flexWrap: "wrap" }}>
                          <Link
                            href={`/orders/${o.id}`}
                            style={{ fontSize: "0.73rem", color: "#5C2E42", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4, textDecoration: "none" }}
                          >
                            فاکتور <ExternalLink size={11} />
                          </Link>

                          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                            {o.status === "DRAFT" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  await adminTransitionOrder(o.id, "AWAITING_PAYMENT");
                                  flash(true, `سفارش #${o.id.slice(-6)} به در انتظار پرداخت منتقل شد.`);
                                  await onRefresh();
                                }}
                                style={{ ...btnSecondary, minHeight: 28, padding: "0 8px", fontSize: "0.71rem" }}
                              >
                                ارسال به پرداخت
                              </button>
                            )}
                            {o.status === "AWAITING_PAYMENT" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  await adminTransitionOrder(o.id, "PAID");
                                  flash(true, `سفارش #${o.id.slice(-6)} تایید پرداخت شد.`);
                                  await onRefresh();
                                }}
                                style={{ ...btnPrimary, minHeight: 28, padding: "0 9px", fontSize: "0.71rem" }}
                              >
                                تایید پرداخت
                              </button>
                            )}
                            {o.status === "PAID" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setTrackingOrder(o.id);
                                  setTrackingCode(`TRK-${o.id.slice(-6).toUpperCase()}`);
                                }}
                                style={{ ...btnPrimary, minHeight: 28, padding: "0 9px", fontSize: "0.71rem" }}
                              >
                                ثبت ارسال و کد رهگیری
                              </button>
                            )}
                            {o.status === "SHIPPED" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  await adminTransitionOrder(o.id, "DELIVERED");
                                  flash(true, `سفارش #${o.id.slice(-6)} به تحویل‌شده منتقل شد.`);
                                  await onRefresh();
                                }}
                                style={{ ...btnPrimary, minHeight: 28, padding: "0 9px", fontSize: "0.71rem" }}
                              >
                                ثبت تحویل
                              </button>
                            )}
                            {(o.status === "PAID" || o.status === "SHIPPED" || o.status === "DELIVERED") && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  await adminTransitionOrder(o.id, "REFUNDED");
                                  flash(true, `سفارش #${o.id.slice(-6)} مرجوع مالی شد.`);
                                  await onRefresh();
                                }}
                                style={{ ...btnSecondary, minHeight: 28, padding: "0 8px", fontSize: "0.71rem", color: "#9E3B3B" }}
                              >
                                مرجوع
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sleek Dispatch & Tracking Modal */}
      {trackingOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ثبت اطلاعات ارسال و کد رهگیری"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(31, 26, 28, 0.45)",
            display: "grid",
            placeItems: "center",
            padding: 16,
          }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await erpShipOrder(trackingOrder, carrierName, trackingCode);
                flash(true, `کد رهگیری ${trackingCode} ثبت و سفارش ارسال شد.`);
                setTrackingOrder(null);
                await onRefresh();
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ثبت ارسال");
              }
            }}
            style={{
              width: "100%",
              maxWidth: 460,
              background: "#FFFFFF",
              borderRadius: 20,
              padding: 20,
              border: "1px solid #E8E2DC",
              boxShadow: "0 20px 50px rgba(31, 26, 28, 0.22)",
              display: "grid",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ fontSize: "1rem", color: "#3D1F2D", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Truck size={18} /> ثبت ارسال سفارش #{trackingOrder.slice(-6)}
              </strong>
              <button type="button" onClick={() => setTrackingOrder(null)} aria-label="بستن" style={{ ...btnSecondary, minHeight: 32, padding: "0 8px" }}>
                <X size={16} />
              </button>
            </div>
            <label style={{ fontSize: "0.82rem", fontWeight: 700, display: "grid", gap: 6 }}>
              شرکت حمل / پیک کلین‌روم
              <input aria-label="نام شرکت حمل" value={carrierName} onChange={(e) => setCarrierName(e.target.value)} required style={inputStyle} />
            </label>
            <label style={{ fontSize: "0.82rem", fontWeight: 700, display: "grid", gap: 6 }}>
              کد رهگیری مرسوله
              <input aria-label="کد رهگیری مرسوله" value={trackingCode} onChange={(e) => setTrackingCode(e.target.value)} required style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setTrackingOrder(null)} style={btnSecondary}>انصراف</button>
              <button type="submit" style={btnPrimary}>ثبت ارسال و صدور فاکتور</button>
            </div>
          </form>
        </div>
      )}

      {/* Card-to-Card Receipt Verification Queue */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
            صف بررسی فیش‌های واریز کارت‌به‌کارت ({formatFaNumber(pendingReceiptsCount)} در انتظار)
          </h3>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              onClick={() => setReceiptFilter("PENDING")}
              style={receiptFilter === "PENDING" ? btnPrimary : btnSecondary}
            >
              در انتظار تایید ({formatFaNumber(pendingReceiptsCount)})
            </button>
            <button
              type="button"
              onClick={() => setReceiptFilter("ALL")}
              style={receiptFilter === "ALL" ? btnPrimary : btnSecondary}
            >
              همه فیش‌ها ({formatFaNumber(receipts.length)})
            </button>
          </div>
        </div>
        {displayedReceipts.length === 0 ? (
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#705649" }}>
            {receiptFilter === "PENDING" ? "در حال حاضر فیش واریزی در انتظار تایید وجود ندارد." : "هنوز فیش واریزی ثبت نشده است."}
          </p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {displayedReceipts.map((r) => (
              <div key={r.id} style={{ padding: 12, borderRadius: 12, border: "1px solid #E8E2DC", background: "#FFFFFF", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <div style={{ fontSize: "0.84rem" }}>
                  <strong>سفارش #{r.orderId.slice(-6)} • کد پیگیری بانکی: {r.trackingCode}</strong>
                  <div style={{ color: "#594F53", marginTop: 2 }}>
                    مبلغ: {formatPrice(r.amountMinor, "IRR")} • موبایل: {r.customerPhone} • وضعیت:{" "}
                    <span style={{ fontWeight: 700, color: r.status === "APPROVED" ? "#2B5E4B" : r.status === "REJECTED" ? "#9E3B3B" : "#9C6B2F" }}>
                      {r.status === "PENDING" ? "در انتظار تایید" : r.status === "APPROVED" ? "تاییدشده" : "ردشده"}
                    </span>
                  </div>
                </div>
                {r.status === "PENDING" && (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={async () => {
                        await erpReviewReceipt(r.id, "APPROVED", "تایید مالی ERP");
                        flash(true, "فیش تایید و سفارش به وضعیت پرداخت‌شده منتقل شد.");
                        await loadReceipts();
                        await onRefresh();
                      }}
                      style={btnPrimary}
                    >
                      تایید پرداخت
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await erpReviewReceipt(r.id, "REJECTED", "مغایرت مبلغ/کد پیگیری");
                        flash(false, "فیش رد شد.");
                        await loadReceipts();
                      }}
                      style={{ ...btnSecondary, color: "#9E3B3B" }}
                    >
                      رد فیش
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function PimCatalogPanel({
  products,
  onRefresh,
  flash,
}: {
  products: AdminCatalogProduct[] | null;
  onRefresh: () => Promise<void>;
  flash: (ok: boolean, msg: string) => void;
}) {
  const [categories, setCategories] = useState<Array<{ id: string; slug: string; nameFa: string; nameEn: string; isActive?: boolean }>>([]);
  const [slug, setSlug] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [catSlug, setCatSlug] = useState("serums");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("2950000");
  const [cost, setCost] = useState("1350000");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [stock, setStock] = useState("30");
  const [inciText, setInciText] = useState("Aqua, Niacinamide, Panthenol, Glycerin");
  const [descriptionFa, setDescriptionFa] = useState("");
  const [brand, setBrand] = useState("Dermalight");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingCreateImage, setUploadingCreateImage] = useState(false);
  const [badgeFa, setBadgeFa] = useState("");
  const [usageFa, setUsageFa] = useState("");
  const [cautionsFa, setCautionsFa] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [isSample, setIsSample] = useState(false);
  const [volumeLabel, setVolumeLabel] = useState("30ml");
  const [phLevel, setPhLevel] = useState("5.5");
  const [originCountry, setOriginCountry] = useState("ایران / فرمولاسیون سوئیس");
  const [status, setStatus] = useState<"ACTIVE" | "DRAFT" | "ARCHIVED">("ACTIVE");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [newCatSlug, setNewCatSlug] = useState("");
  const [newCatFa, setNewCatFa] = useState("");
  const [newCatEn, setNewCatEn] = useState("");

  // Full Edit Modal state
  const [editingProduct, setEditingProduct] = useState<AdminCatalogProduct | null>(null);
  const [editNameFa, setEditNameFa] = useState("");
  const [editNameEn, setEditNameEn] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editCatSlug, setEditCatSlug] = useState("serums");
  const [editStatus, setEditStatus] = useState<"ACTIVE" | "DRAFT" | "ARCHIVED">("ACTIVE");
  const [editDescriptionFa, setEditDescriptionFa] = useState("");
  const [editBrand, setEditBrand] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [editBadgeFa, setEditBadgeFa] = useState("");
  const [editUsageFa, setEditUsageFa] = useState("");
  const [editCautionsFa, setEditCautionsFa] = useState("");
  const [editSkinTypes, setEditSkinTypes] = useState("");
  const [editConcerns, setEditConcerns] = useState("");
  const [editBenefits, setEditBenefits] = useState("");
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editIsNew, setEditIsNew] = useState(false);
  const [editIsSample, setEditIsSample] = useState(false);
  const [editVolumeLabel, setEditVolumeLabel] = useState("");
  const [editPhLevel, setEditPhLevel] = useState("");
  const [editInciText, setEditInciText] = useState("");
  const [editOriginCountry, setEditOriginCountry] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [editPriceMinor, setEditPriceMinor] = useState("");
  const [editCompareAtMinor, setEditCompareAtMinor] = useState("");
  const [editUnitCostMinor, setEditUnitCostMinor] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editSku, setEditSku] = useState("");
  const [editTitleFa, setEditTitleFa] = useState("");
  const [newVarOpen, setNewVarOpen] = useState(false);
  const [newVarSku, setNewVarSku] = useState("");
  const [newVarTitleFa, setNewVarTitleFa] = useState("");
  const [newVarPrice, setNewVarPrice] = useState("2950000");
  const [newVarCost, setNewVarCost] = useState("1350000");
  const [newVarCompareAt, setNewVarCompareAt] = useState("");
  const [newVarStock, setNewVarStock] = useState("20");

  function loadVariantIntoEditor(v: AdminCatalogProduct["variants"][number] | undefined) {
    setSelectedVariantId(v?.id ?? "");
    setEditPriceMinor(v ? String(v.priceMinor) : "");
    setEditCompareAtMinor(v && v.compareAtPriceMinor != null ? String(v.compareAtPriceMinor) : "");
    setEditUnitCostMinor(v && v.unitCostMinor !== undefined ? String(v.unitCostMinor) : "");
    setEditStock(v ? String(v.onHand) : "");
    setEditSku(v ? v.sku : "");
    setEditTitleFa(v ? v.titleFa : "");
  }

  function openEditModal(p: AdminCatalogProduct) {
    const pExt = p as AdminCatalogProduct & {
      brand?: string | null;
      usageFa?: string | null;
      cautionsFa?: string | null;
      skinTypesJson?: string[] | null;
      concernsJson?: string[] | null;
      benefitsJson?: string[] | null;
      isFeatured?: boolean;
      isNew?: boolean;
    };
    setEditingProduct(p);
    setEditNameFa(p.nameFa);
    setEditNameEn(p.nameEn);
    setEditSlug(p.slug);
    const matchedCat = categories.find((c) => c.slug === p.categorySlug || c.nameFa === p.categoryNameFa);
    setEditCatSlug(matchedCat?.slug ?? p.categorySlug ?? "serums");
    setEditStatus(p.status);
    setEditDescriptionFa(p.descriptionFa ?? "");
    setEditBrand(pExt.brand ?? "");
    setEditImageUrl(p.imageUrl ?? "");
    setEditBadgeFa(p.badgeFa ?? "");
    setEditUsageFa(pExt.usageFa ?? "");
    setEditCautionsFa(pExt.cautionsFa ?? "");
    setEditSkinTypes(Array.isArray(pExt.skinTypesJson) ? pExt.skinTypesJson.join(", ") : "");
    setEditConcerns(Array.isArray(pExt.concernsJson) ? pExt.concernsJson.join(", ") : "");
    setEditBenefits(Array.isArray(pExt.benefitsJson) ? pExt.benefitsJson.join(", ") : "");
    setEditIsFeatured(Boolean(pExt.isFeatured));
    setEditIsNew(Boolean(pExt.isNew));
    setEditIsSample(Boolean(p.isSample));
    setEditVolumeLabel(p.volumeLabel ?? "");
    setEditPhLevel(p.phLevel ?? "");
    setEditInciText(p.inciText ?? "");
    setEditOriginCountry(p.originCountry ?? "");
    setNewVarOpen(false);
    loadVariantIntoEditor(p.variants[0]);
  }

  async function handleImageFileUpload(file: File | undefined, mode: "create" | "edit") {
    if (!file) return;
    const setBusy = mode === "create" ? setUploadingCreateImage : setUploadingEditImage;
    setBusy(true);
    try {
      const res = await erpUploadProductImage(file);
      if (mode === "create") setImageUrl(res.url);
      else setEditImageUrl(res.url);
      flash(true, "تصویر محصول با موفقیت آپلود شد.");
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در آپلود تصویر");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const splitCsv = (raw: string) => raw.split(",").map((s) => s.trim()).filter(Boolean);
      await erpUpdateProduct(editingProduct.id, {
        nameFa: editNameFa.trim(),
        nameEn: editNameEn.trim(),
        slug: editSlug.trim(),
        categorySlug: editCatSlug,
        status: editStatus,
        descriptionFa: editDescriptionFa.trim() || null,
        brand: editBrand.trim() || null,
        imageUrl: editImageUrl.trim() || null,
        badgeFa: editBadgeFa.trim() || null,
        usageFa: editUsageFa.trim() || null,
        cautionsFa: editCautionsFa.trim() || null,
        skinTypesJson: splitCsv(editSkinTypes),
        concernsJson: splitCsv(editConcerns),
        benefitsJson: splitCsv(editBenefits),
        isFeatured: editIsFeatured,
        isNew: editIsNew,
        isSample: editIsSample,
        volumeLabel: editVolumeLabel.trim() || null,
        phLevel: editPhLevel.trim() || null,
        inciText: editInciText.trim() || null,
        originCountry: editOriginCountry.trim() || null,
      });
      const v = editingProduct.variants.find((item) => item.id === selectedVariantId) ?? editingProduct.variants[0];
      if (v) {
        const nextPrice = Number(editPriceMinor);
        const nextCompareAt = editCompareAtMinor.trim() === "" ? null : Number(editCompareAtMinor);
        const nextCost = Number(editUnitCostMinor);
        const nextStock = Number(editStock);
        const variantPatch: Record<string, unknown> = {};
        if (editSku.trim() && editSku.trim() !== v.sku) {
          variantPatch.sku = editSku.trim();
        }
        if (editTitleFa.trim() && editTitleFa.trim() !== v.titleFa) {
          variantPatch.titleFa = editTitleFa.trim();
        }
        if (Number.isFinite(nextPrice) && nextPrice >= 0 && nextPrice !== v.priceMinor) {
          variantPatch.priceMinor = nextPrice;
        }
        if (nextCompareAt !== (v.compareAtPriceMinor ?? null) && (nextCompareAt === null || Number.isFinite(nextCompareAt))) {
          variantPatch.compareAtPriceMinor = nextCompareAt;
        }
        if (editUnitCostMinor.trim() !== "" && Number.isFinite(nextCost) && nextCost >= 0 && nextCost !== v.unitCostMinor) {
          variantPatch.unitCostMinor = nextCost;
        }
        if (editStock.trim() !== "" && Number.isInteger(nextStock) && nextStock >= 0 && nextStock !== v.onHand) {
          variantPatch.stock = nextStock;
        }
        if (Object.keys(variantPatch).length > 0) {
          await erpUpdateVariant(v.id, variantPatch);
        }
      }
      flash(true, `محصول «${editNameFa.trim()}» با تمام فیلدها بروزرسانی شد.`);
      setEditingProduct(null);
      await onRefresh();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در ویرایش محصول");
    }
  }

  useEffect(() => {
    void erpListCategories().then((r) => setCategories(r.items)).catch(() => null);
  }, []);

  async function handleCreateProduct(e: FormEvent) {
    e.preventDefault();
    try {
      const compareVal = compareAtPrice.trim() ? Number(compareAtPrice) : undefined;
      await erpCreateProduct({
        slug: slug.trim(),
        nameFa: nameFa.trim(),
        nameEn: nameEn.trim(),
        categorySlug: catSlug,
        descriptionFa: descriptionFa.trim() || undefined,
        brand: brand.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        badgeFa: badgeFa.trim() || undefined,
        usageFa: usageFa.trim() || undefined,
        cautionsFa: cautionsFa.trim() || undefined,
        isFeatured,
        isNew,
        isSample,
        volumeLabel: volumeLabel.trim() || undefined,
        phLevel: phLevel.trim() || undefined,
        inciText: inciText.trim(),
        originCountry: originCountry.trim() || undefined,
        status,
        defaultVariant: {
          sku: sku.trim(),
          titleFa: volumeLabel.trim() || "حجم استاندارد کلینیکی",
          titleEn: "Standard Size",
          priceMinor: Number(price),
          unitCostMinor: Number(cost),
          ...(compareVal && Number.isFinite(compareVal) ? { compareAtPriceMinor: compareVal } : {}),
          initialStock: Number(stock),
        },
      });
      setSlug("");
      setNameFa("");
      setNameEn("");
      setSku("");
      setDescriptionFa("");
      setCompareAtPrice("");
      setImageUrl("");
      setBadgeFa("");
      setUsageFa("");
      setCautionsFa("");
      setIsSample(false);
      flash(true, "محصول جدید در دیتابیس ایجاد و فوراً در فروشگاه و کاتالوگ فعال شد.");
      await onRefresh();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در ایجاد محصول");
    }
  }

  const fieldLabelStyle: React.CSSProperties = {
    display: "grid",
    gap: 4,
    fontSize: "0.74rem",
    fontWeight: 700,
    color: "#594F53",
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 18 }}>
        <form onSubmit={handleCreateProduct} style={{ ...cardStyle, display: "grid", gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>افزودن محصول جدید (PIM + انبار همزمان)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            <label style={fieldLabelStyle}>
              <span>نامک محصول (Slug)</span>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} required placeholder="barrier-toner" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>کد کالا (SKU)</span>
              <input value={sku} onChange={(e) => setSku(e.target.value)} required placeholder="DMV-TNR-150" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>نام فارسی محصول</span>
              <input value={nameFa} onChange={(e) => setNameFa(e.target.value)} required placeholder="نام فارسی محصول" style={inputStyle} />
            </label>
            <label style={fieldLabelStyle}>
              <span>نام انگلیسی محصول</span>
              <input value={nameEn} onChange={(e) => setNameEn(e.target.value)} required placeholder="English Name" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>دسته‌بندی محصول</span>
              <select value={catSlug} onChange={(e) => setCatSlug(e.target.value)} style={inputStyle}>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.nameFa}</option>
                ))}
              </select>
            </label>
            <label style={fieldLabelStyle}>
              <span>برند</span>
              <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="مثلاً Dermalight" style={inputStyle} />
            </label>
            <label style={fieldLabelStyle}>
              <span>قیمت فروش (ریال)</span>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="2950000" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>قیمت قبل از تخفیف (ریال)</span>
              <input type="number" value={compareAtPrice} onChange={(e) => setCompareAtPrice(e.target.value)} placeholder="اختیاری" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>بهای تمام‌شده COGS (ریال)</span>
              <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="1350000" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>موجودی اولیه (عدد)</span>
              <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="30" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>حجم / وزن</span>
              <input value={volumeLabel} onChange={(e) => setVolumeLabel(e.target.value)} placeholder="30ml" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>سطح pH</span>
              <input value={phLevel} onChange={(e) => setPhLevel(e.target.value)} placeholder="5.5" style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={fieldLabelStyle}>
              <span>کشور مبدا / فرمولاسیون</span>
              <input value={originCountry} onChange={(e) => setOriginCountry(e.target.value)} placeholder="کشور مبدا" style={inputStyle} />
            </label>
            <label style={fieldLabelStyle}>
              <span>برچسب نمایشی</span>
              <input value={badgeFa} onChange={(e) => setBadgeFa(e.target.value)} placeholder="مثلاً پرفروش" style={inputStyle} />
            </label>
            <div style={fieldLabelStyle}>
              <label htmlFor="pim-create-image-url">تصویر محصول (URL یا آپلود)</label>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input id="pim-create-image-url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/images/..." style={{ ...inputStyle, direction: "ltr", flex: 1 }} />
                <label style={{ ...btnSecondary, minHeight: 34, padding: "0 10px", fontSize: "0.74rem", display: "inline-flex", alignItems: "center", cursor: "pointer", whiteSpace: "nowrap" }}>
                  {uploadingCreateImage ? "آپلود..." : "آپلود عکس"}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" style={{ display: "none" }} onChange={(e) => void handleImageFileUpload(e.target.files?.[0], "create")} />
                </label>
                {imageUrl ? (
                  <img src={imageUrl} alt="پیش‌نمایش" style={{ width: 34, height: 34, objectFit: "cover", borderRadius: 6, border: "1px solid #D9CFC6" }} />
                ) : null}
              </div>
            </div>
            <label style={fieldLabelStyle}>
              <span>وضعیت انتشار</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED")} style={inputStyle}>
                <option value="ACTIVE">ACTIVE (فعال)</option>
                <option value="DRAFT">DRAFT (پیش‌نویس)</option>
                <option value="ARCHIVED">ARCHIVED (بایگانی)</option>
              </select>
            </label>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: "0.82rem", fontWeight: 600 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              محصول ویژه (Featured)
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} />
              محصول جدید (New)
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
              <input type="checkbox" checked={isSample} onChange={(e) => setIsSample(e.target.checked)} />
              نمونه / تستر (isSample)
            </label>
          </div>
          <label style={fieldLabelStyle}>
            <span>توضیحات فارسی محصول</span>
            <textarea value={descriptionFa} onChange={(e) => setDescriptionFa(e.target.value)} placeholder="توضیحات کامل فارسی محصول..." rows={2} style={{ ...inputStyle, resize: "vertical" }} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
            <label style={fieldLabelStyle}>
              <span>روش مصرف (Usage)</span>
              <input value={usageFa} onChange={(e) => setUsageFa(e.target.value)} placeholder="روش مصرف..." style={inputStyle} />
            </label>
            <label style={fieldLabelStyle}>
              <span>هشدارها (Cautions)</span>
              <input value={cautionsFa} onChange={(e) => setCautionsFa(e.target.value)} placeholder="هشدارها..." style={inputStyle} />
            </label>
          </div>
          <label style={fieldLabelStyle}>
            <span>فهرست ترکیبات (INCI)</span>
            <input value={inciText} onChange={(e) => setInciText(e.target.value)} placeholder="Aqua, Niacinamide, ..." style={{ ...inputStyle, direction: "ltr" }} />
          </label>
          <button type="submit" style={btnPrimary}>+ ثبت و انتشار فوری در فروشگاه</button>
        </form>

        <div style={{ ...cardStyle, display: "grid", gap: 10, alignContent: "start" }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>دسته‌بندی‌های فروشگاه و خروجی کاتالوگ</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 8 }}>
            <input aria-label="نامک دسته" value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} placeholder="slug (toners)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="نام فارسی دسته" value={newCatFa} onChange={(e) => setNewCatFa(e.target.value)} placeholder="تونرها" style={inputStyle} />
            <input aria-label="نام انگلیسی دسته" value={newCatEn} onChange={(e) => setNewCatEn(e.target.value)} placeholder="Toners" style={{ ...inputStyle, direction: "ltr" }} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={async () => {
                try {
                  if (editingCatId) {
                    await erpUpdateCategory(editingCatId, { slug: newCatSlug, nameFa: newCatFa, nameEn: newCatEn });
                    setEditingCatId(null);
                    flash(true, "دسته‌بندی بروزرسانی شد.");
                  } else {
                    await erpUpsertCategory({ slug: newCatSlug, nameFa: newCatFa, nameEn: newCatEn, sortOrder: categories.length + 1, isActive: true });
                    flash(true, "دسته‌بندی جدید در کاتالوگ ذخیره شد.");
                  }
                  setNewCatSlug(""); setNewCatFa(""); setNewCatEn("");
                  const res = await erpListCategories();
                  setCategories(res.items);
                } catch (err) {
                  flash(false, err instanceof Error ? err.message : "خطا در ذخیره دسته‌بندی");
                }
              }}
              style={btnSecondary}
            >
              {editingCatId ? "ذخیره ویرایش دسته" : "+ افزودن دسته جدید"}
            </button>
            {editingCatId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCatId(null);
                  setNewCatSlug(""); setNewCatFa(""); setNewCatEn("");
                }}
                style={btnSecondary}
              >
                انصراف
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                downloadUtf8BomCsv(
                  "dermalight-catalog.csv",
                  ["SKU", "نام محصول", "وضعیت", "قیمت (ریال)", "موجودی"],
                  (products ?? []).flatMap((p) =>
                    p.variants.map((v) => [v.sku, p.nameFa, p.status, v.priceMinor, v.onHand]),
                  ),
                )
              }
              style={btnSecondary}
            >
              خروجی CSV کاتالوگ
            </button>
          </div>

          <div style={{ display: "grid", gap: 6, borderTop: "1px solid #F2EEE9", paddingTop: 8 }}>
            {categories.map((c) => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.78rem", padding: "4px 8px", borderRadius: 8, background: "#FAF8F6" }}>
                <span><strong>{c.nameFa}</strong> (<code dir="ltr">{c.slug}</code>)</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(c.id);
                      setNewCatSlug(c.slug);
                      setNewCatFa(c.nameFa);
                      setNewCatEn(c.nameEn);
                    }}
                    style={{ border: "none", background: "transparent", color: "#5C2E42", fontWeight: 700, cursor: "pointer", fontSize: "0.74rem" }}
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await erpDeleteCategory(c.id);
                        if (editingCatId === c.id) setEditingCatId(null);
                        const res = await erpListCategories();
                        setCategories(res.items);
                        flash(true, `دسته‌بندی «${c.nameFa}» حذف شد.`);
                      } catch (err) {
                        flash(false, err instanceof Error ? err.message : "خطا در حذف دسته‌بندی");
                      }
                    }}
                    style={{ border: "none", background: "transparent", color: "#9E3B3B", cursor: "pointer", fontSize: "0.74rem" }}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1px solid #F2EEE9", paddingTop: 10, display: "grid", gap: 8 }}>
            {products === null ? (
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#705649" }}>در حال بارگذاری محصولات از پایگاه‌داده...</p>
            ) : products.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#705649" }}>هنوز محصولی ثبت نشده است.</p>
            ) : (
              products.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: "0.82rem", padding: "8px 10px", background: "#FAF8F6", borderRadius: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.nameFa} style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 6, border: "1px solid #E8DFD5", flexShrink: 0 }} />
                    ) : null}
                    <span>
                      <strong>{p.nameFa}</strong>{" "}
                      (<span dir="ltr">{p.variants[0]?.sku ?? "بدون واریانت"}</span> • {formatFaNumber(p.variants.length)} واریانت)
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      style={{ ...btnSecondary, minHeight: 30, padding: "0 10px", fontSize: "0.72rem", whiteSpace: "nowrap" }}
                    >
                      ویرایش کامل
                    </button>
                    <select
                      aria-label={`وضعیت ${p.nameFa}`}
                      value={p.status}
                      onChange={async (e) => {
                        const nextStatus = e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED";
                        try {
                          await erpUpdateProduct(p.id, { status: nextStatus });
                          flash(true, `وضعیت «${p.nameFa}» به ${nextStatus} تغییر یافت.`);
                          await onRefresh();
                        } catch (err) {
                          flash(false, err instanceof Error ? err.message : "خطا در تغییر وضعیت محصول");
                        }
                      }}
                      style={{ ...inputStyle, minHeight: 30, padding: "0 8px", fontSize: "0.72rem", width: "auto", maxWidth: "100%", whiteSpace: "nowrap", flexShrink: 0 }}
                    >
                      <option value="ACTIVE">ACTIVE (منتشرشده)</option>
                      <option value="DRAFT">DRAFT (پیش‌نویس)</option>
                      <option value="ARCHIVED">ARCHIVED (بایگانی)</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await erpDeleteProduct(p.id);
                          flash(true, `محصول «${p.nameFa}» حذف شد.`);
                          await onRefresh();
                        } catch (err) {
                          flash(false, err instanceof Error ? err.message : "خطا در حذف محصول");
                        }
                      }}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 10px", fontSize: "0.72rem", color: "#9E3B3B" }}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`ویرایش کامل ${editingProduct.nameFa}`}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(28, 16, 22, 0.55)",
            display: "grid",
            placeItems: "center",
            padding: 16,
          }}
        >
          <form
            onSubmit={handleSaveEdit}
            style={{
              ...cardStyle,
              width: "min(760px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              display: "grid",
              gap: 12,
              background: "#FFFFFF",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
                ویرایش کامل محصول: {editingProduct.nameFa}
              </h3>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await erpDeleteProduct(editingProduct.id);
                      flash(true, `محصول «${editingProduct.nameFa}» حذف شد.`);
                      setEditingProduct(null);
                      await onRefresh();
                    } catch (err) {
                      flash(false, err instanceof Error ? err.message : "خطا در حذف محصول");
                    }
                  }}
                  style={{ ...btnSecondary, color: "#9E3B3B" }}
                >
                  حذف محصول
                </button>
                <button type="button" onClick={() => setEditingProduct(null)} style={btnSecondary}>
                  بستن
                </button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <input aria-label="ویرایش نام فارسی" value={editNameFa} onChange={(e) => setEditNameFa(e.target.value)} required placeholder="نام فارسی" style={inputStyle} />
              <input aria-label="ویرایش نام انگلیسی" value={editNameEn} onChange={(e) => setEditNameEn(e.target.value)} required placeholder="English Name" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="ویرایش نامک" value={editSlug} onChange={(e) => setEditSlug(e.target.value)} required placeholder="slug" style={{ ...inputStyle, direction: "ltr" }} />
              <select aria-label="ویرایش دسته‌بندی" value={editCatSlug} onChange={(e) => setEditCatSlug(e.target.value)} style={inputStyle}>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.nameFa}</option>
                ))}
              </select>
              <input aria-label="ویرایش برند" value={editBrand} onChange={(e) => setEditBrand(e.target.value)} placeholder="برند" style={inputStyle} />
              <input aria-label="ویرایش برچسب" value={editBadgeFa} onChange={(e) => setEditBadgeFa(e.target.value)} placeholder="برچسب (badgeFa)" style={inputStyle} />
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input aria-label="ویرایش آدرس تصویر" value={editImageUrl} onChange={(e) => setEditImageUrl(e.target.value)} placeholder="URL تصویر" style={{ ...inputStyle, direction: "ltr", flex: 1 }} />
                <label style={{ ...btnSecondary, minHeight: 34, padding: "0 10px", fontSize: "0.74rem", display: "inline-flex", alignItems: "center", cursor: "pointer", whiteSpace: "nowrap" }}>
                  {uploadingEditImage ? "آپلود..." : "آپلود عکس"}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" style={{ display: "none" }} onChange={(e) => void handleImageFileUpload(e.target.files?.[0], "edit")} />
                </label>
                {editImageUrl ? (
                  <img src={editImageUrl} alt="پیش‌نمایش" style={{ width: 34, height: 34, objectFit: "cover", borderRadius: 6, border: "1px solid #D9CFC6" }} />
                ) : null}
              </div>
              <input aria-label="ویرایش حجم" value={editVolumeLabel} onChange={(e) => setEditVolumeLabel(e.target.value)} placeholder="حجم (مثلاً 30ml)" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="ویرایش pH" value={editPhLevel} onChange={(e) => setEditPhLevel(e.target.value)} placeholder="pH (مثلاً 5.5)" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="ویرایش کشور مبدا" value={editOriginCountry} onChange={(e) => setEditOriginCountry(e.target.value)} placeholder="کشور مبدا" style={inputStyle} />
              <select aria-label="ویرایش وضعیت" value={editStatus} onChange={(e) => setEditStatus(e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED")} style={inputStyle}>
                <option value="ACTIVE">ACTIVE (فعال)</option>
                <option value="DRAFT">DRAFT (پیش‌نویس)</option>
                <option value="ARCHIVED">ARCHIVED (بایگانی)</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: "0.82rem", fontWeight: 600 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={editIsFeatured} onChange={(e) => setEditIsFeatured(e.target.checked)} />
                محصول ویژه (Featured)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={editIsNew} onChange={(e) => setEditIsNew(e.target.checked)} />
                محصول جدید (New)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={editIsSample} onChange={(e) => setEditIsSample(e.target.checked)} />
                نمونه / تستر (isSample)
              </label>
            </div>
            <textarea aria-label="ویرایش توضیحات فارسی" value={editDescriptionFa} onChange={(e) => setEditDescriptionFa(e.target.value)} placeholder="توضیحات فارسی محصول..." rows={2} style={{ ...inputStyle, resize: "vertical" }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <input aria-label="ویرایش روش مصرف" value={editUsageFa} onChange={(e) => setEditUsageFa(e.target.value)} placeholder="روش مصرف (usageFa)" style={inputStyle} />
              <input aria-label="ویرایش هشدارها" value={editCautionsFa} onChange={(e) => setEditCautionsFa(e.target.value)} placeholder="هشدارها (cautionsFa)" style={inputStyle} />
              <input aria-label="تیپ‌های پوستی" value={editSkinTypes} onChange={(e) => setEditSkinTypes(e.target.value)} placeholder="تیپ‌های پوستی (با ویرگول)" style={inputStyle} />
              <input aria-label="دغدغه‌های پوستی" value={editConcerns} onChange={(e) => setEditConcerns(e.target.value)} placeholder="دغدغه‌ها (با ویرگول)" style={inputStyle} />
            </div>
            <input aria-label="مزایا" value={editBenefits} onChange={(e) => setEditBenefits(e.target.value)} placeholder="مزایای محصول (با ویرگول)" style={inputStyle} />
            <input aria-label="ویرایش ترکیبات INCI" value={editInciText} onChange={(e) => setEditInciText(e.target.value)} placeholder="ترکیبات INCI..." style={{ ...inputStyle, direction: "ltr" }} />

            {/* Variant Selector & Editor + Add New Variant */}
            <div style={{ borderTop: "1px solid #E8E2DC", paddingTop: 12, display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                <strong style={{ fontSize: "0.9rem" }}>مدیریت واریانت‌ها ({formatFaNumber(editingProduct.variants.length)})</strong>
                <button type="button" onClick={() => setNewVarOpen((v) => !v)} style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.76rem" }}>
                  {newVarOpen ? "بستن فرم واریانت جدید" : "+ افزودن واریانت جدید"}
                </button>
              </div>
              {editingProduct.variants.length > 0 && (
                <>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {editingProduct.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => loadVariantIntoEditor(v)}
                        style={{
                          ...btnSecondary,
                          minHeight: 32,
                          padding: "0 10px",
                          fontSize: "0.76rem",
                          background: selectedVariantId === v.id ? "#5C2E42" : "#FFFFFF",
                          color: selectedVariantId === v.id ? "#FFFFFF" : "#3D1F2D",
                        }}
                      >
                        {v.titleFa} ({v.sku})
                      </button>
                    ))}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                    <input aria-label="ویرایش کد SKU" value={editSku} onChange={(e) => setEditSku(e.target.value)} placeholder="کد SKU" style={{ ...inputStyle, direction: "ltr" }} />
                    <input aria-label="ویرایش عنوان واریانت" value={editTitleFa} onChange={(e) => setEditTitleFa(e.target.value)} placeholder="عنوان واریانت" style={inputStyle} />
                    <input aria-label="ویرایش قیمت فروش (ریال)" type="number" value={editPriceMinor} onChange={(e) => setEditPriceMinor(e.target.value)} placeholder="قیمت فروش (ریال)" style={inputStyle} />
                    <input aria-label="ویرایش قیمت خط‌خورده (ریال)" type="number" value={editCompareAtMinor} onChange={(e) => setEditCompareAtMinor(e.target.value)} placeholder="قیمت خط‌خورده (ریال)" style={inputStyle} />
                    <input aria-label="ویرایش بهای تمام‌شده (ریال)" type="number" value={editUnitCostMinor} onChange={(e) => setEditUnitCostMinor(e.target.value)} placeholder="بهای تمام‌شده (ریال)" style={inputStyle} />
                    <input aria-label="ویرایش موجودی" type="number" value={editStock} onChange={(e) => setEditStock(e.target.value)} placeholder="موجودی" style={inputStyle} />
                  </div>
                </>
              )}

              {newVarOpen && (
                <div style={{ padding: 12, borderRadius: 12, background: "#FAF8F6", border: "1px solid #E8E2DC", display: "grid", gap: 8 }}>
                  <strong style={{ fontSize: "0.84rem" }}>افزودن واریانت جدید به «{editingProduct.nameFa}»</strong>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                    <input aria-label="SKU واریانت جدید" value={newVarSku} onChange={(e) => setNewVarSku(e.target.value)} placeholder="SKU (e.g. DMV-50ML)" style={{ ...inputStyle, direction: "ltr" }} />
                    <input aria-label="عنوان واریانت جدید" value={newVarTitleFa} onChange={(e) => setNewVarTitleFa(e.target.value)} placeholder="عنوان (مثلاً ۵۰ میل)" style={inputStyle} />
                    <input aria-label="قیمت واریانت جدید" type="number" value={newVarPrice} onChange={(e) => setNewVarPrice(e.target.value)} placeholder="قیمت فروش (ریال)" style={inputStyle} />
                    <input aria-label="قیمت خط‌خورده واریانت جدید" type="number" value={newVarCompareAt} onChange={(e) => setNewVarCompareAt(e.target.value)} placeholder="قیمت خط‌خورده" style={inputStyle} />
                    <input aria-label="بهای تمام‌شده واریانت جدید" type="number" value={newVarCost} onChange={(e) => setNewVarCost(e.target.value)} placeholder="بهای تمام‌شده" style={inputStyle} />
                    <input aria-label="موجودی اولیه واریانت جدید" type="number" value={newVarStock} onChange={(e) => setNewVarStock(e.target.value)} placeholder="موجودی اولیه" style={inputStyle} />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newVarSku.trim() || !newVarTitleFa.trim()) {
                        flash(false, "کد SKU و عنوان واریانت جدید الزامی است.");
                        return;
                      }
                      try {
                        await erpCreateVariant(editingProduct.id, {
                          sku: newVarSku.trim(),
                          titleFa: newVarTitleFa.trim(),
                          priceMinor: Number(newVarPrice),
                          unitCostMinor: Number(newVarCost),
                          ...(newVarCompareAt.trim() ? { compareAtPriceMinor: Number(newVarCompareAt) } : {}),
                          initialStock: Number(newVarStock),
                        });
                        setNewVarSku("");
                        setNewVarTitleFa("");
                        setNewVarCompareAt("");
                        setNewVarOpen(false);
                        flash(true, "واریانت جدید به محصول اضافه شد.");
                        setEditingProduct(null);
                        await onRefresh();
                      } catch (err) {
                        flash(false, err instanceof Error ? err.message : "خطا در ایجاد واریانت جدید");
                      }
                    }}
                    style={btnSecondary}
                  >
                    + ثبت واریانت جدید
                  </button>
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setEditingProduct(null)} style={btnSecondary}>انصراف</button>
              <button type="submit" style={btnPrimary}>ذخیره تغییرات محصول</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function WarehousesFefoPanel({
  products,
  flash,
}: {
  products: AdminCatalogProduct[] | null;
  flash: (ok: boolean, msg: string) => void;
}) {
  const [warehouses, setWarehouses] = useState<WarehouseDto[]>([]);
  const [lots, setLots] = useState<InventoryLotDto[]>([]);
  const [variantId, setVariantId] = useState("");
  const [whId, setWhId] = useState("");
  const [lotNo, setLotNo] = useState(`LOT-${Date.now().toString().slice(-4)}`);
  const [qty, setQty] = useState("20");
  const [manufactureDate, setManufactureDate] = useState("2026-10-01");
  const [expiry, setExpiry] = useState("2028-09-01");
  const [coaHash, setCoaHash] = useState("COA-ISO-22716-2026");
  const [lotStatusFilter, setLotStatusFilter] = useState<"ALL" | "QUARANTINE" | "RELEASED" | "RECALLED">("ALL");
  const [lotSearch, setLotSearch] = useState("");
  const [editingWhId, setEditingWhId] = useState<string | null>(null);
  const [whCode, setWhCode] = useState("");
  const [whNameFa, setWhNameFa] = useState("");
  const [whCity, setWhCity] = useState("تهران");
  const [whColdChain, setWhColdChain] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [w, l] = await Promise.all([erpListWarehouses(), erpListLots()]);
      setWarehouses(w.items);
      setLots(l.items);
      if (!whId && w.items[0]) setWhId(w.items[0].id);
    } catch {
      /* ignore */
    }
  }, [whId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const variants = (products ?? []).flatMap((p) => p.variants.map((v) => ({ id: v.id, label: `${p.nameFa} (${v.sku})` })));

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18 }}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await erpReceiveLot({
                variantId: variantId || variants[0]?.id,
                warehouseId: whId || warehouses[0]?.id,
                lotNumber: lotNo,
                quantity: Number(qty),
                manufactureDate,
                expiryDate: expiry,
                coaHash,
                autoRelease: false,
              });
              flash(true, `بچ ${lotNo} در وضعیت قرنطینه کلین‌روم ثبت شد و آماده تایید دوامضایی QA است.`);
              setLotNo(`LOT-${Date.now().toString().slice(-4)}`);
              await loadAll();
            } catch (err) {
              flash(false, err instanceof Error ? err.message : "خطا در ثبت بچ");
            }
          }}
          style={{ ...cardStyle, display: "grid", gap: 10 }}
        >
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>ورود بچ جدید و قرنطینه ISO 22716</h3>
          <select aria-label="انتخاب واریانت محصول" value={variantId || variants[0]?.id || ""} onChange={(e) => setVariantId(e.target.value)} style={inputStyle}>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
          <select aria-label="انتخاب انبار" value={whId} onChange={(e) => setWhId(e.target.value)} style={inputStyle}>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>{w.nameFa} {w.isColdChain ? "❄️ زنجیره سرد" : ""}</option>
            ))}
          </select>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input aria-label="شماره بچ" value={lotNo} onChange={(e) => setLotNo(e.target.value)} required placeholder="شماره سری ساخت" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="تعداد" type="number" value={qty} onChange={(e) => setQty(e.target.value)} required placeholder="تعداد" style={inputStyle} />
            <label style={{ fontSize: "0.76rem", fontWeight: 600 }}>
              تاریخ تولید
              <input aria-label="تاریخ تولید" type="date" value={manufactureDate} onChange={(e) => setManufactureDate(e.target.value)} required style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <label style={{ fontSize: "0.76rem", fontWeight: 600 }}>
              تاریخ انقضا
              <input aria-label="تاریخ انقضا" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} required style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <input aria-label="کد گواهی CoA" value={coaHash} onChange={(e) => setCoaHash(e.target.value)} placeholder="گواهی CoA" style={{ ...inputStyle, direction: "ltr", gridColumn: "1 / -1" }} />
          </div>
          <button type="submit" style={btnPrimary}>ثبت بچ در قرنطینه QA</button>
        </form>

        <div style={{ ...cardStyle, display: "grid", gap: 10, alignContent: "start" }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>انبارهای فعال ({formatFaNumber(warehouses.length)})</h3>
          {warehouses.map((w) => (
            <div key={w.id} style={{ padding: 10, borderRadius: 10, background: "#FFFFFF", border: "1px solid #F2EEE9", fontSize: "0.84rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div>
                <strong>{w.nameFa}</strong> ({w.code}) — {w.city} {w.isColdChain ? "• زنجیره سرد فعال" : ""}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingWhId(w.id);
                  setWhCode(w.code);
                  setWhNameFa(w.nameFa);
                  setWhCity(w.city);
                  setWhColdChain(w.isColdChain);
                }}
                style={{ ...btnSecondary, minHeight: 30, padding: "0 10px", fontSize: "0.74rem" }}
              >
                ویرایش
              </button>
            </div>
          ))}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                if (editingWhId) {
                  await erpUpdateWarehouse(editingWhId, {
                    code: whCode.trim(),
                    nameFa: whNameFa.trim(),
                    city: whCity.trim(),
                    isColdChain: whColdChain,
                  });
                  setEditingWhId(null);
                  flash(true, "اطلاعات انبار بروزرسانی شد.");
                } else {
                  await erpCreateWarehouse({
                    code: whCode.trim(),
                    nameFa: whNameFa.trim(),
                    city: whCity.trim(),
                    isColdChain: whColdChain,
                  });
                  flash(true, "انبار جدید ایجاد شد.");
                }
                setWhCode("");
                setWhNameFa("");
                setWhCity("تهران");
                await loadAll();
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ذخیره انبار");
              }
            }}
            style={{ borderTop: "1px solid #F2EEE9", paddingTop: 10, display: "grid", gap: 8 }}
          >
            <strong style={{ fontSize: "0.84rem" }}>{editingWhId ? "ویرایش انبار" : "تعریف انبار جدید"}</strong>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <input aria-label="کد انبار" value={whCode} onChange={(e) => setWhCode(e.target.value)} required placeholder="WH-WEST" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="نام فارسی انبار" value={whNameFa} onChange={(e) => setWhNameFa(e.target.value)} required placeholder="انبار کلین‌روم غرب" style={inputStyle} />
              <input aria-label="شهر انبار" value={whCity} onChange={(e) => setWhCity(e.target.value)} required placeholder="تهران" style={inputStyle} />
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>
              <input type="checkbox" checked={whColdChain} onChange={(e) => setWhColdChain(e.target.checked)} />
              مجهز به زنجیره سرد (Cold Chain)
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" style={btnSecondary}>
                {editingWhId ? "ذخیره ویرایش انبار" : "+ ثبت انبار جدید"}
              </button>
              {editingWhId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingWhId(null);
                    setWhCode("");
                    setWhNameFa("");
                    setWhCity("تهران");
                  }}
                  style={btnSecondary}
                >
                  انصراف
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>دفتر کل سری‌های ساخت (FEFO بر اساس نزدیک‌ترین انقضا)</h3>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <input
              aria-label="جستجوی بچ یا SKU"
              value={lotSearch}
              onChange={(e) => setLotSearch(e.target.value)}
              placeholder="جستجوی بچ یا SKU..."
              style={{ ...inputStyle, width: 170, minHeight: 36 }}
            />
            {(["ALL", "QUARANTINE", "RELEASED", "RECALLED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setLotStatusFilter(st)}
                style={{ ...btnSecondary, minHeight: 34, padding: "0 10px", fontSize: "0.74rem", background: lotStatusFilter === st ? "#5C2E42" : "#FFFFFF", color: lotStatusFilter === st ? "#FFF" : "#3D1F2D" }}
              >
                {st === "ALL" ? "همه" : st}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          {lots
            .filter((l) => (lotStatusFilter === "ALL" ? true : l.status === lotStatusFilter))
            .filter((l) => {
              const q = lotSearch.trim().toLowerCase();
              return !q || l.lotNumber.toLowerCase().includes(q) || (l.variant?.sku ?? "").toLowerCase().includes(q) || (l.variant?.product?.nameFa ?? "").toLowerCase().includes(q);
            })
            .map((l) => (
            <div key={l.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: "0.84rem" }}>
              <div>
                <strong>{l.lotNumber}</strong> — {l.variant?.product?.nameFa} ({l.variant?.sku})
                <div style={{ color: "#594F53" }}>
                  انبار: {l.warehouse?.nameFa} | آماده: {formatFaNumber(l.onHand)} | قرنطینه: {formatFaNumber(l.quarantined)} | انقضا: {l.expiryDate} | وضعیت: <strong>{l.status}</strong>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {l.status === "QUARANTINE" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await erpReleaseLot(l.id);
                      flash(true, `بچ ${l.lotNumber} با تایید دوامضایی آزاد و قابل فروش شد.`);
                      await loadAll();
                    }}
                    style={btnPrimary}
                  >
                    آزادسازی دوامضایی QA
                  </button>
                )}
                {l.status === "RELEASED" && (
                  <button
                    type="button"
                    onClick={async () => {
                      const plan = await erpRecallLot(l.id, "فراخوان احتیاطی کنترل کیفیت کلین‌روم");
                      flash(false, `بچ ${l.lotNumber} فراخوان شد! گزارش ردیابی صادر گردید (${String(plan.recallId)}).`);
                      await loadAll();
                    }}
                    style={{ ...btnSecondary, color: "#9E3B3B" }}
                  >
                    فراخوان و قرنطینه (Recall)
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SuppliersProcurementPanel({
  products,
  flash,
}: {
  products: AdminCatalogProduct[] | null;
  flash: (ok: boolean, msg: string) => void;
}) {
  const [suppliers, setSuppliers] = useState<Array<{ id: string; code: string; nameFa: string; contactName: string; phone: string; email?: string | null; city?: string | null; leadTimeDays: number }>>([]);
  const [warehouses, setWarehouses] = useState<WarehouseDto[]>([]);
  const [pos, setPos] = useState<PurchaseOrderDto[]>([]);
  const [supId, setSupId] = useState("");
  const [whId, setWhId] = useState("");
  const [varId, setVarId] = useState("");
  const [qty, setQty] = useState("25");
  const [unitCost, setUnitCost] = useState("1250000");
  const [poManufactureDate, setPoManufactureDate] = useState("2026-11-01");
  const [poExpiryDate, setPoExpiryDate] = useState("2028-11-01");
  const [editingSupId, setEditingSupId] = useState<string | null>(null);
  const [supCode, setSupCode] = useState("");
  const [supNameFa, setSupNameFa] = useState("");
  const [supContact, setSupContact] = useState("");
  const [supPhone, setSupPhone] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supCity, setSupCity] = useState("تهران");
  const [supLeadDays, setSupLeadDays] = useState("7");

  const loadAll = useCallback(async () => {
    try {
      const [s, w, p] = await Promise.all([erpListSuppliers(), erpListWarehouses(), erpListPurchaseOrders()]);
      setSuppliers(s.items);
      setWarehouses(w.items);
      setPos(p.items);
      if (!supId && s.items[0]) setSupId(s.items[0].id);
      if (!whId && w.items[0]) setWhId(w.items[0].id);
    } catch {
      /* ignore */
    }
  }, [supId, whId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const variants = (products ?? []).flatMap((p) => p.variants.map((v) => ({ id: v.id, label: `${p.nameFa} (${v.sku})` })));

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await erpCreatePurchaseOrder({
              supplierId: supId || suppliers[0]?.id,
              warehouseId: whId || warehouses[0]?.id,
              lines: [{ variantId: varId || variants[0]?.id, orderedQty: Number(qty), unitCostMinor: Number(unitCost) }],
              note: "سفارش تامین استاندارد کلین‌روم",
            });
            flash(true, "سفارش خرید (PO) ثبت شد.");
            await loadAll();
          } catch (err) {
            flash(false, err instanceof Error ? err.message : "خطا در ثبت PO");
          }
        }}
        style={{ ...cardStyle, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, alignItems: "end" }}
      >
        <label style={{ fontSize: "0.8rem", fontWeight: 600 }}>
          تامین‌کننده
          <select aria-label="تامین‌کننده PO" value={supId || suppliers[0]?.id || ""} onChange={(e) => setSupId(e.target.value)} style={inputStyle}>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.nameFa}</option>
            ))}
          </select>
        </label>
        <label style={{ fontSize: "0.8rem", fontWeight: 600 }}>
          کالا / واریانت
          <select aria-label="کالای PO" value={varId || variants[0]?.id || ""} onChange={(e) => setVarId(e.target.value)} style={inputStyle}>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        </label>
        <label style={{ fontSize: "0.8rem", fontWeight: 600 }}>
          تعداد سفارش
          <input aria-label="تعداد سفارش خرید" type="number" value={qty} onChange={(e) => setQty(e.target.value)} style={inputStyle} />
        </label>
        <label style={{ fontSize: "0.8rem", fontWeight: 600 }}>
          بهای واحد خرید (ریال)
          <input aria-label="بهای واحد خرید" type="number" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} style={inputStyle} />
        </label>
        <button type="submit" style={btnPrimary}>+ صدور سفارش خرید (PO)</button>
      </form>

      {/* Supplier Create / Edit Form + Suppliers Table */}
      <div style={{ ...cardStyle, display: "grid", gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
          {editingSupId ? "ویرایش اطلاعات تامین‌کننده" : "تامین‌کنندگان تاییدشده کلین‌روم"} ({formatFaNumber(suppliers.length)})
        </h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const payload = {
                code: supCode.trim(),
                nameFa: supNameFa.trim(),
                contactName: supContact.trim(),
                phone: supPhone.trim(),
                email: supEmail.trim() || undefined,
                city: supCity.trim() || undefined,
                leadTimeDays: Number(supLeadDays) || 7,
              };
              if (editingSupId) {
                await erpUpdateSupplier(editingSupId, payload);
                setEditingSupId(null);
                flash(true, "اطلاعات تامین‌کننده بروزرسانی شد.");
              } else {
                await erpCreateSupplier(payload);
                flash(true, "تامین‌کننده جدید اضافه شد.");
              }
              setSupCode(""); setSupNameFa(""); setSupContact(""); setSupPhone(""); setSupEmail(""); setSupCity("تهران"); setSupLeadDays("7");
              await loadAll();
            } catch (err) {
              flash(false, err instanceof Error ? err.message : "خطا در ذخیره تامین‌کننده");
            }
          }}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8, alignItems: "end" }}
        >
          <input aria-label="کد تامین‌کننده" value={supCode} onChange={(e) => setSupCode(e.target.value)} required placeholder="SUP-001" style={{ ...inputStyle, direction: "ltr" }} />
          <input aria-label="نام تامین‌کننده" value={supNameFa} onChange={(e) => setSupNameFa(e.target.value)} required placeholder="نام شرکت / آزمایشگاه" style={inputStyle} />
          <input aria-label="نام رابط" value={supContact} onChange={(e) => setSupContact(e.target.value)} required placeholder="نام رابط (مهندس ...)" style={inputStyle} />
          <input aria-label="تلفن تامین‌کننده" value={supPhone} onChange={(e) => setSupPhone(e.target.value)} required placeholder="021..." style={{ ...inputStyle, direction: "ltr" }} />
          <input aria-label="ایمیل تامین‌کننده" value={supEmail} onChange={(e) => setSupEmail(e.target.value)} placeholder="ایمیل (اختیاری)" style={{ ...inputStyle, direction: "ltr" }} />
          <input aria-label="شهر تامین‌کننده" value={supCity} onChange={(e) => setSupCity(e.target.value)} placeholder="شهر" style={inputStyle} />
          <input aria-label="زمان تامین (روز)" type="number" value={supLeadDays} onChange={(e) => setSupLeadDays(e.target.value)} placeholder="Lead Time (روز)" style={inputStyle} />
          <div style={{ display: "flex", gap: 6 }}>
            <button type="submit" style={btnPrimary}>{editingSupId ? "ذخیره ویرایش" : "+ ثبت تامین‌کننده"}</button>
            {editingSupId && (
              <button
                type="button"
                onClick={() => {
                  setEditingSupId(null);
                  setSupCode(""); setSupNameFa(""); setSupContact(""); setSupPhone(""); setSupEmail(""); setSupCity("تهران"); setSupLeadDays("7");
                }}
                style={btnSecondary}
              >
                انصراف
              </button>
            )}
          </div>
        </form>

        <div style={{ overflowX: "auto" }}>
          <table className="dv-admin-table" style={{ width: "100%", boxShadow: "none" }}>
            <thead>
              <tr>
                <th>کد</th>
                <th>نام تامین‌کننده</th>
                <th>رابط</th>
                <th>تلفن</th>
                <th>زمان تامین (روز)</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.id}>
                  <td dir="ltr">{s.code}</td>
                  <td>{s.nameFa}</td>
                  <td>{s.contactName}</td>
                  <td dir="ltr">{s.phone}</td>
                  <td>{formatFaNumber(s.leadTimeDays)} روز</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSupId(s.id);
                        setSupCode(s.code);
                        setSupNameFa(s.nameFa);
                        setSupContact(s.contactName);
                        setSupPhone(s.phone);
                        setSupEmail(s.email ?? "");
                        setSupCity(s.city ?? "تهران");
                        setSupLeadDays(String(s.leadTimeDays ?? 7));
                      }}
                      style={{ ...btnSecondary, minHeight: 30, padding: "0 10px", fontSize: "0.74rem" }}
                    >
                      ویرایش
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>سفارش‌های خرید و انطباق سه‌طرفه (PO ⇄ GRN ⇄ فاکتور)</h3>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", fontSize: "0.8rem", fontWeight: 600 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              تولید بچ تحویلی:
              <input aria-label="تاریخ تولید PO" type="date" value={poManufactureDate} onChange={(e) => setPoManufactureDate(e.target.value)} style={{ ...inputStyle, width: 150, minHeight: 34, direction: "ltr" }} />
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              انقضا:
              <input aria-label="تاریخ انقضا PO" type="date" value={poExpiryDate} onChange={(e) => setPoExpiryDate(e.target.value)} style={{ ...inputStyle, width: 150, minHeight: 34, direction: "ltr" }} />
            </label>
          </div>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {pos.map((po) => (
            <div key={po.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: "0.84rem" }}>
              <div>
                <strong>{po.poNumber}</strong> — {po.supplier?.nameFa} → {po.warehouse?.nameFa}
                <div style={{ color: "#594F53" }}>جمع: {formatPrice(po.subtotalMinor, "IRR")} • وضعیت: {po.status} • رسیدها: {po.receipts?.length ?? 0}</div>
              </div>
              {po.status !== "RECEIVED" && (
                <button
                  type="button"
                  onClick={async () => {
                    await erpReceivePurchaseOrder(po.id, {
                      invoiceRef: `INV-SUP-${po.poNumber}`,
                      invoiceSubtotalMinor: po.subtotalMinor,
                      manufactureDate: poManufactureDate,
                      expiryDate: poExpiryDate,
                    });
                    flash(true, `کالای ${po.poNumber} تحویل، بچ تولید و سند حسابداری ۳طرفه ثبت شد.`);
                    await loadAll();
                  }}
                  style={btnPrimary}
                >
                  تحویل انبار (GRN + سند مالی + بچ)
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FinancePromosRmaPanel({
  flash,
}: {
  flash: (ok: boolean, msg: string) => void;
}) {
  const [accounts, setAccounts] = useState<Array<{ id: string; code: string; nameFa: string; type: string; balanceMinor: number }>>([]);
  const [trialBalance, setTrialBalance] = useState<{ totalDebitMinor: number; totalCreditMinor: number; isBalanced: boolean } | null>(null);
  const [journals, setJournals] = useState<GlJournalEntryDto[]>([]);
  const [coupons, setCoupons] = useState<PromoCouponDto[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<AdminCatalogProduct[]>([]);
  const [returns, setReturns] = useState<ReturnRequestDto[]>([]);
  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [titleFa, setTitleFa] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENT" | "FIXED_MINOR">("PERCENT");
  const [val, setVal] = useState("15");
  const [minOrderMinor, setMinOrderMinor] = useState("500000");
  const [maxDiscountMinor, setMaxDiscountMinor] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [assignedPhone, setAssignedPhone] = useState("");
  const [issuerPhone, setIssuerPhone] = useState("");
  const [referrerBonusPoints, setReferrerBonusPoints] = useState("");
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [couponActive, setCouponActive] = useState(true);
  const [historyModal, setHistoryModal] = useState<{
    coupon: PromoCouponDto;
    data: CouponHistoryDto | null;
    loading: boolean;
    error: string | null;
  } | null>(null);
  const [rmaEdits, setRmaEdits] = useState<Record<string, { refundMinor: string; resolutionNote: string }>>({});
  const [jDesc, setJDesc] = useState("تعدیل صندوق آزمایشی");
  const [jAmount, setJAmount] = useState("100000");
  const [debitAcc, setDebitAcc] = useState("1010");
  const [creditAcc, setCreditAcc] = useState("4000");

  const resetCouponForm = useCallback(() => {
    setEditingCouponId(null);
    setCode("");
    setTitleFa("");
    setDiscountType("PERCENT");
    setVal("15");
    setMinOrderMinor("500000");
    setMaxDiscountMinor("");
    setMaxUses("");
    setExpiresAt("");
    setAssignedPhone("");
    setIssuerPhone("");
    setReferrerBonusPoints("");
    setSelectedProductIds([]);
    setCouponActive(true);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [a, j, c, r, tb, prods] = await Promise.all([
        erpListGlAccounts(),
        erpListGlJournals(),
        erpListCoupons(),
        erpListReturns(),
        erpGetTrialBalance(),
        adminListCatalogProducts().catch(() => [] as AdminCatalogProduct[]),
      ]);
      setAccounts(a.items);
      setJournals(j.items);
      setCoupons(c.items);
      setReturns(r.items);
      setTrialBalance(tb);
      setCatalogProducts(prods);
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در بارگذاری اطلاعات مالی و کدهای تخفیف");
    }
  }, [flash]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {/* GL Chart of Accounts & Manual Balanced Entry */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 18 }}>
        <div style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
            <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>کدینگ و مانده حساب‌های دفترکل (Double-Entry GL)</h3>
            {trialBalance && (
              <span style={{ padding: "3px 10px", borderRadius: 999, background: trialBalance.isBalanced ? "#EBF3EF" : "#FCEEEE", color: trialBalance.isBalanced ? "#2B5E4B" : "#9E3B3B", fontSize: "0.74rem", fontWeight: 700 }}>
                {trialBalance.isBalanced ? "تراز آزمایشی: متوازن ✓" : "نامتوازن !"} • گردش: {formatPrice(trialBalance.totalDebitMinor, "IRR")}
              </span>
            )}
          </div>
          <div style={{ display: "grid", gap: 6 }}>
            {accounts.map((acc) => (
              <div key={acc.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", background: "#FFFFFF", borderRadius: 10, fontSize: "0.82rem" }}>
                <span><strong>{acc.code}</strong> — {acc.nameFa} ({acc.type})</span>
                <strong>{formatPrice(acc.balanceMinor, "IRR")}</strong>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await erpCreateGlJournal({
                  description: jDesc,
                  refType: "MANUAL",
                  refId: `man-${Date.now()}`,
                  lines: [
                    { accountCode: debitAcc, debitMinor: Number(jAmount), creditMinor: 0 },
                    { accountCode: creditAcc, debitMinor: 0, creditMinor: Number(jAmount) },
                  ],
                });
                flash(true, "سند دوطرفه متوازن در دفترکل ثبت شد.");
                await loadAll();
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "سند نامتوازن یا خطا");
              }
            }}
            style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
          >
            <select aria-label="سرفصل بدهکار" value={debitAcc} onChange={(e) => setDebitAcc(e.target.value)} style={inputStyle}>
              {accounts.map((a) => (
                <option key={`d-${a.code}`} value={a.code}>بدهکار: {a.code} ({a.nameFa})</option>
              ))}
            </select>
            <select aria-label="سرفصل بستانکار" value={creditAcc} onChange={(e) => setCreditAcc(e.target.value)} style={inputStyle}>
              {accounts.map((a) => (
                <option key={`c-${a.code}`} value={a.code}>بستانکار: {a.code} ({a.nameFa})</option>
              ))}
            </select>
            <input aria-label="شرح سند حسابداری" value={jDesc} onChange={(e) => setJDesc(e.target.value)} style={inputStyle} />
            <input aria-label="مبلغ سند (ریال)" type="number" value={jAmount} onChange={(e) => setJAmount(e.target.value)} style={inputStyle} />
            <button type="submit" style={{ ...btnPrimary, gridColumn: "1 / -1" }}>ثبت سند متوازن در دفترکل</button>
          </form>
        </div>

        {/* Promo Coupons CRUD */}
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 10px", fontSize: "1.05rem", fontWeight: 800 }}>
            {editingCouponId ? "ویرایش کد تخفیف" : `کدهای تخفیف زنده فروشگاه (${formatFaNumber(coupons.length)})`}
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const payload: Record<string, unknown> = {
                  code: code.trim().toUpperCase(),
                  titleFa: titleFa.trim(),
                  discountType,
                  value: Number(val),
                  minOrderMinor: Number(minOrderMinor) || 0,
                  maxDiscountMinor: maxDiscountMinor.trim() ? Number(maxDiscountMinor) : null,
                  maxUses: maxUses.trim() ? Number(maxUses) : null,
                  expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
                  assignedPhone: assignedPhone.trim() || null,
                  issuerPhone: issuerPhone.trim() || null,
                  referrerBonusPoints: referrerBonusPoints.trim() ? Number(referrerBonusPoints) : 0,
                  productIdsJson: selectedProductIds.length > 0 ? selectedProductIds : null,
                  isActive: couponActive,
                };
                if (editingCouponId) {
                  await erpUpdatePromoCoupon(editingCouponId, payload);
                  flash(true, "کد تخفیف بروزرسانی شد.");
                } else {
                  await erpUpsertCoupon(payload);
                  flash(true, "کد تخفیف ذخیره شد و در تسویه‌حساب فعال است.");
                }
                resetCouponForm();
                await loadAll();
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ثبت کد تخفیف");
              }
            }}
            style={{ display: "grid", gap: 8, marginBottom: 12 }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input aria-label="کد تخفیف" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="WINTER15" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="عنوان کمپین" value={titleFa} onChange={(e) => setTitleFa(e.target.value)} required placeholder="کمپین زمستانی" style={inputStyle} />
              <select aria-label="نوع تخفیف" value={discountType} onChange={(e) => setDiscountType(e.target.value as "PERCENT" | "FIXED_MINOR")} style={inputStyle}>
                <option value="PERCENT">درصدی (PERCENT)</option>
                <option value="FIXED_MINOR">مبلغ ثابت ریال (FIXED_MINOR)</option>
              </select>
              <input aria-label="مقدار تخفیف" type="number" value={val} onChange={(e) => setVal(e.target.value)} required placeholder={discountType === "PERCENT" ? "درصد (مثلاً 15)" : "مبلغ (ریال)"} style={inputStyle} />
              <input aria-label="حداقل مبلغ سفارش (ریال)" type="number" value={minOrderMinor} onChange={(e) => setMinOrderMinor(e.target.value)} placeholder="حداقل سفارش (ریال)" style={inputStyle} />
              <input aria-label="سقف تخفیف (ریال)" type="number" value={maxDiscountMinor} onChange={(e) => setMaxDiscountMinor(e.target.value)} placeholder="سقف تخفیف (اختیاری)" style={inputStyle} />
              <input aria-label="سقف تعداد مصرف" type="number" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="سقف تعداد مصرف (اختیاری)" style={inputStyle} />
              <input aria-label="تاریخ انقضای کد تخفیف" type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="شماره موبایل کاربر مجاز — اختیاری" value={assignedPhone} onChange={(e) => setAssignedPhone(e.target.value)} placeholder="شماره موبایل کاربر مجاز — اختیاری" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="شماره موبایل صادرکننده / معرف — اختیاری" value={issuerPhone} onChange={(e) => setIssuerPhone(e.target.value)} placeholder="شماره موبایل صادرکننده / معرف — اختیاری" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="امتیاز پاداش صادرکننده در هر خرید" type="number" min={0} value={referrerBonusPoints} onChange={(e) => setReferrerBonusPoints(e.target.value)} placeholder="امتیاز پاداش صادرکننده در هر خرید" style={{ ...inputStyle, gridColumn: "1 / -1" }} />
            </div>

            <div style={{ border: "1px solid #EAE2DA", borderRadius: 12, padding: "10px 12px", background: "#FAF7F4" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 8 }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#3B2F33" }}>
                  محدودیت محصولات خاص ({selectedProductIds.length === 0 ? "همه محصولات" : `${formatFaNumber(selectedProductIds.length)} محصول انتخاب‌شده`})
                </span>
                {selectedProductIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedProductIds([])}
                    style={{ ...btnSecondary, minHeight: 24, padding: "0 8px", fontSize: "0.72rem" }}
                  >
                    پاک کردن انتخاب‌ها
                  </button>
                )}
              </div>
              {catalogProducts.length === 0 ? (
                <p style={{ margin: 0, fontSize: "0.75rem", color: "#705649" }}>محصولی بارگذاری نشد؛ بدون انتخاب، کد برای همه محصولات معتبر است.</p>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(185px, 1fr))", gap: 6, maxHeight: 130, overflowY: "auto", paddingLeft: 4 }}>
                  {catalogProducts.map((prod) => {
                    const checked = selectedProductIds.includes(prod.id);
                    return (
                      <label
                        key={prod.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: "0.76rem",
                          padding: "4px 6px",
                          borderRadius: 8,
                          background: checked ? "#F3E8E2" : "#FFFFFF",
                          border: `1px solid ${checked ? "#C69C8D" : "#EFE9E2"}`,
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProductIds((prev) => (prev.includes(prod.id) ? prev : [...prev, prod.id]));
                            } else {
                              setSelectedProductIds((prev) => prev.filter((id) => id !== prod.id));
                            }
                          }}
                        />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={prod.nameFa}>
                          {prod.nameFa}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>
              <input type="checkbox" checked={couponActive} onChange={(e) => setCouponActive(e.target.checked)} />
              کد تخفیف فعال باشد (isActive)
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" style={{ ...btnPrimary, flex: 1 }}>
                {editingCouponId ? "ذخیره ویرایش کد تخفیف" : "ثبت کد تخفیف"}
              </button>
              {editingCouponId && (
                <button
                  type="button"
                  onClick={resetCouponForm}
                  style={btnSecondary}
                >
                  انصراف
                </button>
              )}
            </div>
          </form>
          <div style={{ display: "grid", gap: 6, maxHeight: 300, overflowY: "auto" }}>
            {coupons.map((c) => {
              const restrictedCount = Array.isArray(c.productIdsJson) ? c.productIdsJson.length : 0;
              return (
                <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "10px 12px", background: "#FFFFFF", border: "1px solid #F2EEE9", borderRadius: 10, fontSize: "0.82rem" }}>
                  <div style={{ display: "grid", gap: 4 }}>
                    <div>
                      <strong style={{ direction: "ltr" }}>{c.code}</strong> — {c.titleFa} ({formatFaNumber(c.value)}{c.discountType === "PERCENT" ? "٪" : " ریال"})
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "#594F53" }}>
                      حداقل: {formatPrice(c.minOrderMinor, "IRR")} • مصرف: {formatFaNumber(c.usedCount)}{c.maxUses ? `/${formatFaNumber(c.maxUses)}` : ""} • {c.isActive ? "فعال" : "غیرفعال"}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, fontSize: "0.72rem" }}>
                      <span style={{ padding: "2px 8px", borderRadius: 999, background: restrictedCount > 0 ? "#FBF3EB" : "#EBF3EF", color: restrictedCount > 0 ? "#8A5424" : "#2B5E4B", fontWeight: 700 }}>
                        {restrictedCount > 0 ? `محدود به ${formatFaNumber(restrictedCount)} محصول` : "همه محصولات"}
                      </span>
                      {c.issuerPhone && (
                        <span style={{ padding: "2px 8px", borderRadius: 999, background: "#F3EFF8", color: "#553C7B", fontWeight: 700 }}>
                          معرف/صادرکننده: <span dir="ltr">{c.issuerPhone}</span>
                        </span>
                      )}
                      {c.assignedPhone && (
                        <span style={{ padding: "2px 8px", borderRadius: 999, background: "#EEF4FB", color: "#2A5480", fontWeight: 700 }}>
                          کاربر مجاز: <span dir="ltr">{c.assignedPhone}</span>
                        </span>
                      )}
                      {typeof c.referrerBonusPoints === "number" && c.referrerBonusPoints > 0 && (
                        <span style={{ padding: "2px 8px", borderRadius: 999, background: "#FDF4E7", color: "#8C5A16", fontWeight: 700 }}>
                          پاداش معرف: {formatFaNumber(c.referrerBonusPoints)} امتیاز
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    <button
                      type="button"
                      onClick={async () => {
                        setHistoryModal({ coupon: c, data: null, loading: true, error: null });
                        try {
                          const data = await erpGetCouponHistory(c.id);
                          setHistoryModal({ coupon: c, data, loading: false, error: null });
                        } catch (err) {
                          setHistoryModal({
                            coupon: c,
                            data: null,
                            loading: false,
                            error: err instanceof Error ? err.message : "خطا در دریافت سابقه و امتیازات کد",
                          });
                        }
                      }}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 8px", fontSize: "0.72rem", background: "#F8F3EE", color: "#4D372E" }}
                    >
                      سابقه و امتیازات کد
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCouponId(c.id);
                        setCode(c.code);
                        setTitleFa(c.titleFa);
                        setDiscountType(c.discountType);
                        setVal(String(c.value));
                        setMinOrderMinor(String(c.minOrderMinor));
                        setMaxDiscountMinor(c.maxDiscountMinor != null ? String(c.maxDiscountMinor) : "");
                        setMaxUses(c.maxUses != null ? String(c.maxUses) : "");
                        setExpiresAt(c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : "");
                        setAssignedPhone(c.assignedPhone ?? "");
                        setIssuerPhone(c.issuerPhone ?? "");
                        setReferrerBonusPoints(c.referrerBonusPoints != null && c.referrerBonusPoints > 0 ? String(c.referrerBonusPoints) : "");
                        setSelectedProductIds(Array.isArray(c.productIdsJson) ? c.productIdsJson : []);
                        setCouponActive(c.isActive);
                      }}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 8px", fontSize: "0.72rem" }}
                    >
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await erpUpdatePromoCoupon(c.id, { isActive: !c.isActive });
                          flash(true, `وضعیت کد ${c.code} تغییر یافت.`);
                          await loadAll();
                        } catch (err) {
                          flash(false, err instanceof Error ? err.message : "خطا در تغییر وضعیت");
                        }
                      }}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 8px", fontSize: "0.72rem" }}
                    >
                      {c.isActive ? "غیرفعال" : "فعال"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await erpDeletePromoCoupon(c.id);
                          if (editingCouponId === c.id) resetCouponForm();
                          flash(true, `کد تخفیف ${c.code} حذف شد.`);
                          await loadAll();
                        } catch (err) {
                          flash(false, err instanceof Error ? err.message : "خطا در حذف کد تخفیف");
                        }
                      }}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 8px", fontSize: "0.72rem", color: "#9E3B3B" }}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {historyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`سابقه و امتیازات کد ${historyModal.coupon.code}`}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 70,
            background: "rgba(31, 26, 28, 0.48)",
            display: "grid",
            placeItems: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 680,
              maxHeight: "86vh",
              overflowY: "auto",
              background: "#FFFFFF",
              borderRadius: 20,
              border: "1px solid #E8E2DC",
              padding: "20px 22px",
              boxShadow: "0 20px 50px rgba(31, 26, 28, 0.22)",
              display: "grid",
              gap: 14,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <h4 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
                  سابقه و امتیازات کد <span dir="ltr">{historyModal.coupon.code}</span>
                </h4>
                <div style={{ fontSize: "0.78rem", color: "#705649" }}>{historyModal.coupon.titleFa}</div>
              </div>
              <button
                type="button"
                aria-label="بستن پنجره سابقه کد"
                onClick={() => setHistoryModal(null)}
                style={{ ...btnSecondary, minHeight: 32, padding: "0 10px" }}
              >
                <X size={16} />
              </button>
            </div>

            {historyModal.loading ? (
              <p style={{ margin: 0, fontSize: "0.86rem", color: "#594F53" }}>در حال بارگذاری سابقه کد...</p>
            ) : historyModal.error ? (
              <p style={{ margin: 0, fontSize: "0.86rem", color: "#9E3B3B" }}>{historyModal.error}</p>
            ) : historyModal.data ? (
              <div style={{ display: "grid", gap: 14 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
                  <div style={{ padding: "10px 12px", borderRadius: 12, background: "#FAF7F4", border: "1px solid #EFE9E2", fontSize: "0.8rem" }}>
                    <div style={{ color: "#705649", marginBottom: 2 }}>صادرکننده / معرف</div>
                    <strong dir="ltr">{historyModal.data.issuer?.phone || historyModal.coupon.issuerPhone || "—"}</strong>
                    {historyModal.data.issuer?.fullName && <div style={{ fontSize: "0.74rem", color: "#594F53" }}>{historyModal.data.issuer.fullName}</div>}
                  </div>
                  <div style={{ padding: "10px 12px", borderRadius: 12, background: "#FAF7F4", border: "1px solid #EFE9E2", fontSize: "0.8rem" }}>
                    <div style={{ color: "#705649", marginBottom: 2 }}>کاربر مجاز</div>
                    <strong dir="ltr">{historyModal.data.assignedCustomer?.phone || historyModal.coupon.assignedPhone || "همه کاربران"}</strong>
                    {historyModal.data.assignedCustomer?.fullName && <div style={{ fontSize: "0.74rem", color: "#594F53" }}>{historyModal.data.assignedCustomer.fullName}</div>}
                  </div>
                  <div style={{ padding: "10px 12px", borderRadius: 12, background: "#FDF4E7", border: "1px solid #F2DEC0", fontSize: "0.8rem" }}>
                    <div style={{ color: "#8C5A16", marginBottom: 2 }}>مجموع امتیازات اعطاشده</div>
                    <strong>
                      {formatFaNumber(
                        historyModal.data.totalPointsAwarded ??
                          (historyModal.data.pointsAwarded ?? []).reduce((sum, p) => sum + (p.deltaPoints || 0), 0),
                      )}{" "}
                      امتیاز
                    </strong>
                  </div>
                </div>

                <div>
                  <h5 style={{ margin: "0 0 8px", fontSize: "0.9rem", fontWeight: 800 }}>
                    سفارش‌های استفاده‌شده ({formatFaNumber(historyModal.data.orders.length)})
                  </h5>
                  {historyModal.data.orders.length === 0 ? (
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "#705649" }}>هنوز سفارشی با این کد ثبت نشده است.</p>
                  ) : (
                    <div style={{ display: "grid", gap: 6, maxHeight: 200, overflowY: "auto" }}>
                      {historyModal.data.orders.map((ord) => (
                        <div key={ord.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "8px 10px", borderRadius: 10, border: "1px solid #EFE9E2", fontSize: "0.8rem" }}>
                          <div>
                            <strong dir="ltr">{ord.orderNumber || ord.id}</strong>
                            {ord.customerPhone && <span style={{ marginRight: 8, color: "#594F53" }} dir="ltr">{ord.customerPhone}</span>}
                            {ord.customerName && <span style={{ marginRight: 6, color: "#705649" }}>({ord.customerName})</span>}
                          </div>
                          <div style={{ display: "flex", gap: 10, alignItems: "center", fontSize: "0.76rem" }}>
                            {typeof ord.discountMinor === "number" && <span>تخفیف: {formatPrice(ord.discountMinor, "IRR")}</span>}
                            {typeof ord.totalMinor === "number" && <strong>کل: {formatPrice(ord.totalMinor, "IRR")}</strong>}
                            {ord.status && <span style={{ padding: "2px 8px", borderRadius: 999, background: "#F4F0EC" }}>{ord.status}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h5 style={{ margin: "0 0 8px", fontSize: "0.9rem", fontWeight: 800 }}>
                    امتیازات ثبت‌شده ({formatFaNumber((historyModal.data.pointsAwarded ?? []).length)})
                  </h5>
                  {!historyModal.data.pointsAwarded || historyModal.data.pointsAwarded.length === 0 ? (
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "#705649" }}>امتیاز پاداشی برای این کد ثبت نشده است.</p>
                  ) : (
                    <div style={{ display: "grid", gap: 6, maxHeight: 170, overflowY: "auto" }}>
                      {historyModal.data.pointsAwarded.map((pt) => (
                        <div key={pt.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 10, border: "1px solid #EFE9E2", fontSize: "0.8rem" }}>
                          <div>
                            <strong>+{formatFaNumber(pt.deltaPoints)} امتیاز</strong>
                            {pt.phone && <span style={{ marginRight: 8, color: "#594F53" }} dir="ltr">{pt.phone}</span>}
                            {(pt.note || pt.reason) && <div style={{ fontSize: "0.74rem", color: "#705649" }}>{pt.note || pt.reason}</div>}
                          </div>
                          <span style={{ fontSize: "0.72rem", color: "#8B7D82" }} dir="ltr">
                            {new Date(pt.createdAt).toLocaleDateString("fa-IR")}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Returns RMA */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 10px", fontSize: "1.05rem", fontWeight: 800 }}>مدیریت مرجوعی‌ها و بازرسی کلینیکی کالا (RMA)</h3>
        {returns.length === 0 ? (
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#705649" }}>درخواست مرجوعی ثبت‌شده‌ای وجود ندارد.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {returns.map((r) => {
              const edit = rmaEdits[r.id] ?? { refundMinor: "", resolutionNote: "" };
              const resolveRma = async (nextStatus: string, fallbackNote: string, okMsg: string) => {
                try {
                  const refundVal = edit.refundMinor.trim() ? Number(edit.refundMinor) : undefined;
                  await erpResolveReturn(r.id, {
                    status: nextStatus,
                    resolutionNote: edit.resolutionNote.trim() || fallbackNote,
                    ...(refundVal !== undefined && Number.isFinite(refundVal) ? { refundMinor: refundVal } : {}),
                  });
                  flash(true, okMsg);
                  await loadAll();
                } catch (err) {
                  flash(false, err instanceof Error ? err.message : "خطا در ثبت وضعیت مرجوعی");
                }
              };
              return (
                <div key={r.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "grid", gap: 8, fontSize: "0.84rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <span>
                      <strong>{r.rmaNumber}</strong> — سفارش {r.orderId.slice(-8)} ({r.customerPhone}) — {r.reasonFa}
                    </span>
                    <strong>وضعیت: {r.status}</strong>
                  </div>
                  {(r.status === "REQUESTED" || r.status === "APPROVED" || r.status === "APPROVED_RESTOCK" || r.status === "APPROVED_QUARANTINE") && (
                    <div style={{ display: "grid", gap: 8 }}>
                      <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 8 }}>
                        <input
                          aria-label={`مبلغ استرداد ${r.rmaNumber}`}
                          type="number"
                          value={edit.refundMinor}
                          onChange={(e) => setRmaEdits((prev) => ({ ...prev, [r.id]: { ...edit, refundMinor: e.target.value } }))}
                          placeholder="مبلغ استرداد (ریال)"
                          style={{ ...inputStyle, minHeight: 36 }}
                        />
                        <input
                          aria-label={`یادداشت بررسی ${r.rmaNumber}`}
                          value={edit.resolutionNote}
                          onChange={(e) => setRmaEdits((prev) => ({ ...prev, [r.id]: { ...edit, resolutionNote: e.target.value } }))}
                          placeholder="یادداشت کارشناس بازرسی / دلیل تصمیم..."
                          style={{ ...inputStyle, minHeight: 36 }}
                        />
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <button type="button" onClick={() => void resolveRma("APPROVED_RESTOCK", "سالم و بازگشت به انبار", "کالا به موجودی انبار برگشت داده شد.")} style={{ ...btnPrimary, minHeight: 34, padding: "0 12px", fontSize: "0.78rem" }}>
                          بازگشت به انبار
                        </button>
                        <button type="button" onClick={() => void resolveRma("APPROVED_QUARANTINE", "بازشده — قرنطینه امحا", "مرجوعی با قرنطینه تایید شد.")} style={{ ...btnSecondary, minHeight: 34, padding: "0 12px", fontSize: "0.78rem" }}>
                          تایید و قرنطینه
                        </button>
                        <button type="button" onClick={() => void resolveRma("APPROVED", "تایید مرجوعی", "درخواست مرجوعی تایید شد.")} style={{ ...btnSecondary, minHeight: 34, padding: "0 12px", fontSize: "0.78rem" }}>
                          تایید (APPROVED)
                        </button>
                        <button type="button" onClick={() => void resolveRma("REFUNDED", "وجه به مشتری مسترد شد", "استرداد وجه مرجوعی ثبت شد.")} style={{ ...btnSecondary, minHeight: 34, padding: "0 12px", fontSize: "0.78rem", color: "#2B5E4B" }}>
                          استرداد وجه (REFUNDED)
                        </button>
                        <button type="button" onClick={() => void resolveRma("REJECTED", "عدم تطابق با شرایط مرجوعی", "درخواست مرجوعی رد شد.")} style={{ ...btnSecondary, minHeight: 34, padding: "0 12px", fontSize: "0.78rem", color: "#9E3B3B" }}>
                          رد درخواست (REJECTED)
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent GL Journals */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 10px", fontSize: "1.02rem", fontWeight: 800 }}>اسناد حسابداری اخیر ({formatFaNumber(journals.length)})</h3>
        <div style={{ display: "grid", gap: 6, maxHeight: 220, overflowY: "auto" }}>
          {journals.map((j) => (
            <div key={j.id} style={{ padding: "8px 10px", borderRadius: 10, background: "#FFFFFF", fontSize: "0.8rem" }}>
              <strong>{j.entryNo}</strong> — {j.description} ({j.lines?.map((l) => `${l.account?.code}:${l.debitMinor > 0 ? `+${l.debitMinor}` : `-${l.creditMinor}`}`).join(" | ")})
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EntityChangesPanel() {
  const [changes, setChanges] = useState<Array<{ id: string; entityType: string; entityId: string; operation: string; actorId: string; changes: unknown; createdAt: string }>>([]);

  useEffect(() => {
    void erpGetChanges().then((r) => setChanges(r.items)).catch(() => null);
  }, []);

  return (
    <div style={cardStyle}>
      <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>تاریخچه تغییرات فیلدبه‌فیلد (EntityChangeLog)</h3>
      {changes.length === 0 ? (
        <p style={{ margin: 0, fontSize: "0.85rem", color: "#705649" }}>هنوز تغییر فیلدی ثبت نشده است.</p>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {changes.map((c) => {
            const list = Array.isArray(c.changes)
              ? (c.changes as Array<{ field?: string; oldValue?: unknown; newValue?: unknown }>)
              : [];
            return (
              <div key={c.id} style={{ padding: 10, borderRadius: 10, background: "#FFFFFF", border: "1px solid #F2EEE9", fontSize: "0.8rem" }}>
                <div><strong>[{c.entityType}] {c.operation}</strong> — اپراتور: <code>{c.actorId}</code> — {new Date(c.createdAt).toLocaleString("fa-IR")}</div>
                {list.length > 0 ? (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                    {list.map((ch, idx) => (
                      <span key={idx} style={{ padding: "2px 8px", borderRadius: 999, background: "#FFFFFF", border: "1px solid #E8E2DC", fontSize: "0.75rem" }}>
                        <strong>{ch.field}</strong>: {String(ch.oldValue ?? "—")} ← {String(ch.newValue ?? "—")}
                      </span>
                    ))}
                  </div>
                ) : (
                  <pre style={{ margin: "4px 0 0", fontSize: "0.75rem", direction: "ltr", overflowX: "auto" }}>{JSON.stringify(c.changes)}</pre>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ErpAnalyticsBiPanel() {
  const [data, setData] = useState<ErpAnalyticsDto | null>(null);

  useEffect(() => {
    void erpGetAnalytics().then(setData).catch(() => null);
  }, []);

  if (!data) {
    return <div style={cardStyle}>در حال محاسبه شاخص‌های هوش تجاری (BI) و حاشیه سود...</div>;
  }

  const maxStatusCount = Math.max(1, ...data.ordersByStatus.map((s) => s.count));

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <strong style={{ fontSize: "1rem", color: "#3D1F2D" }}>گزارش زنده سودآوری، بهای تمام‌شده و ارزش انبار (BI)</strong>
        <button
          type="button"
          onClick={() =>
            downloadUtf8BomCsv(
              "dermalight-bi-analytics.csv",
              ["شاخص", "مقدار (ریال / عدد)"],
              [
                ["درآمد قطعی فروش", data.paidRevenueMinor],
                ["بهای تمام‌شده (COGS)", data.cogsTotalMinor],
                ["سود ناخالص", data.grossProfitMinor],
                ["حاشیه سود (درصد)", data.grossMarginPct],
                ["ارزش موجودی انبار", data.inventoryValuationMinor],
                ["تعداد بچ آزادشده", data.releasedLotsCount],
              ],
            )
          }
          style={btnSecondary}
        >
          خروجی CSV گزارش سودآوری (Excel)
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        <div style={cardStyle}>
          <div style={{ fontSize: "0.8rem", color: "#705649" }}>درآمد قطعی فروش (Paid + Fulfilled)</div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#3D1F2D", marginTop: 6 }}>{formatPrice(data.paidRevenueMinor, "IRR")}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: "0.8rem", color: "#705649" }}>بهای تمام‌شده کالای فروش‌رفته (COGS)</div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#5C2E42", marginTop: 6 }}>{formatPrice(data.cogsTotalMinor, "IRR")}</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: "0.8rem", color: "#705649" }}>سود ناخالص و حاشیه سود</div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#2B5E4B", marginTop: 6 }}>
            {formatPrice(data.grossProfitMinor, "IRR")} ({formatFaNumber(data.grossMarginPct)}٪)
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: "0.8rem", color: "#705649" }}>ارزش ریالی موجودی انبار ({formatFaNumber(data.releasedLotsCount)} بچ آزاد)</div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#8A6B3F", marginTop: 6 }}>{formatPrice(data.inventoryValuationMinor, "IRR")}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 18 }}>
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>توزیع سفارش‌ها بر اساس وضعیت (Kanban Breakdown)</h3>
          <div style={{ display: "grid", gap: 10 }}>
            {data.ordersByStatus.map((s) => (
              <div key={s.status}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginBottom: 4 }}>
                  <strong>{STATUS_LABEL[s.status] ?? s.status}</strong>
                  <span>{formatFaNumber(s.count)} سفارش • {formatPrice(s.totalMinor, "IRR")}</span>
                </div>
                <div style={{ height: 10, borderRadius: 999, background: "#F2EEE9", overflow: "hidden" }}>
                  <div style={{ width: `${Math.round((s.count / maxStatusCount) * 100)}%`, height: "100%", background: "#5C2E42", borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>پرفروش‌ترین محصولات و SKUهای درمالایت</h3>
          {data.topSkus.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.84rem", color: "#705649" }}>هنوز سفارش قطعی برای رتبه‌بندی SKU ثبت نشده است.</p>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {data.topSkus.map((item) => (
                <div key={item.sku} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", background: "#FFFFFF", borderRadius: 10, fontSize: "0.82rem" }}>
                  <span><strong>{item.nameFa}</strong> ({item.sku})</span>
                  <span>{formatFaNumber(item.unitsSold)} عدد • {formatPrice(item.revenueMinor, "IRR")}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ErpSpecialistsPanel({ flash }: { flash: (ok: boolean, msg: string) => void }) {
  const [specialists, setSpecialists] = useState<SpecialistItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [fullName, setFullName] = useState("");
  const [titleFa, setTitleFa] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [bioFa, setBioFa] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const res = await erpListSpecialists();
      setSpecialists(res.items);
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در بارگذاری فهرست کارشناسان");
    }
  }, [flash]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function resetForm() {
    setEditingId(null);
    setSlug("");
    setFullName("");
    setTitleFa("");
    setSpecialty("");
    setBioFa("");
    setPhone("");
    setEmail("");
    setAvatarUrl("");
    setIsActive(true);
    setIsAvailable(true);
  }

  return (
    <div className="dv-bo-split">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            const payload = {
              slug: slug.trim(),
              fullName: fullName.trim(),
              titleFa: titleFa.trim(),
              specialty: specialty.trim(),
              bioFa: bioFa.trim() || undefined,
              phone: phone.trim() || undefined,
              email: email.trim() || undefined,
              avatarUrl: avatarUrl.trim() || undefined,
              isActive,
              isAvailable,
            };
            if (editingId) {
              await erpUpdateSpecialist(editingId, payload);
              flash(true, `اطلاعات کارشناس «${fullName.trim()}» بروزرسانی شد.`);
            } else {
              await erpCreateSpecialist(payload);
              flash(true, `کارشناس «${fullName.trim()}» در سیستم ثبت شد.`);
            }
            resetForm();
            await loadAll();
          } catch (err) {
            flash(false, err instanceof Error ? err.message : "خطا در ذخیره اطلاعات کارشناس");
          }
        }}
        style={{ ...cardStyle, display: "grid", gap: 10 }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
            {editingId ? "ویرایش کارشناس کلینیکی" : "افزودن کارشناس کلینیکی جدید"}
          </h3>
          {editingId && (
            <button type="button" onClick={resetForm} style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.76rem" }}>
              انصراف
            </button>
          )}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <input aria-label="نامک کارشناس" value={slug} onChange={(e) => setSlug(e.target.value)} required placeholder="slug (dr-rajaei)" style={{ ...inputStyle, direction: "ltr" }} />
          <input aria-label="نام کامل کارشناس" value={fullName} onChange={(e) => setFullName(e.target.value)} required placeholder="نام و نام خانوادگی" style={inputStyle} />
          <input aria-label="عنوان شغلی فارسی" value={titleFa} onChange={(e) => setTitleFa(e.target.value)} required placeholder="مثلاً مشاور ارشد پوست" style={inputStyle} />
          <input aria-label="تخصص" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required placeholder="تخصص (مثلاً درماتولوژی)" style={inputStyle} />
          <input aria-label="تلفن کارشناس" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0912..." style={{ ...inputStyle, direction: "ltr" }} />
          <input aria-label="ایمیل کارشناس" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="specialist@dermalight.ir" style={{ ...inputStyle, direction: "ltr" }} />
        </div>
        <input aria-label="آدرس تصویر آواتار" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="URL تصویر آواتار (اختیاری)" style={{ ...inputStyle, direction: "ltr" }} />
        <textarea aria-label="بیوگرافی فارسی کارشناس" rows={2} value={bioFa} onChange={(e) => setBioFa(e.target.value)} placeholder="بیوگرافی و سوابق تخصصی..." style={{ ...inputStyle, resize: "vertical" }} />
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: "0.82rem", fontWeight: 600 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            فعال (isActive)
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
            <input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} />
            آماده پذیرش سفارش/مشاوره (isAvailable)
          </label>
        </div>
        <button type="submit" style={btnPrimary}>
          {editingId ? "ذخیره تغییرات کارشناس" : "+ ثبت کارشناس جدید"}
        </button>
      </form>

      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>فهرست کارشناسان کلینیکی ({formatFaNumber(specialists.length)})</h3>
        {specialists.length === 0 ? (
          <p style={{ margin: 0, fontSize: "0.84rem", color: "#705649" }}>هنوز کارشناسی ثبت نشده است.</p>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {specialists.map((sp) => (
              <div key={sp.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: "0.84rem" }}>
                <div>
                  <strong>{sp.fullName}</strong> — {sp.titleFa} ({sp.specialty})
                  <div style={{ color: "#594F53", fontSize: "0.78rem" }}>
                    <code dir="ltr">{sp.slug}</code> • {sp.isActive ? "فعال" : "غیرفعال"} • {sp.isAvailable ? "در دسترس" : "خارج از دسترس"}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(sp.id);
                      setSlug(sp.slug);
                      setFullName(sp.fullName);
                      setTitleFa(sp.titleFa);
                      setSpecialty(sp.specialty);
                      setBioFa(sp.bioFa ?? "");
                      setPhone(sp.phone ?? "");
                      setEmail(sp.email ?? "");
                      setAvatarUrl(sp.avatarUrl ?? "");
                      setIsActive(sp.isActive);
                      setIsAvailable(sp.isAvailable);
                    }}
                    style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem" }}
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await erpUpdateSpecialist(sp.id, { isActive: !sp.isActive });
                      flash(true, `وضعیت فعالیت ${sp.fullName} تغییر یافت.`);
                      await loadAll();
                    }}
                    style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem" }}
                  >
                    {sp.isActive ? "غیرفعال" : "فعال"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await erpUpdateSpecialist(sp.id, { isAvailable: !sp.isAvailable });
                      flash(true, `وضعیت دسترس‌پذیری ${sp.fullName} تغییر یافت.`);
                      await loadAll();
                    }}
                    style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem" }}
                  >
                    {sp.isAvailable ? "ناموجود" : "در دسترس"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await erpDeleteSpecialist(sp.id);
                        if (editingId === sp.id) resetForm();
                        flash(true, `کارشناس «${sp.fullName}» حذف شد.`);
                        await loadAll();
                      } catch (err) {
                        flash(false, err instanceof Error ? err.message : "خطا در حذف کارشناس");
                      }
                    }}
                    style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem", color: "#9E3B3B" }}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ErpStaffRbacPanel({ flash }: { flash: (ok: boolean, msg: string) => void }) {
  const [subTab, setSubTab] = useState<"staff" | "specialists">("staff");
  const [staff, setStaff] = useState<StaffUserDto[]>([]);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("OPS_MANAGER");
  const [password, setPassword] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const res = await erpListStaff();
      setStaff(res.items);
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در بارگذاری فهرست اپراتورها");
    }
  }, [flash]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => setSubTab("staff")}
          style={{ ...btnSecondary, background: subTab === "staff" ? "#5C2E42" : "#FFFFFF", color: subTab === "staff" ? "#FFFFFF" : "#3D1F2D" }}
        >
          اپراتورهای سیستم (RBAC)
        </button>
        <button
          type="button"
          onClick={() => setSubTab("specialists")}
          style={{ ...btnSecondary, background: subTab === "specialists" ? "#5C2E42" : "#FFFFFF", color: subTab === "specialists" ? "#FFFFFF" : "#3D1F2D" }}
        >
          کارشناسان کلینیکی (تخصیص سفارش و مشاوره)
        </button>
      </div>

      {subTab === "specialists" ? (
        <ErpSpecialistsPanel flash={flash} />
      ) : (
        <div className="dv-bo-split">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await erpCreateStaff({ username, displayName, email: email || undefined, role, password });
                setUsername(""); setDisplayName(""); setEmail(""); setPassword("");
                flash(true, "اپراتور جدید با دسترسی RBAC ثبت شد.");
                await loadAll();
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ایجاد اپراتور");
              }
            }}
            style={{ ...cardStyle, display: "grid", gap: 10 }}
          >
            <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>ایجاد حساب اپراتور جدید (RBAC)</h3>
            <input aria-label="نام کاربری اپراتور" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="username (e.g. qa-lead)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="نام و سمت نمایشی" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required placeholder="نام و سمت (مثلاً مسئول کنترل کیفیت)" style={inputStyle} />
            <input aria-label="ایمیل سازمانی" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="qa@dermalight.ir" style={{ ...inputStyle, direction: "ltr" }} />
            <select aria-label="نقش دسترسی RBAC" value={role} onChange={(e) => setRole(e.target.value)} style={inputStyle}>
              <option value="SUPER_ADMIN">SUPER_ADMIN (مدیر ارشد)</option>
              <option value="OPS_MANAGER">OPS_MANAGER (عملیات و انبار)</option>
              <option value="CMS_EDITOR">CMS_EDITOR (سردبیر و سئو)</option>
              <option value="QA_REVIEWER">QA_REVIEWER (کنترل کیفیت ISO)</option>
              <option value="FINANCE_MANAGER">FINANCE_MANAGER (امور مالی)</option>
              <option value="SUPPORT_AGENT">SUPPORT_AGENT (پشتیبانی CRM)</option>
            </select>
            <input aria-label="رمز عبور اولیه" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="حداقل ۶ کاراکتر" style={inputStyle} />
            <button type="submit" style={btnPrimary}>+ ایجاد اپراتور با نقش</button>
          </form>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>فهرست تیم مدیریت و نقش‌های دسترسی ({formatFaNumber(staff.length)})</h3>
            <div style={{ display: "grid", gap: 8 }}>
              {staff.map((u) => (
                <div key={u.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: "0.84rem" }}>
                  <div>
                    <strong>{u.displayName}</strong> (<code dir="ltr">{u.username}</code>)
                    <div style={{ color: "#594F53" }}>نقش: <strong>{u.role}</strong> • وضعیت: {u.isActive ? "فعال" : "غیرفعال"}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await erpToggleStaff(u.id, { isActive: !u.isActive });
                      flash(true, `وضعیت حساب ${u.username} تغییر یافت.`);
                      await loadAll();
                    }}
                    style={{ ...btnSecondary, color: u.isActive ? "#9E3B3B" : "#2B5E4B" }}
                  >
                    {u.isActive ? "تعلیق حساب" : "فعال‌سازی"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ErpDataExchangePanel({ flash }: { flash: (ok: boolean, msg: string) => void }) {
  const [csvText, setCsvText] = useState("sku,deltaOnHand,note\nDMV-CLN-150,5,شمارش دوره‌ای انبار");
  const [preview, setPreview] = useState<Array<{ rowNo: number; sku: string; deltaOnHand: number; currentOnHand?: number; nextOnHand?: number; note: string; ok: boolean; error?: string }>>([]);

  return (
    <div style={cardStyle}>
      <h3 style={{ margin: "0 0 8px", fontSize: "1.08rem", fontWeight: 800 }}>تبادل داده و بروزرسانی گروهی موجودی CSV (Dry-Run + Commit)</h3>
      <p style={{ margin: "0 0 12px", fontSize: "0.84rem", color: "#594F53" }}>
        هر سطر را با قالب <code>sku,deltaOnHand,note</code> وارد کنید. ابتدا پیش‌نمایش اعتبارسنجی (Dry-Run) اجرا شده و تنها در صورت صفر بودن خطا قابلیت اعمال نهایی فعال می‌شود.
      </p>
      <textarea
        aria-label="داده CSV بروزرسانی انبار"
        rows={5}
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        style={{ ...inputStyle, minHeight: 120, direction: "ltr", fontFamily: "monospace" }}
      />
      <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={async () => {
            try {
              const res = await erpStockCsvExchange(csvText, true);
              setPreview(res.preview);
              flash(res.errorCount === 0, `اعتبارسنجی انجام شد: ${res.validCount} سطر معتبر، ${res.errorCount} خطا.`);
            } catch (err) {
              flash(false, err instanceof Error ? err.message : "خطا در Dry-Run");
            }
          }}
          style={btnSecondary}
        >
          ۱. پیش‌نمایش و بررسی خطاها (Dry-Run)
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              const res = await erpStockCsvExchange(csvText, false);
              setPreview(res.preview);
              if (res.committed) {
                flash(true, `${res.validCount} ردیف با موفقیت در دفترکل انبار اعمال و ثبت ممیزی شد.`);
              } else {
                flash(false, `${res.errorCount} خطا مانع از اعمال نهایی شد.`);
              }
            } catch (err) {
              flash(false, err instanceof Error ? err.message : "خطا در ثبت گروهی");
            }
          }}
          style={btnPrimary}
        >
          ۲. اعمال قطعی در انبار و دفترکل
        </button>
      </div>
      {preview.length > 0 && (
        <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
          {preview.map((r) => (
            <div key={r.rowNo} style={{ padding: "8px 12px", borderRadius: 10, background: r.ok ? "#EBF3EF" : "#FCEEEE", border: `1px solid ${r.ok ? "#CFE3D9" : "#FCEEEE"}`, fontSize: "0.82rem" }}>
              سطر {formatFaNumber(r.rowNo)}: <strong dir="ltr">{r.sku}</strong> ({r.deltaOnHand > 0 ? `+${r.deltaOnHand}` : r.deltaOnHand}) — {r.ok ? `موجودی فعلی ${r.currentOnHand} ← جدید ${r.nextOnHand}` : `خطا: ${r.error}`}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ErpCustomersCrmPanel({ flash }: { flash: (ok: boolean, msg: string) => void }) {
  const [customers, setCustomers] = useState<ServerCustomerProfile[]>([]);
  const [search, setSearch] = useState("");
  const [targetPhone, setTargetPhone] = useState("09120000000");
  const [deltaPoints, setDeltaPoints] = useState("50");
  const [note, setNote] = useState("پاداش ویژه وفاداری درماکلاب");

  // Customer Create / Edit state
  const [editingCustomerPhone, setEditingCustomerPhone] = useState<string | null>(null);
  const [custPhone, setCustPhone] = useState("");
  const [custFullName, setCustFullName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custSkinType, setCustSkinType] = useState("");
  const [custAllergies, setCustAllergies] = useState("");
  const [custConsent, setCustConsent] = useState(true);

  // Loyalty Rewards Catalog state
  const [rewards, setRewards] = useState<LoyaltyRewardItem[]>([]);
  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [rwSlug, setRwSlug] = useState("");
  const [rwTitleFa, setRwTitleFa] = useState("");
  const [rwDescriptionFa, setRwDescriptionFa] = useState("");
  const [rwPointsCost, setRwPointsCost] = useState("100");
  const [rwType, setRwType] = useState<LoyaltyRewardItem["rewardType"]>("COUPON_PERCENT");
  const [rwDiscountValue, setRwDiscountValue] = useState("10");
  const [rwMinOrderMinor, setRwMinOrderMinor] = useState("500000");
  const [rwMaxDiscountMinor, setRwMaxDiscountMinor] = useState("");
  const [rwActive, setRwActive] = useState(true);

  const loadAll = useCallback(async (q?: string) => {
    try {
      const [res, rwRes] = await Promise.all([
        erpListCustomers(q),
        erpListLoyaltyRewards().catch(() => ({ items: [] as LoyaltyRewardItem[] })),
      ]);
      setCustomers(res.items);
      setRewards(rwRes.items);
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در بارگذاری پرونده مشتریان");
    }
  }, [flash]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  function resetCustomerForm() {
    setEditingCustomerPhone(null);
    setCustPhone("");
    setCustFullName("");
    setCustEmail("");
    setCustSkinType("");
    setCustAllergies("");
    setCustConsent(true);
  }

  function resetRewardForm() {
    setEditingRewardId(null);
    setRwSlug("");
    setRwTitleFa("");
    setRwDescriptionFa("");
    setRwPointsCost("100");
    setRwType("COUPON_PERCENT");
    setRwDiscountValue("10");
    setRwMinOrderMinor("500000");
    setRwMaxDiscountMinor("");
    setRwActive(true);
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="dv-bo-split">
        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const res = await erpAdjustCustomerLoyalty(targetPhone.trim(), Number(deltaPoints), note);
                flash(true, `امتیاز مشتری ${res.profile.phone} به ${formatFaNumber(res.profile.loyaltyPoints)} (${res.profile.loyaltyTier}) بروزرسانی شد.`);
                await loadAll(search);
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ثبت امتیاز");
              }
            }}
            style={{ ...cardStyle, display: "grid", gap: 10 }}
          >
            <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>اعطا یا تعدیل امتیاز درماکلاب (CRM 360)</h3>
            <input aria-label="شماره همراه مشتری" value={targetPhone} onChange={(e) => setTargetPhone(e.target.value)} required placeholder="0912..." style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="تغییر امتیاز" type="number" value={deltaPoints} onChange={(e) => setDeltaPoints(e.target.value)} required placeholder="+50 یا -20" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="توضیح دفترکل امتیاز" value={note} onChange={(e) => setNote(e.target.value)} required placeholder="دلیل تغییر امتیاز" style={inputStyle} />
            <button type="submit" style={btnPrimary}>ثبت در دفترکل وفاداری و تغییر سطح</button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const payload = {
                  phone: custPhone.trim(),
                  fullName: custFullName.trim() || undefined,
                  email: custEmail.trim() || undefined,
                  skinType: custSkinType.trim() || undefined,
                  allergies: custAllergies.trim() || undefined,
                  consentMarketing: custConsent,
                };
                if (editingCustomerPhone) {
                  await erpUpdateCustomer(editingCustomerPhone, payload);
                  flash(true, `پروفایل مشتری ${editingCustomerPhone} بروزرسانی شد.`);
                } else {
                  await erpUpsertCustomer(payload);
                  flash(true, `پروفایل مشتری ${custPhone.trim()} ثبت شد.`);
                }
                resetCustomerForm();
                await loadAll(search);
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ذخیره پروفایل مشتری");
              }
            }}
            style={{ ...cardStyle, display: "grid", gap: 10 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
                {editingCustomerPhone ? "ویرایش پرونده مشتری" : "ثبت / ایجاد مشتری جدید"}
              </h3>
              {editingCustomerPhone && (
                <button type="button" onClick={resetCustomerForm} style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem" }}>
                  انصراف
                </button>
              )}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input aria-label="شماره همراه مشتری جدید" value={custPhone} onChange={(e) => setCustPhone(e.target.value)} required disabled={Boolean(editingCustomerPhone)} placeholder="0912..." style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="نام کامل مشتری" value={custFullName} onChange={(e) => setCustFullName(e.target.value)} placeholder="نام و نام خانوادگی" style={inputStyle} />
              <input aria-label="ایمیل مشتری" value={custEmail} onChange={(e) => setCustEmail(e.target.value)} placeholder="email@example.com" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="تیپ پوستی" value={custSkinType} onChange={(e) => setCustSkinType(e.target.value)} placeholder="تیپ پوستی (چرب / خشک / حساس)" style={inputStyle} />
            </div>
            <input aria-label="حساسیت‌ها و آلرژی" value={custAllergies} onChange={(e) => setCustAllergies(e.target.value)} placeholder="حساسیت‌ها یا یادداشت کلینیکی" style={inputStyle} />
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>
              <input type="checkbox" checked={custConsent} onChange={(e) => setCustConsent(e.target.checked)} />
              رضایت دریافت پیام‌های باشگاه مشتریان (consentMarketing)
            </label>
            <button type="submit" style={btnPrimary}>
              {editingCustomerPhone ? "ذخیره ویرایش مشتری" : "+ ثبت پروفایل مشتری"}
            </button>
          </form>
        </div>

        <div style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>پرونده مشتریان ۳۶۰ درجه ({formatFaNumber(customers.length)})</h3>
            <div style={{ display: "flex", gap: 6 }}>
              <input aria-label="جستجوی مشتری" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجو با موبایل یا نام..." style={{ ...inputStyle, width: 190, minHeight: 38 }} />
              <button type="button" onClick={() => void loadAll(search)} style={{ ...btnSecondary, minHeight: 38 }}>جستجو</button>
            </div>
          </div>
          {customers.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.84rem", color: "#705649" }}>هنوز پروفایل مشتری با این جستجو ثبت نشده است.</p>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {customers.map((c) => {
                const cExt = c as ServerCustomerProfile & { consentMarketing?: boolean };
                return (
                  <div key={c.phone} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: "0.84rem" }}>
                    <div>
                      <strong>{c.fullName || "مشتری درمالایت"}</strong> (<span dir="ltr">{c.phone}</span>)
                      <div style={{ color: "#594F53" }}>
                        سطح: <strong>{c.loyaltyTier}</strong> • امتیاز: <strong>{formatFaNumber(c.loyaltyPoints)}</strong> • نوع پوست: {c.skinType || "ثبت‌نشده"}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCustomerPhone(c.phone);
                          setCustPhone(c.phone);
                          setCustFullName(c.fullName ?? "");
                          setCustEmail(c.email ?? "");
                          setCustSkinType(c.skinType ?? "");
                          setCustAllergies(c.allergies ?? "");
                          setCustConsent(cExt.consentMarketing ?? true);
                        }}
                        style={{ ...btnSecondary, minHeight: 34, padding: "0 10px", fontSize: "0.75rem" }}
                      >
                        ویرایش پروفایل
                      </button>
                      <button type="button" onClick={() => setTargetPhone(c.phone)} style={{ ...btnSecondary, minHeight: 34, padding: "0 10px", fontSize: "0.75rem" }}>
                        انتخاب برای امتیاز
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Loyalty Rewards Catalog Management */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>
          مدیریت کاتالوگ جوایز باشگاه مشتریان (Loyalty Rewards • {formatFaNumber(rewards.length)})
        </h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await erpUpsertLoyaltyReward({
                ...(editingRewardId ? { id: editingRewardId } : {}),
                slug: rwSlug.trim(),
                titleFa: rwTitleFa.trim(),
                descriptionFa: rwDescriptionFa.trim() || undefined,
                pointsCost: Number(rwPointsCost),
                rewardType: rwType,
                discountValue: Number(rwDiscountValue),
                minOrderMinor: Number(rwMinOrderMinor) || 0,
                maxDiscountMinor: rwMaxDiscountMinor.trim() ? Number(rwMaxDiscountMinor) : null,
                isActive: rwActive,
              });
              flash(true, editingRewardId ? "جایزه باشگاه مشتریان بروزرسانی شد." : "جایزه جدید در کاتالوگ وفاداری ثبت شد.");
              resetRewardForm();
              await loadAll(search);
            } catch (err) {
              flash(false, err instanceof Error ? err.message : "خطا در ذخیره جایزه وفاداری");
            }
          }}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 8, marginBottom: 14, alignItems: "end" }}
        >
          <input aria-label="نامک جایزه" value={rwSlug} onChange={(e) => setRwSlug(e.target.value)} required placeholder="slug (off-15-pct)" style={{ ...inputStyle, direction: "ltr" }} />
          <input aria-label="عنوان جایزه" value={rwTitleFa} onChange={(e) => setRwTitleFa(e.target.value)} required placeholder="عنوان جایزه (۱۵٪ تخفیف)" style={inputStyle} />
          <input aria-label="توضیح جایزه" value={rwDescriptionFa} onChange={(e) => setRwDescriptionFa(e.target.value)} placeholder="توضیح کوتاه (اختیاری)" style={inputStyle} />
          <input aria-label="امتیاز مورد نیاز" type="number" value={rwPointsCost} onChange={(e) => setRwPointsCost(e.target.value)} required placeholder="امتیاز لازم" style={inputStyle} />
          <select aria-label="نوع جایزه" value={rwType} onChange={(e) => setRwType(e.target.value as LoyaltyRewardItem["rewardType"])} style={inputStyle}>
            <option value="COUPON_PERCENT">کوپن درصدی (COUPON_PERCENT)</option>
            <option value="COUPON_FIXED">کوپن مبلغ ثابت (COUPON_FIXED)</option>
            <option value="PRODUCT_GIFT">هدیه محصول (PRODUCT_GIFT)</option>
            <option value="CONSULTATION">مشاوره تخصصی (CONSULTATION)</option>
          </select>
          <input aria-label="مقدار تخفیف یا هدیه" type="number" value={rwDiscountValue} onChange={(e) => setRwDiscountValue(e.target.value)} required placeholder="مقدار (درصد یا ریال)" style={inputStyle} />
          <input aria-label="حداقل مبلغ سفارش جایزه" type="number" value={rwMinOrderMinor} onChange={(e) => setRwMinOrderMinor(e.target.value)} placeholder="حداقل سفارش (ریال)" style={inputStyle} />
          <input aria-label="سقف تخفیف جایزه" type="number" value={rwMaxDiscountMinor} onChange={(e) => setRwMaxDiscountMinor(e.target.value)} placeholder="سقف تخفیف (اختیاری)" style={inputStyle} />
          <label style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 44, fontSize: "0.82rem", fontWeight: 600, cursor: "pointer" }}>
            <input type="checkbox" checked={rwActive} onChange={(e) => setRwActive(e.target.checked)} />
            فعال
          </label>
          <div style={{ display: "flex", gap: 6 }}>
            <button type="submit" style={btnPrimary}>{editingRewardId ? "ذخیره جایزه" : "+ افزودن جایزه"}</button>
            {editingRewardId && (
              <button type="button" onClick={resetRewardForm} style={btnSecondary}>انصراف</button>
            )}
          </div>
        </form>

        <div style={{ display: "grid", gap: 8 }}>
          {rewards.map((rw) => (
            <div key={rw.id} style={{ padding: 10, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, alignItems: "center", fontSize: "0.82rem" }}>
              <div>
                <strong>{rw.titleFa}</strong> (<code dir="ltr">{rw.slug}</code>) — {formatFaNumber(rw.pointsCost)} امتیاز
                <div style={{ color: "#594F53", fontSize: "0.76rem" }}>
                  نوع: {rw.rewardType} • مقدار: {formatFaNumber(rw.discountValue)} • وضعیت: {rw.isActive ? "فعال" : "غیرفعال"}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setEditingRewardId(rw.id);
                    setRwSlug(rw.slug);
                    setRwTitleFa(rw.titleFa);
                    setRwDescriptionFa(rw.descriptionFa ?? "");
                    setRwPointsCost(String(rw.pointsCost));
                    setRwType(rw.rewardType);
                    setRwDiscountValue(String(rw.discountValue));
                    setRwMinOrderMinor(String(rw.minOrderMinor));
                    setRwMaxDiscountMinor(rw.maxDiscountMinor != null ? String(rw.maxDiscountMinor) : "");
                    setRwActive(rw.isActive);
                  }}
                  style={{ ...btnSecondary, minHeight: 30, padding: "0 10px", fontSize: "0.74rem" }}
                >
                  ویرایش
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await erpUpsertLoyaltyReward({
                      id: rw.id,
                      slug: rw.slug,
                      titleFa: rw.titleFa,
                      descriptionFa: rw.descriptionFa ?? undefined,
                      pointsCost: rw.pointsCost,
                      rewardType: rw.rewardType,
                      discountValue: rw.discountValue,
                      minOrderMinor: rw.minOrderMinor,
                      maxDiscountMinor: rw.maxDiscountMinor ?? null,
                      isActive: !rw.isActive,
                    });
                    flash(true, `وضعیت جایزه «${rw.titleFa}» تغییر یافت.`);
                    await loadAll(search);
                  }}
                  style={{ ...btnSecondary, minHeight: 30, padding: "0 10px", fontSize: "0.74rem" }}
                >
                  {rw.isActive ? "غیرفعال" : "فعال"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await erpDeleteLoyaltyReward(rw.id);
                    if (editingRewardId === rw.id) resetRewardForm();
                    flash(true, `جایزه «${rw.titleFa}» حذف شد.`);
                    await loadAll(search);
                  }}
                  style={{ ...btnSecondary, minHeight: 30, padding: "0 10px", fontSize: "0.74rem", color: "#9E3B3B" }}
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
