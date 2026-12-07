"use client";

const BASE = "/backend";
const KEY_STORAGE = "bc_admin_key";
const STAFF_TOKEN_STORAGE = "bc_staff_token";
const STAFF_ACTOR_STORAGE = "bc_staff_actor";

export interface StaffSessionActor {
  id: string;
  username: string;
  displayName: string;
  role: string;
  authMode: "staff_session" | "admin_key";
}

export function getStaffToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(STAFF_TOKEN_STORAGE);
}

export function getStoredStaffActor(): StaffSessionActor | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(STAFF_ACTOR_STORAGE);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StaffSessionActor;
  } catch {
    return null;
  }
}

export function setStaffSession(token: string, actor: StaffSessionActor): void {
  window.sessionStorage.setItem(STAFF_TOKEN_STORAGE, token);
  window.sessionStorage.setItem(STAFF_ACTOR_STORAGE, JSON.stringify(actor));
}

export function clearStaffAuth(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(STAFF_TOKEN_STORAGE);
  window.sessionStorage.removeItem(STAFF_ACTOR_STORAGE);
  window.sessionStorage.removeItem(KEY_STORAGE);
}

export function getAdminHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = window.sessionStorage.getItem(STAFF_TOKEN_STORAGE);
  const key = window.sessionStorage.getItem(KEY_STORAGE);
  const headers: Record<string, string> = {};
  if (token) headers["x-staff-token"] = token;
  if (key) headers["x-admin-key"] = key;
  return headers;
}

export function hasBackofficeSession(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.sessionStorage.getItem(STAFF_TOKEN_STORAGE) || window.sessionStorage.getItem(KEY_STORAGE));
}

async function erpFetch<T>(path: string, init?: RequestInit, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(auth ? getAdminHeaders() : {}),
  };
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...headers, ...(init?.headers ?? {}) },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.message
      ? Array.isArray(data.message)
        ? data.message.join(" — ")
        : String(data.message)
      : `خطای سرویس (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

// Staff Auth
export async function staffLogin(username: string, password: string) {
  const res = await erpFetch<{ token: string; expiresAt: string; actor: StaffSessionActor }>(
    "/admin/auth/login",
    { method: "POST", body: JSON.stringify({ username, password }) },
    false,
  );
  setStaffSession(res.token, res.actor);
  return res;
}

export async function staffMe() {
  return erpFetch<{ actor: StaffSessionActor | null }>("/admin/auth/me");
}

export async function staffLogout() {
  await erpFetch("/admin/auth/logout", { method: "POST" }).catch(() => null);
  clearStaffAuth();
}

// Alerts & Changes
export interface OperationalAlertItem {
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  titleFa: string;
  count: number;
  targetTab: string;
}

export const erpGetAlerts = () =>
  erpFetch<{ actor: StaffSessionActor | null; alerts: OperationalAlertItem[]; counts: Record<string, number> }>("/admin/erp/alerts");

export const erpGetChanges = () =>
  erpFetch<{ items: Array<{ id: string; entityType: string; entityId: string; operation: string; actorId: string; changes: unknown; createdAt: string }> }>("/admin/erp/changes");

// PIM Catalog
export const erpListCategories = () =>
  erpFetch<{ items: Array<{ id: string; slug: string; nameFa: string; nameEn: string; descriptionFa?: string | null; sortOrder: number; isActive: boolean }> }>("/admin/erp/categories");
export const erpUpsertCategory = (body: Record<string, unknown>) =>
  erpFetch("/admin/erp/categories", { method: "POST", body: JSON.stringify(body) });
export const erpUpdateCategory = (id: string, input: Record<string, unknown>) =>
  erpFetch(`/admin/erp/categories/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) });
