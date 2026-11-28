/**
 * Persian rendering of zod validation issues.
 *
 * Gym round-005 (R5-D1): client-side contract validation surfaced raw English
 * zod messages ("String must contain at most 80 character(s)") on the Persian
 * UI. The site convention is honest Persian error copy (see CartProvider's
 * describeCartFailure), so every client that validates with shared zod schemas
 * renders failures through this helper instead of issue.message.
 *
 * zod v3 issue shape; defensive on optional fields so a zod upgrade stays safe.
 */
export type FaFieldLabels = Record<string, string>;

type ZodIssueLike = {
  code?: string;
  path?: Array<string | number>;
  message?: string;
  maximum?: unknown;
  minimum?: unknown;
  validation?: unknown;
};

const FIELD_FALLBACK_FA = "مقدار واردشده";

function formatLimit(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString("fa-IR", { useGrouping: false }) : String(value);
}

function describeIssue(issue: ZodIssueLike, fa: string): string {
  switch (issue.code) {
    case "too_big": {
      const max = formatLimit(issue.maximum);
      return max !== null ? `${fa} حداکثر ${max} کاراکتر می‌تواند باشد.` : `${fa} بیش از حد مجاز است.`;
    }
    case "too_small": {
      const min = formatLimit(issue.minimum);
      if (min === null || Number(issue.minimum) === 0) return `${fa} الزامی است.`;
      return `${fa} حداقل ${min} کاراکتر لازم دارد.`;
    }
    case "invalid_string":
      return issue.validation === "regex"
        ? `${fa} قالب معتبر ندارد.`
        : `${fa} نامعتبر است.`;
    case "invalid_type":
      return `${fa} الزامی است.`;
    case "invalid_union":
      return `${fa} با هیچ‌یک از قالب‌های مجاز هم‌خوان نیست.`;
    default:
      return issue.message ? `${fa}: ${issue.message}` : `${fa} نامعتبر است.`;
  }
}

/** Renders the FIRST zod issue as an honest Persian sentence for the UI. */
export function describeZodErrorFa(
  error: { issues?: ZodIssueLike[] },
  labels: FaFieldLabels = {},
): string {
  const first = error.issues?.[0];
  if (!first) return "مقادیر نامعتبر است.";
  const key = String(first.path?.[0] ?? "");
  const fa = labels[key] ?? FIELD_FALLBACK_FA;
  return describeIssue(first, fa);
}
