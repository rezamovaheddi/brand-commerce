"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { AuditLog, SystemTelemetry } from "@bc/contracts";
import {
  AdminApiError,
  adminAdjustStock,
  adminGetSummary,
  adminListB2BApplications,
  adminListCatalogProducts,
  adminListInventory,
  adminListLedger,
  adminListOrders,
  adminB2BDecision,
  adminGetTelemetry,
  adminListAuditLogs,
  adminTransitionOrder,
  adminUpdateProductCms,
  adminUpdateVariantErp,
  clearAdminKey,
  getAdminKey,
  type AdminCatalogProduct,
  type AdminInventory,
  type AdminOrderList,
  type AdminSummary,
  type B2BApplicationRow,
  type LedgerRow,
} from "../../lib/admin-client";
import {
  adminAddQuoteRevision,
  adminCreateOrgMember,
  adminIssueMemberKey,
  adminIssueQuote,
  adminListOrgMembers,
  adminListOrgs,
  adminListRfqs,
  adminRevokeMemberKey,
  applicationAttachmentDownloadUrl,
  rfqAttachmentDownloadUrl,
  type AdminMemberRow,
  type AdminOrgRow,
  type AdminRfqRow,
} from "../../lib/b2b-client";
import {
  adminCustomerProfile,
  adminListLeads,
  adminListTickets,
  adminReplyTicket,
  adminUpdateLead,
  adminUpdateTicket,
  type AdminCustomerProfile,
  type AdminLeadRow,
  type AdminTicketRow,
} from "../../lib/support-client";
import { formatFaNumber, formatPrice } from "../../lib/format";
import { erpGetAlerts, getStoredStaffActor, hasBackofficeSession, type OperationalAlertItem } from "../../lib/erp-client";
import BackofficeAuthGate from "../../components/admin/BackofficeAuthGate";
import BackofficeWorkspaceShell, { type BackofficeNavGroup } from "../../components/admin/BackofficeWorkspaceShell";
import {
  EntityChangesPanel,
  ErpAnalyticsBiPanel,
  ErpCustomersCrmPanel,
  ErpDataExchangePanel,
  ErpStaffRbacPanel,
  FinancePromosRmaPanel,
  OrdersKanbanPanel,
  PimCatalogPanel,
  SuppliersProcurementPanel,
  WarehousesFefoPanel,
} from "../../components/admin/ErpAdvancedTabs";

/**
 * BOOTSTRAP operator console (backoffice-lite). Auth = shared admin key in
 * sessionStorage behind the API's AdminKeyGuard — real RBAC arrives in P4.
 * Everything here is operator tooling; the storefront surface is unaffected.
 */

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  AWAITING_PAYMENT: "در انتظار پرداخت",
  PAID: "پرداخت‌شده",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغو شده",
  REFUNDED: "بازگشت وجه",
};

type Section =
  | "orders"
  | "inventory"
  | "catalog"
  | "warehouses"
  | "suppliers"
  | "finance"
  | "analytics"
  | "customers"
  | "staff"
  | "exchange"
  | "b2b"
  | "rfq"
  | "org"
  | "crm"
  | "telemetry"
  | "audit";

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "باز",
  IN_PROGRESS: "در حال بررسی",
  WAITING_CUSTOMER: "در انتظار مشتری",
  RESOLVED: "حل‌شده",
  CLOSED: "بسته",
};