export const erpDeleteCategory = (id: string) =>
  erpFetch(`/admin/erp/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
export async function erpUploadProductImage(file: File): Promise<{ url: string; sizeBytes: number }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("خطا در خواندن فایل تصویر"));
    reader.readAsDataURL(file);
  });
  return erpFetch<{ url: string; sizeBytes: number }>("/admin/erp/upload-image", {
    method: "POST",
    body: JSON.stringify({ filename: file.name, dataUrl }),
  });
}

export const erpCreateProduct = (body: Record<string, unknown>) =>
  erpFetch("/admin/erp/products", { method: "POST", body: JSON.stringify(body) });
export const erpUpdateProduct = (id: string, body: Record<string, unknown>) =>
  erpFetch(`/admin/erp/products/${encodeURIComponent(id)}`, { method: "POST", body: JSON.stringify(body) });
export const erpDeleteProduct = (id: string) =>
  erpFetch(`/admin/erp/products/${encodeURIComponent(id)}`, { method: "DELETE" });
export const erpCreateVariant = (productId: string, input: Record<string, unknown>) =>
  erpFetch(`/admin/erp/products/${encodeURIComponent(productId)}/variants`, { method: "POST", body: JSON.stringify(input) });
export const erpUpdateVariant = (id: string, body: Record<string, unknown>) =>
  erpFetch(`/admin/erp/variants/${encodeURIComponent(id)}`, { method: "POST", body: JSON.stringify(body) });

// Warehouses & FEFO Lots
export interface WarehouseDto {
  id: string;
  code: string;
  nameFa: string;
  city: string;
  isColdChain: boolean;
  isDefault: boolean;
}
export interface InventoryLotDto {
  id: string;
  lotNumber: string;
  variantId: string;
  warehouseId: string;
  onHand: number;
  reserved: number;
  quarantined: number;
  unitCostMinor: number;
  manufactureDate: string;
  expiryDate: string;
  status: "QUARANTINE" | "RELEASED" | "REJECTED" | "RECALLED" | "EXPIRED";
  coaHash?: string | null;
  variant: { sku: string; product: { nameFa: string; slug: string } };
  warehouse: { code: string; nameFa: string };
}
export const erpListWarehouses = () => erpFetch<{ items: WarehouseDto[] }>("/admin/erp/warehouses");
export const erpCreateWarehouse = (body: Record<string, unknown>) =>
  erpFetch<WarehouseDto>("/admin/erp/warehouses", { method: "POST", body: JSON.stringify(body) });
export const erpUpdateWarehouse = (id: string, input: Record<string, unknown>) =>
  erpFetch<WarehouseDto>(`/admin/erp/warehouses/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) });
export const erpListLots = () => erpFetch<{ items: InventoryLotDto[] }>("/admin/erp/lots");
export const erpReceiveLot = (body: Record<string, unknown>) =>
  erpFetch<InventoryLotDto>("/admin/erp/lots", { method: "POST", body: JSON.stringify(body) });
export const erpReleaseLot = (id: string) =>
  erpFetch<InventoryLotDto>(`/admin/erp/lots/${encodeURIComponent(id)}/release`, { method: "POST" });
export const erpRecallLot = (id: string, reason: string) =>
  erpFetch<Record<string, unknown>>(`/admin/erp/lots/${encodeURIComponent(id)}/recall`, { method: "POST", body: JSON.stringify({ reason }) });

// Suppliers & Purchase Orders
export const erpListSuppliers = () => erpFetch<{ items: Array<{ id: string; code: string; nameFa: string; contactName: string; phone: string; leadTimeDays: number }> }>("/admin/erp/suppliers");
export const erpCreateSupplier = (body: Record<string, unknown>) =>
  erpFetch("/admin/erp/suppliers", { method: "POST", body: JSON.stringify(body) });
