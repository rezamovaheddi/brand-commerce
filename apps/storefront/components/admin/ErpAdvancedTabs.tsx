"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  adminTransitionOrder,
  type AdminCatalogProduct,
  type AdminOrderList,
} from "../../lib/admin-client";
import {
  downloadUtf8BomCsv,
  erpAdjustCustomerLoyalty,
  erpCreateGlJournal,
  erpCreateProduct,
  erpCreatePurchaseOrder,
  erpCreateStaff,
  erpCreateSupplier,
  erpCreateWarehouse,
  erpGetAnalytics,
  erpGetChanges,
  erpGetTrialBalance,
  erpListCategories,
  erpListCoupons,
  erpListCustomers,
  erpListGlAccounts,
  erpListGlJournals,
  erpListLots,
  erpListPurchaseOrders,
  erpListReceipts,
  erpListReturns,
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
  erpUpdateProduct,
  erpUpdateVariant,
  erpUpsertCategory,
  erpUpsertCoupon,
  type ErpAnalyticsDto,
  type GlJournalEntryDto,
  type InventoryLotDto,
  type PaymentReceiptDto,
  type PromoCouponDto,
  type PurchaseOrderDto,
  type ReturnRequestDto,
  type ServerCustomerProfile,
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
  const [trackingOrder, setTrackingOrder] = useState<string | null>(null);
  const [carrierName, setCarrierName] = useState("پست ویژه کلین‌روم درمالایت");
  const [trackingCode, setTrackingCode] = useState("");
  const [orderSearch, setOrderSearch] = useState("");

  const loadReceipts = useCallback(async () => {
    try {
      const res = await erpListReceipts();
      setReceipts(res.items);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    void loadReceipts();
  }, [loadReceipts]);

  const qOrder = orderSearch.trim().toLowerCase();
  const items = (orders?.items ?? []).filter(
    (o) =>
      !qOrder ||
      o.customerName.toLowerCase().includes(qOrder) ||
      o.customerPhone.includes(qOrder) ||
      o.id.toLowerCase().includes(qOrder),
  );
  const lanes = [
    { key: "DRAFT", title: "پیش‌نویس / در انتظار", statuses: ["DRAFT", "AWAITING_PAYMENT"] },
    { key: "PAID", title: "آماده بسته‌بندی (پرداخت‌شده)", statuses: ["PAID"] },
    { key: "SHIPPED", title: "ارسال‌شده", statuses: ["SHIPPED"] },
    { key: "DONE", title: "تحویل / خاتمه‌یافته", statuses: ["DELIVERED", "CANCELLED", "REFUNDED"] },
  ];

  return (
    <div style={{ display: "grid", gap: 20 }}>
      {/* Kanban View */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 14, alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: "1.08rem", fontWeight: 800 }}>برد کانبان سفارش‌ها و ثبت کد رهگیری ارسال</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input
              aria-label="جستجوی سفارش"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="جستجوی نام، موبایل یا کد سفارش..."
              style={{ ...inputStyle, width: 220, minHeight: 38 }}
            />
            <button
              type="button"
              onClick={() =>
                downloadUtf8BomCsv(
                  "dermalight-orders.csv",
                  ["شناسه", "مشتری", "موبایل", "وضعیت", "اقلام", "مبلغ کل (ریال)", "تاریخ"],
                  items.map((o) => [o.id, o.customerName, o.customerPhone, o.status, o.itemCount, o.subtotalMinor, o.createdAt]),
                )
              }
              style={btnSecondary}
            >
              خروجی اکسل CSV (UTF-8 BOM)
            </button>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 12 }}>
          {lanes.map((lane) => {
            const laneOrders = items.filter((o) => lane.statuses.includes(o.status));
            return (
              <div key={lane.key} style={{ background: "#FFFFFF", border: "1px solid #F2EEE9", borderRadius: 14, padding: 12, display: "grid", gap: 10, alignContent: "start" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: "0.85rem", color: "#3D1F2D" }}>
                  <span>{lane.title}</span>
                  <span>{formatFaNumber(laneOrders.length)}</span>
                </div>
                {laneOrders.length === 0 && <p style={{ margin: 0, fontSize: "0.78rem", color: "#705649" }}>سفارشی در این ستون نیست</p>}
                {laneOrders.map((o) => (
                  <div key={o.id} style={{ background: "#FFFFFF", border: "1px solid #E8E2DC", borderRadius: 12, padding: 10, display: "grid", gap: 6, fontSize: "0.8rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <strong>{o.customerName}</strong>
                      <span style={{ fontSize: "0.72rem", color: "#5C2E42", fontWeight: 700 }}>{STATUS_LABEL[o.status] ?? o.status}</span>
                    </div>
                    <div style={{ color: "#594F53" }}>{o.customerPhone} • {formatPrice(o.subtotalMinor, o.currency)}</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Link href={`/orders/${o.id}`} style={{ fontSize: "0.75rem", color: "#3D1F2D", fontWeight: 700 }}>جزئیات/فاکتور ↗</Link>
                      {o.status === "PAID" && (
                        <button type="button" onClick={() => { setTrackingOrder(o.id); setTrackingCode(`TRK-${o.id.slice(-6).toUpperCase()}`); }} style={{ ...btnSecondary, minHeight: 30, padding: "0 8px", fontSize: "0.74rem" }}>
                          ارسال + کد رهگیری
                        </button>
                      )}
                      {o.status === "SHIPPED" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await adminTransitionOrder(o.id, "DELIVERED");
                            flash(true, `سفارش ${o.id} به وضعیت تحویل‌شده منتقل شد.`);
                            await onRefresh();
                          }}
                          style={{ ...btnSecondary, minHeight: 30, padding: "0 8px", fontSize: "0.74rem" }}
                        >
                          ثبت تحویل
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {trackingOrder && (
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
            style={{ marginTop: 16, padding: 14, borderRadius: 14, background: "#FFFFFF", border: "1px solid #5C2E42", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10, alignItems: "end" }}
          >
            <label style={{ fontSize: "0.8rem", fontWeight: 600 }}>
              شرکت حمل / پیک کلین‌روم
              <input aria-label="نام شرکت حمل" value={carrierName} onChange={(e) => setCarrierName(e.target.value)} required style={inputStyle} />
            </label>
            <label style={{ fontSize: "0.8rem", fontWeight: 600 }}>
              کد رهگیری مرسوله ({trackingOrder.slice(-6)})
              <input aria-label="کد رهگیری مرسوله" value={trackingCode} onChange={(e) => setTrackingCode(e.target.value)} required style={inputStyle} />
            </label>
            <button type="submit" style={btnPrimary}>ثبت ارسال و صدور شماره فاکتور</button>
            <button type="button" onClick={() => setTrackingOrder(null)} style={btnSecondary}>انصراف</button>
          </form>
        )}
      </div>

      {/* Card-to-Card Receipt Verification Queue */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 10px", fontSize: "1.05rem", fontWeight: 800 }}>صف بررسی فیش‌های واریز کارت‌به‌کارت ({formatFaNumber(receipts.length)})</h3>
        {receipts.length === 0 ? (
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#705649" }}>در حال حاضر فیش واریزی در انتظار تایید ثبت نشده است.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {receipts.map((r) => (
              <div key={r.id} style={{ padding: 12, borderRadius: 12, border: "1px solid #F2EEE9", background: "#FFFFFF", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
                <div style={{ fontSize: "0.84rem" }}>
                  <strong>سفارش {r.orderId.slice(-8)} • کد پیگیری بانکی: {r.trackingCode}</strong>
                  <div style={{ color: "#594F53" }}>مبلغ: {formatPrice(r.amountMinor, "IRR")} • موبایل: {r.customerPhone} • وضعیت: {r.status}</div>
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
  const [categories, setCategories] = useState<Array<{ id: string; slug: string; nameFa: string; nameEn: string }>>([]);
  const [slug, setSlug] = useState("");
  const [nameFa, setNameFa] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [catSlug, setCatSlug] = useState("serums");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("2950000");
  const [cost, setCost] = useState("1350000");
  const [stock, setStock] = useState("30");
  const [inciText, setInciText] = useState("Aqua, Niacinamide, Panthenol, Glycerin");
  const [descriptionFa, setDescriptionFa] = useState("");
  const [volumeLabel, setVolumeLabel] = useState("30ml");
  const [phLevel, setPhLevel] = useState("5.5");
  const [originCountry, setOriginCountry] = useState("ایران / فرمولاسیون سوئیس");
  const [status, setStatus] = useState<"ACTIVE" | "DRAFT" | "ARCHIVED">("ACTIVE");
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
  const [editVolumeLabel, setEditVolumeLabel] = useState("");
  const [editPhLevel, setEditPhLevel] = useState("");
  const [editInciText, setEditInciText] = useState("");
  const [editOriginCountry, setEditOriginCountry] = useState("");
  const [editPriceMinor, setEditPriceMinor] = useState("");
  const [editUnitCostMinor, setEditUnitCostMinor] = useState("");
  const [editStock, setEditStock] = useState("");
  const [editSku, setEditSku] = useState("");
  const [editTitleFa, setEditTitleFa] = useState("");

  function openEditModal(p: AdminCatalogProduct) {
    setEditingProduct(p);
    setEditNameFa(p.nameFa);
    setEditNameEn(p.nameEn);
    setEditSlug(p.slug);
    const matchedCat = categories.find((c) => c.slug === p.categorySlug || c.nameFa === p.categoryNameFa);
    setEditCatSlug(matchedCat?.slug ?? p.categorySlug ?? "serums");
    setEditStatus(p.status);
    setEditDescriptionFa(p.descriptionFa ?? "");
    setEditVolumeLabel(p.volumeLabel ?? "");
    setEditPhLevel(p.phLevel ?? "");
    setEditInciText(p.inciText ?? "");
    setEditOriginCountry(p.originCountry ?? "");
    const v = p.variants[0];
    setEditPriceMinor(v ? String(v.priceMinor) : "");
    setEditUnitCostMinor(v && v.unitCostMinor !== undefined ? String(v.unitCostMinor) : "");
    setEditStock(v ? String(v.onHand) : "");
    setEditSku(v ? v.sku : "");
    setEditTitleFa(v ? v.titleFa : "");
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      await erpUpdateProduct(editingProduct.id, {
        nameFa: editNameFa.trim(),
        nameEn: editNameEn.trim(),
        slug: editSlug.trim(),
        categorySlug: editCatSlug,
        status: editStatus,
        descriptionFa: editDescriptionFa.trim() || null,
        volumeLabel: editVolumeLabel.trim() || null,
        phLevel: editPhLevel.trim() || null,
        inciText: editInciText.trim() || null,
        originCountry: editOriginCountry.trim() || null,
      });
      const v = editingProduct.variants[0];
      if (v) {
        const nextPrice = Number(editPriceMinor);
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
      await erpCreateProduct({
        slug: slug.trim(),
        nameFa: nameFa.trim(),
        nameEn: nameEn.trim(),
        categorySlug: catSlug,
        descriptionFa: descriptionFa.trim() || undefined,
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
          initialStock: Number(stock),
        },
      });
      setSlug("");
      setNameFa("");
      setNameEn("");
      setSku("");
      setDescriptionFa("");
      flash(true, "محصول جدید در دیتابیس ایجاد و فوراً در فروشگاه و کاتالوگ فعال شد.");
      await onRefresh();
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در ایجاد محصول");
    }
  }

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 18 }}>
        <form onSubmit={handleCreateProduct} style={{ ...cardStyle, display: "grid", gap: 10 }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>افزودن محصول جدید (PIM + انبار همزمان)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input aria-label="نامک محصول" value={slug} onChange={(e) => setSlug(e.target.value)} required placeholder="slug (e.g. barrier-toner)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="کد SKU" value={sku} onChange={(e) => setSku(e.target.value)} required placeholder="SKU (DMV-TNR-150)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="نام فارسی محصول" value={nameFa} onChange={(e) => setNameFa(e.target.value)} required placeholder="نام فارسی محصول" style={inputStyle} />
            <input aria-label="نام انگلیسی محصول" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required placeholder="English Name" style={{ ...inputStyle, direction: "ltr" }} />
            <select aria-label="دسته‌بندی محصول" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} style={inputStyle}>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.nameFa}</option>
              ))}
            </select>
            <input aria-label="قیمت فروش (ریال)" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="قیمت فروش (ریال)" style={inputStyle} />
            <input aria-label="بهای تمام‌شده COGS (ریال)" type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="بهای تمام‌شده (ریال)" style={inputStyle} />
            <input aria-label="موجودی اولیه" type="number" value={stock} onChange={(e) => setStock(e.target.value)} placeholder="موجودی اولیه" style={inputStyle} />
            <input aria-label="حجم محصول" value={volumeLabel} onChange={(e) => setVolumeLabel(e.target.value)} placeholder="حجم (مثلاً 30ml)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="سطح pH" value={phLevel} onChange={(e) => setPhLevel(e.target.value)} placeholder="pH (مثلاً 5.5)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="کشور مبدا" value={originCountry} onChange={(e) => setOriginCountry(e.target.value)} placeholder="کشور مبدا / فرمولاسیون" style={inputStyle} />
            <select aria-label="وضعیت انتشار" value={status} onChange={(e) => setStatus(e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED")} style={inputStyle}>
              <option value="ACTIVE">ACTIVE (فعال)</option>
              <option value="DRAFT">DRAFT (پیش‌نویس)</option>
              <option value="ARCHIVED">ARCHIVED (بایگانی)</option>
            </select>
          </div>
          <textarea aria-label="توضیحات فارسی محصول" value={descriptionFa} onChange={(e) => setDescriptionFa(e.target.value)} placeholder="توضیحات کامل فارسی محصول..." rows={2} style={{ ...inputStyle, resize: "vertical" }} />
          <input aria-label="فهرست ترکیبات INCI" value={inciText} onChange={(e) => setInciText(e.target.value)} placeholder="ترکیبات INCI..." style={{ ...inputStyle, direction: "ltr" }} />
          <button type="submit" style={btnPrimary}>+ ثبت و انتشار فوری در فروشگاه</button>
        </form>

        <div style={{ ...cardStyle, display: "grid", gap: 10, alignContent: "start" }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>دسته‌بندی‌های فروشگاه و خروجی کاتالوگ</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <input aria-label="نامک دسته" value={newCatSlug} onChange={(e) => setNewCatSlug(e.target.value)} placeholder="slug (toners)" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="نام فارسی دسته" value={newCatFa} onChange={(e) => setNewCatFa(e.target.value)} placeholder="تونرها" style={inputStyle} />
            <input aria-label="نام انگلیسی دسته" value={newCatEn} onChange={(e) => setNewCatEn(e.target.value)} placeholder="Toners" style={{ ...inputStyle, direction: "ltr" }} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={async () => {
                await erpUpsertCategory({ slug: newCatSlug, nameFa: newCatFa, nameEn: newCatEn, sortOrder: categories.length + 1, isActive: true });
                setNewCatSlug(""); setNewCatFa(""); setNewCatEn("");
                const res = await erpListCategories();
                setCategories(res.items);
                flash(true, "دسته‌بندی جدید در کاتالوگ ذخیره شد.");
              }}
              style={btnSecondary}
            >
              + افزودن دسته جدید
            </button>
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

          <div style={{ borderTop: "1px solid #F2EEE9", paddingTop: 10, display: "grid", gap: 8, maxHeight: 240, overflowY: "auto" }}>
            {products === null ? (
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#705649" }}>در حال بارگذاری محصولات از پایگاه‌داده...</p>
            ) : products.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#705649" }}>هنوز محصولی ثبت نشده است.</p>
            ) : (
              products.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.82rem", padding: "6px 8px", background: "#FFFFFF", borderRadius: 8 }}>
                  <span><strong>{p.nameFa}</strong> ({p.variants[0]?.sku ?? "بدون واریانت"})</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 10px", fontSize: "0.72rem" }}
                    >
                      ویرایش کامل
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await erpUpdateProduct(p.id, { status: p.status === "ACTIVE" ? "DRAFT" : "ACTIVE" });
                          flash(true, `وضعیت ${p.nameFa} تغییر یافت.`);
                          await onRefresh();
                        } catch (err) {
                          flash(false, err instanceof Error ? err.message : "خطا در تغییر وضعیت محصول");
                        }
                      }}
                      style={{ ...btnSecondary, minHeight: 28, padding: "0 10px", fontSize: "0.72rem" }}
                    >
                      {p.status === "ACTIVE" ? "تبدیل به پیش‌نویس" : "انتشار"}
                    </button>
                    {p.variants[0] && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await erpUpdateVariant(p.variants[0].id, { priceMinor: p.variants[0].priceMinor + 50_000 });
                            flash(true, "قیمت واریانت ۵۰٬۰۰۰ ریال بروزرسانی شد.");
                            await onRefresh();
                          } catch (err) {
                            flash(false, err instanceof Error ? err.message : "خطا در بروزرسانی قیمت");
                          }
                        }}
                        style={{ ...btnSecondary, minHeight: 28, padding: "0 10px", fontSize: "0.72rem" }}
                      >
                        +۵۰ هزار
                      </button>
                    )}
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
              width: "min(680px, 100%)",
              maxHeight: "90vh",
              overflowY: "auto",
              display: "grid",
              gap: 12,
              background: "#FFFFFF",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>
                ویرایش کامل محصول: {editingProduct.nameFa}
              </h3>
              <button type="button" onClick={() => setEditingProduct(null)} style={btnSecondary}>
                بستن
              </button>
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
              <input aria-label="ویرایش قیمت فروش (ریال)" type="number" value={editPriceMinor} onChange={(e) => setEditPriceMinor(e.target.value)} placeholder="قیمت فروش (ریال)" style={inputStyle} />
              <input aria-label="ویرایش بهای تمام‌شده (ریال)" type="number" value={editUnitCostMinor} onChange={(e) => setEditUnitCostMinor(e.target.value)} placeholder="بهای تمام‌شده (ریال)" style={inputStyle} />
              <input aria-label="ویرایش موجودی" type="number" value={editStock} onChange={(e) => setEditStock(e.target.value)} placeholder="موجودی" style={inputStyle} />
              <input aria-label="ویرایش کد SKU" value={editSku} onChange={(e) => setEditSku(e.target.value)} placeholder="کد SKU" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="ویرایش عنوان واریانت" value={editTitleFa} onChange={(e) => setEditTitleFa(e.target.value)} placeholder="عنوان واریانت (مثلاً ۵۰ میلی‌لیتر)" style={inputStyle} />
              <input aria-label="ویرایش حجم" value={editVolumeLabel} onChange={(e) => setEditVolumeLabel(e.target.value)} placeholder="حجم (مثلاً 30ml)" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="ویرایش pH" value={editPhLevel} onChange={(e) => setEditPhLevel(e.target.value)} placeholder="pH (مثلاً 5.5)" style={{ ...inputStyle, direction: "ltr" }} />
              <input aria-label="ویرایش کشور مبدا" value={editOriginCountry} onChange={(e) => setEditOriginCountry(e.target.value)} placeholder="کشور مبدا" style={inputStyle} />
              <select aria-label="ویرایش وضعیت" value={editStatus} onChange={(e) => setEditStatus(e.target.value as "ACTIVE" | "DRAFT" | "ARCHIVED")} style={inputStyle}>
                <option value="ACTIVE">ACTIVE (فعال)</option>
                <option value="DRAFT">DRAFT (پیش‌نویس)</option>
                <option value="ARCHIVED">ARCHIVED (بایگانی)</option>
              </select>
            </div>
            <textarea aria-label="ویرایش توضیحات فارسی" value={editDescriptionFa} onChange={(e) => setEditDescriptionFa(e.target.value)} placeholder="توضیحات فارسی محصول..." rows={3} style={{ ...inputStyle, resize: "vertical" }} />
            <input aria-label="ویرایش ترکیبات INCI" value={editInciText} onChange={(e) => setEditInciText(e.target.value)} placeholder="ترکیبات INCI..." style={{ ...inputStyle, direction: "ltr" }} />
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
  const [expiry, setExpiry] = useState("2028-09-01");
  const [coaHash, setCoaHash] = useState("COA-ISO-22716-2026");
  const [lotStatusFilter, setLotStatusFilter] = useState<"ALL" | "QUARANTINE" | "RELEASED" | "RECALLED">("ALL");
  const [lotSearch, setLotSearch] = useState("");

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
                manufactureDate: "2026-10-01",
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
            <input aria-label="تاریخ انقضا" value={expiry} onChange={(e) => setExpiry(e.target.value)} required placeholder="YYYY-MM-DD" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="کد گواهی CoA" value={coaHash} onChange={(e) => setCoaHash(e.target.value)} placeholder="گواهی CoA" style={{ ...inputStyle, direction: "ltr" }} />
          </div>
          <button type="submit" style={btnPrimary}>ثبت بچ در قرنطینه QA</button>
        </form>

        <div style={{ ...cardStyle, display: "grid", gap: 10, alignContent: "start" }}>
          <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>انبارهای فعال ({formatFaNumber(warehouses.length)})</h3>
          {warehouses.map((w) => (
            <div key={w.id} style={{ padding: 10, borderRadius: 10, background: "#FFFFFF", border: "1px solid #F2EEE9", fontSize: "0.84rem" }}>
              <strong>{w.nameFa}</strong> ({w.code}) — {w.city} {w.isColdChain ? "• زنجیره سرد فعال" : ""}
            </div>
          ))}
          <button
            type="button"
            onClick={async () => {
              await erpCreateWarehouse({ code: `WH-${Date.now().toString().slice(-3)}`, nameFa: "انبار زنجیره سرد غرب", city: "تهران", isColdChain: true });
              flash(true, "انبار جدید ایجاد شد.");
              await loadAll();
            }}
            style={btnSecondary}
          >
            + تعریف انبار زنجیره سرد جدید
          </button>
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
  const [suppliers, setSuppliers] = useState<Array<{ id: string; code: string; nameFa: string }>>([]);
  const [warehouses, setWarehouses] = useState<WarehouseDto[]>([]);
  const [pos, setPos] = useState<PurchaseOrderDto[]>([]);
  const [supId, setSupId] = useState("");
  const [whId, setWhId] = useState("");
  const [varId, setVarId] = useState("");
  const [qty, setQty] = useState("25");
  const [unitCost, setUnitCost] = useState("1250000");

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
        <button
          type="button"
          onClick={async () => {
            await erpCreateSupplier({ code: `SUP-${Date.now().toString().slice(-3)}`, nameFa: "تامین‌کننده مواد اولیه کلینیکال", contactName: "مهندس پناهی", phone: "02188776655" });
            flash(true, "تامین‌کننده جدید اضافه شد.");
            await loadAll();
          }}
          style={btnSecondary}
        >
          + تامین‌کننده جدید
        </button>
      </form>

      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 800 }}>سفارش‌های خرید و انطباق سه‌طرفه (PO ⇄ GRN ⇄ فاکتور)</h3>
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
                      manufactureDate: "2026-11-01",
                      expiryDate: "2028-11-01",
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
  const [returns, setReturns] = useState<ReturnRequestDto[]>([]);
  const [code, setCode] = useState("");
  const [titleFa, setTitleFa] = useState("");
  const [val, setVal] = useState("15");
  const [jDesc, setJDesc] = useState("تعدیل صندوق آزمایشی");
  const [jAmount, setJAmount] = useState("100000");
  const [debitAcc, setDebitAcc] = useState("1010");
  const [creditAcc, setCreditAcc] = useState("4000");

  const loadAll = useCallback(async () => {
    try {
      const [a, j, c, r, tb] = await Promise.all([
        erpListGlAccounts(),
        erpListGlJournals(),
        erpListCoupons(),
        erpListReturns(),
        erpGetTrialBalance(),
      ]);
      setAccounts(a.items);
      setJournals(j.items);
      setCoupons(c.items);
      setReturns(r.items);
      setTrialBalance(tb);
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
          <h3 style={{ margin: "0 0 10px", fontSize: "1.05rem", fontWeight: 800 }}>کدهای تخفیف زنده فروشگاه ({formatFaNumber(coupons.length)})</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await erpUpsertCoupon({ code: code.toUpperCase(), titleFa, discountType: "PERCENT", value: Number(val), minOrderMinor: 500_000, isActive: true });
                setCode(""); setTitleFa("");
                flash(true, "کد تخفیف ذخیره شد و در تسویه‌حساب فعال است.");
                await loadAll();
              } catch (err) {
                flash(false, err instanceof Error ? err.message : "خطا در ثبت کد تخفیف");
              }
            }}
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr 80px auto", gap: 8, marginBottom: 10 }}
          >
            <input aria-label="کد تخفیف" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="WINTER15" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="عنوان کمپین" value={titleFa} onChange={(e) => setTitleFa(e.target.value)} required placeholder="کمپین زمستانی" style={inputStyle} />
            <input aria-label="درصد تخفیف" type="number" value={val} onChange={(e) => setVal(e.target.value)} required style={inputStyle} />
            <button type="submit" style={btnPrimary}>ذخیره</button>
          </form>
          <div style={{ display: "grid", gap: 6, maxHeight: 240, overflowY: "auto" }}>
            {coupons.map((c) => (
              <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", background: "#FFFFFF", borderRadius: 10, fontSize: "0.82rem" }}>
                <span><strong style={{ direction: "ltr" }}>{c.code}</strong> — {c.titleFa} ({formatFaNumber(c.value)}{c.discountType === "PERCENT" ? "٪" : " ریال"})</span>
                <span>مصرف: {formatFaNumber(c.usedCount)} • {c.isActive ? "فعال" : "غیرفعال"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Returns RMA */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 10px", fontSize: "1.05rem", fontWeight: 800 }}>مدیریت مرجوعی‌ها و بازرسی کلینیکی کالا (RMA)</h3>
        {returns.length === 0 ? (
          <p style={{ margin: 0, fontSize: "0.85rem", color: "#705649" }}>درخواست مرجوعی ثبت‌شده‌ای وجود ندارد.</p>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {returns.map((r) => (
              <div key={r.id} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, fontSize: "0.84rem" }}>
                <div>
                  <strong>{r.rmaNumber}</strong> — سفارش {r.orderId.slice(-8)} ({r.customerPhone}) — {r.reasonFa} • وضعیت: {r.status}
                </div>
                {r.status === "REQUESTED" && (
                  <div style={{ display: "flex", gap: 6 }}>
                    <button type="button" onClick={async () => { await erpResolveReturn(r.id, { status: "APPROVED_RESTOCK", resolutionNote: "سالم و بازگشت به انبار" }); flash(true, "کالا به موجودی انبار برگشت داده شد."); await loadAll(); }} style={btnPrimary}>بازگشت به انبار</button>
                    <button type="button" onClick={async () => { await erpResolveReturn(r.id, { status: "APPROVED_QUARANTINE", resolutionNote: "بازشده — قرنطینه امحا" }); flash(true, "مرجوعی با قرنطینه تایید شد."); await loadAll(); }} style={btnSecondary}>تایید و قرنطینه</button>
                  </div>
                )}
              </div>
            ))}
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

export function ErpStaffRbacPanel({ flash }: { flash: (ok: boolean, msg: string) => void }) {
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

  const loadAll = useCallback(async (q?: string) => {
    try {
      const res = await erpListCustomers(q);
      setCustomers(res.items);
    } catch (err) {
      flash(false, err instanceof Error ? err.message : "خطا در بارگذاری پرونده مشتریان");
    }
  }, [flash]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  return (
    <div className="dv-bo-split">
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
            {customers.map((c) => (
              <div key={c.phone} style={{ padding: 12, borderRadius: 12, background: "#FFFFFF", border: "1px solid #F2EEE9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center", fontSize: "0.84rem" }}>
                <div>
                  <strong>{c.fullName || "مشتری درمالایت"}</strong> (<span dir="ltr">{c.phone}</span>)
                  <div style={{ color: "#594F53" }}>
                    سطح: <strong>{c.loyaltyTier}</strong> • امتیاز: <strong>{formatFaNumber(c.loyaltyPoints)}</strong> • نوع پوست: {c.skinType || "ثبت‌نشده"}
                  </div>
                </div>
                <button type="button" onClick={() => setTargetPhone(c.phone)} style={{ ...btnSecondary, minHeight: 34, padding: "0 10px", fontSize: "0.75rem" }}>
                  انتخاب برای امتیاز
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
