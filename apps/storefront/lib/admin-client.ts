import { z } from "zod";
import { ApiErrorSchema, type AuditLog, type SystemTelemetry } from "@bc/contracts";
import { clearStaffAuth, getAdminHeaders } from "./erp-client";

/**
 * Unified backoffice admin transport (supports both Staff Session tokens and bootstrap x-admin-key).
 */

export class AdminApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
  }
}

const BASE = "/backend";
const KEY_STORAGE = "bc_admin_key";

export function getAdminKey(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.sessionStorage.getItem(KEY_STORAGE) || window.sessionStorage.getItem("bc_staff_token");
}

export function setAdminKey(key: string): void {
  window.sessionStorage.setItem(KEY_STORAGE, key);
}

export function clearAdminKey(): void {
  clearStaffAuth();
}

async function request<T>(path: string, init: RequestInit, parse: (body: unknown) => T | null): Promise<T> {
  const authHeaders = getAdminHeaders();
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...authHeaders, ...(init.headers ?? {}) },
    });
  } catch {
    throw new AdminApiError("سرویس ادمین در دسترس نیست.", 0);
  }
  const raw: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const apiError = ApiErrorSchema.safeParse(raw);
    const message = apiError.success
      ? Array.isArray(apiError.data.message)
        ? apiError.data.message.join(" — ")
        : apiError.data.message
      : `خطای ادمین (HTTP ${response.status})`;
    throw new AdminApiError(message, response.status);
  }
  const parsed = parse(raw);
  if (parsed === null) {
    throw new AdminApiError("پاسخ ادمین نامعتبر بود.", response.status);
  }
  return parsed;
}

/* ---- schemas (admin responses) ---- */

const AdminOrderListItem = z.object({
  id: z.string(),
  status: z.string(),
  itemCount: z.number(),
  subtotalMinor: z.number(),
  discountMinor: z.number().optional(),
  shippingMinor: z.number().optional(),
  totalMinor: z.number().optional(),
  currency: z.string(),
  customerName: z.string(),
  customerPhone: z.string(),
  lineCount: z.number(),
  specialistId: z.string().nullable().optional(),
  specialistNote: z.string().nullable().optional(),
  specialist: z
    .object({
      id: z.string(),
      fullName: z.string(),
      titleFa: z.string(),
    })
    .nullable()
    .optional(),
  createdAt: z.string(),
});