export const erpUpdateSupplier = (id: string, input: Record<string, unknown>) =>
  erpFetch(`/admin/erp/suppliers/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) });
export interface PurchaseOrderDto {
  id: string;
  poNumber: string;
  status: string;
  subtotalMinor: number;
  supplier?: { nameFa: string };
  warehouse?: { nameFa: string };
  receipts?: Array<Record<string, unknown>>;
}

export interface ReturnRequestDto {
  id: string;
  rmaNumber: string;
  orderId: string;
  customerPhone: string;
  reasonFa: string;
  status: string;
}

export interface GlJournalEntryDto {
  id: string;
  entryNo: string;
  description: string;
  lines?: Array<{
    debitMinor: number;
    creditMinor: number;
    account?: { code: string; nameFa?: string };
  }>;
}

export interface PaymentReceiptDto {
  id: string;
  orderId: string;
  customerPhone: string;
  trackingCode: string;
  amountMinor: number;
  status: string;
}

export const erpListPurchaseOrders = () => erpFetch<{ items: PurchaseOrderDto[] }>("/admin/erp/purchase-orders");
export const erpCreatePurchaseOrder = (body: Record<string, unknown>) =>
  erpFetch("/admin/erp/purchase-orders", { method: "POST", body: JSON.stringify(body) });
export const erpReceivePurchaseOrder = (id: string, body: Record<string, unknown>) =>
  erpFetch(`/admin/erp/purchase-orders/${encodeURIComponent(id)}/receive`, { method: "POST", body: JSON.stringify(body) });

// Returns / RMA
export const erpListReturns = () => erpFetch<{ items: ReturnRequestDto[] }>("/admin/erp/returns");
export const erpResolveReturn = (id: string, body: Record<string, unknown>) =>
  erpFetch(`/admin/erp/returns/${encodeURIComponent(id)}/resolve`, { method: "POST", body: JSON.stringify(body) });
export const customerCreateReturn = (body: Record<string, unknown>) =>
  erpFetch("/returns", { method: "POST", body: JSON.stringify(body) }, false);

// Coupons & Customer DB Profile & Loyalty
export interface PromoCouponDto {
  id: string;
  code: string;
  titleFa: string;
  discountType: "PERCENT" | "FIXED_MINOR";
  value: number;
  minOrderMinor: number;
  maxDiscountMinor?: number | null;
  maxUses?: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string | null;
  issuerPhone?: string | null;
  assignedPhone?: string | null;
  productIdsJson?: string[] | null;
  referrerBonusPoints?: number;
}

export interface CouponHistoryOrderItem {
  id: string;
  orderNumber?: string | null;
  customerPhone?: string | null;
  customerName?: string | null;
  discountMinor?: number;
  totalMinor?: number;
  status?: string | null;
  createdAt: string;
}

export interface CouponHistoryPointItem {
  id: string;
  phone?: string | null;
  deltaPoints: number;
  reason?: string | null;
  note?: string | null;
  createdAt: string;
}

export interface CouponHistoryDto {
  coupon: PromoCouponDto;
  issuer?: {
    phone: string;
    fullName?: string | null;
    loyaltyPoints?: number;
    loyaltyTier?: string | null;
  } | null;
  assignedCustomer?: {
    phone: string;
    fullName?: string | null;
  } | null;
  orders: CouponHistoryOrderItem[];
  pointsAwarded?: CouponHistoryPointItem[];
  totalPointsAwarded?: number;
  totalDiscountMinor?: number;
}

export interface CustomerReferralReportDto {
  phone: string;
  referralCode?: string | null;
  referralCount: number;
  totalPointsEarned: number;
  issuedCoupons: PromoCouponDto[];
  assignedCoupons: PromoCouponDto[];
  recentOrders?: CouponHistoryOrderItem[];
  ledger?: CouponHistoryPointItem[];
}

export const erpListCoupons = () => erpFetch<{ items: PromoCouponDto[] }>("/admin/erp/coupons");
export const erpUpsertCoupon = (body: Record<string, unknown>) =>
  erpFetch<PromoCouponDto>("/admin/erp/coupons", { method: "POST", body: JSON.stringify(body) });
export const erpUpdatePromoCoupon = (id: string, input: Record<string, unknown>) =>
  erpFetch<PromoCouponDto>(`/admin/erp/coupons/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) });
export const erpDeletePromoCoupon = (id: string) =>
  erpFetch<{ deleted: boolean }>(`/admin/erp/coupons/${encodeURIComponent(id)}`, { method: "DELETE" });
