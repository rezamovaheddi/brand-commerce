/**
 * Persian labels for the status enums the backoffice shows. The keys are the
 * values the API and `schema.prisma` use; the raw value is still shown for
 * anything this map does not know, so a new server status is never hidden.
 */

/** Visual weight of a status: waiting / done / blocked / neutral / informational. */
export type StatusTone = "pending" | "ok" | "bad" | "neutral" | "info";

export const ORDER_STATUS_LABELS: Record<string, string> = {
  DRAFT: "پیش‌نویس",
  AWAITING_PAYMENT: "در انتظار پرداخت",
  PAID: "پرداخت‌شده",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغو شده",
  REFUNDED: "بازگشت وجه",
};

export const PRODUCT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "منتشرشده",
  DRAFT: "پیش‌نویس",
  ARCHIVED: "بایگانی",
};

/** `B2BApplicationStatus` */
export const B2B_APPLICATION_STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "ثبت‌شده — منتظر بررسی",
  UNDER_REVIEW: "در حال بررسی",
  APPROVED: "تأییدشده",
  REJECTED: "ردشده",
  NEEDS_INFO: "نیازمند اطلاعات تکمیلی",
};

/** `RfqStatus` */
export const RFQ_STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "ثبت‌شده — منتظر قیمت‌گذاری",
  PRICED: "قیمت‌گذاری‌شده",
  QUOTED: "پیش‌فاکتور صادرشده",
  ACCEPTED: "پذیرفته‌شده",
  REJECTED: "ردشده",
  CLOSED: "بسته‌شده",
};

/** `QuoteStatus` */
export const QUOTE_STATUS_LABELS: Record<string, string> = {
  SENT: "ارسال‌شده",
  ACCEPTED: "پذیرفته‌شده",
  REJECTED: "ردشده",
  EXPIRED: "منقضی‌شده",
};

/** `OrgStatus` */
export const ORG_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "فعال",
  SUSPENDED: "تعلیق",
};

/** `OrgMemberRole` */
export const ORG_ROLE_LABELS: Record<string, string> = {
  OWNER: "مالک سازمان",
  BUYER: "کارشناس خرید",
  ACCOUNTANT: "حساب‌دار (فقط مشاهده)",
};

/** `TicketStatus` */
export const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: "باز",
  IN_PROGRESS: "در حال بررسی",
  WAITING_CUSTOMER: "در انتظار مشتری",
  RESOLVED: "حل‌شده",
  CLOSED: "بسته",
};

/** `TicketPriority` */
export const TICKET_PRIORITY_LABELS: Record<string, string> = {
  HIGH: "بالا",
  NORMAL: "عادی",
  LOW: "کم",
};

/** `TicketCategory` */
export const TICKET_CATEGORY_LABELS: Record<string, string> = {
  SUPPORT: "پشتیبانی",
  SALES: "فروش",
  COMPLAINT: "شکایت",
  ADVERSE_EVENT: "رویداد نامطلوب",
};

/** `LeadStatus` */
export const LEAD_STATUS_LABELS: Record<string, string> = {
  NEW: "جدید",
  CONTACTED: "تماس گرفته‌شده",
  QUALIFIED: "واجد شرایط",
  DISCARDED: "منتفی",
};

/** `LeadSource` */
export const LEAD_SOURCE_LABELS: Record<string, string> = {
  CONTACT_FORM: "فرم تماس",
  DEMO_REQUEST: "درخواست دمو",
};

const STATUS_TONES: Record<string, StatusTone> = {
  // Reached a positive outcome
  APPROVED: "ok",
  ACCEPTED: "ok",
  PAID: "ok",
  SHIPPED: "ok",
  DELIVERED: "ok",
  RESOLVED: "ok",
  ACTIVE: "ok",
  QUALIFIED: "ok",
  CONTACTED: "ok",
  // Reached a negative outcome
  REJECTED: "bad",
  CANCELLED: "bad",
  REFUNDED: "bad",
  EXPIRED: "bad",
  SUSPENDED: "bad",
  DISCARDED: "bad",
  // Waiting for someone to act
  SUBMITTED: "pending",
  UNDER_REVIEW: "pending",
  NEEDS_INFO: "pending",
  AWAITING_PAYMENT: "pending",
  DRAFT: "pending",
  NEW: "pending",
  OPEN: "pending",
  IN_PROGRESS: "pending",
  WAITING_CUSTOMER: "pending",
  PRICED: "pending",
  QUOTED: "pending",
  SENT: "pending",
  // Finished, neither good nor bad
  CLOSED: "neutral",
  ARCHIVED: "neutral",
};

/** Tone for a status value; unknown values fall back to the neutral-information tone. */
export function statusTone(value: string): StatusTone {
  return STATUS_TONES[value] ?? "info";
}

/** Persian label for a status value; unknown values are shown as they are. */
export function labelOf(labels: Record<string, string>, value: string): string {
  return labels[value] ?? value;
}

const JALALI_DATE = new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "long", day: "numeric" });

/** Jalali date in Persian digits, e.g. «۱۳ آذر ۱۴۰۵»; «—» for an empty or unparsable value. */
export function formatDateFa(iso: string | null | undefined): string {
  if (!iso) {
    return "—";
  }
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : JALALI_DATE.format(date);
}