const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: "جدید",
  CONTACTED: "تماس گرفته‌شده",
  QUALIFIED: "واجد شرایط",
  DISCARDED: "منتفی",
};

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean>(false);
  const [section, setSection] = useState<Section>("orders");
  const [ordersView, setOrdersView] = useState<"kanban" | "list">("kanban");
  const [alerts, setAlerts] = useState<OperationalAlertItem[]>([]);
  const [orders, setOrders] = useState<AdminOrderList | null>(null);
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<AdminCatalogProduct[] | null>(null);
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [inventory, setInventory] = useState<AdminInventory[] | null>(null);
  const [ledger, setLedger] = useState<LedgerRow[] | null>(null);
  const [b2bApps, setB2bApps] = useState<B2BApplicationRow[] | null>(null);
  const [b2bNote, setB2bNote] = useState<{ id: string; note: string; action: "approve" | "reject" | "request-info" } | null>(null);
  const [rfqRows, setRfqRows] = useState<AdminRfqRow[] | null>(null);
  const [quoteForm, setQuoteForm] = useState<{
    rfqId: string;
    quoteId: string;
    validityDays: string;
    leadTimeDays: string;
    paymentTerms: string;
    note: string;
    oemPrices: Record<string, string>;
  } | null>(null);
  const [orgRows, setOrgRows] = useState<AdminOrgRow[] | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [memberRows, setMemberRows] = useState<AdminMemberRow[] | null>(null);
  const [memberForm, setMemberForm] = useState<{
    contactName: string;
    contactPhone: string;
    email: string;
    role: string;
  } | null>(null);
  const [issuedKey, setIssuedKey] = useState<{ memberName: string; accessKey: string } | null>(null);
  const [crmTicketRows, setCrmTicketRows] = useState<AdminTicketRow[] | null>(null);
  const [crmLeadRows, setCrmLeadRows] = useState<AdminLeadRow[] | null>(null);
  const [crmReply, setCrmReply] = useState<{ id: string; body: string } | null>(null);
  const [crmPhone, setCrmPhone] = useState("");
  const [crmCustomer, setCrmCustomer] = useState<AdminCustomerProfile | null>(null);
  const [telemetry, setTelemetry] = useState<SystemTelemetry | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[] | null>(null);
  const [adjust, setAdjust] = useState<{ variantId: string; delta: string; note: string }>({
    variantId: "",
    delta: "",
    note: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadSection = useCallback(
    async (which: Section, orderPage: number, filter: string): Promise<void> => {
      setBusy(true);
      setError(null);
      try {
        void adminGetSummary().then(setSummary).catch(() => {});
        void erpGetAlerts().then((r) => setAlerts(r.alerts)).catch(() => {});
        if (which === "orders") {
          setOrders(await adminListOrders(orderPage, filter || undefined));
        } else if (which === "catalog" || which === "warehouses" || which === "suppliers") {
          setCatalogProducts(await adminListCatalogProducts());
        } else if (which === "finance" || which === "analytics" || which === "customers" || which === "staff" || which === "exchange") {
          /* loaded inside dedicated ERP panels */
        } else if (which === "b2b") {
          setB2bApps(await adminListB2BApplications());
        } else if (which === "rfq") {
          setRfqRows(await adminListRfqs(getAdminKey() ?? ""));
        } else if (which === "org") {
          setOrgRows(await adminListOrgs(getAdminKey() ?? ""));
        } else if (which === "crm") {
          const [tickets, leads] = await Promise.all([
            adminListTickets(getAdminKey() ?? ""),
            adminListLeads(getAdminKey() ?? ""),
          ]);
          setCrmTicketRows(tickets);
          setCrmLeadRows(leads);
        } else if (which === "telemetry") {
          setTelemetry(await adminGetTelemetry());
        } else if (which === "audit") {
          setAuditLogs(await adminListAuditLogs());
        } else {
          const [inv, led] = await Promise.all([adminListInventory(), adminListLedger()]);
          setInventory(inv);
          setLedger(led);
        }
      } catch (cause) {
        const message = cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره.";
        if (cause instanceof AdminApiError && (cause.status === 401 || cause.status === 404)) {
          clearAdminKey();
          setAuthed(false);
          setError(message);
        } else {
          setError(message);
        }
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (hasBackofficeSession() || getAdminKey()) {
      setAuthed(true);
    }
    if (typeof window !== "undefined") {
      const requestedTab = new URLSearchParams(window.location.search).get("tab") as Section | null;
      if (requestedTab) setSection(requestedTab);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      void loadSection(section, page, statusFilter);
    }
  }, [authed, section, page, statusFilter, loadSection]);

  const handleAdjust = async (variantId: string): Promise<void> => {
    if (adjust.variantId !== variantId) {
      return;
    }
    const delta = Number(adjust.delta);
    if (!Number.isInteger(delta) || delta === 0) {
      setError("تغییر باید عدد صحیح غیرصفر باشد.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await adminAdjustStock(variantId, delta, adjust.note.trim() || "adjustment");
      setNotice("موجودی اصلاح شد و در دفتر ثبت شد.");
      setAdjust({ variantId: "", delta: "", note: "" });
      setInventory(await adminListInventory());
      setLedger(await adminListLedger());
      void adminGetSummary().then(setSummary).catch(() => {});
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در اصلاح موجودی.");
    } finally {
      setBusy(false);
    }
  };

  const handleOrderTransition = async (orderId: string, to: "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED"): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminTransitionOrder(orderId, to);
      setNotice(`وضعیت سفارش #${orderId.slice(-8)} به ${STATUS_LABELS[to] ?? to} تغییر یافت.`);
      setOrders(await adminListOrders(page, statusFilter || undefined));
      void adminGetSummary().then(setSummary).catch(() => {});
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطا در تغییر وضعیت سفارش.");
    } finally {
      setBusy(false);
    }
  };

  const handleQuickRestock = async (variantId: string): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminAdjustStock(variantId, 10, "quick-restock-erp");
      setNotice("۱۰ عدد به موجودی انبار اضافه شد.");
      setInventory(await adminListInventory());
      setLedger(await adminListLedger());
      void adminGetSummary().then(setSummary).catch(() => {});
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطا در شارژ سریع انبار.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVariantPrice = async (variantId: string, priceStr: string): Promise<void> => {
    const priceMinor = Number(priceStr);
    if (!Number.isInteger(priceMinor) || priceMinor < 0) {
      setError("قیمت باید عدد صحیح غیرمنفی (ریال) باشد.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await adminUpdateVariantErp(variantId, { priceMinor });
      setNotice("قیمت واریانت در پایگاه‌داده به‌روزرسانی شد.");
      setCatalogProducts(await adminListCatalogProducts());
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطا در ثبت قیمت.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleProductStatus = async (productId: string, status: "DRAFT" | "ACTIVE" | "ARCHIVED"): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminUpdateProductCms(productId, { status });
      setNotice(`وضعیت انتشار محصول به ${status} تغییر یافت.`);
      setCatalogProducts(await adminListCatalogProducts());
      void adminGetSummary().then(setSummary).catch(() => {});
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطا در تغییر وضعیت محصول.");
    } finally {
      setBusy(false);
    }
  };

  const handleB2BDecision = async (id: string): Promise<void> => {
    if (b2bNote === null || b2bNote.id !== id) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const updated = await adminB2BDecision(id, b2bNote.action, b2bNote.note);
      setB2bApps((prev) =>
        prev ? prev.map((row) => (row.id === updated.id ? updated : row)) : prev,
      );
      setNotice(`درخواست ${updated.id.slice(-8)} به وضعیت «${updated.status}» رفت.`);
      setB2bNote(null);
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در بررسی درخواست.");
    } finally {
      setBusy(false);
    }
  };

  const handleIssue = async (): Promise<void> => {
    if (quoteForm === null) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const oemUnitPrices: Record<string, number> = {};
      let missingOemPrice: string | null = null;
      const oemRows = (rfqRows ?? [])
        .flatMap((row) => row.items)
        .filter((item) => item.itemKind === "OEM" && item.id in quoteForm.oemPrices);
      for (const item of oemRows) {
        const raw = quoteForm.oemPrices[item.id] ?? "";
        if (raw.trim() === "") {
          missingOemPrice = item.productName;
          break;
        }
        const price = Number(raw);
        if (!Number.isInteger(price) || price < 0) {
          missingOemPrice = item.productName;
          break;
        }
        oemUnitPrices[item.id] = price;
      }
      if (missingOemPrice !== null) {
        setError(`قیمت واحد برای خط OEM «${missingOemPrice}» الزامی است.`);
        setBusy(false);
        return;
      }
      const input = {
        validityDays: Number(quoteForm.validityDays),
        leadTimeDays:
          quoteForm.leadTimeDays.trim() === "" ? undefined : Number(quoteForm.leadTimeDays),
        paymentTerms: quoteForm.paymentTerms.trim() === "" ? undefined : quoteForm.paymentTerms,
        note: quoteForm.note.trim() === "" ? undefined : quoteForm.note,
        oemUnitPrices: Object.keys(oemUnitPrices).length > 0 ? oemUnitPrices : undefined,
      };
      const quote =
        quoteForm.quoteId === ""
          ? await adminIssueQuote(getAdminKey() ?? "", quoteForm.rfqId, input)
          : await adminAddQuoteRevision(getAdminKey() ?? "", quoteForm.quoteId, input);
      setNotice(`پیش‌فاکتور ${quote.id.slice(-8)} با Revision ${quote.revisions.length} ثبت شد.`);
      setQuoteForm(null);
      setRfqRows(await adminListRfqs(getAdminKey() ?? ""));
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در صدور پیش‌فاکتور.");
    } finally {
      setBusy(false);
    }
  };

  // ---- organizations / members (N16) -----------------------------------------

  const openOrg = async (orgId: string): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      setSelectedOrgId(orgId);
      setMemberForm(null);
      setIssuedKey(null);
      setMemberRows(await adminListOrgMembers(getAdminKey() ?? "", orgId));
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در دریافت اعضا.");
    } finally {
      setBusy(false);
    }
  };

  const reloadMembers = async (orgId: string): Promise<void> => {
    setMemberRows(await adminListOrgMembers(getAdminKey() ?? "", orgId));
  };

  const handleCreateMember = async (): Promise<void> => {
    if (selectedOrgId === null || memberForm === null) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const created = await adminCreateOrgMember(getAdminKey() ?? "", selectedOrgId, {
        contactName: memberForm.contactName,
        contactPhone: memberForm.contactPhone,
        email: memberForm.email,
        role: memberForm.role,
      });
      setIssuedKey({ memberName: created.contactName, accessKey: created.accessKey });
      setMemberForm(null);
      await reloadMembers(selectedOrgId);
      setOrgRows(await adminListOrgs(getAdminKey() ?? ""));
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در ایجاد عضو.");
    } finally {
      setBusy(false);
    }
  };

  const handleRotateKey = async (memberId: string): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      const rotated = await adminIssueMemberKey(getAdminKey() ?? "", memberId);
      setIssuedKey({ memberName: rotated.contactName, accessKey: rotated.accessKey });
      if (selectedOrgId !== null) {
        await reloadMembers(selectedOrgId);
      }
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در صدور کلید.");
    } finally {
      setBusy(false);
    }
  };

  const handleRevokeKey = async (memberId: string): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminRevokeMemberKey(getAdminKey() ?? "", memberId);
      setNotice("کلید عضو باطل شد.");
      if (selectedOrgId !== null) {
        await reloadMembers(selectedOrgId);
      }
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در ابطال کلید.");
    } finally {
      setBusy(false);
    }
  };

  // ---- CRM-lite (tickets / leads / customer 360) ------------------------------

  const reloadCrm = async (): Promise<void> => {
    const [tickets, leads] = await Promise.all([
      adminListTickets(getAdminKey() ?? ""),
      adminListLeads(getAdminKey() ?? ""),
    ]);
    setCrmTicketRows(tickets);
    setCrmLeadRows(leads);
  };

  const handleCrmReply = async (ticketId: string): Promise<void> => {
    if (crmReply === null || crmReply.id !== ticketId || crmReply.body.trim() === "") {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await adminReplyTicket(getAdminKey() ?? "", ticketId, crmReply.body);
      setCrmReply(null);
      await reloadCrm();
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در پاسخ تیکت.");
    } finally {
      setBusy(false);
    }
  };

  const handleCrmTicketUpdate = async (
    ticketId: string,
    patch: { status?: string; priority?: string },
  ): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminUpdateTicket(getAdminKey() ?? "", ticketId, patch);
      await reloadCrm();
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در تغییر تیکت.");
    } finally {
      setBusy(false);
    }
  };

  const handleCrmLeadUpdate = async (leadId: string, status: string): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminUpdateLead(getAdminKey() ?? "", leadId, status);
      await reloadCrm();
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در تغییر سرنخ.");
    } finally {
      setBusy(false);
    }
  };

  const handleCustomerLookup = async (): Promise<void> => {
    if (crmPhone.trim() === "") {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      setCrmCustomer(await adminCustomerProfile(getAdminKey() ?? "", crmPhone.trim()));
    } catch (cause) {
      setError(cause instanceof AdminApiError ? cause.message : "خطای غیرمنتظره در استعلام مشتری.");
    } finally {
      setBusy(false);
    }
  };

  // ---- key / RBAC auth gate -----------------------------------------------
  if (!authed) {
    return (
      <BackofficeAuthGate
        title="کنسول یکپارچه ERP و عملیات درمالایت"
        subtitle="برای مدیریت سفارش‌ها (کانبان و لیست)، کاتالوگ و PIM، انبارداری و بچ FEFO، تامین و خرید، حسابداری دوطرفه، B2B و CRM وارد شوید."
        onAuthenticated={() => setAuthed(true)}
      />
    );
  }

  const activeActor = getStoredStaffActor();

  const erpGroups: BackofficeNavGroup[] = [
    {
      id: "sales-crm",
      title: "فروش و مشتریان",
      items: [
        { id: "orders", label: "سفارش‌ها و ارسال", hint: "کانبان، فاکتور و فیش‌ها", badge: summary?.ordersTotal ?? orders?.total ?? 0 },
        { id: "customers", label: "باشگاه مشتریان و امتیازات", hint: "پرونده ۳۶۰ و درماکلاب" },
        { id: "crm", label: "پشتیبانی و تیکت‌ها", hint: "تیکت‌ها و فرم تماس", badge: crmTicketRows?.length ?? 0 },
      ],
    },
    {
      id: "catalog-supply",
      title: "کالا، انبار و تامین",
      items: [
        { id: "catalog", label: "محصولات و قیمت‌گذاری", hint: "افزودن کالا، قیمت و دسته‌ها" },
        { id: "inventory", label: "موجودی و دفتر انبار", hint: "شارژ سریع و تعدیل" },
        { id: "warehouses", label: "انبارها و بچ‌های کلین‌روم", hint: "کنترل انقضا FEFO و QA" },
        { id: "suppliers", label: "تامین‌کنندگان و خرید", hint: "سفارش خرید و رسید انبار" },
      ],
    },
    {
      id: "finance-bi",
      title: "مالی و گزارش‌ها",
      items: [
        { id: "analytics", label: "گزارش سودآوری و فروش (BI)", hint: "درآمد، بهای تمام‌شده و سود" },
        { id: "finance", label: "دفترکل، تخفیف و مرجوعی", hint: "تراز آزمایشی، کوپن و RMA" },
        { id: "exchange", label: "بروزرسانی گروهی اکسل/CSV", hint: "پیش‌نمایش و اعمال انبار" },
      ],
    },
    {
      id: "b2b",
      title: "همکاری سازمانی و عمده (B2B)",
      items: [
        { id: "b2b", label: "درخواست‌های نمایندگی", badge: b2bApps?.length ?? 0 },
        { id: "rfq", label: "استعلام قیمت عمده (RFQ)", badge: rfqRows?.length ?? 0 },
        { id: "org", label: "سازمان‌ها و کلید دسترسی", badge: orgRows?.length ?? 0 },
      ],
    },
    {
      id: "system",
      title: "تیم و تنظیمات سیستم",
      items: [
        { id: "staff", label: "تیم مدیریت و دسترسی‌ها", hint: "نقش‌های پرسنلی" },
        { id: "telemetry", label: "سلامت سرور و پایگاه‌داده", badge: telemetry?.status === "healthy" ? "سالم" : "بررسی" },
        { id: "audit", label: "تاریخچه تغییرات و ممیزی", badge: auditLogs?.length ?? 0 },
      ],
    },
  ];

  // ---- console --------------------------------------------------------------
  return (
    <BackofficeWorkspaceShell
      mode="erp"
      title="پیشخوان یکپارچه مدیریت فروشگاه و عملیات (ERP)"
      subtitle="مدیریت ساده سفارش‌ها، کالاها، انبار، حسابداری، مشتریان و همکاری سازمانی از یک منوی دسته‌بندی‌شده"
      actorName={activeActor?.displayName}
      activeId={section}
      onSelect={(id) => setSection(id as Section)}
      groups={erpGroups}
      onLogout={() => {
        clearAdminKey();
        setAuthed(false);
      }}
    >
      {/* Next-Best-Action Operational Alert Banner */}
      {alerts.length > 0 && (
        <div
          role="region"
          aria-label="هشدارهای اولویت‌دار عملیاتی"
          style={{
            marginBottom: 18,
            padding: "12px 16px",
            borderRadius: 16,
            background: "#FBF6EC",
            border: "1px solid #C9A875",
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <strong style={{ fontSize: "0.86rem", color: "#8A6B3F" }}>اقدام‌های اولویت‌دار سیستم:</strong>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {alerts.map((al) => (
              <button
                key={`${al.targetTab}-${al.titleFa}`}
                type="button"
                onClick={() => setSection(al.targetTab as Section)}
                style={{
                  minHeight: 34,
                  padding: "0 12px",
                  borderRadius: 999,
                  border: "1px solid rgba(92, 46, 66, 0.35)",
                  background: al.severity === "CRITICAL" ? "#FCEEEE" : "#FFFFFF",
                  color: al.severity === "CRITICAL" ? "#9E3B3B" : "#3D1F2D",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {al.titleFa} ({formatFaNumber(al.count)})
              </button>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .dv-vf-toolbar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
          padding: 10px 12px;
          border-radius: 16px;
          background: rgba(251, 246, 236, 0.65);
          border: 1px solid rgba(201, 168, 117, 0.28);
          margin-bottom: 18px;
        }
        .dv-vf-kpis {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }
        .dv-vf-kpi-card {
          border-radius: 18px;
          padding: 16px 18px;
          background: #FFFFFF;
          border: 1px solid rgba(61, 31, 45, 0.08);
          box-shadow: 0 4px 14px rgba(61, 31, 45, 0.04);
          transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
        }
        .dv-vf-kpi-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(61, 31, 45, 0.08);
          border-color: rgba(201, 168, 117, 0.55);
        }
        .dv-vf-kpi-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 0.78rem;
          font-weight: 700;
          color: #705649;
        }
        .dv-vf-kpi-pill {
          padding: 2px 9px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
        }
        .dv-admin-table-wrap,
        .dv-table-wrap {
          border-radius: 16px;
          border: 1px solid rgba(61, 31, 45, 0.09);
          background: #FFFFFF;
          overflow-x: auto;
          box-shadow: 0 2px 10px rgba(61, 31, 45, 0.03);
        }
        table {
          border-collapse: collapse;
          width: 100%;
        }
        table thead th {
          background: #FBF6EC;
          color: #3D1F2D;
          font-weight: 700;
          font-size: 0.8rem;
          border-bottom: 1px solid rgba(201, 168, 117, 0.35);
          white-space: nowrap;
        }
        table tbody tr {
          transition: background-color 140ms ease;
        }
        table tbody tr:hover {
          background-color: rgba(251, 246, 236, 0.7);
        }
        .dv-admin-tab {
          transition: background-color 150ms ease, border-color 150ms ease, transform 120ms ease;
        }
        .dv-admin-tab:hover {
          transform: translateY(-1px);
        }
      `}</style>

      {/* Quick Action Shortcuts for Non-Technical Operators */}
      <div className="dv-vf-toolbar">
        <button type="button" className="dv-admin-tab" onClick={() => setSection("catalog")}>+ افزودن محصول جدید</button>
        <button type="button" className="dv-admin-tab" onClick={() => setSection("orders")}>سفارش‌های منتظر ارسال</button>
        <button type="button" className="dv-admin-tab" onClick={() => setSection("finance")}>ایجاد کد تخفیف و دفترکل</button>
        <button type="button" className="dv-admin-tab" onClick={() => setSection("customers")}>امتیازات باشگاه مشتریان</button>
        <Link href="/admin/cms?tab=pages" className="dv-admin-tab" style={{ textDecoration: "none" }}>ویرایش صفحات در CMS ↗</Link>
      </div>

      {/* Live DB KPI Overview */}
      <div className="dv-vf-kpis">
        <div className="dv-vf-kpi-card">
          <div className="dv-vf-kpi-top">
            <span>فروش ثبتی</span>
            <span className="dv-vf-kpi-pill" style={{ background: "#F3EDF0", color: "#3D1F2D" }}>مالی</span>
          </div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }}>
            {summary ? formatPrice(summary.revenuePaidMinor, "IRR") : `${formatFaNumber(orders?.total ?? 0)} سفارش`}
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginTop: 6 }}>
            {formatFaNumber((summary?.ordersPaid ?? 0) + (summary?.ordersShipped ?? 0) + (summary?.ordersDelivered ?? 0))} سفارش پرداختی
          </div>
        </div>

        <div className="dv-vf-kpi-card">
          <div className="dv-vf-kpi-top">
            <span>وضعیت موجودی انبار</span>
            <span className="dv-vf-kpi-pill" style={{ background: "#FBF6EC", color: "#8A6B3F" }}>انبار</span>
          </div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--dv-gold, #8A6B3F)" }}>
            {formatFaNumber(summary?.lowStockCount ?? 0)} کالا
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginTop: 6 }}>
            هشدار کم‌موجودی (کل موجودی: {formatFaNumber(summary?.totalOnHand ?? 0)})
          </div>
        </div>

        <div className="dv-vf-kpi-card">
          <div className="dv-vf-kpi-top">
            <span>پرونده‌های سازمانی</span>
            <span className="dv-vf-kpi-pill" style={{ background: "#EAF4F0", color: "#2B5E4B" }}>B2B</span>
          </div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--dv-success, #2B5E4B)" }}>
            {formatFaNumber(summary?.pendingB2BCount ?? 0)} B2B / {formatFaNumber(summary?.pendingRfqCount ?? 0)} RFQ
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginTop: 6 }}>پرونده‌های سازمانی منتظر اقدام</div>
        </div>

        <div className="dv-vf-kpi-card">
          <div className="dv-vf-kpi-top">
            <span>پشتیبانی و CRM</span>
            <span className="dv-vf-kpi-pill" style={{ background: "#F6EEF2", color: "#5C2E42" }}>تیکت</span>
          </div>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }}>
            {formatFaNumber(summary?.openTicketsCount ?? crmTicketRows?.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length ?? 0)} تیکت
          </div>
          <div style={{ fontSize: "0.8rem", color: "var(--dv-muted, #705649)", marginTop: 6 }}>تیکت‌های باز پشتیبانی و CRM</div>
        </div>
      </div>

      <p className="dv-order-announce" role="status" aria-live="polite">
        {notice}
      </p>
      {error !== null ? (
        <div className="dv-checkout-error-card" role="alert">
          {error}
        </div>
      ) : null}
      {busy ? <p className="dv-muted">در حال کار…</p> : null}

      {section === "orders" ? (
        <section aria-label="سفارش‌ها">
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className={ordersView === "kanban" ? "dv-btn dv-btn-gold" : "dv-admin-tab"}
              onClick={() => setOrdersView("kanban")}
            >
              نمای برد کانبان + کد رهگیری + فیش واریزی
            </button>
            <button
              type="button"
              className={ordersView === "list" ? "dv-btn dv-btn-gold" : "dv-admin-tab"}
              onClick={() => setOrdersView("list")}
            >
              نمای جدول کلاسیک + فیلتر صفحه‌بندی
            </button>
          </div>
          {ordersView === "kanban" ? (
            <OrdersKanbanPanel
              orders={orders}
              onRefresh={() => loadSection("orders", page, statusFilter)}
              flash={(ok, msg) => {
                if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
              }}
            />
          ) : (
            <>
              <div className="dv-admin-filter" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <label htmlFor="status-filter">فیلتر وضعیت:</label>
              <select
                id="status-filter"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">همه</option>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            {orders && orders.items.length > 0 && (
              <button
                type="button"
                className="dv-admin-tab"
                onClick={() =>
                  downloadCsv(
                    `dermalight-orders-p${page}.csv`,
                    ["شناسه", "وضعیت", "مشتری", "موبایل", "اقلام", "مبلغ (ریال)", "تاریخ"],
                    orders.items.map((r) => [r.id, r.status, r.customerName, r.customerPhone, r.itemCount, r.subtotalMinor, r.createdAt]),
                  )
                }
              >
                خروجی CSV سفارش‌ها
              </button>
            )}
          </div>

          {orders !== null && orders.items.length === 0 ? (
            <div className="dv-empty">سفارشی با این فیلتر یافت نشد.</div>
          ) : null}
          {orders !== null && orders.items.length > 0 ? (
            <div style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
              <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>کد</th>
                    <th>وضعیت</th>
                    <th>مشتری</th>
                    <th>موبایل</th>
                    <th>اقلام</th>
                    <th>مبلغ</th>
                    <th>تاریخ</th>
                    <th>عملیات لجستیک / فاکتور</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.items.map((row) => (
                    <tr key={row.id}>
                      <td dir="ltr">
                        <Link href={`/orders/${encodeURIComponent(row.id)}`} className="dv-link">
                          #{row.id.slice(-8)}
                        </Link>
                      </td>
                      <td>{STATUS_LABELS[row.status] ?? row.status}</td>
                      <td>{row.customerName}</td>
                      <td dir="ltr">{row.customerPhone}</td>
                      <td>{formatFaNumber(row.itemCount)}</td>
                      <td>{formatPrice(row.subtotalMinor, row.currency)}</td>
                      <td dir="ltr">{new Date(row.createdAt).toISOString().slice(0, 10)}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {row.status === "PAID" && (
                            <button
                              type="button"
                              disabled={busy}
                              className="dv-btn dv-btn-gold"
                              style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                              onClick={() => void handleOrderTransition(row.id, "SHIPPED")}
                            >
                              ثبت ارسال پستی
                            </button>
                          )}
                          {row.status === "SHIPPED" && (
                            <button
                              type="button"
                              disabled={busy}
                              className="dv-btn dv-btn-gold"
                              style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                              onClick={() => void handleOrderTransition(row.id, "DELIVERED")}
                            >
                              تایید تحویل
                            </button>
                          )}
                          {(row.status === "DRAFT" || row.status === "AWAITING_PAYMENT") && (
                            <button
                              type="button"
                              disabled={busy}
                              className="dv-admin-tab"
                              style={{ padding: "4px 10px", fontSize: "0.75rem", color: "var(--dv-danger, #9E3B3B)" }}
                              onClick={() => void handleOrderTransition(row.id, "CANCELLED")}
                            >
                              لغو سفارش
                            </button>
                          )}
                          <Link
                            href={`/orders/${encodeURIComponent(row.id)}`}
                            className="dv-admin-tab"
                            style={{ padding: "4px 10px", fontSize: "0.75rem", textDecoration: "none" }}
                          >
                            فاکتور ↗
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {orders !== null && orders.totalPages > 1 ? (
            <div className="dv-admin-pager">
              <button type="button" className="dv-btn dv-btn-gold" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                قبلی
              </button>
              <span>
                صفحه {formatFaNumber(page)} از {formatFaNumber(orders.totalPages)}
              </span>
              <button
                type="button"
                className="dv-btn dv-btn-gold"
                disabled={page >= orders.totalPages}
                onClick={() => setPage(page + 1)}
              >
                بعدی
              </button>
            </div>
          ) : null}
            </>
          )}
        </section>
      ) : section === "rfq" ? (
        <section aria-label="درخواست‌های قیمت">
          {rfqRows !== null && rfqRows.length === 0 ? (
            <div className="dv-empty">درخواست قیمتی ثبت نشده است.</div>
          ) : null}
          {rfqRows !== null
            ? rfqRows.map((row) => (
                <article key={row.id} className="dv-card dv-b2b-app">
                  <h3>
                    <span dir="ltr">{row.id.slice(-8)}</span> — {row.contactName}
                  </h3>
                  <p className="dv-muted">
                    وضعیت: {row.status} | اقلام:{" "}
                    {row.items
                      .map((item) =>
                        item.itemKind === "OEM"
                          ? `${item.productName}×${item.quantity} (OEM)`
                          : `${item.productName}×${item.quantity}`,
                      )
                      .join("، ")}
                  </p>
                  {row.items.some((item) => item.itemKind === "OEM" && item.specNote) ? (
                    <p className="dv-muted" style={{ fontSize: "0.85rem" }}>
                      شرح فنی OEM:{" "}
                      {row.items
                        .filter((item) => item.itemKind === "OEM" && item.specNote)
                        .map((item) => `${item.productName}: ${item.specNote}`)
                        .join(" | ")}
                    </p>
                  ) : null}
                  {row.targetMarket || row.packaging || row.requestedDeliveryDate || row.confidentiality ? (
                    <p className="dv-muted" style={{ fontSize: "0.85rem" }}>
                      بریف (N10):{" "}
                      {[
                        row.targetMarket ? `بازار: ${row.targetMarket}` : "",
                        row.packaging ? `بسته‌بندی: ${row.packaging}` : "",
                        row.requestedDeliveryDate ? `تحویل: ${row.requestedDeliveryDate}` : "",
                        row.confidentiality ? "محرمانه" : "",
                      ]
                        .filter((part) => part !== "")
                        .join(" | ")}
                    </p>
                  ) : null}
                  {row.attachments && row.attachments.length > 0 ? (
                    <p className="dv-muted" style={{ fontSize: "0.85rem" }}>
                      پیوست‌ها:{" "}
                      {row.attachments.map((att) => (
                        <a
                          key={att.id}
                          href={rfqAttachmentDownloadUrl(row.id, att.id)}
                          className="dv-link"
                          style={{ marginInlineStart: "8px" }}
                          download={att.filename}
                        >
                          {att.filename} ({Math.max(1, Math.round(att.sizeBytes / 1024))}KB)
                        </a>
                      ))}
                    </p>
                  ) : null}
                  {row.quote !== null ? (
                    <p className="dv-muted">
                      پیش‌فاکتور: {row.quote.status} | Revisions:{" "}
                      {row.quote.revisions
                        .map((rev) => `#${rev.revisionNo} (${rev.subtotalMinor})`)
                        .join("، ")}
                    </p>
                  ) : null}
                  {quoteForm !== null && quoteForm.rfqId === row.id ? (
                    <div className="dv-admin-adjust">
                      <input
                        type="number"
                        dir="ltr"
                        aria-label="اعتبار (روز)"
                        placeholder="اعتبار (روز)"
                        value={quoteForm.validityDays}
                        onChange={(event) => setQuoteForm({ ...quoteForm, validityDays: event.target.value })}
                      />
                      <input
                        type="number"
                        dir="ltr"
                        aria-label="زمان تحویل (روز، اختیاری)"
                        placeholder="تحویل (روز)"
                        value={quoteForm.leadTimeDays}
                        onChange={(event) => setQuoteForm({ ...quoteForm, leadTimeDays: event.target.value })}
                      />
                      <input
                        type="text"
                        aria-label="شرایط پرداخت"
                        placeholder="شرایط پرداخت"
                        value={quoteForm.paymentTerms}
                        onChange={(event) => setQuoteForm({ ...quoteForm, paymentTerms: event.target.value })}
                      />
                      <input
                        type="text"
                        aria-label="یادداشت"
                        placeholder="یادداشت"
                        value={quoteForm.note}
                        onChange={(event) => setQuoteForm({ ...quoteForm, note: event.target.value })}
                      />
                      {row.items
                        .filter((item) => item.itemKind === "OEM")
                        .map((item) => (
                          <label key={item.id} className="dv-oem-price-row">
                            <span style={{ whiteSpace: "nowrap" }}>
                              قیمت واحد (ریال) — {item.productName}:
                            </span>
                            <input
                              type="number"
                              dir="ltr"
                              aria-label={`قیمت واحد OEM ${item.productName}`}
                              placeholder="0"
                              value={quoteForm.oemPrices[item.id] ?? ""}
                              onChange={(event) =>
                                setQuoteForm({
                                  ...quoteForm,
                                  oemPrices: { ...quoteForm.oemPrices, [item.id]: event.target.value },
                                })
                              }
                            />
                          </label>
                        ))}
                      <button
                        type="button"
                        className="dv-btn dv-btn-gold"
                        disabled={busy}
                        onClick={() => void handleIssue()}
                      >
                        {quoteForm.quoteId === "" ? "صدور پیش‌فاکتور" : "Revision جدید"}
                      </button>
                      <button
                        type="button"
                        className="dv-admin-tab"
                        onClick={() => setQuoteForm(null)}
                      >
                        انصراف
                      </button>
                    </div>
                  ) : (
                    <div className="dv-pay-actions">
                      <button
                        type="button"
                        className="dv-btn dv-btn-gold"
                        disabled={busy}
                        onClick={() =>
                          setQuoteForm({
                            rfqId: row.id,
                            quoteId: row.quote?.id ?? "",
                            validityDays: "14",
                            leadTimeDays: "",
                            paymentTerms: "",
                            note: "",
                            oemPrices: Object.fromEntries(
                              row.items
                                .filter((item) => item.itemKind === "OEM")
                                .map((item) => [item.id, ""]),
                            ),
                          })
                        }
                      >
                        {row.quote === null ? "صدور پیش‌فاکتور (قیمت SAMPLE)" : "Revision جدید"}
                      </button>
                    </div>
                  )}
                </article>
              ))
            : null}
        </section>
      ) : section === "org" ? (
        <section aria-label="سازمان‌ها و اعضا">
          <p className="dv-muted">
            کلیدهای دسترسی اعضا برای پورتال سازمانی است؛ کلید فقط یک‌بار پس از
            صدور نمایش داده می‌شود و فقط هش آن ذخیره می‌شود.
          </p>
          {orgRows !== null && orgRows.length === 0 ? (
            <div className="dv-empty">سازمانی وجود ندارد — با تأیید درخواست B2B ساخته می‌شود.</div>
          ) : null}
          {orgRows !== null ? (
            <div style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
              <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>سازمان</th>
                    <th>وضعیت</th>
                    <th>اعضا</th>
                    <th>نمونه؟</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {orgRows.map((org) => (
                    <tr key={org.id}>
                      <td>{org.name}</td>
                      <td>{org.status === "ACTIVE" ? "فعال" : "تعلیق"}</td>
                      <td>{formatFaNumber(org.memberCount)}</td>
                      <td>{org.isSample ? "نمونه" : "تأییدشده"}</td>
                      <td>
                        <button
                          type="button"
                          className="dv-btn dv-btn-gold"
                          disabled={busy}
                          onClick={() => void openOrg(org.id)}
                        >
                          اعضا و کلیدها
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {selectedOrgId !== null ? (
            <div className="dv-b2b-card" style={{ marginTop: "20px" }}>
              <h3>
                اعضای <span dir="ltr">{selectedOrgId.slice(-8)}</span>
              </h3>
              {memberRows !== null && memberRows.length === 0 ? (
                <div className="dv-empty">عضوی ثبت نشده است.</div>
              ) : null}
              {memberRows !== null ? (
                <div style={{ overflowX: "auto", borderRadius: "14px", border: "1px solid var(--dv-sand, #E8E2DC)", background: "#FFFFFF" }}>
                  <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                  <thead>
                    <tr>
                      <th>نام</th>
                      <th>ایمیل</th>
                      <th>موبایل</th>
                      <th>نقش</th>
                      <th>کلید</th>
                      <th>اقدام</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberRows.map((member) => (
                      <tr key={member.id}>
                        <td>{member.contactName}</td>
                        <td dir="ltr">{member.email}</td>
                        <td dir="ltr">{member.contactPhone}</td>
                        <td>
                          {member.role === "OWNER"
                            ? "مالک"
                            : member.role === "BUYER"
                              ? "خرید"
                              : "حساب‌دار"}
                        </td>
                        <td>
                          {member.hasKey
                            ? member.keyRevokedAt !== null
                              ? `باطل (…${member.keyLast4 ?? ""})`
                              : `فعال (…${member.keyLast4 ?? ""})`
                            : "ندارد"}
                        </td>
                        <td className="dv-pay-actions">
                          <button
                            type="button"
                            className="dv-btn dv-btn-gold"
                            disabled={busy}
                            onClick={() => void handleRotateKey(member.id)}
                          >
                            صدور/تعویض کلید
                          </button>
                          {member.hasKey && member.keyRevokedAt === null ? (
                            <button
                              type="button"
                              className="dv-admin-tab"
                              disabled={busy}
                              onClick={() => void handleRevokeKey(member.id)}
                            >
                              ابطال
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  </table>
                </div>
              ) : null}

              {issuedKey !== null ? (
                <div className="dv-sandbox-panel" role="alert">
                  <h4 className="dv-sandbox-title">
                    کلید جدید برای {issuedKey.memberName}
                  </h4>
                  <p dir="ltr" className="dv-cart-grand">
                    {issuedKey.accessKey}
                  </p>
                  <p className="dv-muted" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--dv-warning, #8A6B3F)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                      <path d="M12 9v4" />
                      <path d="M12 17h.01" />
                    </svg>
                    <span>
                      این کلید فقط همین یک‌بار نمایش داده می‌شود — همین حالا به عضو بدهید. فقط هش آن ذخیره شده است.
                    </span>
                  </p>
                  <button
                    type="button"
                    className="dv-admin-tab"
                    onClick={() => {
                      void navigator.clipboard?.writeText(issuedKey.accessKey);
                      setNotice("کلید در حافظه کپی شد.");
                    }}
                  >
                    کپی
                  </button>
                </div>
              ) : null}

              {memberForm !== null ? (
                <div className="dv-admin-adjust" style={{ marginTop: "12px" }}>
                  <input
                    type="text"
                    aria-label="نام عضو"
                    placeholder="نام و نام خانوادگی"
                    value={memberForm.contactName}
                    onChange={(event) => setMemberForm({ ...memberForm, contactName: event.target.value })}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    aria-label="موبایل عضو"
                    placeholder="0912…"
                    value={memberForm.contactPhone}
                    onChange={(event) => setMemberForm({ ...memberForm, contactPhone: event.target.value })}
                  />
                  <input
                    type="email"
                    dir="ltr"
                    aria-label="ایمیل عضو"
                    placeholder="name@org.test"
                    value={memberForm.email}
                    onChange={(event) => setMemberForm({ ...memberForm, email: event.target.value })}
                  />
                  <select
                    aria-label="نقش عضو"
                    value={memberForm.role}
                    onChange={(event) => setMemberForm({ ...memberForm, role: event.target.value })}
                  >
                    <option value="BUYER">کارشناس خرید</option>
                    <option value="OWNER">مالک سازمان</option>
                    <option value="ACCOUNTANT">حساب‌دار (فقط مشاهده)</option>
                  </select>
                  <button
                    type="button"
                    className="dv-btn dv-btn-gold"
                    disabled={busy}
                    onClick={() => void handleCreateMember()}
                  >
                    ایجاد عضو + صدور کلید
                  </button>
                  <button type="button" className="dv-admin-tab" onClick={() => setMemberForm(null)}>
                    انصراف
                  </button>
                </div>
              ) : (
                <div className="dv-pay-actions" style={{ marginTop: "12px" }}>
                  <button
                    type="button"
                    className="dv-btn dv-btn-gold"
                    disabled={busy}
                    onClick={() =>
                      setMemberForm({
                        contactName: "",
                        contactPhone: "",
                        email: "",
                        role: "BUYER",
                      })
                    }
                  >
                    افزودن عضو
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </section>
      ) : section === "crm" ? (
        <section aria-label="CRM و پشتیبانی">
          <h2>تیکت‌های پشتیبانی</h2>
          {crmTicketRows !== null && crmTicketRows.length === 0 ? (
            <div className="dv-empty">تیکتی ثبت نشده است.</div>
          ) : null}
          {crmTicketRows !== null
            ? crmTicketRows.map((row) => (
                <article key={row.id} className="dv-card dv-b2b-app">
                  <h3>
                    <span dir="ltr">{row.id.slice(-8)}</span> — {row.contactName} |{" "}
                    {TICKET_STATUS_LABELS[row.status] ?? row.status} | اولویت:{" "}
                    {row.priority === "HIGH" ? "بالا" : row.priority === "LOW" ? "پایین" : "عادی"}
                  </h3>
                  <ul className="dv-attach-list">
                    {row.messages.map((msg) => (
                      <li key={msg.id} className="dv-attach-item">
                        <strong>{msg.author === "AGENT" ? "اپراتور:" : "مشتری:"}</strong>
                        <span>{msg.body}</span>
                      </li>
                    ))}
                  </ul>
                  {row.status !== "CLOSED" ? (
                    <div className="dv-pay-actions dv-admin-adjust">
                      {crmReply !== null && crmReply.id === row.id ? (
                        <>
                          <input
                            type="text"
                            aria-label={`پاسخ به تیکت ${row.id}`}
                            placeholder="پاسخ اپراتور…"
                            value={crmReply.body}
                            onChange={(event) => setCrmReply({ ...crmReply, body: event.target.value })}
                          />
                          <button
                            type="button"
                            className="dv-btn dv-btn-gold"
                            disabled={busy}
                            onClick={() => void handleCrmReply(row.id)}
                          >
                            ارسال پاسخ
                          </button>
                          <button type="button" className="dv-admin-tab" onClick={() => setCrmReply(null)}>
                            انصراف
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="dv-btn dv-btn-gold"
                          disabled={busy}
                          onClick={() => setCrmReply({ id: row.id, body: "" })}
                        >
                          پاسخ اپراتور
                        </button>
                      )}
                      {row.status !== "RESOLVED" && row.status !== "CLOSED" ? (
                        <button
                          type="button"
                          className="dv-admin-tab"
                          disabled={busy}
                          onClick={() => void handleCrmTicketUpdate(row.id, { status: "RESOLVED" })}
                        >
                          علامت حل‌شده
                        </button>
                      ) : null}
                      {row.status !== "CLOSED" ? (
                        <button
                          type="button"
                          className="dv-admin-tab"
                          disabled={busy}
                          onClick={() => void handleCrmTicketUpdate(row.id, { status: "CLOSED" })}
                        >
                          بستن تیکت
                        </button>
                      ) : null}
                      {row.status === "RESOLVED" ? (
                        <button
                          type="button"
                          className="dv-admin-tab"
                          disabled={busy}
                          onClick={() => void handleCrmTicketUpdate(row.id, { status: "IN_PROGRESS" })}
                        >
                          بازگشایی
                        </button>
                      ) : null}
                      {row.priority !== "HIGH" ? (
                        <button
                          type="button"
                          className="dv-admin-tab"
                          disabled={busy}
                          onClick={() => void handleCrmTicketUpdate(row.id, { priority: "HIGH" })}
                        >
                          اولویت بالا
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              ))
            : null}

          <h2 style={{ marginTop: "24px" }}>سرنخ‌های CRM (فرم تماس/دمو)</h2>
          {crmLeadRows !== null && crmLeadRows.length === 0 ? (
            <div className="dv-empty">سرنخی ثبت نشده است.</div>
          ) : null}
          {crmLeadRows !== null
            ? crmLeadRows.map((lead) => (
                <article key={lead.id} className="dv-card dv-b2b-app">
                  <h3>
                    {lead.contactName} — <span dir="ltr">{lead.contactPhone}</span> |{" "}
                    {LEAD_STATUS_LABELS[lead.status] ?? lead.status} |{" "}
                    {lead.source === "DEMO_REQUEST" ? "درخواست دمو" : "فرم تماس"}
                  </h3>
                  <p className="dv-muted">{lead.message}</p>
                  <div className="dv-pay-actions">
                    {(["CONTACTED", "QUALIFIED", "DISCARDED"] as const)
                      .filter((status) => status !== lead.status)
                      .map((status) => (
                        <button
                          key={status}
                          type="button"
                          className="dv-admin-tab"
                          disabled={busy}
                          onClick={() => void handleCrmLeadUpdate(lead.id, status)}
                        >
                          → {LEAD_STATUS_LABELS[status]}
                        </button>
                      ))}
                  </div>
                </article>
              ))
            : null}

          <h2 style={{ marginTop: "24px" }}>پروفایل مشتری (۳۶۰-lite)</h2>
          <div className="dv-admin-filter">
            <input
              type="text"
              dir="ltr"
              aria-label="شماره موبایل مشتری"
              placeholder="09123456789"
              value={crmPhone}
              onChange={(event) => setCrmPhone(event.target.value)}
            />
            <button type="button" className="dv-btn dv-btn-gold" disabled={busy} onClick={() => void handleCustomerLookup()}>
              استعلام مشتری
            </button>
          </div>
          {crmCustomer !== null ? (
            <div className="dv-card dv-b2b-app">
              <h3>
                مشتری <span dir="ltr">{crmCustomer.phone}</span>
              </h3>
              <p>
                سفارش‌ها: {formatFaNumber(crmCustomer.ordersCount)} | مجموع پرداخت‌شده:{" "}
                {formatPrice(crmCustomer.paidTotalMinor, "IRR")} | آخرین سفارش:{" "}
                {crmCustomer.lastOrderStatus ?? "—"}
                {crmCustomer.lastOrderAt !== null
                  ? ` (${new Date(crmCustomer.lastOrderAt).toISOString().slice(0, 10)})`
                  : ""}
              </p>
              <p className="dv-muted">
                تیکت‌ها: {formatFaNumber(crmCustomer.ticketsCount)} | درخواست همکاری:{" "}
                {formatFaNumber(crmCustomer.applicationsCount)} | سازمان:{" "}
                {crmCustomer.organizationName ?? "—"}
              </p>
            </div>
          ) : null}
        </section>
      ) : section === "b2b" ? (
        <section aria-label="درخواست‌های همکاری B2B">
          {b2bApps !== null && b2bApps.length === 0 ? (
            <div className="dv-empty">درخواستی ثبت نشده است.</div>
          ) : null}
          {b2bApps !== null
            ? b2bApps.map((row) => (
                <article key={row.id} className="dv-card dv-b2b-app">
                  <h3>{row.orgName}</h3>
                  <p className="dv-muted">
                    {row.contactName} — <span dir="ltr">{row.contactPhone}</span>
                    {row.economicCode ? (
                      <>
                        {" "}— کد اقتصادی: <span dir="ltr">{row.economicCode}</span>
                      </>
                    ) : null}
                  </p>
                  <p>
                    وضعیت: <strong>{row.status}</strong>
                    {row.reviewNote ? ` — ${row.reviewNote}` : ""}
                  </p>
                  {row.attachments.length > 0 ? (
                    <p className="dv-muted" style={{ fontSize: "0.85rem" }}>
                      مدارک (B3):{" "}
                      {row.attachments.map((doc) => (
                        <a
                          key={doc.id}
                          href={applicationAttachmentDownloadUrl(row.id, doc.id)}
                          className="dv-link"
                          style={{ marginInlineStart: "8px" }}
                          download={doc.filename}
                        >
                          {doc.filename} ({Math.max(1, Math.round(doc.sizeBytes / 1024))}KB)
                        </a>
                      ))}
                    </p>
                  ) : (
                    <p className="dv-muted" style={{ fontSize: "0.85rem" }}>
                      مدارکی پیوست نشده است (B3).
                    </p>
                  )}
                  {b2bNote !== null && b2bNote.id === row.id ? (
                    <div className="dv-admin-adjust">
                      <input
                        type="text"
                        aria-label="یادداشت بررسی"
                        placeholder="یادداشت بررسی (حداقل ۳ نویسه)"
                        value={b2bNote.note}
                        onChange={(event) => setB2bNote({ ...b2bNote, note: event.target.value })}
                      />
                      <button
                        type="button"
                        className="dv-btn dv-btn-gold"
                        disabled={busy}
                        onClick={() => void handleB2BDecision(row.id)}
                      >
                        ثبت
                      </button>
                      <button
                        type="button"
                        className="dv-admin-tab"
                        onClick={() => setB2bNote(null)}
                      >
                        انصراف
                      </button>
                    </div>
                  ) : (
                    <div className="dv-pay-actions">
                      <button
                        type="button"
                        className="dv-btn dv-btn-gold"
                        disabled={busy}
                        onClick={() => setB2bNote({ id: row.id, note: "", action: "approve" })}
                      >
                        تأیید
                      </button>
                      <button
                        type="button"
                        className="dv-order-cancel dv-pay-fail"
                        disabled={busy}
                        onClick={() => setB2bNote({ id: row.id, note: "", action: "reject" })}
                      >
                        رد
                      </button>
                      <button
                        type="button"
                        className="dv-admin-tab"
                        disabled={busy}
                        onClick={() => setB2bNote({ id: row.id, note: "", action: "request-info" })}
                      >
                        درخواست اطلاعات
                      </button>
                    </div>
                  )}
                </article>
              ))
            : null}
        </section>
      ) : section === "catalog" ? (
        <section aria-label="قیمت‌گذاری و کاتالوگ ERP">
          <div style={{ marginBottom: 22 }}>
            <PimCatalogPanel
              products={catalogProducts}
              onRefresh={() => loadSection("catalog", page, statusFilter)}
              flash={(ok, msg) => {
                if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
              }}
            />
          </div>
          {catalogProducts !== null && catalogProducts.length > 0 ? (
            <div style={{ display: "grid", gap: 14 }}>
              {catalogProducts.map((prod) => (
                <article key={prod.id} className="dv-card dv-b2b-app">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
                    <div>
                      <h3 style={{ margin: 0, color: "var(--dv-navy, #3D1F2D)" }}>{prod.nameFa}</h3>
                      <span className="dv-muted" style={{ fontSize: "0.82rem" }} dir="ltr">
                        {prod.slug} — {prod.categoryNameFa ?? "عمومی"}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <span className="dv-badge">{prod.status}</span>
                      {(["ACTIVE", "DRAFT", "ARCHIVED"] as const)
                        .filter((s) => s !== prod.status)
                        .map((s) => (
                          <button
                            key={s}
                            type="button"
                            disabled={busy}
                            className="dv-admin-tab"
                            onClick={() => void handleToggleProductStatus(prod.id, s)}
                          >
                            → {s}
                          </button>
                        ))}
                    </div>
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {prod.variants.map((v) => {
                      const val = priceEdits[v.id] ?? String(v.priceMinor);
                      return (
                        <div
                          key={v.id}
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 10,
                            padding: "10px 14px",
                            borderRadius: 12,
                            background: "var(--dv-paper, #FFFFFF)",
                            border: "1px solid var(--dv-sand, #E8E2DC)",
                          }}
                        >
                          <div style={{ fontSize: "0.85rem" }}>
                            <strong>{v.titleFa}</strong> — <span dir="ltr">{v.sku}</span> • موجودی آزاد:{" "}
                            <strong>{formatFaNumber(Math.max(0, v.onHand - v.reserved))}</strong>
                          </div>
                          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                            <input
                              type="number"
                              dir="ltr"
                              aria-label={`قیمت ${v.sku}`}
                              value={val}
                              onChange={(e) => setPriceEdits((p) => ({ ...p, [v.id]: e.target.value }))}
                              style={{ width: 130, minHeight: 38, padding: "4px 10px", borderRadius: 8, border: "1px solid var(--dv-sand, #E8E2DC)", background: "#FFFFFF" }}
                            />
                            <button
                              type="button"
                              className="dv-btn dv-btn-gold"
                              disabled={busy}
                              onClick={() => void handleSaveVariantPrice(v.id, val)}
                              style={{ minHeight: 38, padding: "4px 12px", fontSize: "0.8rem" }}
                            >
                              ذخیره قیمت (ریال)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="dv-empty">محصولی برای مدیریت ERP یافت نشد.</div>
          )}
        </section>
      ) : section === "inventory" ? (
        <section aria-label="موجودی و دفتر">
          {inventory && inventory.length > 0 && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
              <button
                type="button"
                className="dv-admin-tab"
                onClick={() =>
                  downloadCsv(
                    "dermalight-inventory.csv",
                    ["محصول", "SKU", "موجودی فیزیکی", "رزرو", "قابل فروش"],
                    inventory.map((it) => [it.productNameFa, it.sku, it.onHand, it.reserved, it.availableToSell]),
                  )
                }
              >
                خروجی CSV انبار
              </button>
            </div>
          )}
          {inventory !== null && inventory.length > 0 ? (
            <div style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
              <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>SKU</th>
                    <th>onHand</th>
                    <th>رزرو</th>
                    <th>قابل فروش</th>
                    <th>اصلاح</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => {
                    const isLow = item.availableToSell <= 5;
                    return (
                    <tr key={item.variantId}>
                      <td>
                        {item.productNameFa}{" "}
                        {isLow && (
                          <span style={{ fontSize: "0.7rem", padding: "2px 7px", borderRadius: 99, background: "var(--dv-danger-bg, #FCEEEE)", color: "var(--dv-danger, #9E3B3B)", fontWeight: 700 }}>
                            کم‌موجودی
                          </span>
                        )}
                      </td>
                      <td dir="ltr">{item.sku}</td>
                      <td>{formatFaNumber(item.onHand)}</td>
                      <td>{formatFaNumber(item.reserved)}</td>
                      <td>{formatFaNumber(item.availableToSell)}</td>
                      <td>
                        {adjust.variantId === item.variantId ? (
                          <div className="dv-admin-adjust">
                            <input
                              type="number"
                              dir="ltr"
                              aria-label="تغییر موجودی"
                              value={adjust.delta}
                              onChange={(event) => setAdjust({ ...adjust, delta: event.target.value })}
                            />
                            <input
                              type="text"
                              aria-label="یادداشت"
                              placeholder="یادداشت"
                              value={adjust.note}
                              onChange={(event) => setAdjust({ ...adjust, note: event.target.value })}
                            />
                            <button
                              type="button"
                              className="dv-btn dv-btn-gold"
                              disabled={busy}
                              onClick={() => void handleAdjust(item.variantId)}
                            >
                              ثبت
                            </button>
                            <button
                              type="button"
                              className="dv-admin-tab"
                              onClick={() => setAdjust({ variantId: "", delta: "", note: "" })}
                            >
                              انصراف
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="dv-admin-tab"
                              disabled={busy}
                              onClick={() => void handleQuickRestock(item.variantId)}
                            >
                              +۱۰ شارژ
                            </button>
                            <button
                              type="button"
                              className="dv-btn dv-btn-gold"
                              onClick={() => setAdjust({ variantId: item.variantId, delta: "", note: "" })}
                            >
                              اصلاح
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="dv-empty">موجودی ثبت‌شده‌ای نیست.</div>
          )}

          {ledger !== null && ledger.length > 0 ? (
            <>
              <h2 className="dv-admin-ledger-title">دفتر موجودی (۱۰۰ ردیف آخر)</h2>
              <div style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
                <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>واریانت</th>
                    <th>دلتا onHand</th>
                    <th>دلتا رزرو</th>
                    <th>دلیل</th>
                    <th>مرجع</th>
                    <th>تاریخ</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((row) => (
                    <tr key={row.id}>
                      <td dir="ltr">{row.variantId.slice(-8)}</td>
                      <td>{formatFaNumber(row.deltaOnHand)}</td>
                      <td>{formatFaNumber(row.deltaReserved)}</td>
                      <td>{row.reason}</td>
                      <td>{row.refType}</td>
                      <td dir="ltr">{new Date(row.createdAt).toISOString().slice(0, 16).replace("T", " ")}</td>
                    </tr>
                  ))}
                </tbody>
                </table>
              </div>
            </>
          ) : null}
        </section>
      ) : null}

      {section === "telemetry" && (
        <section className="dv-admin-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", margin: 0, color: "var(--dv-navy, #3D1F2D)" }}>
              داشبورد تله‌متری زنده و سلامت سیستم (SRE Observability GAP-033)
            </h2>
            <button
              type="button"
              className="dv-btn dv-btn-gold"
              onClick={() => void loadSection("telemetry", page, statusFilter)}
              disabled={busy}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span>بازخوانی تله‌متری</span>
            </button>
          </div>

          {telemetry ? (
            <div>
              {/* Telemetry Status Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
                <div className="dv-b2b-card" style={{ padding: 20, marginBottom: 0, textAlign: "center" }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", marginBottom: 6 }}>وضعیت سرویس اصلی API</div>
                  <div style={{ fontSize: "1.4rem", fontWeight: 800, color: telemetry.status === "healthy" ? "var(--dv-success, #2B5E4B)" : "var(--dv-danger, #9E3B3B)" }}>
                    {telemetry.status === "healthy" ? "سالم (HEALTHY)" : "اختلال (DEGRADED)"}
                  </div>
                </div>

                <div className="dv-b2b-card" style={{ padding: 20, marginBottom: 0, textAlign: "center" }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", marginBottom: 6 }}>وضعیت اتصال پایگاه‌داده</div>
                  <div style={{ fontSize: "1.4rem", fontWeight: 800, color: telemetry.database === "up" ? "var(--dv-success, #2B5E4B)" : "var(--dv-danger, #9E3B3B)" }}>
                    {telemetry.database === "up" ? "متصل (UP - PG 16)" : "قطع (DOWN)"}
                  </div>
                </div>

                <div className="dv-b2b-card" style={{ padding: 20, marginBottom: 0, textAlign: "center" }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", marginBottom: 6 }}>زمان فعالیت پروسه (Uptime)</div>
                  <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--dv-navy, #3D1F2D)" }} dir="ltr">
                    {formatFaNumber(Math.floor(telemetry.uptime))} ثانیه
                  </div>
                </div>

                <div className="dv-b2b-card" style={{ padding: 20, marginBottom: 0, textAlign: "center" }}>
                  <div style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)", marginBottom: 6 }}>مصرف حافظه رم (RSS)</div>
                  <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--dv-action, #5C2E42)" }} dir="ltr">
                    {telemetry.memory.rssMb} MB
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="dv-b2b-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: "1.05rem", margin: "0 0 16px", color: "var(--dv-navy, #3D1F2D)" }}>جزئیات منابع سرور و پلتفرم</h3>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
                  <div>
                    <span style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>نسخه نود پروسه:</span>
                    <strong style={{ display: "block", fontSize: "0.95rem" }} dir="ltr">{telemetry.nodeVersion}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>محیط استقرار:</span>
                    <strong style={{ display: "block", fontSize: "0.95rem" }} dir="ltr">{telemetry.environment}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>Heap Used / Total:</span>
                    <strong style={{ display: "block", fontSize: "0.95rem" }} dir="ltr">{telemetry.memory.heapUsedMb} MB / {telemetry.memory.heapTotalMb} MB</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.85rem", color: "var(--dv-muted, #705649)" }}>زمان‌سنجی آخرین پروب:</span>
                    <strong style={{ display: "block", fontSize: "0.85rem" }} dir="ltr">{telemetry.timestamp}</strong>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="dv-empty">در حال دریافت داده‌های تله‌متری…</div>
          )}
        </section>
      )}

      {section === "audit" && (
        <section className="dv-admin-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.25rem", margin: 0, color: "var(--dv-navy, #3D1F2D)" }}>
              لاگ‌های ممیزی امنیتی و حاکمیتی (Audit Trail GAP-031)
            </h2>
            <button
              type="button"
              className="dv-btn dv-btn-gold"
              onClick={() => void loadSection("audit", page, statusFilter)}
              disabled={busy}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span>به‌روزرسانی لاگ‌ها</span>
            </button>
          </div>

          <p style={{ fontSize: "0.88rem", color: "var(--dv-muted, #705649)", marginBottom: 16 }}>
            تمامی تغییرات و اکشن‌های حساس مدیریتی (اصلاح انبار، تأیید/رد نمایندگی B2B، صدور پیش‌فاکتور و پاسخ به تیکت‌ها) در این جدول به صورت دائم و تغییرناپذیر ثبت می‌شوند.
          </p>

          {auditLogs !== null && auditLogs.length > 0 ? (
            <div style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
              <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>شناسه لاگ</th>
                    <th>عملیات (Action)</th>
                    <th>موجودیت (Entity)</th>
                    <th>شناسه رکورد</th>
                    <th>عامل (Actor)</th>
                    <th>جزئیات</th>
                    <th>زمان وقوع</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td dir="ltr">{log.id.slice(-8)}</td>
                      <td>
                        <span className="dv-badge" style={{ background: "var(--dv-warning-bg, #FBF6EC)", color: "var(--dv-warning, #8A6B3F)", border: "1px solid rgba(122, 92, 51, 0.25)" }}>
                          {log.action}
                        </span>
                      </td>
                      <td>{log.entityType}</td>
                      <td dir="ltr">{log.entityId}</td>
                      <td>{log.actorId ?? "system"}</td>
                      <td dir="ltr" style={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: "0.8rem" }}>
                        {log.detailsJson ? JSON.stringify(log.detailsJson) : "—"}
                      </td>
                      <td dir="ltr">{new Date(log.createdAt).toISOString().slice(0, 19).replace("T", " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="dv-empty">هیچ لاگ ممیزی جدیدی ثبت نشده است.</div>
          )}
          <div style={{ marginTop: 22 }}>
            <EntityChangesPanel />
          </div>
        </section>
      )}

      {section === "warehouses" && (
        <section aria-label="انبارها و بچ FEFO">
          <WarehousesFefoPanel
            products={catalogProducts}
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "suppliers" && (
        <section aria-label="تامین و خرید">
          <SuppliersProcurementPanel
            products={catalogProducts}
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "finance" && (
        <section aria-label="حسابداری مالی، تخفیف‌ها و مرجوعی">
          <FinancePromosRmaPanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "analytics" && (
        <section aria-label="هوش تجاری و تحلیل مالی">
          <ErpAnalyticsBiPanel />
        </section>
      )}

      {section === "customers" && (
        <section aria-label="پرونده مشتریان ۳۶۰ و باشگاه درماکلاب">
          <ErpCustomersCrmPanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "staff" && (
        <section aria-label="تیم مدیریت و نقش‌های دسترسی">
          <ErpStaffRbacPanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "exchange" && (
        <section aria-label="تبادل گروهی داده‌های انبار CSV">
          <ErpDataExchangePanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}
    </BackofficeWorkspaceShell>
  );
}