export const erpGetCouponHistory = (id: string) =>
  erpFetch<CouponHistoryDto>(`/admin/erp/coupons/${encodeURIComponent(id)}/history`);

export const validateServerCoupon = (code: string, subtotalMinor: number) =>
  erpFetch<{
    valid: boolean;
    code: string;
    titleFa: string;
    discountMinor: number;
    shippingMinor: number;
    totalMinor: number;
  }>("/promos/validate", { method: "POST", body: JSON.stringify({ code, subtotalMinor }) }, false);

export interface ServerCustomerProfile {
  phone: string;
  fullName?: string | null;
  email?: string | null;
  skinType?: string | null;
  concerns: string[];
  allergies?: string | null;
  addresses: Array<Record<string, string>>;
  wishlistSlugs: string[];
  loyaltyPoints: number;
  loyaltyTier: string;
  loyaltyLedger: Array<{ id: string; deltaPoints: number; reason: string; note?: string | null; createdAt: string }>;
  referralCode?: string | null;
  referredBy?: string | null;
  referralCount?: number;
}

export const fetchServerCustomerProfile = (phone: string) =>
  erpFetch<ServerCustomerProfile>(`/customer/profile/${encodeURIComponent(phone)}`, undefined, false);
export const saveServerCustomerProfile = (phone: string, body: Record<string, unknown>) =>
  erpFetch(`/customer/profile/${encodeURIComponent(phone)}`, { method: "PUT", body: JSON.stringify(body) }, false);
export const redeemLoyaltyToServerCoupon = (phone: string, pointsToRedeem: number, rewardTitleFa: string) =>
  erpFetch<{ code: string; discountPercent: number; pointsSpent: number }>(
    `/customer/loyalty/${encodeURIComponent(phone)}/redeem`,
    { method: "POST", body: JSON.stringify({ pointsToRedeem, rewardTitleFa }) },
    false,
  );
export const redeemLoyaltyToCoupon = (
  phone: string,
  payload: { rewardId?: string; pointsToRedeem?: number },
) =>
  erpFetch<{ code: string; discountPercent?: number; discountValue?: number; pointsSpent: number }>(
    `/customer/loyalty/${encodeURIComponent(phone)}/redeem`,
    { method: "POST", body: JSON.stringify(payload) },
    false,
  );
export const claimReferralCode = (phone: string, referralCode: string) =>
  erpFetch<{ ok: boolean; inviteePointsAdded: number; referrerPointsAdded: number; newPoints: number; newTier: string }>(
    `/customer/loyalty/referral/claim`,
    { method: "POST", body: JSON.stringify({ phone, referralCode }) },
    false,
  );
export const fetchCustomerReferralReport = (phone: string) =>
  erpFetch<CustomerReferralReportDto>(
    `/customer/loyalty/${encodeURIComponent(phone)}/referral-report`,
    undefined,
    false,
  );
export const erpGetCustomerReferralReport = (phone: string) =>
  erpFetch<CustomerReferralReportDto>(
    `/admin/erp/customers/${encodeURIComponent(phone)}/referral-report`,
  );
export const spinLoyaltyWheel = (phone?: string) =>
  erpFetch<{
    prizeIndex: number;
    label: string;
    code: string;
    pointsAwarded: number;
    couponCode: string | null;
    newPoints: number | null;
  }>(
    `/customer/loyalty/wheel/spin`,
    { method: "POST", body: JSON.stringify({ phone }) },
    false,
  );

// Finance GL & Receipts & Shipping Tracking
export const erpListGlAccounts = () =>
  erpFetch<{ items: Array<{ id: string; code: string; nameFa: string; type: string; balanceMinor: number }> }>("/admin/erp/gl/accounts");
export const erpListGlJournals = () =>
  erpFetch<{ items: GlJournalEntryDto[] }>("/admin/erp/gl/journals");
export const erpCreateGlJournal = (body: Record<string, unknown>) =>
  erpFetch("/admin/erp/gl/journals", { method: "POST", body: JSON.stringify(body) });

