"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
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
  assignOrderSpecialist,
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
  CartApiError,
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
import { erpGetAlerts, erpListSpecialists, getStoredStaffActor, hasBackofficeSession, type OperationalAlertItem, type SpecialistItem } from "../../lib/erp-client";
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
import { FilterChips, PanelEmpty, PanelError, PanelHeader, PanelLoading, StatusChip } from "../../components/admin/PanelKit";
import SampleBadge from "../../components/SampleBadge";
import {
  B2B_APPLICATION_STATUS_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_LABELS,
  ORG_ROLE_LABELS,
  ORG_STATUS_LABELS,
  PRODUCT_STATUS_LABELS,
  QUOTE_STATUS_LABELS,
  RFQ_STATUS_LABELS,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  ORDER_STATUS_LABELS as STATUS_LABELS,
  formatDateFa,
  labelOf,
} from "../../lib/admin-labels";

/**
 * Unified operator console (ERP + CRM + B2B). Auth = a staff session (RBAC) or
 * the bootstrap admin key, both accepted by the API's AdminKeyGuard.
 * Every tab opens with the same {@link PanelHeader}; switching tabs scrolls the
 * workspace to the top and moves focus to that heading.
 */

/** DOM id of the heading of whichever tab is open. */
const PANEL_TITLE_ID = "dv-bo-panel-title";

/** admin-client throws AdminApiError; b2b-client and support-client throw CartApiError. */
function isApiError(cause: unknown): cause is AdminApiError | CartApiError {
  return cause instanceof AdminApiError || cause instanceof CartApiError;
}

/** The API's own Persian message when `cause` is an API error; `fallback` for anything else. */
function apiErrorMessage(cause: unknown, fallback: string): string {
  return isApiError(cause) ? cause.message : fallback;
}

/** HTTP status of an API error; `undefined` when `cause` is not one. */
function apiErrorStatus(cause: unknown): number | undefined {
  return isApiError(cause) ? cause.status : undefined;
}

/** Options for one status filter: «همه» plus the statuses that actually occur. */
function statusOptions(labels: Record<string, string>, rows: Array<{ status: string }>, active: string) {
  return [
    { value: "", label: "همه", count: rows.length },
    ...Object.entries(labels)
      .map(([value, label]) => ({ value, label, count: rows.filter((row) => row.status === value).length }))
      .filter((option) => option.count > 0 || option.value === active),
  ];
}

type Section =
  | "dashboard"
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

