"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import type { Product as ApiProduct } from "@bc/contracts";
import CatalogHeaderBar from "./CatalogHeaderBar";
import CatalogSidebar from "./CatalogSidebar";
import CatalogProductCard from "./CatalogProductCard";
import CatalogPagination from "./CatalogPagination";
import QuickViewModal, { type QuickViewProduct } from "../QuickViewModal";
import {
  CATALOG_CATEGORIES,
  SKIN_TYPES,
  SPECIAL_FEATURES,
  type CatalogProduct,
} from "../../lib/catalogData";
import { formatFaNumber } from "../../lib/format";

interface CatalogViewProps {
  initialCategory?: string;
  initialQuery?: string;
}

const ITEMS_PER_PAGE = 6;
const DEFAULT_MAX_PRICE = 50000000;

const PRODUCT_CLINICAL_META: Record<
  string,
  { description: string; activeIngredients: string[]; phLevel: string; volume: string }
> = {
  "p-1": {
    description:
      "محلول میسلار ملایم برای پاکسازی آلودگی‌ها و آرایش بدون نیاز به آبکشی، با حفظ کامل تعادل هیدرولیپیدیک و آرام‌بخشی پوست حساس.",
    activeIngredients: ["کمپلکس میسلار غیرتحریک‌کننده", "عصاره خیار تسکین‌دهنده", "فاقد الکل و عطر"],
    phLevel: "۵.۵",
    volume: "۲۵۰ میلی‌لیتر",
  },
  "p-2": {
    description:
      "فرمولاسیون بالینی برای کنترل ترشح سبوم، کاهش ظاهر منافذ باز و تقویت سد دفاعی اپیدرم در پوست‌های مستعد جوش و برق افتادن.",
    activeIngredients: ["نیاسینامید ۱۰٪", "زینک PCA ۱٪", "پنتنول"],
    phLevel: "۵.۵ – ۶.۰",
    volume: "۳۰ میلی‌لیتر",
  },
  "p-3": {
    description:
      "لوسیون شب سبک و غیرکومدون‌زا با فناوری رهایش تدریجی MVE برای بازسازی سد لیپیدی پوست و آبرسانی پیوسته تا ۲۴ ساعت.",
    activeIngredients: ["۳ سرامید ضروری (۱، ۳ و ۶-II)", "نیاسینامید", "هیالورونیک اسید"],
    phLevel: "۵.۵",
    volume: "۸۹ میلی‌لیتر",
  },
  "p-4": {
    description:
      "ضد آفتاب فلوئید بر پایه آب با جذب فوق‌سریع و محافظت طیف وسیع UVA/UVB بدون ایجاد سنگینی، چربی یا رد سفیدی.",
    activeIngredients: ["فیلترهای پایدار UV", "هیالورونیک اسید", "ویتامین E آنتی‌اکسیدان"],
    phLevel: "۶.۰",
    volume: "۵۰ میلی‌لیتر",
  },
  "p-5": {
    description:
      "فلوئید نامرئی تخصصی با فیلتر پیشرفته Mexoryl 400 برای محافظت در برابر اشعه فرابنفش بلندموج و پیشگیری از لک و پیری نوری.",
    activeIngredients: ["Mexoryl 400", "آب چشمه حرارتی لاروش پوزی", "فیلترهای آنتی‌اکسیدان"],
    phLevel: "۵.۸",
    volume: "۵۰ میلی‌لیتر",
  },
  "p-6": {
    description:
      "سرم روشن‌کننده و آنتی‌اکسیدان پایدار درمالایت برای افزایش شفافیت، یکنواختی تناژ پوست و کمک به تحریک کلاژن‌سازی طبیعی.",
    activeIngredients: ["ویتامین C پایدار ۱۵٪", "فرولیک اسید", "ویتامین E"],
    phLevel: "۳.۵",
    volume: "۳۰ میلی‌لیتر",
  },
  "p-7": {
    description:
      "لوسیون بدن ترمیم‌کننده ویژه پوست‌های خشک و زبر، غنی‌شده با اوره ۵٪ و سرامیدهای بیومیمتیک برای رفع پوسته‌ریزی و خشکی مزمن.",
    activeIngredients: ["اوره ۵٪", "سرامیدهای ۳گانه", "نیاسینامید و گلیسیرین"],
    phLevel: "۵.۵",
    volume: "۲۰۰ میلی‌لیتر",
  },
  "p-8": {
    description:
      "بالم مغذی و ضدخارش بدن برای بازسازی میکروبیوم پوست‌های بسیار خشک و حساس، با اثر تسکین فوری و کاهش تکرار خشکی.",
    activeIngredients: ["کمپلکس Aqua Posae Filiformis", "شی باتر ۲۰٪", "نیاسینامید"],
    phLevel: "۵.۵",
    volume: "۲۰۰ میلی‌لیتر",
  },
  "p-9": {
    description:
      "سرم لایه‌بردار ملایم و کنترل‌کننده با ترکیب متعادل اسیدهای میوه و سالیسیلیک اسید برای پاکسازی منافذ و هموارسازی بافت پوست.",
    activeIngredients: ["AHA ملایم (گلیکولیک و لاکتیک)", "BHA (سالیسیلیک اسید ۲٪)", "بیزابولول آرام‌بخش"],
    phLevel: "۳.۸",
    volume: "۳۰ میلی‌لیتر",
  },
  "p-10": {
    description:
      "ضد آفتاب فلوئید مات‌کننده درمالایت با فناوری کنترل چربی، محافظت SPF50 طیف وسیع و بافت ابریشمی مناسب پوست‌های مختلط و چرب.",
    activeIngredients: ["فیلترهای UVA/UVB بدون چربی", "نیاسینامید ۲٪", "پودرهای میکرو مات‌کننده"],
    phLevel: "۵.۸",
    volume: "۵۰ میلی‌لیتر",
  },
};