export const erpListReceipts = () => erpFetch<{ items: PaymentReceiptDto[] }>("/admin/erp/receipts");
export const erpReviewReceipt = (id: string, decision: "APPROVED" | "REJECTED", reviewNote?: string) =>
  erpFetch(`/admin/erp/receipts/${encodeURIComponent(id)}/review`, { method: "POST", body: JSON.stringify({ decision, reviewNote }) });
export const submitOrderReceipt = (orderId: string, body: { customerPhone: string; trackingCode: string; amountMinor: number; bankLast4?: string }) =>
  erpFetch(`/payments/orders/${encodeURIComponent(orderId)}/receipt`, { method: "POST", body: JSON.stringify(body) }, false);

export const erpShipOrder = (orderId: string, carrierName: string, trackingCode: string) =>
  erpFetch(`/admin/erp/orders/${encodeURIComponent(orderId)}/ship`, { method: "POST", body: JSON.stringify({ carrierName, trackingCode }) });

// Staff RBAC, BI Analytics, CSV DataExchange & Order History
export interface StaffUserDto {
  id: string;
  username: string;
  email?: string | null;
  displayName: string;
  role: string;
  isActive: boolean;
  lastLoginAt?: string | null;
}

export interface ErpAnalyticsDto {
  grossRevenueMinor: number;
  paidRevenueMinor: number;
  cogsTotalMinor: number;
  grossProfitMinor: number;
  grossMarginPct: number;
  inventoryValuationMinor: number;
  releasedLotsCount: number;
  lowStockCount: number;
  ordersByStatus: Array<{ status: string; count: number; totalMinor: number }>;
  topSkus: Array<{ sku: string; nameFa: string; unitsSold: number; revenueMinor: number }>;
}

export const erpListStaff = () => erpFetch<{ items: StaffUserDto[] }>("/admin/erp/staff");
export const erpCreateStaff = (body: { username: string; displayName: string; email?: string; role: string; password: string }) =>
  erpFetch<StaffUserDto>("/admin/erp/staff", { method: "POST", body: JSON.stringify(body) });
export const erpToggleStaff = (id: string, body: { isActive?: boolean; role?: string }) =>
  erpFetch<StaffUserDto>(`/admin/erp/staff/${encodeURIComponent(id)}/toggle`, { method: "POST", body: JSON.stringify(body) });
export const erpGetAnalytics = () => erpFetch<ErpAnalyticsDto>("/admin/erp/analytics");
export const erpStockCsvExchange = (csvText: string, dryRun: boolean) =>
  erpFetch<{
    dryRun: boolean;
    committed: boolean;
    validCount: number;
    errorCount: number;
    preview: Array<{ rowNo: number; sku: string; deltaOnHand: number; currentOnHand?: number; nextOnHand?: number; note: string; ok: boolean; error?: string }>;
  }>("/admin/erp/exchange/stock-import", { method: "POST", body: JSON.stringify({ csvText, dryRun }) });

export const fetchOrderHistory = (orderId: string) =>
  erpFetch<{
    payments: Array<{ id: string; amountMinor: number; currency: string; status: string; provider: string; isSandbox: boolean; createdAt: string }>;
    receipts: Array<{ id: string; trackingCode: string; amountMinor: number; status: string; reviewNote?: string | null; createdAt: string }>;
    returns: Array<{ id: string; rmaNumber: string; reasonFa: string; status: string; resolutionNote?: string | null; createdAt: string }>;
  }>(`/orders/${encodeURIComponent(orderId)}/history`, undefined, false);

export const erpGetTrialBalance = () =>
  erpFetch<{
    totalDebitMinor: number;
    totalCreditMinor: number;
    varianceMinor: number;
    isBalanced: boolean;
    accounts: Array<{ id: string; code: string; nameFa: string; type: string; balanceMinor: number }>;
  }>("/admin/erp/gl/trial-balance");

