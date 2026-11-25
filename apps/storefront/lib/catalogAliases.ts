/**
 * Canonical slug and SKU alias helpers shared across storefront data loaders
 * and client cart actions so hardcoded boutique/editorial items resolve to
 * live PostgreSQL catalog records.
 */

const SLUG_ALIASES: Record<string, string> = {
  "ethereal-barrier-cream": "ethereal-barrier-moisturizer",
  "ethereal-fluid-sunscreen-spf50": "ethereal-sunscreen-spf50",
  "ethereal-anthelios-sunscreen": "ethereal-sunscreen-spf50",
};

const SKU_AND_ID_ALIASES: Record<string, string> = {
  "DMV-SUN-50F": "DMV-SUN-50",
  cl_sample_v_1: "DMV-CLN-150",
  cl_sample_v_2: "DMV-CLN-200",
  cl_sample_v_3: "DMV-SRM-30C",
  cl_sample_v_4: "DMV-SRM-30H",
  "p-1": "DMV-CLN-150",
  "p-2": "DMV-SRM-30H",
  "p-3": "DMV-MST-50",
  "p-4": "DMV-SUN-50",
  "p-5": "DMV-SUN-50",
  "p-6": "DMV-SRM-30C",
  "p-7": "DMV-MST-G50",
  "p-8": "DMV-CLN-200",
  "p-9": "DMV-SRM-30N",
  "p-10": "DMV-SUN-50",
};

export function resolveCanonicalSlug(slug: string): string {
  return SLUG_ALIASES[slug] ?? slug;
}

export function resolveCanonicalLookupKey(key: string): string {
  if (key in SKU_AND_ID_ALIASES) return SKU_AND_ID_ALIASES[key];
  if (key in SLUG_ALIASES) return SLUG_ALIASES[key];
  return key;
}

export function isCatalogLookupKey(key: string): boolean {
  return (
    key in SKU_AND_ID_ALIASES ||
    key in SLUG_ALIASES ||
    key.startsWith("DMV-") ||
    key.startsWith("ethereal-") ||
    /^p-\d+$/.test(key) ||
    key.startsWith("cl_sample_")
  );
}