function mapCatalogProductToQuickView(p: CatalogProduct): QuickViewProduct {
  const categoryName =
    CATALOG_CATEGORIES.find((c) => c.id === p.category)?.nameFa ?? p.category;
  const targetSkin =
    p.skinTypes
      .map((st) => SKIN_TYPES.find((item) => item.id === st)?.nameFa ?? st)
      .join("، ") || "انواع پوست";
  const featureNames = p.specialFeatures
    .map((f) => SPECIAL_FEATURES.find((sf) => sf.id === f)?.nameFa ?? f)
    .filter(Boolean);
  const meta = PRODUCT_CLINICAL_META[p.id];

  return {
    id: p.id,
    slug: p.slug,
    sku: p.id,
    title: p.title,
    brand: p.brand,
    image: p.image,
    priceMinor: p.price,
    originalPriceMinor: p.oldPrice,
    categoryName,
    description:
      meta?.description ??
      `فرمولاسیون بالینی ${p.brand} در دسته ${categoryName} برای مراقبت روزانه و تقویت سد دفاعی پوست.`,
    activeIngredients:
      meta?.activeIngredients ??
      (featureNames.length > 0 ? featureNames : ["ترکیبات بالینی استاندارد"]),
    targetSkin,
    phLevel: meta?.phLevel ?? "۵.۵",
    volume: meta?.volume ?? "استاندارد",
  };
}

