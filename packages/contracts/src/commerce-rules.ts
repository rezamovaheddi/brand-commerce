/**
 * Customer-facing commerce rules — ONE source for the API and the storefront.
 *
 * Every amount is an integer number of minor units in IRR (rials), exactly as stored.
 * Showing toman is a formatting concern only (the storefront divides by 10).
 *
 * The thresholds are the ones the storefront publishes to customers (FAQ, the
 * shipping page and the cart drawer: ۲٬۵۰۰٬۰۰۰ and ۴٬۵۰۰٬۰۰۰ تومان). They remain a
 * proposed configuration until commercial sign-off — if they change, change them
 * here and nowhere else.
 */
export const FREE_SHIPPING_THRESHOLD_MINOR = 25_000_000;
export const STANDARD_SHIPPING_MINOR = 550_000;
export const FREE_GIFT_THRESHOLD_MINOR = 45_000_000;

/** Shipping charged for an order whose payable amount after discount is `netMinor`. */
export function shippingMinorFor(netMinor: number): number {
  return netMinor >= FREE_SHIPPING_THRESHOLD_MINOR ? 0 : STANDARD_SHIPPING_MINOR;
}