/** Every tab id; also the whitelist for the `?tab=` deep link. */
const SECTIONS: readonly Section[] = [
  "dashboard",
  "orders",
  "inventory",
  "catalog",
  "warehouses",
  "suppliers",
  "finance",
  "analytics",
  "customers",
  "staff",
  "exchange",
  "b2b",
  "rfq",
  "org",
  "crm",
  "telemetry",
  "audit",
];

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

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean>(false);
  const [section, setSection] = useState<Section>("dashboard");
  const [ordersView, setOrdersView] = useState<"kanban" | "list">("kanban");
  const [alerts, setAlerts] = useState<OperationalAlertItem[]>([]);
  const [orders, setOrders] = useState<AdminOrderList | null>(null);
  const [specialists, setSpecialists] = useState<SpecialistItem[]>([]);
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
  // Failure of the open tab's own request. A first load shows it inside the panel; a failed
  // refresh (rows already on screen) shows it in the banner. `error` is for action results.
  const [loadError, setLoadError] = useState<string | null>(null);
  const [b2bFilter, setB2bFilter] = useState("");
  const [rfqFilter, setRfqFilter] = useState("");
  const [orgFilter, setOrgFilter] = useState("");
  const [crmTicketFilter, setCrmTicketFilter] = useState("");
  const [crmLeadFilter, setCrmLeadFilter] = useState("");
  // Number of the newest section request (see loadSection).
  const loadSeq = useRef(0);
  // Section the effects saw last; the first render must not scroll or move focus.
  const seenSection = useRef<Section | null>(null);

  const loadSection = useCallback(
    async (which: Section, orderPage: number, filter: string): Promise<void> => {
      // Only the newest request may clear `busy`: a slow answer for a tab the operator
      // has already left must not hide the spinner of the tab that is open now.
      const seq = ++loadSeq.current;
      setBusy(true);
      setError(null);
      setLoadError(null);
      try {
        void adminGetSummary().then(setSummary).catch(() => {});
        void erpGetAlerts().then((r) => setAlerts(r.alerts)).catch(() => {});
        if (which === "dashboard") {
          /* overview only: fed by the summary and alerts requested above */
        } else if (which === "orders") {
          const [ordersRes, specRes] = await Promise.all([
            adminListOrders(orderPage, filter || undefined),
            erpListSpecialists().catch(() => ({ items: [] as SpecialistItem[] })),
          ]);
          setOrders(ordersRes);
          setSpecialists(specRes.items);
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
        if (seq !== loadSeq.current) {
          return;
        }
        const message = apiErrorMessage(cause, "خطای غیرمنتظره.");
        setLoadError(message);
        const status = apiErrorStatus(cause);
        if (status === 401 || status === 404) {
          clearAdminKey();
          setAuthed(false);
          setError(message);
        }
      } finally {
        if (seq === loadSeq.current) {
          setBusy(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (hasBackofficeSession() || getAdminKey()) {
      setAuthed(true);
    }
    if (typeof window !== "undefined") {
      const requestedTab = new URLSearchParams(window.location.search).get("tab");
      if (requestedTab !== null && (SECTIONS as readonly string[]).includes(requestedTab)) {
        setSection(requestedTab as Section);
      }
    }
  }, []);

  useEffect(() => {
    if (authed) {
      void loadSection(section, page, statusFilter);
    }
  }, [authed, section, page, statusFilter, loadSection]);

  // A tab switch is a page change for the operator: start at the top, put focus on the new
  // heading (screen readers announce it) and keep the tab in the URL for refresh and deep links.
  useEffect(() => {
    if (seenSection.current === null) {
      seenSection.current = section;
      return;
    }
    if (seenSection.current === section) {
      return;
    }
    seenSection.current = section;
    window.scrollTo({ top: 0 });
    document.getElementById(PANEL_TITLE_ID)?.focus({ preventScroll: true });
    window.history.replaceState(null, "", section === "dashboard" ? window.location.pathname : `?tab=${section}`);
  }, [section]);

  const b2bAppsFiltered = useMemo(
    () => (b2bApps ?? []).filter((row) => b2bFilter === "" || row.status === b2bFilter),
    [b2bApps, b2bFilter],
  );
  const rfqRowsFiltered = useMemo(
    () => (rfqRows ?? []).filter((row) => rfqFilter === "" || row.status === rfqFilter),
    [rfqRows, rfqFilter],
  );
  const orgRowsFiltered = useMemo(
    () => (orgRows ?? []).filter((row) => orgFilter === "" || row.status === orgFilter),
    [orgRows, orgFilter],
  );
  const crmTicketsFiltered = useMemo(
    () => (crmTicketRows ?? []).filter((row) => crmTicketFilter === "" || row.status === crmTicketFilter),
    [crmTicketRows, crmTicketFilter],
  );
  const crmLeadsFiltered = useMemo(
    () => (crmLeadRows ?? []).filter((row) => crmLeadFilter === "" || row.status === crmLeadFilter),
    [crmLeadRows, crmLeadFilter],
  );
  const b2bFilterOptions = useMemo(
    () => statusOptions(B2B_APPLICATION_STATUS_LABELS, b2bApps ?? [], b2bFilter),
    [b2bApps, b2bFilter],
  );
  const rfqFilterOptions = useMemo(
    () => statusOptions(RFQ_STATUS_LABELS, rfqRows ?? [], rfqFilter),
    [rfqRows, rfqFilter],
  );
  const orgFilterOptions = useMemo(
    () => statusOptions(ORG_STATUS_LABELS, orgRows ?? [], orgFilter),
    [orgRows, orgFilter],
  );
  const crmTicketFilterOptions = useMemo(
    () => statusOptions(TICKET_STATUS_LABELS, crmTicketRows ?? [], crmTicketFilter),
    [crmTicketRows, crmTicketFilter],
  );
  const crmLeadFilterOptions = useMemo(
    () => statusOptions(LEAD_STATUS_LABELS, crmLeadRows ?? [], crmLeadFilter),
    [crmLeadRows, crmLeadFilter],
  );

  // A failed refresh of a tab that already shows rows is reported by the banner above the
  // panel; a failed first load is reported by the panel itself (with its own retry button).
  const tabHasNoRows =
    (section === "orders" && orders === null) ||
    (section === "b2b" && b2bApps === null) ||
    (section === "rfq" && rfqRows === null) ||
    (section === "org" && orgRows === null) ||
    (section === "crm" && crmTicketRows === null) ||
    (section === "catalog" && catalogProducts === null) ||
    (section === "inventory" && inventory === null) ||
    (section === "telemetry" && telemetry === null) ||
    (section === "audit" && auditLogs === null);
  /** Opens the orders tab as a list of the paid orders that still need to be shipped. */
  const openOrdersAwaitingShipment = () => {
    setStatusFilter("PAID");
    setPage(1);
    setOrdersView("list");
    setSection("orders");
  };

  const retrySection = () => void loadSection(section, page, statusFilter);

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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در اصلاح موجودی."));
    } finally {
      setBusy(false);
    }
  };

  const handleOrderTransition = async (
    orderId: string,
    to: "AWAITING_PAYMENT" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED",
  ): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await adminTransitionOrder(orderId, to);
      setNotice(`وضعیت سفارش #${orderId.slice(-8)} به ${STATUS_LABELS[to] ?? to} تغییر یافت.`);
      setOrders(await adminListOrders(page, statusFilter || undefined));
      void adminGetSummary().then(setSummary).catch(() => {});
    } catch (cause) {
      setError(apiErrorMessage(cause, "خطا در تغییر وضعیت سفارش."));
    } finally {
      setBusy(false);
    }
  };

  const handleAssignSpecialist = async (orderId: string, specialistId: string | null): Promise<void> => {
    setBusy(true);
    setError(null);
    try {
      await assignOrderSpecialist(orderId, specialistId);
      setNotice(
        specialistId
          ? `کارشناس برای سفارش #${orderId.slice(-8)} تخصیص داده شد.`
          : `تخصیص کارشناس سفارش #${orderId.slice(-8)} لغو شد.`,
      );
      setOrders(await adminListOrders(page, statusFilter || undefined));
    } catch (cause) {
      setError(apiErrorMessage(cause, "خطا در تخصیص کارشناس به سفارش."));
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
      setError(apiErrorMessage(cause, "خطا در شارژ سریع انبار."));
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
      setError(apiErrorMessage(cause, "خطا در ثبت قیمت."));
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
      setError(apiErrorMessage(cause, "خطا در تغییر وضعیت محصول."));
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
      setNotice(`درخواست ${updated.id.slice(-8)} به وضعیت «${labelOf(B2B_APPLICATION_STATUS_LABELS, updated.status)}» رفت.`);
      setB2bNote(null);
    } catch (cause) {
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در بررسی درخواست."));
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
      setNotice(`پیش‌فاکتور ${quote.id.slice(-8)} ثبت شد (نسخه‌ی ${formatFaNumber(quote.revisions.length)}).`);
      setQuoteForm(null);
      setRfqRows(await adminListRfqs(getAdminKey() ?? ""));
    } catch (cause) {
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در صدور پیش‌فاکتور."));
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
      setMemberRows(null);
      setMemberRows(await adminListOrgMembers(getAdminKey() ?? "", orgId));
    } catch (cause) {
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در دریافت اعضا."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در ایجاد عضو."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در صدور کلید."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در ابطال کلید."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در پاسخ تیکت."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در تغییر تیکت."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در تغییر سرنخ."));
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
      setError(apiErrorMessage(cause, "خطای غیرمنتظره در استعلام مشتری."));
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
        { id: "dashboard", label: "پیشخوان و سنجه‌ها", hint: "نمای کلی و کارهای منتظر اقدام" },
        { id: "orders", label: "سفارش‌ها و ارسال", hint: "کانبان، فاکتور و فیش‌ها", badge: summary?.ordersTotal ?? orders?.total ?? 0 },
        { id: "customers", label: "باشگاه مشتریان و امتیازات", hint: "پرونده ۳۶۰ و درماکلاب" },
        { id: "crm", label: "پشتیبانی و تیکت‌ها", hint: "تیکت‌ها و فرم تماس", badge: summary?.openTicketsCount ?? crmTicketRows?.filter((t) => t.status === "OPEN" || t.status === "IN_PROGRESS").length ?? 0 },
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
        { id: "b2b", label: "درخواست‌های نمایندگی", badge: summary?.pendingB2BCount ?? b2bApps?.length ?? 0 },
        { id: "rfq", label: "استعلام قیمت عمده (RFQ)", badge: summary?.pendingRfqCount ?? rfqRows?.length ?? 0 },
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
            padding: "14px 18px",
            borderRadius: 20,
            background: "#FBF8F5",
            border: "1px solid rgba(92, 46, 66, 0.18)",
            boxShadow: "0 6px 20px rgba(61, 31, 45, 0.04)",
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <strong
            style={{
              fontSize: "0.86rem",
              color: "#3D1F2D",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <AlertTriangle size={16} style={{ color: "#5C2E42" }} />
            <span>اقدام‌های اولویت‌دار سیستم:</span>
          </strong>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {alerts.map((al) => (
              <button
                key={`${al.targetTab}-${al.titleFa}`}
                type="button"
                onClick={() => setSection(al.targetTab as Section)}
                style={{
                  minHeight: 34,
                  padding: "4px 12px",
                  borderRadius: 999,
                  border:
                    al.severity === "CRITICAL"
                      ? "1px solid rgba(158, 59, 59, 0.35)"
                      : "1px solid rgba(92, 46, 66, 0.25)",
                  background: al.severity === "CRITICAL" ? "#FCEEEE" : "#FFFFFF",
                  color: al.severity === "CRITICAL" ? "#9E3B3B" : "#3D1F2D",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  whiteSpace: "nowrap",
                }}
              >
                <span>{al.titleFa}</span>
                <span dir="ltr">({formatFaNumber(al.count)})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {loadError !== null && !tabHasNoRows ? (
        <div className="dv-checkout-error-card" role="alert">
          به‌روزرسانی اطلاعات این بخش ناموفق بود: {loadError}{" "}
          <button type="button" className="dv-admin-tab" onClick={retrySection}>
            تلاش دوباره
          </button>
        </div>
      ) : null}

      <style>{`
        .dv-vf-toolbar {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
          padding: 12px 14px;
          border-radius: 20px;
          background: #FBF8F5;
          border: 1px solid rgba(92, 46, 66, 0.12);
          margin-bottom: 18px;
        }
        .dv-vf-kpis {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }
        .dv-vf-kpi-card {
          border-radius: 22px;
          padding: 18px 20px;
          background: #FFFFFF;
          border: 1px solid rgba(61, 31, 45, 0.1);
          box-shadow: 0 6px 20px rgba(61, 31, 45, 0.04);
          transition: transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease;
        }
        .dv-vf-kpi-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(61, 31, 45, 0.08);
          border-color: rgba(92, 46, 66, 0.32);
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
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.7rem;
          font-weight: 700;
        }
        .dv-admin-table-wrap,
        .dv-table-wrap {
          border-radius: 20px;
          border: 1px solid rgba(61, 31, 45, 0.1);
          background: #FFFFFF;
          overflow-x: auto;
          box-shadow: 0 4px 14px rgba(61, 31, 45, 0.03);
        }
        table {
          border-collapse: collapse;
          width: 100%;
        }
        table thead th {
          background: #F2EEE9;
          color: #3D1F2D;
          font-weight: 700;
          font-size: 0.8rem;
          border-bottom: 1px solid rgba(92, 46, 66, 0.16);
          white-space: nowrap;
        }
        table tbody tr {
          transition: background-color 140ms ease;
        }
        table tbody tr:hover {
          background-color: rgba(251, 248, 245, 0.85);
        }
        .dv-admin-tab {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: background-color 150ms ease, border-color 150ms ease, transform 120ms ease;
        }
        .dv-admin-tab:hover {
          transform: translateY(-1px);
        }
        .dv-bo-panel-title:focus,
        .dv-bo-panel-title[tabindex="-1"]:focus {
          outline: none;
        }
        .dv-bo-topbar-actions .dv-bo-link-pill,
        .dv-bo-topbar-actions .dv-bo-logout,
        .dv-bo-topbar-actions .dv-bo-mobile-btn,
        .dv-bo-panel-head__side .dv-admin-tab,
        .dv-bo-panel-head__side .dv-bo-panel-count {
          white-space: nowrap;
        }
        .dv-orders-cards-mobile {
          display: none;
        }
        @media (max-width: 767px) {
          .dv-orders-table-desktop {
            display: none;
          }
          .dv-orders-cards-mobile {
            display: grid;
            gap: 12px;
          }
          .dv-bo-topbar-actions {
            gap: 6px;
          }
          .dv-bo-topbar-actions .dv-bo-link-pill,
          .dv-bo-topbar-actions .dv-bo-logout,
          .dv-bo-topbar-actions .dv-bo-mobile-btn {
            padding: 6px 10px;
            font-size: 0.76rem;
            min-height: 36px;
          }
        }
      `}</style>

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
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="سفارش‌ها و ارسال"
            description="برد کانبان یا جدول سفارش‌ها، ثبت کد رهگیری، بررسی فیش واریزی و تغییر وضعیت؛ فاکتور هر سفارش از ردیف آن باز می‌شود."
            count={orders?.total}
          />
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className={ordersView === "kanban" ? "dv-btn dv-btn-gold" : "dv-admin-tab"}
              onClick={() => setOrdersView("kanban")}
            >
              نمای برد کانبان (درگ و دراپ + ارسال)
            </button>
            <button
              type="button"
              className={ordersView === "list" ? "dv-btn dv-btn-gold" : "dv-admin-tab"}
              onClick={() => setOrdersView("list")}
            >
              نمای جدول و فیلتر صفحه‌بندی
            </button>
          </div>
          {orders === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("orders", page, statusFilter)} />
            ) : (
              <PanelLoading what="سفارش‌ها" />
            )
          ) : ordersView === "kanban" ? (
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
                    ["شناسه", "وضعیت", "مشتری", "موبایل", "اقلام", "مبلغ (ریال)", "کارشناس", "تاریخ"],
                    orders.items.map((r) => [
                      r.id,
                      r.status,
                      r.customerName,
                      r.customerPhone,
                      r.itemCount,
                      r.totalMinor ?? r.subtotalMinor,
                      r.specialist?.fullName ?? "",
                      r.createdAt,
                    ]),
                  )
                }
              >
                خروجی CSV سفارش‌ها
              </button>
            )}
          </div>

          {orders !== null && orders.items.length === 0 ? (
            statusFilter !== "" ? (
              <PanelEmpty
                title="سفارشی با این فیلتر یافت نشد"
                description="فیلتر وضعیت را بردارید تا همه‌ی سفارش‌ها دیده شوند."
                action={
                  <button type="button" className="dv-admin-tab" onClick={() => setStatusFilter("")}>
                    نمایش همه‌ی سفارش‌ها
                  </button>
                }
              />
            ) : (
              <PanelEmpty
                title="هنوز سفارشی ثبت نشده است"
                description="با اولین خرید مشتری از فروشگاه، سفارش این‌جا برای پردازش ظاهر می‌شود."
                action={
                  <Link href="/products" className="dv-admin-tab">
                    مشاهده‌ی ویترین محصول ↗
                  </Link>
                }
              />
            )
          ) : null}
          {orders !== null && orders.items.length > 0 ? (
            <>
              <div className="dv-orders-table-desktop" style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
                <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                  <thead>
                    <tr>
                      <th>کد</th>
                      <th>وضعیت</th>
                      <th>مشتری</th>
                      <th>موبایل</th>
                      <th>اقلام</th>
                      <th>مبلغ</th>
                      <th>کارشناس</th>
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
                        <td>{formatPrice(row.totalMinor ?? row.subtotalMinor, row.currency)}</td>
                        <td>
                          <select
                            aria-label={`تخصیص کارشناس به سفارش ${row.id.slice(-8)}`}
                            value={row.specialistId ?? ""}
                            disabled={busy}
                            onChange={(e) => void handleAssignSpecialist(row.id, e.target.value || null)}
                            style={{ minWidth: 140, padding: "4px 8px", borderRadius: 8, border: "1px solid #E8E2DC", fontSize: "0.78rem" }}
                          >
                            <option value="">بدون کارشناس</option>
                            {specialists.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.fullName} ({s.titleFa})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td dir="ltr">{new Date(row.createdAt).toISOString().slice(0, 10)}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            {row.status === "DRAFT" && (
                              <button
                                type="button"
                                disabled={busy}
                                className="dv-btn dv-btn-gold"
                                style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                                onClick={() => void handleOrderTransition(row.id, "AWAITING_PAYMENT")}
                              >
                                ارسال برای پرداخت
                              </button>
                            )}
                            {row.status === "AWAITING_PAYMENT" && (
                              <button
                                type="button"
                                disabled={busy}
                                className="dv-btn dv-btn-gold"
                                style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                                onClick={() => void handleOrderTransition(row.id, "PAID")}
                              >
                                تایید پرداخت
                              </button>
                            )}
                            {row.status === "PAID" && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  className="dv-btn dv-btn-gold"
                                  style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                                  onClick={() => void handleOrderTransition(row.id, "SHIPPED")}
                                >
                                  ثبت ارسال پستی
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  className="dv-admin-tab"
                                  style={{ padding: "4px 10px", fontSize: "0.75rem" }}
                                  onClick={() => void handleOrderTransition(row.id, "DELIVERED")}
                                >
                                  تحویل مستقیم
                                </button>
                              </>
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
                            {(row.status === "PAID" || row.status === "SHIPPED" || row.status === "DELIVERED") && (
                              <button
                                type="button"
                                disabled={busy}
                                className="dv-admin-tab"
                                style={{ padding: "4px 10px", fontSize: "0.75rem", color: "var(--dv-danger, #9E3B3B)" }}
                                onClick={() => void handleOrderTransition(row.id, "REFUNDED")}
                              >
                                مرجوع مالی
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

              <div className="dv-orders-cards-mobile">
                {orders.items.map((row) => (
                  <article
                    key={row.id}
                    style={{
                      background: "var(--dv-paper, #FFFFFF)",
                      border: "1px solid var(--dv-sand, #E8E2DC)",
                      borderRadius: 16,
                      padding: 14,
                      display: "grid",
                      gap: 10,
                      boxShadow: "0 4px 12px rgba(31, 26, 28, 0.04)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <Link href={`/orders/${encodeURIComponent(row.id)}`} className="dv-link" dir="ltr" style={{ fontWeight: 800 }}>
                        #{row.id.slice(-8)}
                      </Link>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          padding: "3px 10px",
                          borderRadius: 999,
                          background: "#FBF8F5",
                          border: "1px solid rgba(92, 46, 66, 0.16)",
                          color: "#3D1F2D",
                        }}
                      >
                        {STATUS_LABELS[row.status] ?? row.status}
                      </span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: "0.82rem" }}>
                      <div>
                        <div style={{ fontSize: "0.72rem", color: "#705649" }}>مشتری</div>
                        <div style={{ fontWeight: 700 }}>{row.customerName}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.72rem", color: "#705649" }}>موبایل</div>
                        <div dir="ltr" style={{ fontWeight: 600, textAlign: "right" }}>{row.customerPhone}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.72rem", color: "#705649" }}>مبلغ ({formatFaNumber(row.itemCount)} قلم)</div>
                        <div style={{ fontWeight: 700 }}>{formatPrice(row.totalMinor ?? row.subtotalMinor, row.currency)}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: "0.72rem", color: "#705649" }}>تاریخ</div>
                        <div dir="ltr" style={{ textAlign: "right" }}>{new Date(row.createdAt).toISOString().slice(0, 10)}</div>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "grid", gap: 4, fontSize: "0.74rem", color: "#705649", fontWeight: 600 }}>
                        <span>کارشناس مسئول</span>
                        <select
                          aria-label={`تخصیص کارشناس به سفارش ${row.id.slice(-8)}`}
                          value={row.specialistId ?? ""}
                          disabled={busy}
                          onChange={(e) => void handleAssignSpecialist(row.id, e.target.value || null)}
                          style={{ width: "100%", minHeight: 38, padding: "4px 8px", borderRadius: 10, border: "1px solid #E8E2DC", fontSize: "0.8rem", background: "#FFFFFF" }}
                        >
                          <option value="">بدون کارشناس</option>
                          {specialists.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.fullName} ({s.titleFa})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingTop: 4, borderTop: "1px solid #F2EEE9" }}>
                      {row.status === "DRAFT" && (
                        <button
                          type="button"
                          disabled={busy}
                          className="dv-btn dv-btn-gold"
                          style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                          onClick={() => void handleOrderTransition(row.id, "AWAITING_PAYMENT")}
                        >
                          ارسال برای پرداخت
                        </button>
                      )}
                      {row.status === "AWAITING_PAYMENT" && (
                        <button
                          type="button"
                          disabled={busy}
                          className="dv-btn dv-btn-gold"
                          style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                          onClick={() => void handleOrderTransition(row.id, "PAID")}
                        >
                          تایید پرداخت
                        </button>
                      )}
                      {row.status === "PAID" && (
                        <>
                          <button
                            type="button"
                            disabled={busy}
                            className="dv-btn dv-btn-gold"
                            style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                            onClick={() => void handleOrderTransition(row.id, "SHIPPED")}
                          >
                            ثبت ارسال پستی
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="dv-admin-tab"
                            style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                            onClick={() => void handleOrderTransition(row.id, "DELIVERED")}
                          >
                            تحویل مستقیم
                          </button>
                        </>
                      )}
                      {row.status === "SHIPPED" && (
                        <button
                          type="button"
                          disabled={busy}
                          className="dv-btn dv-btn-gold"
                          style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                          onClick={() => void handleOrderTransition(row.id, "DELIVERED")}
                        >
                          تایید تحویل
                        </button>
                      )}
                      {(row.status === "PAID" || row.status === "SHIPPED" || row.status === "DELIVERED") && (
                        <button
                          type="button"
                          disabled={busy}
                          className="dv-admin-tab"
                          style={{ padding: "6px 12px", fontSize: "0.76rem", color: "var(--dv-danger, #9E3B3B)" }}
                          onClick={() => void handleOrderTransition(row.id, "REFUNDED")}
                        >
                          مرجوع مالی
                        </button>
                      )}
                      {(row.status === "DRAFT" || row.status === "AWAITING_PAYMENT") && (
                        <button
                          type="button"
                          disabled={busy}
                          className="dv-admin-tab"
                          style={{ padding: "6px 12px", fontSize: "0.76rem", color: "var(--dv-danger, #9E3B3B)" }}
                          onClick={() => void handleOrderTransition(row.id, "CANCELLED")}
                        >
                          لغو سفارش
                        </button>
                      )}
                      <Link
                        href={`/orders/${encodeURIComponent(row.id)}`}
                        className="dv-admin-tab"
                        style={{ padding: "6px 12px", fontSize: "0.76rem", textDecoration: "none" }}
                      >
                        فاکتور ↗
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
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
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="استعلام قیمت عمده (RFQ)"
            description="درخواست‌های قیمت‌گیری عمده‌ای مشتریان و سازمان‌ها. برای هر درخواست پیش‌فاکتور صادر کنید یا نسخه‌ی تازه‌ای از آن را ثبت کنید؛ نسخه‌های قبلی هرگز تغییر نمی‌کنند."
            count={rfqRows?.length}
            actions={
              <Link href="/b2b/rfq" className="dv-admin-tab">
                فرم عمومی استعلام قیمت ↗
              </Link>
            }
          />
          {rfqRows === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("rfq", page, statusFilter)} />
            ) : (
              <PanelLoading what="درخواست‌های قیمت" />
            )
          ) : rfqRows.length === 0 ? (
            <PanelEmpty
              title="درخواست قیمتی ثبت نشده است"
              description="مشتریان و سازمان‌ها از صفحه‌ی «استعلام قیمت عمده» درخواست خود را می‌فرستند و درخواست‌ها این‌جا برای قیمت‌گذاری بررسی می‌شوند."
              action={
                <Link href="/b2b/rfq" className="dv-admin-tab">
                  باز کردن فرم استعلام قیمت ↗
                </Link>
              }
            />
          ) : (
            <>
              <FilterChips
                label="فیلتر وضعیت درخواست قیمت"
                options={rfqFilterOptions}
                value={rfqFilter}
                onChange={setRfqFilter}
              />
              {rfqRowsFiltered.length === 0 ? (
                <PanelEmpty title="درخواستی با این وضعیت نیست" description="فیلتر وضعیت را تغییر دهید." />
              ) : null}
              {rfqRowsFiltered.map((row) => {
                const quoteOpen = row.status !== "ACCEPTED" && row.status !== "CLOSED" && row.status !== "REJECTED";
                return (
                  <article key={row.id} className="dv-card dv-b2b-app">
                    <div className="dv-bo-card-head">
                      <h3>
                        <span dir="ltr">#{row.id.slice(-8)}</span> — {row.contactName}
                      </h3>
                      <StatusChip value={row.status} label={labelOf(RFQ_STATUS_LABELS, row.status)} />
                    </div>
                    <p className="dv-muted">
                      <span dir="ltr">{row.contactPhone}</span>
                    </p>
                    <ul className="dv-bo-lines">
                      {row.items.map((item) => (
                        <li key={item.id}>
                          <span>
                            {item.productName}
                            {item.itemKind === "OEM" ? <span className="dv-bo-cell-sub">ساخت با برند سازمان (OEM)</span> : null}
                            {item.itemKind === "OEM" && item.specNote ? (
                              <span className="dv-bo-cell-sub">شرح فنی: {item.specNote}</span>
                            ) : null}
                            {item.note ? <span className="dv-bo-cell-sub">{item.note}</span> : null}
                          </span>
                          <span className="dv-bo-lines__qty">{formatFaNumber(item.quantity)} عدد</span>
                        </li>
                      ))}
                    </ul>
                    {row.note ? <p className="dv-muted">یادداشت مشتری: {row.note}</p> : null}
                    {row.targetMarket || row.packaging || row.requestedDeliveryDate || row.confidentiality ? (
                      <p className="dv-muted" style={{ fontSize: "0.875rem" }}>
                        مشخصات درخواست:{" "}
                        {[
                          row.targetMarket ? `بازار هدف: ${row.targetMarket}` : "",
                          row.packaging ? `بسته‌بندی: ${row.packaging}` : "",
                          row.requestedDeliveryDate ? `زمان تحویل درخواستی: ${formatDateFa(row.requestedDeliveryDate)}` : "",
                          row.confidentiality ? "محرمانه" : "",
                        ]
                          .filter((part) => part !== "")
                          .join(" | ")}
                      </p>
                    ) : null}
                    {row.attachments && row.attachments.length > 0 ? (
                      <p className="dv-muted" style={{ fontSize: "0.875rem" }}>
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
                      <div className="dv-bo-quote">
                        <div className="dv-bo-card-head">
                          <h4>
                            پیش‌فاکتور <span dir="ltr">#{row.quote.id.slice(-8)}</span>
                          </h4>
                          <StatusChip value={row.quote.status} label={labelOf(QUOTE_STATUS_LABELS, row.quote.status)} />
                        </div>
                        <ol className="dv-bo-lines">
                          {[...row.quote.revisions].reverse().map((rev) => (
                            <li key={rev.id}>
                              <span>نسخه‌ی {formatFaNumber(rev.revisionNo)}</span>
                              <span className="dv-bo-lines__qty">
                                {formatPrice(rev.subtotalMinor, "IRR")}
                                {rev.isSample ? <SampleBadge /> : null}
                              </span>
                            </li>
                          ))}
                        </ol>
                        <p className="dv-muted">اعتبار پیش‌فاکتور تا {formatDateFa(row.quote.validUntil)}</p>
                      </div>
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
                          placeholder="زمان تحویل (روز، اختیاری)"
                          value={quoteForm.leadTimeDays}
                          onChange={(event) => setQuoteForm({ ...quoteForm, leadTimeDays: event.target.value })}
                        />
                        <input
                          type="text"
                          aria-label="شرایط پرداخت"
                          placeholder="شرایط پرداخت (اختیاری)"
                          value={quoteForm.paymentTerms}
                          onChange={(event) => setQuoteForm({ ...quoteForm, paymentTerms: event.target.value })}
                        />
                        <input
                          type="text"
                          aria-label="یادداشت"
                          placeholder="یادداشت (اختیاری)"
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
                        <p className="dv-muted dv-bo-help">
                          خطوط کاتالوگ از قیمت روز محصول و خطوط OEM از قیمتی که وارد می‌کنید محاسبه می‌شوند. هر نسخه‌ی
                          پیش‌فاکتور تا تأیید نهاییِ قیمت‌گذاری با نشان «داده نمونه» ثبت می‌شود.
                        </p>
                        <button
                          type="button"
                          className="dv-btn dv-btn-gold"
                          disabled={busy}
                          onClick={() => void handleIssue()}
                        >
                          {quoteForm.quoteId === "" ? "صدور پیش‌فاکتور" : "ثبت نسخه‌ی تازه"}
                        </button>
                        <button
                          type="button"
                          className="dv-admin-tab"
                          onClick={() => setQuoteForm(null)}
                        >
                          انصراف
                        </button>
                      </div>
                    ) : quoteOpen && (row.quote === null || row.quote.status !== "ACCEPTED") ? (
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
                          {row.quote === null ? "صدور پیش‌فاکتور" : "بازنگری پیش‌فاکتور (نسخه‌ی تازه)"}
                        </button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </>
          )}
        </section>
      ) : section === "org" ? (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="سازمان‌ها و کلید دسترسی"
            description="سازمان‌ها با تأیید درخواست نمایندگی ساخته می‌شوند. برای هر عضو یک کلید پورتال سازمانی صادر می‌شود که فقط یک‌بار نمایش داده می‌شود و فقط هش آن نگه داشته می‌شود."
            count={orgRows?.length}
            actions={
              <button type="button" className="dv-admin-tab" onClick={() => setSection("b2b")}>
                بررسی درخواست‌های نمایندگی
              </button>
            }
          />
          {orgRows === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("org", page, statusFilter)} />
            ) : (
              <PanelLoading what="سازمان‌ها" />
            )
          ) : orgRows.length === 0 ? (
            <PanelEmpty
              title="هنوز سازمانی ثبت نشده است"
              description="وقتی یک درخواست نمایندگی را تأیید کنید، سازمان آن و عضویت مالک به‌طور خودکار ساخته می‌شوند و این‌جا فهرست می‌شوند."
              action={
                <button type="button" className="dv-admin-tab" onClick={() => setSection("b2b")}>
                  رفتن به درخواست‌های نمایندگی
                </button>
              }
            />
          ) : (
            <FilterChips label="فیلتر وضعیت سازمان" options={orgFilterOptions} value={orgFilter} onChange={setOrgFilter} />
          )}
          {orgFilter !== "" && orgRowsFiltered.length === 0 ? (
            <PanelEmpty title="سازمانی با این وضعیت نیست" description="فیلتر وضعیت را تغییر دهید." />
          ) : null}
          {orgRowsFiltered.length > 0 ? (
            <div style={{ overflowX: "auto", borderRadius: "var(--dv-radius-card, 18px)", border: "1px solid var(--dv-sand, #E8E2DC)", background: "var(--dv-paper, #FFFFFF)", boxShadow: "var(--dv-shadow-sm, 0 4px 14px rgba(31, 26, 28, 0.04))" }}>
              <table className="dv-admin-table" style={{ boxShadow: "none" }}>
                <thead>
                  <tr>
                    <th>سازمان</th>
                    <th>وضعیت</th>
                    <th>اعضا</th>
                    <th>نوع ثبت</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {orgRowsFiltered.map((org) => (
                    <tr key={org.id}>
                      <td>
                        {org.name}
                        <span className="dv-bo-cell-sub">ساخته‌شده در {formatDateFa(org.createdAt)}</span>
                      </td>
                      <td>
                        <StatusChip value={org.status} label={labelOf(ORG_STATUS_LABELS, org.status)} />
                      </td>
                      <td>{formatFaNumber(org.memberCount)}</td>
                      <td>
                        {org.isSample ? (
                          <span className="dv-bo-status dv-bo-status--pending">نمونه — احراز هویت نشده</span>
                        ) : (
                          <span className="dv-bo-status dv-bo-status--ok">احراز هویت‌شده</span>
                        )}
                      </td>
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
              <div className="dv-bo-card-head">
                <h3>
                  اعضای{" "}
                  {orgRows?.find((candidate) => candidate.id === selectedOrgId)?.name ?? (
                    <span dir="ltr">#{selectedOrgId.slice(-8)}</span>
                  )}
                </h3>
                <button
                  type="button"
                  className="dv-admin-tab"
                  onClick={() => {
                    setSelectedOrgId(null);
                    setMemberForm(null);
                    setIssuedKey(null);
                  }}
                >
                  بستن
                </button>
              </div>
              {memberRows === null ? (
                <PanelLoading what="اعضای سازمان" />
              ) : memberRows.length === 0 ? (
                <PanelEmpty
                  title="عضوی ثبت نشده است"
                  description="با دکمه‌ی «افزودن عضو» اولین عضو را بسازید؛ کلید دسترسی او فقط همان یک‌بار نمایش داده می‌شود."
                />
              ) : null}
              {memberRows !== null && memberRows.length > 0 ? (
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
                        <td>{labelOf(ORG_ROLE_LABELS, member.role)}</td>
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
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="پشتیبانی و تیکت‌ها"
            description="تیکت‌های مشتریان را پاسخ دهید و وضعیت آن‌ها را جلو ببرید؛ سرنخ‌های فرم تماس و درخواست دمو و پرونده‌ی ۳۶۰ درجه‌ی مشتری هم در همین بخش است."
            count={crmTicketRows?.length}
          />
          {crmTicketRows === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("crm", page, statusFilter)} />
            ) : (
              <PanelLoading what="تیکت‌ها" />
            )
          ) : crmTicketRows.length === 0 ? (
            <PanelEmpty
              title="تیکتی ثبت نشده است"
              description="تیکت‌هایی که مشتریان از فرم پشتیبانی فروشگاه می‌فرستند این‌جا باز می‌شوند."
              action={
                <Link href="/support" className="dv-admin-tab">
                  صفحه‌ی پشتیبانی فروشگاه ↗
                </Link>
              }
            />
          ) : (
            <FilterChips
              label="فیلتر وضعیت تیکت"
              options={crmTicketFilterOptions}
              value={crmTicketFilter}
              onChange={setCrmTicketFilter}
            />
          )}
          {crmTicketRows === null || crmTicketsFiltered.length === 0 ? null : crmTicketRows !== null
            ? crmTicketsFiltered.map((row) => (
                <article key={row.id} className="dv-card dv-b2b-app">
                  <div className="dv-bo-card-head">
                    <h3>
                      <span dir="ltr">#{row.id.slice(-8)}</span> — {row.contactName}
                      {row.messages.length > 0 && row.messages[0].body.trim() !== "" ? (
                        <span className="dv-bo-cell-sub">{row.messages[0].body}</span>
                      ) : null}
                    </h3>
                    <div className="dv-bo-chip-row">
                      <StatusChip value={row.status} label={labelOf(TICKET_STATUS_LABELS, row.status)} />
                      <StatusChip
                        value={row.priority}
                        label={`اولویت ${labelOf(TICKET_PRIORITY_LABELS, row.priority)}`}
                        tone={row.priority === "HIGH" ? "bad" : "neutral"}
                      />
                    </div>
                  </div>
                  <p className="dv-muted">
                    {labelOf(TICKET_CATEGORY_LABELS, row.category)} · <span dir="ltr">{row.contactPhone}</span> · ثبت در{" "}
                    {formatDateFa(row.createdAt)}
                  </p>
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

          <h3 className="dv-bo-subheading">سرنخ‌های CRM (فرم تماس و درخواست دمو)</h3>
          {crmLeadRows === null ? (
            <PanelLoading what="سرنخ‌ها" />
          ) : crmLeadRows.length === 0 ? (
            <PanelEmpty
              title="سرنخی ثبت نشده است"
              description="پیام‌های فرم تماس و درخواست‌های دمو این‌جا جمع می‌شوند."
              action={
                <Link href="/contact" className="dv-admin-tab">
                  فرم تماس فروشگاه ↗
                </Link>
              }
            />
          ) : (
            <FilterChips
              label="فیلتر وضعیت سرنخ"
              options={crmLeadFilterOptions}
              value={crmLeadFilter}
              onChange={setCrmLeadFilter}
            />
          )}
          {crmLeadRows === null || crmLeadsFiltered.length === 0 ? null : crmLeadRows !== null
            ? crmLeadsFiltered.map((lead) => (
                <article key={lead.id} className="dv-card dv-b2b-app">
                  <div className="dv-bo-card-head">
                    <h3>
                      {lead.contactName} — <span dir="ltr">{lead.contactPhone}</span>
                    </h3>
                    <div className="dv-bo-chip-row">
                      <StatusChip value={lead.status} label={labelOf(LEAD_STATUS_LABELS, lead.status)} />
                      <StatusChip value={lead.source} label={labelOf(LEAD_SOURCE_LABELS, lead.source)} tone="info" />
                    </div>
                  </div>
                  <p className="dv-muted">{lead.message}</p>
                  <p className="dv-muted dv-bo-cell-sub">ثبت در {formatDateFa(lead.createdAt)}</p>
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

          <h3 className="dv-bo-subheading">پروفایل مشتری (۳۶۰ درجه)</h3>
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
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="درخواست‌های نمایندگی"
            description="درخواست‌های همکاری عمده‌ای که از فرم «درخواست همکاری سازمانی» رسیده است. با تأیید هر درخواست، سازمان آن و عضویت مالک به‌طور خودکار ساخته می‌شود."
            count={b2bApps?.length}
            actions={
              <Link href="/b2b/apply" className="dv-admin-tab">
                فرم عمومی درخواست نمایندگی ↗
              </Link>
            }
          />
          {b2bApps === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("b2b", page, statusFilter)} />
            ) : (
              <PanelLoading what="درخواست‌های نمایندگی" />
            )
          ) : b2bApps.length === 0 ? (
            <PanelEmpty
              title="درخواستی ثبت نشده است"
              description="فرم «درخواست همکاری سازمانی» در بخش B2B فروشگاه فعال است و درخواست‌ها این‌جا برای بررسی نمایش داده می‌شوند."
              action={
                <Link href="/b2b/apply" className="dv-admin-tab">
                  باز کردن فرم درخواست نمایندگی ↗
                </Link>
              }
            />
          ) : (
            <FilterChips label="فیلتر وضعیت درخواست" options={b2bFilterOptions} value={b2bFilter} onChange={setB2bFilter} />
          )}
          {b2bApps === null || b2bAppsFiltered.length === 0 ? null : b2bApps !== null
            ? b2bAppsFiltered.map((row) => (
                <article key={row.id} className="dv-card dv-b2b-app">
                  <div className="dv-bo-card-head">
                    <h3>{row.orgName}</h3>
                    <StatusChip value={row.status} label={labelOf(B2B_APPLICATION_STATUS_LABELS, row.status)} />
                  </div>
                  <p className="dv-muted">
                    {row.contactName} — <span dir="ltr">{row.contactPhone}</span>
                    {row.economicCode ? (
                      <>
                        {" "}— کد اقتصادی: <span dir="ltr">{row.economicCode}</span>
                      </>
                    ) : null}
                    {row.licenseRef ? (
                      <>
                        {" "}— شماره مجوز: <span dir="ltr">{row.licenseRef}</span>
                      </>
                    ) : null}
                  </p>
                  <p className="dv-muted dv-bo-cell-sub">
                    ثبت در {formatDateFa(row.createdAt)}
                    {row.reviewNote ? ` — یادداشت بررسی: ${row.reviewNote}` : ""}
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
                  ) : row.status !== "APPROVED" && row.status !== "REJECTED" ? (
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
                  ) : null}
                </article>
              ))
            : null}
        </section>
      ) : section === "catalog" ? (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="محصولات و قیمت‌گذاری"
            description="افزودن محصول و واریانت، قیمت فروش، وضعیت انتشار و موجودی قابل فروش هر واریانت."
            count={catalogProducts?.length}
          />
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
                      <h3 style={{ margin: 0, color: "var(--dv-ink)" }}>{prod.nameFa}</h3>
                      <span className="dv-muted" style={{ fontSize: "0.875rem" }} dir="ltr">
                        {prod.slug} — {prod.categoryNameFa ?? "دسته‌بندی نشده"}
                      </span>
                      {prod.isSample ? <SampleBadge /> : null}
                    </div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <StatusChip value={prod.status} label={labelOf(PRODUCT_STATUS_LABELS, prod.status)} />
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
                            → {labelOf(PRODUCT_STATUS_LABELS, s)}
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
          ) : catalogProducts === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("catalog", page, statusFilter)} />
            ) : (
              <PanelLoading what="محصولات" />
            )
          ) : (
            <PanelEmpty
              title="محصولی برای مدیریت یافت نشد"
              description="با فرم «افزودن محصول جدید» در بالای این بخش، اولین محصول و واریانت آن را بسازید."
            />
          )}
        </section>
      ) : section === "inventory" ? (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="موجودی و دفتر انبار"
            description="موجودی فیزیکی، رزروشده و قابل فروش هر واریانت، همراه با صد ردیف آخر دفتر انبار."
            count={inventory?.length}
          />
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
                    <th>موجودی فیزیکی</th>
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
                          <span style={{ fontSize: "0.75rem", padding: "2px 8px", borderRadius: 99, background: "var(--dv-danger-bg, #FCEEEE)", color: "var(--dv-danger, #9E3B3B)", fontWeight: 700 }}>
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
          ) : inventory === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("inventory", page, statusFilter)} />
            ) : (
              <PanelLoading what="موجودی" />
            )
          ) : (
            <PanelEmpty
              title="موجودی ثبت‌شده‌ای نیست"
              description="با افزودن محصول یا ثبت رسید خرید، موجودی واریانت‌ها این‌جا دیده می‌شود."
            />
          )}

          {ledger !== null && ledger.length > 0 ? (
            <>
              <h3 className="dv-bo-subheading">دفتر موجودی (۱۰۰ ردیف آخر)</h3>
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

      {section === "dashboard" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="پیشخوان عملیات"
            description="تصویر لحظه‌ای فروش، انبار، پرونده‌های سازمانی و پشتیبانی. کارهای منتظرِ اقدام از همین‌جا باز می‌شوند."
          />

          <div className="dv-vf-toolbar" role="group" aria-label="دسترسی سریع">
            <button type="button" className="dv-admin-tab" onClick={() => setSection("catalog")}>
              + افزودن محصول جدید
            </button>
            <button type="button" className="dv-admin-tab" onClick={openOrdersAwaitingShipment}>
              سفارش‌های آماده‌ی ارسال
            </button>
            <button type="button" className="dv-admin-tab" onClick={() => setSection("finance")}>
              کد تخفیف و دفترکل
            </button>
            <button type="button" className="dv-admin-tab" onClick={() => setSection("customers")}>
              امتیازات باشگاه مشتریان
            </button>
            <Link href="/admin/cms?tab=pages" className="dv-admin-tab">
              ویرایش صفحات در CMS ↗
            </Link>
          </div>

          <div className="dv-vf-kpis">
            <div className="dv-vf-kpi-card">
              <div className="dv-vf-kpi-top">
                <span>ارزش سفارش‌های پرداخت‌شده</span>
                <span className="dv-vf-kpi-pill dv-vf-kpi-pill--finance">مالی</span>
              </div>
              <div className="dv-vf-kpi-value">
                {summary ? formatPrice(summary.revenuePaidMinor, "IRR") : "—"}
              </div>
              <div className="dv-vf-kpi-note">
                {summary
                  ? `${formatFaNumber(summary.ordersPaid + summary.ordersShipped + summary.ordersDelivered)} سفارش پرداخت‌شده · ${formatFaNumber(summary.ordersPending)} در انتظار پرداخت`
                  : "در حال دریافت سنجه‌ها…"}
              </div>
            </div>

            <div className="dv-vf-kpi-card">
              <div className="dv-vf-kpi-top">
                <span>موجودی انبار</span>
                <span className="dv-vf-kpi-pill dv-vf-kpi-pill--stock">انبار</span>
              </div>
              <div className="dv-vf-kpi-value">
                {summary ? `${formatFaNumber(summary.lowStockCount)} کالا با موجودی کم` : "—"}
              </div>
              <div className="dv-vf-kpi-note">
                {summary
                  ? `کل موجودی فیزیکی ${formatFaNumber(summary.totalOnHand)} · رزروشده ${formatFaNumber(summary.totalReserved)}`
                  : "در حال دریافت سنجه‌ها…"}
              </div>
            </div>

            <div className="dv-vf-kpi-card">
              <div className="dv-vf-kpi-top">
                <span>پرونده‌های سازمانی (B2B)</span>
                <span className="dv-vf-kpi-pill dv-vf-kpi-pill--b2b">B2B</span>
              </div>
              <div className="dv-vf-kpi-value">
                {summary ? `${formatFaNumber(summary.pendingB2BCount)} درخواست · ${formatFaNumber(summary.pendingRfqCount)} استعلام` : "—"}
              </div>
              <div className="dv-vf-kpi-note">درخواست نمایندگی و استعلام قیمت عمده‌ی منتظر اقدام</div>
            </div>

            <div className="dv-vf-kpi-card">
              <div className="dv-vf-kpi-top">
                <span>پشتیبانی</span>
                <span className="dv-vf-kpi-pill dv-vf-kpi-pill--crm">تیکت</span>
              </div>
              <div className="dv-vf-kpi-value">{summary ? `${formatFaNumber(summary.openTicketsCount)} تیکت باز` : "—"}</div>
              <div className="dv-vf-kpi-note">تیکت‌های باز یا در حال بررسی</div>
            </div>
          </div>

          <h3 className="dv-bo-subheading">کارهای منتظر اقدام</h3>
          <div className="dv-bo-todo">
            <button type="button" className="dv-bo-todo__item" onClick={() => setSection("b2b")}>
              <span className="dv-bo-todo__label">
                <strong>بررسی درخواست‌های نمایندگی</strong>
                <small>درخواست‌های ثبت‌شده یا در حال بررسی که هنوز درباره‌ی آن‌ها تصمیمی گرفته نشده است</small>
              </span>
              <span className="dv-bo-todo__count">{formatFaNumber(summary?.pendingB2BCount ?? 0)}</span>
            </button>
            <button type="button" className="dv-bo-todo__item" onClick={() => setSection("rfq")}>
              <span className="dv-bo-todo__label">
                <strong>قیمت‌گذاری استعلام‌های عمده</strong>
                <small>استعلام‌های ثبت‌شده یا قیمت‌گذاری‌شده‌ای که پیش‌فاکتور صادر نشده است</small>
              </span>
              <span className="dv-bo-todo__count">{formatFaNumber(summary?.pendingRfqCount ?? 0)}</span>
            </button>
            <button type="button" className="dv-bo-todo__item" onClick={openOrdersAwaitingShipment}>
              <span className="dv-bo-todo__label">
                <strong>ارسال سفارش‌های پرداخت‌شده</strong>
                <small>پرداخت آن‌ها تأیید شده و منتظر ثبت کد رهگیری هستند</small>
              </span>
              <span className="dv-bo-todo__count">{formatFaNumber(summary?.ordersPaid ?? 0)}</span>
            </button>
            <button type="button" className="dv-bo-todo__item" onClick={() => setSection("crm")}>
              <span className="dv-bo-todo__label">
                <strong>پاسخ به تیکت‌های باز</strong>
                <small>تیکت‌های باز یا در حال بررسی پشتیبانی</small>
              </span>
              <span className="dv-bo-todo__count">{formatFaNumber(summary?.openTicketsCount ?? 0)}</span>
            </button>
            <button type="button" className="dv-bo-todo__item" onClick={() => setSection("inventory")}>
              <span className="dv-bo-todo__label">
                <strong>رسیدگی به کالاهای کم‌موجودی</strong>
                <small>واریانت‌هایی که موجودی قابل فروش آن‌ها ۵ عدد یا کمتر است</small>
              </span>
              <span className="dv-bo-todo__count">{formatFaNumber(summary?.lowStockCount ?? 0)}</span>
            </button>
          </div>
        </section>
      )}

      {section === "telemetry" && (
        <section className="dv-admin-section" aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="سلامت سرور و پایگاه‌داده"
            description="وضعیت زنده‌ی سرویس API، اتصال پایگاه‌داده و مصرف منبع پروسه."
            actions={
              <button
                type="button"
                className="dv-bo-btn dv-bo-btn-primary"
                onClick={() => void loadSection("telemetry", page, statusFilter)}
                disabled={busy}
              >
                بازخوانی تله‌متری
              </button>
            }
          />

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
          ) : loadError !== null ? (
            <PanelError message={loadError} onRetry={() => void loadSection("telemetry", page, statusFilter)} />
          ) : (
            <PanelLoading what="داده‌های تله‌متری" />
          )}
        </section>
      )}

      {section === "audit" && (
        <section className="dv-admin-section" aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="تاریخچه‌ی تغییرات و ممیزی"
            description="رد پای تغییرناپذیر اقدام‌های حساس مدیریتی و تاریخچه‌ی تغییر فیلدبه‌فیلد موجودیت‌ها."
            count={auditLogs?.length}
            actions={
              <button
                type="button"
                className="dv-bo-btn dv-bo-btn-primary"
                onClick={() => void loadSection("audit", page, statusFilter)}
                disabled={busy}
              >
                به‌روزرسانی لاگ‌ها
              </button>
            }
          />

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
          ) : auditLogs === null ? (
            loadError !== null ? (
              <PanelError message={loadError} onRetry={() => void loadSection("audit", page, statusFilter)} />
            ) : (
              <PanelLoading what="لاگ‌های ممیزی" />
            )
          ) : (
            <PanelEmpty
              title="هنوز لاگ ممیزی ثبت نشده است"
              description="اولین اقدام حساس مدیریتی (اصلاح انبار، تأیید یا رد درخواست، صدور پیش‌فاکتور، پاسخ به تیکت) این‌جا ثبت می‌شود."
            />
          )}
          <div style={{ marginTop: 22 }}>
            <EntityChangesPanel />
          </div>
        </section>
      )}

      {section === "warehouses" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="انبارها و بچ‌های کلین‌روم"
            description="ثبت بچ جدید و قرنطینه‌ی ISO 22716، فهرست انبارهای فعال و دفتر سری‌های ساخت بر اساس نزدیک‌ترین انقضا (FEFO)."
          />
          <WarehousesFefoPanel
            products={catalogProducts}
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "suppliers" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="تامین‌کنندگان و خرید"
            description="سفارش خرید به تامین‌کننده، رسید انبار و انطباق سه‌طرفه‌ی سفارش، رسید و فاکتور."
          />
          <SuppliersProcurementPanel
            products={catalogProducts}
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "finance" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="دفترکل، تخفیف و مرجوعی"
            description="کدینگ حساب‌ها و تراز آزمایشی، کدهای تخفیف، مدیریت مرجوعی‌ها (RMA) و اسناد حسابداری اخیر."
          />
          <FinancePromosRmaPanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "analytics" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="گزارش سودآوری و فروش (BI)"
            description="توزیع سفارش‌ها بر اساس وضعیت و پرفروش‌ترین محصولات."
          />
          <ErpAnalyticsBiPanel />
        </section>
      )}

      {section === "customers" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="باشگاه مشتریان و امتیازات"
            description="پرونده‌ی ۳۶۰ درجه‌ی مشتریان و اعطا یا تعدیل امتیاز باشگاه مشتریان."
          />
          <ErpCustomersCrmPanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "staff" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="تیم مدیریت و دسترسی‌ها"
            description="حساب اپراتورهای سازمان و نقش دسترسی هرکدام."
          />
          <ErpStaffRbacPanel
            flash={(ok, msg) => {
              if (ok) { setNotice(msg); setError(null); } else { setError(msg); }
            }}
          />
        </section>
      )}

      {section === "exchange" && (
        <section aria-labelledby={PANEL_TITLE_ID}>
          <PanelHeader
            id={PANEL_TITLE_ID}
            title="بروزرسانی گروهی اکسل/CSV"
            description="بارگذاری فایل موجودی، پیش‌نمایش تغییرها و اعمال گروهی آن‌ها روی انبار."
          />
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
