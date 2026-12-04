export interface CatalogProduct {
  id: string;
  slug: string;
  title: string;
  brand: string;
  brandKey: string;
  category: string;
  skinTypes: readonly string[];
  specialFeatures: readonly string[];
  /** Price in IRR minor units (rials), exactly like the API's priceMinor. Render via lib/format.ts. */
  price: number;
  oldPrice?: number;
  currency: string;
  image: string;
  popularity: number;
  isNew?: boolean;
  badge?: {
    type: "new" | "discount";
    text: string;
  };
  hasShare?: boolean;
}

export interface CatalogCategory {
  id: string;
  nameFa: string;
  name: string;
  count: number;
}

export interface FilterItem {
  id: string;
  name: string;
  nameFa: string;
  count: number;
}

export interface SortOption {
  id: string;
  name: string;
  label: string;
}

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  { id: "cleansers", nameFa: "شوینده و پاک‌کننده", name: "شوینده و پاک‌کننده", count: 18 },
  { id: "serums", nameFa: "سرم‌های تخصصی", name: "سرم‌های تخصصی", count: 24 },
  { id: "moisturizers", nameFa: "کرم و مرطوب‌کننده", name: "کرم و مرطوب‌کننده", count: 15 },
  { id: "sunscreens", nameFa: "ضد آفتاب و محافظ", name: "ضد آفتاب و محافظ", count: 12 },
  { id: "body", nameFa: "مراقبت بدن", name: "مراقبت بدن", count: 8 },
];

export const CATALOG_BRANDS: FilterItem[] = [
  { id: "bioderma", name: "بایودرما (Bioderma)", nameFa: "بایودرما (Bioderma)", count: 12 },
  { id: "laroche", name: "لاروش پوزی (La Roche-Posay)", nameFa: "لاروش پوزی (La Roche-Posay)", count: 14 },
  { id: "cerave", name: "سراوه (CeraVe)", nameFa: "سراوه (CeraVe)", count: 9 },
  { id: "ordinary", name: "اوردینری (The Ordinary)", nameFa: "اوردینری (The Ordinary)", count: 16 },
  { id: "isdin", name: "ایزدین (ISDIN)", nameFa: "ایزدین (ISDIN)", count: 8 },
  { id: "dermalight", name: "درمالایت (Dermalight)", nameFa: "درمالایت (Dermalight)", count: 10 },
];

export const SKIN_TYPES: FilterItem[] = [
  { id: "oily", name: "چرب و مستعد آکنه", nameFa: "چرب و مستعد آکنه", count: 22 },
  { id: "dry", name: "خشک و دهیدراته", nameFa: "خشک و دهیدراته", count: 18 },
  { id: "sensitive", name: "حساس و مستعد قرمزی", nameFa: "حساس و مستعد قرمزی", count: 15 },
  { id: "combination", name: "مختلط و نرمال", nameFa: "مختلط و نرمال", count: 19 },
];

export const SPECIAL_FEATURES: FilterItem[] = [
  { id: "paraben_free", name: "فاقد پارابن و اسانس", nameFa: "فاقد پارابن و اسانس", count: 32 },
  { id: "non_comedogenic", name: "غیرکومدون‌زا (Non-comedogenic)", nameFa: "غیرکومدون‌زا", count: 28 },
  { id: "cruelty_free", name: "بدون تست حیوانی", nameFa: "بدون تست حیوانی", count: 26 },
  { id: "vegan", name: "فرمول ۱۰۰٪ وگان", nameFa: "فرمول ۱۰۰٪ وگان", count: 20 },
];

