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

const PHONE_KEY = "dermalight_customer_phone";
const LEGACY_PHONE_KEY = "dermavia_customer_phone";
const WISHLIST_KEY = "dermalight_wishlist_v1";
const LEGACY_WISHLIST_KEYS = ["dermavia_wishlist_v1"];
const SKIN_PROFILE_KEY = "dermalight_skin_profile_v1";
const LEGACY_SKIN_PROFILE_KEYS = ["dermavia_skin_profile_v1"];
const ADDRESSES_KEY = "dermalight_addresses_v1";
const LEGACY_ADDRESSES_KEYS = ["dermavia_addresses_v1"];

function safeParseJson<T>(key: string, fallback: T, legacyKeys: string[] = []): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;

    for (const legacyKey of legacyKeys) {
      const legacyRaw = window.localStorage.getItem(legacyKey);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw) as T;
        window.localStorage.setItem(key, legacyRaw);
        window.localStorage.removeItem(legacyKey);
        return parsed;
      }
    }

    return fallback;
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
    const current = window.localStorage.getItem(PHONE_KEY);
    if (current) return current;

    const legacy = window.localStorage.getItem(LEGACY_PHONE_KEY);
    if (legacy) {
      window.localStorage.setItem(PHONE_KEY, legacy);
      window.localStorage.removeItem(LEGACY_PHONE_KEY);
      return legacy;
    }

    return "";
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
    window.localStorage.removeItem(LEGACY_PHONE_KEY);
  } catch {
    // Non-fatal
  }
}

export function getWishlist(): WishlistItem[] {
  return safeParseJson<WishlistItem[]>(WISHLIST_KEY, [], LEGACY_WISHLIST_KEYS);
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
  return safeParseJson<CustomerSkinProfile | null>(SKIN_PROFILE_KEY, null, LEGACY_SKIN_PROFILE_KEYS);
}

export function saveSkinProfile(profile: CustomerSkinProfile): void {
  safeSaveJson(SKIN_PROFILE_KEY, profile);
}

export function getSavedAddresses(): CustomerAddress[] {
  return safeParseJson<CustomerAddress[]>(ADDRESSES_KEY, [], LEGACY_ADDRESSES_KEYS);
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

export interface CustomerPrefsSnapshot {
  wishlist: WishlistItem[];
  addresses: CustomerAddress[];
  skinProfile: CustomerSkinProfile | null;
  updatedAt?: string;
}

export function getCustomerPrefsSnapshot(): CustomerPrefsSnapshot {
  return {
    wishlist: getWishlist(),
    addresses: getSavedAddresses(),
    skinProfile: getSkinProfile(),
  };
}

function applyServerPrefsToCache(data: CustomerPrefsSnapshot): CustomerPrefsSnapshot {
  const wishlist = Array.isArray(data.wishlist) ? data.wishlist : [];
  const addresses = Array.isArray(data.addresses) ? data.addresses : [];
  const skinProfile = data.skinProfile ?? null;

  safeSaveJson(WISHLIST_KEY, wishlist);
  safeSaveJson(ADDRESSES_KEY, addresses);
  if (skinProfile) {
    safeSaveJson(SKIN_PROFILE_KEY, skinProfile);
  } else if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SKIN_PROFILE_KEY);
    } catch {
      // Non-fatal
    }
  }

  return { wishlist, addresses, skinProfile, updatedAt: data.updatedAt };
}

export async function syncCustomerPrefsFromServer(token: string): Promise<CustomerPrefsSnapshot | null> {
  if (!token || typeof window === "undefined") return null;
  try {
    const res = await fetch("/backend/customer/auth/prefs", {
      method: "GET",
      headers: { "x-customer-token": token },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as CustomerPrefsSnapshot;
    return applyServerPrefsToCache(data);
  } catch {
    return null;
  }
}

export async function saveCustomerPrefsToServer(
  token: string,
  prefs?: Partial<CustomerPrefsSnapshot>,
): Promise<CustomerPrefsSnapshot | null> {
  if (!token || typeof window === "undefined") return null;
  const payload: CustomerPrefsSnapshot = {
    wishlist: prefs?.wishlist ?? getWishlist(),
    addresses: prefs?.addresses ?? getSavedAddresses(),
    skinProfile: prefs?.skinProfile !== undefined ? prefs.skinProfile : getSkinProfile(),
  };
  try {
    const res = await fetch("/backend/customer/auth/prefs", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-customer-token": token,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as CustomerPrefsSnapshot;
    return applyServerPrefsToCache(data);
  } catch {
    return null;
  }
}