const AdminOrderListResponse = z.object({
  items: z.array(AdminOrderListItem),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

const AdminInventoryItem = z.object({
  variantId: z.string(),
  sku: z.string(),
  productNameFa: z.string(),
  onHand: z.number(),
  reserved: z.number(),
  availableToSell: z.number(),
});

const LedgerEntry = z.object({
  id: z.string(),
  variantId: z.string(),
  deltaOnHand: z.number(),
  deltaReserved: z.number(),
  reason: z.string(),
  refType: z.string(),
  refId: z.string(),
  createdAt: z.string(),
});

export type AdminOrderList = z.infer<typeof AdminOrderListResponse>;
export type AdminInventory = z.infer<typeof AdminInventoryItem>;
export type LedgerRow = z.infer<typeof LedgerEntry>;

export async function adminListOrders(page: number, status?: string): Promise<AdminOrderList> {
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (status) {
    params.set("status", status);
  }
  return request<AdminOrderList>(
    `/admin/orders?${params.toString()}`,
    { method: "GET" },
    (body) => {
      const parsed = AdminOrderListResponse.safeParse(body);
      return parsed.success ? parsed.data : null;
    },
  );
}

export async function adminListInventory(): Promise<AdminInventory[]> {
  return request<AdminInventory[]>(
    "/admin/inventory",
    { method: "GET" },
    (body) => {
      const parsed = z.object({ items: z.array(AdminInventoryItem) }).safeParse(body);
      return parsed.success ? parsed.data.items : null;
    },
  );
}

export async function adminAdjustStock(
  variantId: string,
  deltaOnHand: number,
  note: string,
): Promise<AdminInventory> {
  return request<AdminInventory>(
    `/admin/inventory/${variantId}/adjust`,
    { method: "POST", body: JSON.stringify({ deltaOnHand, note }) },
    (body) => AdminInventoryItem.safeParse(body).success ? (body as AdminInventory) : null,
  );
}

export async function adminListLedger(variantId?: string): Promise<LedgerRow[]> {
  const query = variantId ? `?variantId=${encodeURIComponent(variantId)}` : "";
  return request<LedgerRow[]>(
    `/admin/ledger${query}`,
    { method: "GET" },
    (body) => {
      const parsed = z.object({ items: z.array(LedgerEntry) }).safeParse(body);
      return parsed.success ? parsed.data.items : null;
    },
  );
}

/* ---- B2B application review (P4 scaffold) -------------------------------- */

export type B2BApplicationRow = {
  id: string;
  contactName: string;
  contactPhone: string;
  orgName: string;
  economicCode: string | null;
  licenseRef: string | null;
  status: string;
  reviewNote: string | null;
  attachments: Array<{ id: string; filename: string; sizeBytes: number }>;
  createdAt: string;
};

const B2BApplicationRowSchema = z.object({
  id: z.string(),
  contactName: z.string(),
  contactPhone: z.string(),
  orgName: z.string(),
  economicCode: z.string().nullable(),
  licenseRef: z.string().nullable(),
  status: z.string(),
  reviewNote: z.string().nullable(),
  attachments: z
    .array(
      z.object({
        id: z.string(),
        filename: z.string(),
        sizeBytes: z.number(),
      }),
    )
    .default([]),
  createdAt: z.string(),
});

export async function adminListB2BApplications(status?: string): Promise<B2BApplicationRow[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return request<B2BApplicationRow[]>(
    `/admin/b2b/applications${query}`,
    { method: "GET" },
    (body) => {
      const parsed = z.object({ items: z.array(B2BApplicationRowSchema) }).safeParse(body);
      return parsed.success ? parsed.data.items : null;
    },
  );
}

export async function adminB2BDecision(
  id: string,
  action: "approve" | "reject" | "request-info",
  note: string,
): Promise<B2BApplicationRow> {
  return request<B2BApplicationRow>(
    `/admin/b2b/applications/${id}/${action}`,
    { method: "POST", body: JSON.stringify({ note }) },
    (body) => B2BApplicationRowSchema.safeParse(body).success ? (body as B2BApplicationRow) : null,
  );
}

export async function adminGetTelemetry(): Promise<SystemTelemetry> {
  let response: Response;
  try {
    response = await fetch(`${BASE}/health/telemetry`);
  } catch {
    throw new AdminApiError("سرویس تله‌متری در دسترس نیست.", 0);
  }
  const raw: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AdminApiError("خطا در دریافت وضعیت تله‌متری.", response.status);
  }
  return raw as SystemTelemetry;
}

export async function adminListAuditLogs(filter?: { entityType?: string; action?: string }): Promise<AuditLog[]> {
  const params = new URLSearchParams();
  if (filter?.entityType) params.set("entityType", filter.entityType);
  if (filter?.action) params.set("action", filter.action);
  const q = params.toString() ? `?${params.toString()}` : "";
  return request<AuditLog[]>(
    `/admin/audit-logs${q}`,
    { method: "GET" },
    (body) => {
      const parsed = z.object({ items: z.array(z.any()) }).safeParse(body);
      return parsed.success ? (parsed.data.items as AuditLog[]) : null;
    },
  );
}

/* ---- ERP Summary, Order Fulfillment & CMS Catalog Management -------------- */

const AdminSummarySchema = z.object({
  ordersTotal: z.number(),
  ordersPaid: z.number(),
  ordersPending: z.number(),
  ordersShipped: z.number(),
  ordersDelivered: z.number(),
  revenuePaidMinor: z.number(),
  lowStockCount: z.number(),
  totalOnHand: z.number(),
  totalReserved: z.number(),
  openTicketsCount: z.number(),
  pendingB2BCount: z.number(),
  pendingRfqCount: z.number(),
  activeProductsCount: z.number(),
});

const AdminCatalogVariantSchema = z.object({
  id: z.string(),
  sku: z.string(),
  titleFa: z.string(),
  priceMinor: z.number(),
  unitCostMinor: z.number().optional(),
  compareAtPriceMinor: z.number().nullable().optional(),
  isColdChain: z.boolean().optional(),
  currency: z.string(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  onHand: z.number(),
  reserved: z.number(),
});

const AdminCatalogProductSchema = z.object({
  id: z.string(),
  slug: z.string(),
  nameFa: z.string(),
  nameEn: z.string(),
  descriptionFa: z.string().nullable(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  isSample: z.boolean(),
  categoryNameFa: z.string().nullable(),
  categorySlug: z.string().nullable().optional(),
  volumeLabel: z.string().nullable().optional(),
  phLevel: z.string().nullable().optional(),
  inciText: z.string().nullable().optional(),
  originCountry: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  badgeFa: z.string().nullable().optional(),
  brand: z.string().nullable().optional(),
  compareAtPriceMinor: z.number().int().nullable().optional(),
  usageFa: z.string().nullable().optional(),
  cautionsFa: z.string().nullable().optional(),
  skinTypesJson: z.array(z.string()).optional(),
  concernsJson: z.array(z.string()).optional(),
  benefitsJson: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  variants: z.array(AdminCatalogVariantSchema),
});

export type AdminSummary = z.infer<typeof AdminSummarySchema>;
export type AdminCatalogProduct = z.infer<typeof AdminCatalogProductSchema>;
export type AdminCatalogVariant = z.infer<typeof AdminCatalogVariantSchema>;

export async function adminGetSummary(): Promise<AdminSummary> {
  return request<AdminSummary>(
    "/admin/summary",
    { method: "GET" },
    (body) => {
      const parsed = AdminSummarySchema.safeParse(body);
      return parsed.success ? parsed.data : null;
    },
  );
}

export async function adminTransitionOrder(
  orderId: string,
  to: "AWAITING_PAYMENT" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED",
): Promise<{ id: string; status: string }> {
  return request<{ id: string; status: string }>(
    `/admin/orders/${encodeURIComponent(orderId)}/transition`,
    { method: "POST", body: JSON.stringify({ to }) },
    (body) => {
      const parsed = z.object({ id: z.string(), status: z.string() }).safeParse(body);
      return parsed.success ? parsed.data : null;
    },
  );
}

export async function assignOrderSpecialist(
  orderId: string,
  specialistId: string | null,
  specialistNote?: string,
): Promise<Record<string, unknown>> {
  return request<Record<string, unknown>>(
    `/admin/orders/${encodeURIComponent(orderId)}/assign-specialist`,
    {
      method: "POST",
      body: JSON.stringify({
        specialistId,
        ...(specialistNote !== undefined ? { specialistNote } : {}),
      }),
    },
    (body) => (body && typeof body === "object" ? (body as Record<string, unknown>) : null),
  );
}

export async function adminListCatalogProducts(): Promise<AdminCatalogProduct[]> {
  return request<AdminCatalogProduct[]>(
    "/admin/products",
    { method: "GET" },
    (body) => {
      const parsed = z.object({ items: z.array(AdminCatalogProductSchema) }).safeParse(body);
      return parsed.success ? parsed.data.items : null;
    },
  );
}

export async function adminUpdateProductCms(
  productId: string,
  input: { status?: "DRAFT" | "ACTIVE" | "ARCHIVED"; nameFa?: string; descriptionFa?: string },
): Promise<void> {
  await request<{ id: string }>(
    `/admin/products/${encodeURIComponent(productId)}/update`,
    { method: "POST", body: JSON.stringify(input) },
    (body) => (z.object({ id: z.string() }).safeParse(body).success ? (body as { id: string }) : null),
  );
}

export async function adminUpdateVariantErp(
  variantId: string,
  input: { priceMinor?: number; status?: "DRAFT" | "ACTIVE" | "ARCHIVED" },
): Promise<void> {
  await request<{ id: string }>(
    `/admin/variants/${encodeURIComponent(variantId)}/update`,
    { method: "POST", body: JSON.stringify(input) },
    (body) => (z.object({ id: z.string() }).safeParse(body).success ? (body as { id: string }) : null),
  );
}