export const erpListCustomers = (q?: string) =>
  erpFetch<{ items: ServerCustomerProfile[] }>(`/admin/erp/customers${q ? `?q=${encodeURIComponent(q)}` : ""}`);
export const erpUpsertCustomer = (input: Record<string, unknown>) =>
  erpFetch<ServerCustomerProfile>("/admin/erp/customers", { method: "POST", body: JSON.stringify(input) });
export const erpUpdateCustomer = (phone: string, input: Record<string, unknown>) =>
  erpFetch<ServerCustomerProfile>(`/admin/erp/customers/${encodeURIComponent(phone)}`, { method: "PUT", body: JSON.stringify(input) });

// Specialists (کارشناسان)
export interface SpecialistItem {
  id: string;
  slug: string;
  fullName: string;
  titleFa: string;
  specialty: string;
  bioFa?: string | null;
  phone?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  isActive: boolean;
  isAvailable: boolean;
  createdAt?: string;
}

export const fetchPublicSpecialists = () =>
  erpFetch<{ items: SpecialistItem[] }>("/customer/specialists", undefined, false);
export const erpListSpecialists = () =>
  erpFetch<{ items: SpecialistItem[] }>("/admin/erp/specialists");
export const erpCreateSpecialist = (input: Record<string, unknown>) =>
  erpFetch<SpecialistItem>("/admin/erp/specialists", { method: "POST", body: JSON.stringify(input) });
export const erpUpdateSpecialist = (id: string, input: Record<string, unknown>) =>
  erpFetch<SpecialistItem>(`/admin/erp/specialists/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(input) });
export const erpDeleteSpecialist = (id: string) =>
  erpFetch<{ deleted: boolean }>(`/admin/erp/specialists/${encodeURIComponent(id)}`, { method: "DELETE" });

// Loyalty Rewards Catalog
export interface LoyaltyRewardItem {
  id: string;
  slug: string;
  titleFa: string;
  descriptionFa?: string | null;
  pointsCost: number;
  rewardType: "COUPON_PERCENT" | "COUPON_FIXED" | "PRODUCT_GIFT" | "CONSULTATION";
  discountValue: number;
  minOrderMinor: number;
  maxDiscountMinor?: number | null;
  isActive: boolean;
}

export const fetchPublicLoyaltyRewards = () =>
  erpFetch<{ items: LoyaltyRewardItem[] }>("/customer/loyalty/rewards", undefined, false);
export const erpListLoyaltyRewards = () =>
  erpFetch<{ items: LoyaltyRewardItem[] }>("/admin/erp/loyalty/rewards");
export const erpUpsertLoyaltyReward = (input: Record<string, unknown> & { id?: string }) =>
  erpFetch<LoyaltyRewardItem>(
    `/admin/erp/loyalty/rewards${input.id ? `?id=${encodeURIComponent(String(input.id))}` : ""}`,
    { method: "POST", body: JSON.stringify(input) },
  );
export const erpDeleteLoyaltyReward = (id: string) =>
  erpFetch<{ deleted: boolean }>(`/admin/erp/loyalty/rewards/${encodeURIComponent(id)}`, { method: "DELETE" });

// CMS Deletes
export const cmsDeletePage = (id: string) =>
  erpFetch<{ deleted: boolean }>(`/admin/cms/pages/${encodeURIComponent(id)}`, { method: "DELETE" });
export const cmsDeleteClaim = (id: string) =>
  erpFetch<{ deleted: boolean }>(`/admin/cms/claims/${encodeURIComponent(id)}`, { method: "DELETE" });

export const erpAdjustCustomerLoyalty = (phone: string, deltaPoints: number, note: string) =>
  erpFetch<{ profile: ServerCustomerProfile; ledger: { id: string; deltaPoints: number } }>(
    `/admin/erp/customers/${encodeURIComponent(phone)}/loyalty-adjust`,
    { method: "POST", body: JSON.stringify({ deltaPoints, note }) },
  );

/** UTF-8 BOM CSV export utility (adapted from itrip-platform ERPDataGrid). */
export function downloadUtf8BomCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
