/**
 * Money & number formatting — single source of truth for the storefront.
 * Every price/number rendered in the UI must go through these helpers;
 * do not duplicate formatting logic elsewhere.
 */

const faNumberFormatter = new Intl.NumberFormat("fa-IR");

/** Converts ASCII digits in any string or number to Persian digits (۰-۹). */
export function formatFaDigits(value: string | number): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(value).replace(/[0-9]/g, (d) => persianDigits[parseInt(d, 10)] ?? d);
}

/** Formats an integer with Persian digits (fa-IR locale). */
export function formatFaNumber(value: number): string {
  return faNumberFormatter.format(value);
}

export interface PriceParts {
  /** Persian-digit amount, already converted for display. */
  amount: string;
  /** Unit shown after the amount. */
  unit: string;
}

/**
 * Splits a price given in minor units (rials) into its display amount and unit.
 * IRR is shown in toman (1 toman = 10 rials); any other currency code is shown as-is.
 * Use this (not formatFaNumber) wherever the unit has its own markup.
 */
export function formatPriceParts(priceMinor: number, currency = "IRR"): PriceParts {
  if (currency === "IRR") {
    return { amount: faNumberFormatter.format(Math.round(priceMinor / 10)), unit: "تومان" };
  }
  return { amount: faNumberFormatter.format(priceMinor), unit: currency };
}

/**
 * Formats a price given in minor units (rials) as clean Persian Toman.
 */
export function formatPrice(priceMinor: number, currency = "IRR"): string {
  const { amount, unit } = formatPriceParts(priceMinor, currency);
  return `${amount} ${unit}`;
}

/** Convenience helper defaulting currency to IRR. */
export function formatPriceMinor(priceMinor: number, currency = "IRR"): string {
  return formatPrice(priceMinor, currency);
}

