"use client";

export interface WishlistItem {
  sku: string;
  slug: string;
  name: string;
  image?: string;
  priceMinor?: number;
  categoryName?: string;
  addedAt: string;
}

export interface CustomerSkinProfile {
  skinType: "normal" | "dry" | "oily" | "combination" | "sensitive";
  primaryConcern: "hydration" | "barrier" | "brightening" | "blemish" | "antiaging";
  sensitivityNote: string;
  routineGoal: string;
  updatedAt: string;
}

export interface CustomerAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  addressLine: string;
  isDefault?: boolean;
}

const PHONE_KEY = "dermavia_customer_phone";
const WISHLIST_KEY = "dermalight_wishlist_v1";
const SKIN_PROFILE_KEY = "dermalight_skin_profile_v1";
const ADDRESSES_KEY = "dermalight_addresses_v1";

function safeParseJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSaveJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Non-fatal in private browsing
  }
}

export function getSavedCustomerPhone(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(PHONE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setSavedCustomerPhone(phone: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = phone.trim();
    if (trimmed) window.localStorage.setItem(PHONE_KEY, trimmed);
    else window.localStorage.removeItem(PHONE_KEY);
  } catch {
    // Non-fatal
  }
}

export function getWishlist(): WishlistItem[] {
  return safeParseJson<WishlistItem[]>(WISHLIST_KEY, []);
}

export function toggleWishlistItem(item: Omit<WishlistItem, "addedAt">): { items: WishlistItem[]; added: boolean } {
  const current = getWishlist();
  const exists = current.some((x) => x.sku === item.sku || x.slug === item.slug);
  const next = exists
    ? current.filter((x) => x.sku !== item.sku && x.slug !== item.slug)
    : [{ ...item, addedAt: new Date().toISOString() }, ...current];
  safeSaveJson(WISHLIST_KEY, next);
  return { items: next, added: !exists };
}

export function removeWishlistItem(skuOrSlug: string): WishlistItem[] {
  const next = getWishlist().filter((x) => x.sku !== skuOrSlug && x.slug !== skuOrSlug);
  safeSaveJson(WISHLIST_KEY, next);
  return next;
}

export function getSkinProfile(): CustomerSkinProfile | null {
  return safeParseJson<CustomerSkinProfile | null>(SKIN_PROFILE_KEY, null);
}

export function saveSkinProfile(profile: CustomerSkinProfile): void {
  safeSaveJson(SKIN_PROFILE_KEY, profile);
}

export function getSavedAddresses(): CustomerAddress[] {
  return safeParseJson<CustomerAddress[]>(ADDRESSES_KEY, []);
}

export function saveCustomerAddress(addr: Omit<CustomerAddress, "id"> & { id?: string }): CustomerAddress[] {
  const current = getSavedAddresses();
  const id = addr.id ?? `addr_${Date.now()}`;
  const entry: CustomerAddress = { ...addr, id };
  const cleaned = current.map((a) => (entry.isDefault ? { ...a, isDefault: false } : a));
  const idx = cleaned.findIndex((a) => a.id === id);
  const next = idx >= 0 ? cleaned.map((a, i) => (i === idx ? entry : a)) : [entry, ...cleaned];
  safeSaveJson(ADDRESSES_KEY, next);
  return next;
}

export function removeCustomerAddress(id: string): CustomerAddress[] {
  const next = getSavedAddresses().filter((a) => a.id !== id);
  safeSaveJson(ADDRESSES_KEY, next);
  return next;
}