export const SORT_OPTIONS: SortOption[] = [
  { id: "newest", name: "جدیدترین‌ها", label: "جدیدترین‌ها" },
  { id: "popular", name: "محبوب‌ترین‌ها", label: "محبوب‌ترین‌ها" },
  { id: "cheapest", name: "ارزان‌ترین", label: "ارزان‌ترین" },
  { id: "expensive", name: "گران‌ترین", label: "گران‌ترین" },
];

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    id: "p-1",
    slug: "ethereal-gentle-cleanser",
    title: "میسلار واتر پاک‌کننده سنسی‌بیو H2O",
    brand: "بایودرما",
    brandKey: "bioderma",
    category: "cleansers",
    skinTypes: ["sensitive", "combination", "oily"],
    specialFeatures: ["paraben_free", "cruelty_free"],
    price: 1850000,
    oldPrice: 2150000,
    currency: "IRR",
    image: "/images/catalog/bioderma_sensibio.jpeg",
    popularity: 98,
    isNew: true,
    badge: { type: "discount", text: "۱۵٪ تخفیف" },
    hasShare: true,
  },
  {
    id: "p-2",
    slug: "ethereal-hyaluronic-serum",
    title: "سرم نیاسینامید ۱۰٪ + زینک ۱٪",
    brand: "اوردینری",
    brandKey: "ordinary",
    category: "serums",
    skinTypes: ["oily", "combination"],
    specialFeatures: ["paraben_free", "vegan", "non_comedogenic"],
    price: 1450000,
    currency: "IRR",
    image: "/images/catalog/ordinary_niacinamide.jpeg",
    popularity: 95,
    isNew: true,
    badge: { type: "new", text: "ویژه" },
    hasShare: true,
  },
  {
    id: "p-3",
    slug: "ethereal-barrier-cream",
    title: "لوسیون مرطوب‌کننده شب حاوی ۳ سرامید ضروری",
    brand: "سراوه",
    brandKey: "cerave",
    category: "moisturizers",
    skinTypes: ["dry", "combination", "sensitive"],
    specialFeatures: ["paraben_free", "non_comedogenic"],
    price: 2450000,
    oldPrice: 2800000,
    currency: "IRR",
    image: "/images/catalog/cerave_pm_lotion.jpeg",
    popularity: 91,
    badge: { type: "discount", text: "۱۲٪ تخفیف" },
    hasShare: true,
  },
  {
    id: "p-4",
    slug: "ethereal-fluid-sunscreen-spf50",
    title: "ضد آفتاب فیوژن واتر مجیک SPF50 فاقد چربی",
    brand: "ایزدین",
    brandKey: "isdin",
    category: "sunscreens",
    skinTypes: ["oily", "combination", "sensitive"],
    specialFeatures: ["non_comedogenic", "cruelty_free"],
    price: 3200000,
    currency: "IRR",
    image: "/images/catalog/isdin_fusion_water.jpeg",
    popularity: 96,
    hasShare: true,
  },
  {
    id: "p-5",
    slug: "ethereal-anthelios-sunscreen",
    title: "فلوئید نامرئی ضد آفتاب آنتلیوس UVMune 400",
    brand: "لاروش پوزی",
    brandKey: "laroche",
    category: "sunscreens",
    skinTypes: ["sensitive", "dry", "combination"],
    specialFeatures: ["paraben_free", "non_comedogenic"],
    price: 3650000,
    oldPrice: 3950000,
    currency: "IRR",
    image: "/images/catalog/laroche_anthelios.jpeg",
    popularity: 94,
    badge: { type: "discount", text: "۸٪ تخفیف" },
    hasShare: true,
  },
  {
    id: "p-6",
    slug: "ethereal-vitamin-c-serum",
    title: "سرم آنتی‌اکسیدان ویتامین C خالص درمالایت",
    brand: "درمالایت",
    brandKey: "dermalight",
    category: "serums",
    skinTypes: ["dry", "combination", "oily"],
    specialFeatures: ["paraben_free", "vegan", "cruelty_free"],
    price: 2850000,
    currency: "IRR",
    image: "/images/product_serum_b5.png",
    popularity: 99,
    isNew: true,
    badge: { type: "new", text: "جدید" },
    hasShare: true,
  },
  {
    id: "p-7",
    slug: "ethereal-barrier-cream",
    title: "لوسیون بدن ترمیم‌کننده سراماید و اوره ۵٪",
    brand: "سراوه",
    brandKey: "cerave",
    category: "body",
    skinTypes: ["dry", "sensitive"],
    specialFeatures: ["paraben_free", "non_comedogenic"],
    price: 2650000,
    oldPrice: 2950000,
    currency: "IRR",
    image: "/images/hero/item_jar.png",
    popularity: 92,
    isNew: true,
    badge: { type: "discount", text: "۱۰٪ تخفیف" },
    hasShare: true,
  },
  {
    id: "p-8",
    slug: "ethereal-gentle-cleanser",
    title: "بالم مرطوب‌کننده و ضدخشکی بدن لیپیکار AP+M",
    brand: "لاروش پوزی",
    brandKey: "laroche",
    category: "body",
    skinTypes: ["dry", "sensitive", "combination"],
    specialFeatures: ["paraben_free", "cruelty_free"],
    price: 3450000,
    currency: "IRR",
    image: "/images/product_cleanser.png",
    popularity: 93,
    hasShare: true,
  },
  {
    id: "p-9",
    slug: "ethereal-vitamin-c-serum",
    title: "سرم لایه‌بردار ملایم AHA/BHA درمالایت",
    brand: "درمالایت",
    brandKey: "dermalight",
    category: "serums",
    skinTypes: ["oily", "combination"],
    specialFeatures: ["paraben_free", "vegan", "non_comedogenic"],
    price: 2350000,
    oldPrice: 2690000,
    currency: "IRR",
    image: "/images/product_aha_bha.png",
    popularity: 97,
    isNew: true,
    badge: { type: "new", text: "جدید" },
    hasShare: true,
  },
  {
    id: "p-10",
    slug: "ethereal-fluid-sunscreen-spf50",
    title: "ضد آفتاب مات‌کننده کنترل چربی SPF50",
    brand: "درمالایت",
    brandKey: "dermalight",
    category: "sunscreens",
    skinTypes: ["oily", "combination", "sensitive"],
    specialFeatures: ["paraben_free", "non_comedogenic", "vegan", "cruelty_free"],
    price: 2150000,
    currency: "IRR",
    image: "/images/product_sunscreen.png",
    popularity: 95,
    hasShare: true,
  },
];