export default function CatalogView({
  initialCategory,
  initialQuery = "",
}: CatalogViewProps) {
  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory || null
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedSkinTypes, setSelectedSkinTypes] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(DEFAULT_MAX_PRICE);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [activeSort, setActiveSort] = useState<string>("newest");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<QuickViewProduct | null>(null);
  const [liveProducts, setLiveProducts] = useState<CatalogProduct[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const r = await fetch("/backend/products?limit=50");
      if (!r.ok) {
        throw new Error(`HTTP ${r.status}`);
      }
      const data = await r.json();
      if (!data || !Array.isArray(data.items)) {
        throw new Error("Invalid catalog response");
      }
      const mapped: CatalogProduct[] = (data.items as ApiProduct[]).map((apiProd) => {
        const defVar = apiProd.variants.find((v) => v.isDefault) ?? apiProd.variants[0];
        // CUR-01 (docs/governance/PENDING_BUSINESS_DECISIONS.fa.md): display prices
        // stay in rial minor and render via the neutral "IRR" unit — same as
        // PDP/cart/checkout through lib/format.ts. No rial↔toman re-scaling in UI.
        const priceRial = defVar?.priceMinor ?? 0;
        const oldRial = apiProd.compareAtPriceMinor ?? undefined;
        return {
          id: defVar?.sku ?? apiProd.slug,
          slug: apiProd.slug,
          title: apiProd.nameFa,
          brand: apiProd.brand || "درمالایت",
          brandKey: "dermalight",
          category: apiProd.category?.slug ?? "serums",
          price: priceRial,
          oldPrice: oldRial,
          currency: "IRR",
          popularity: 95,
          isNew: apiProd.isNew ?? false,
          ...(apiProd.badgeFa
            ? { badge: { type: "new" as const, text: apiProd.badgeFa } }
            : {}),
          skinTypes: ["all"],
          specialFeatures: ["clinical"],
          image: apiProd.imageUrl || "/images/v6/product-serum.png",
          hasShare: true,
        };
      });
      setLiveProducts(mapped);
    } catch {
      setLiveProducts([]);
      setError("امکان دریافت لیست محصولات وجود ندارد. لطفاً دوباره تلاش کنید.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const hasActiveFilters =
    selectedCategory !== null ||
    selectedBrands.length > 0 ||
    selectedSkinTypes.length > 0 ||
    selectedFeatures.length > 0 ||
    maxPrice < DEFAULT_MAX_PRICE ||
    searchQuery.trim().length > 0;

  // Toggle helpers
  const handleBrandToggle = (brandId: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandId) ? prev.filter((b) => b !== brandId) : [...prev, brandId]
    );
    setCurrentPage(1);
  };

  const handleSkinTypeToggle = (stId: string) => {
    setSelectedSkinTypes((prev) =>
      prev.includes(stId) ? prev.filter((s) => s !== stId) : [...prev, stId]
    );
    setCurrentPage(1);
  };

  const handleFeatureToggle = (featId: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(featId) ? prev.filter((f) => f !== featId) : [...prev, featId]
    );
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSelectedCategory(null);
    setSelectedBrands([]);
    setSelectedSkinTypes([]);
    setMaxPrice(DEFAULT_MAX_PRICE);
    setSelectedFeatures([]);
    setSearchQuery("");
    setCurrentPage(1);
  };

  // Determine Category Display Title
  const activeCategoryObj = CATALOG_CATEGORIES.find((c) => c.id === selectedCategory);
  const title = activeCategoryObj ? activeCategoryObj.nameFa : "مراقبت پوست";

  // Filtered & Sorted Products (DB-live only, no static fixture fallback)
  const sourceProducts = liveProducts;
  const filteredProducts = useMemo(() => {
    return sourceProducts.filter((product) => {
      // Category filter
      if (selectedCategory && product.category !== selectedCategory) {
        return false;
      }
      // Brand filter (OR within brands if selected)
      if (selectedBrands.length > 0 && !selectedBrands.includes(product.brandKey)) {
        return false;
      }
      // Skin type filter (product has at least one matching selected skin type)
      if (
        selectedSkinTypes.length > 0 &&
        !selectedSkinTypes.some((st) => (product.skinTypes as readonly string[]).includes(st))
      ) {
        return false;
      }
      // Price filter
      if (product.price > maxPrice) {
        return false;
      }
      // Special features filter (AND condition)
      if (
        selectedFeatures.length > 0 &&
        !selectedFeatures.every((feat) => (product.specialFeatures as readonly string[]).includes(feat))
      ) {
        return false;
      }
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = product.title.toLowerCase().includes(q);
        const matchBrand = product.brand.toLowerCase().includes(q);
        if (!matchTitle && !matchBrand) return false;
      }
      return true;
    }).sort((a, b) => {
      if (activeSort === "cheapest") return a.price - b.price;
      if (activeSort === "expensive") return b.price - a.price;
      if (activeSort === "popular") return b.popularity - a.popularity;
      // "newest" default
      return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    });
  }, [
    sourceProducts,
    selectedCategory,
    selectedBrands,
    selectedSkinTypes,
    maxPrice,
    selectedFeatures,
    searchQuery,
    activeSort,
  ]);

  const displayItems = filteredProducts;
  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  // Paginated chunk
  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return displayItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [displayItems, safeCurrentPage]);

  return (
    <div className="dv-catalog-root">
      <div className="dv-catalog-container">
        {/* Breadcrumb Navigation */}
        <nav className="dv-catalog-breadcrumb" aria-label="مسیر راهنما">
          <Link href="/">خانه</Link>
          <span className="separator" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </span>
          <span className="current">{title}</span>
        </nav>

        {/* Editorial Warm Hero & Guided Skin-Concern Discovery */}
        <section className="dv-catalog-editorial-hero" aria-label="راهنمای انتخاب محصول">
          <div className="dv-editorial-hero-content">
            <span className="dv-editorial-eyebrow">مجموعه درموکازمتیک درمالایت</span>
            <h1 className="dv-editorial-title">روتین علمی و ملایم، متناسب با نیاز پوست شما</h1>
            <p className="dv-editorial-subtitle">
              انتخاب‌شده توسط داروسازان و متخصصان پوست؛ با اصالت تضمین‌شده، فرمولاسیون ایمن و ارسال سریع.
            </p>
            <div className="dv-editorial-pills" role="group" aria-label="انتخاب سریع بر اساس نیاز پوست">
              {[
                { id: "all", label: "همه محصولات", cat: "all", q: "" },
                { id: "sunscreen", label: "ضدآفتاب نامرئی", cat: "sunscreen", q: "" },
                { id: "moisturizer", label: "آبرسانی و سد دفاعی", cat: "moisturizer", q: "" },
                { id: "serum", label: "سرم‌های درمانی و روشن‌کننده", cat: "serum", q: "" },
                { id: "cleanser", label: "پاک‌کننده ملایم", cat: "cleanser", q: "" },
              ].map((pill) => {
                const isActive = selectedCategory === pill.cat && !searchQuery;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(pill.cat);
                      setSearchQuery(pill.q);
                      setCurrentPage(1);
                    }}
                    className={`dv-editorial-pill ${isActive ? "is-active" : ""}`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="dv-editorial-trust-row">
            <span>✓ اصالت ۱۰۰٪ تضمین‌شده</span>
            <span>✓ مشاوره رایگان روتین پوستی</span>
            <span>✓ ارسال اکسپرس و بسته‌بندی ایمن</span>
          </div>
        </section>

        {/* 2-Column Main Section: In RTL, Column 1 is on the RIGHT and Column 2 is on the LEFT */}
        <div className="dv-catalog-main-layout">
          {/* Column 1 (Right in RTL): Sidebar Filters Column */}
          <div className="dv-sidebar-desktop-col">
            <CatalogSidebar
              selectedCategory={selectedCategory}
              onCategoryChange={(cat) => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              selectedBrands={selectedBrands}
              onBrandToggle={handleBrandToggle}
              selectedSkinTypes={selectedSkinTypes}
              onSkinTypeToggle={handleSkinTypeToggle}
              maxPrice={maxPrice}
              onMaxPriceChange={(price) => {
                setMaxPrice(price);
                setCurrentPage(1);
              }}
              selectedFeatures={selectedFeatures}
              onFeatureToggle={handleFeatureToggle}
              onResetFilters={handleResetFilters}
            />
          </div>

          {/* Column 2 (Left in RTL): Products Column */}
          <div style={{ minWidth: 0 }}>
            {/* Header Bar with Title, Search, Reset & Sort Tabs */}
            <CatalogHeaderBar
              title={title}
              totalCount={totalCount}
              activeSort={activeSort}
              onSortChange={(sort) => {
                setActiveSort(sort);
                setCurrentPage(1);
              }}
              onOpenMobileFilters={() => setIsMobileDrawerOpen(true)}
              searchQuery={searchQuery}
              onSearchChange={(q) => {
                setSearchQuery(q);
                setCurrentPage(1);
              }}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={handleResetFilters}
            />

            {isLoading ? (
              <div
                style={{
                  background: "var(--dv-paper, #FFFFFF)",
                  borderRadius: 24,
                  padding: "60px 24px",
                  textAlign: "center",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                }}
                role="status"
                aria-live="polite"
              >
                <p style={{ fontSize: "1.05rem", color: "var(--dv-muted, #705649)" }}>
                  در حال بارگذاری محصولات...
                </p>
              </div>
            ) : error ? (
              <div
                style={{
                  background: "var(--dv-paper, #FFFFFF)",
                  borderRadius: 24,
                  padding: "60px 24px",
                  textAlign: "center",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                }}
                role="alert"
              >
                <p style={{ fontSize: "1.05rem", color: "var(--dv-muted, #705649)", marginBottom: 16 }}>
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => void fetchProducts()}
                  className="dv-sort-btn is-active"
                  style={{ display: "inline-block" }}
                >
                  تلاش مجدد
                </button>
              </div>
            ) : displayItems.length === 0 ? (
              <div
                style={{
                  background: "var(--dv-paper, #FFFFFF)",
                  borderRadius: 24,
                  padding: "60px 24px",
                  textAlign: "center",
                  border: "1px solid var(--dv-sand, #E8E2DC)",
                }}
              >
                <p style={{ fontSize: "1.1rem", color: "var(--dv-muted, #705649)", marginBottom: hasActiveFilters ? 16 : 0 }}>
                  {hasActiveFilters
                    ? "محصولی با فیلترهای انتخابی یافت نشد."
                    : "در حال حاضر محصولی برای نمایش وجود ندارد."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="dv-sort-btn is-active"
                    style={{ display: "inline-block" }}
                  >
                    مشاهده همه محصولات
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="dv-catalog-grid">
                  {paginatedProducts.map((product, idx) => (
                    <CatalogProductCard
                      key={`${product.id}-${idx}`}
                      product={{ ...product, hasShare: product.hasShare ?? true }}
                      onQuickView={(clickedProduct) =>
                        setQuickViewProduct(mapCatalogProductToQuickView(clickedProduct))
                      }
                    />
                  ))}
                </div>

                {/* Pagination */}
                <CatalogPagination
                  currentPage={safeCurrentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 120, behavior: "smooth" });
                    }
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Slide-over Modal / Drawer */}
      {isMobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="dv-drawer-overlay"
          onClick={() => setIsMobileDrawerOpen(false)}
        >
          <div
            className="dv-drawer-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dv-drawer-header">
              <h2 className="dv-drawer-title">
                فیلترهای پیشرفته
              </h2>
              <button
                type="button"
                className="dv-drawer-close-btn"
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-label="بستن پنجره فیلترها"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <CatalogSidebar
              selectedCategory={selectedCategory}
              onCategoryChange={(cat) => {
                setSelectedCategory(cat);
                setCurrentPage(1);
              }}
              selectedBrands={selectedBrands}
              onBrandToggle={handleBrandToggle}
              selectedSkinTypes={selectedSkinTypes}
              onSkinTypeToggle={handleSkinTypeToggle}
              maxPrice={maxPrice}
              onMaxPriceChange={(price) => {
                setMaxPrice(price);
                setCurrentPage(1);
              }}
              selectedFeatures={selectedFeatures}
              onFeatureToggle={handleFeatureToggle}
              onResetFilters={handleResetFilters}
            />

            <button
              type="button"
              className="dv-drawer-apply-btn"
              onClick={() => setIsMobileDrawerOpen(false)}
            >
              مشاهده محصولات ({formatFaNumber(filteredProducts.length)})
            </button>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={quickViewProduct !== null}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
