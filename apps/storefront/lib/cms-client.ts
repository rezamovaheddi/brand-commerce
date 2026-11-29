"use client";

import { getAdminHeaders } from "./erp-client";

const BASE = "/backend";

export interface CmsMenuItemDto {
  id: string;
  location: "HEADER" | "FOOTER_SHOP" | "FOOTER_COMPANY" | "FOOTER_PANEL";
  labelFa: string;
  href: string;
  badgeFa?: string | null;
  sortOrder: number;
  isActive: boolean;
  openInNewTab: boolean;
}

export interface CmsFaqDto {
  id: string;
  category: string;
  questionFa: string;
  answerFa: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CmsArticleDto {
  id: string;
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  excerptFa: string;
  bodyMd: string;
  category: string;
  tagsJson?: string[] | null;
  coverImageUrl?: string | null;
  readTimeMin: number;
  authorName: string;
  relatedSkusJson?: string[] | null;
  status: "DRAFT" | "IN_REVIEW" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  focusKeyword?: string | null;
  seoScore: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isFeatured: boolean;
  publishedAt?: string | null;
  updatedAt: string;
  revisions?: Array<{ id: string; revisionNo: number; titleFa: string; bodyMd: string; note?: string | null; createdBy?: string | null; createdAt: string }>;
}

export interface CmsSectionDto {
  id: string;
  type: "hero_banner" | "feature_grid" | "rich_text" | "clinical_evidence" | "product_showcase" | "faq_accordion" | "cta_banner";
  titleFa: string;
  subtitleFa?: string;
  bodyFa?: string;
  badgeFa?: string;
  ctaLabelFa?: string;
  ctaHref?: string;
  skus?: string[];
  items?: Array<{ title: string; description?: string; badge?: string }>;
}

export interface CmsPageDto {
  id: string;
  slug: string;
  titleFa: string;
  titleEn?: string | null;
  summaryFa?: string | null;
  status: "DRAFT" | "IN_REVIEW" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  sectionsJson: CmsSectionDto[];
  seoJson?: Record<string, unknown> | null;
  focusKeyword?: string | null;
  seoScore: number;
  publishedAt?: string | null;
  updatedAt: string;
  revisions?: Array<{ id: string; revisionNo: number; titleFa: string; note?: string | null; createdBy?: string | null; createdAt: string }>;
}

export interface ClinicalClaimDto {
  id: string;
  productId?: string | null;
  productSku?: string | null;
  batchCode: string;
  claimStatementFa: string;
  claimStatementEn?: string | null;
  evidenceRef: string;
  status: "DRAFT" | "UNDER_REVIEW" | "APPROVED" | "PUBLISHED" | "EXPIRED" | "RECALLED";
  reviewerNote?: string | null;
  expiresAt?: string | null;
  publishedAt?: string | null;
  updatedAt: string;
}

export interface SiteBlockDto {
  id: string;
  key: string;
  titleFa: string;
  group: string;
  dataJson: Record<string, unknown>;
  isPublished: boolean;
  version: number;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface MediaAssetDto {
  id: string;
  filename: string;
  titleFa: string;
  altFa: string;
  folder: string;
  mime: string;
  sizeBytes: number;
  url?: string | null;
  resolvedUrl: string;
  createdAt: string;
}

export interface CmsBootstrapPayload {
  blocks: Record<string, Record<string, unknown>>;
  menus: {
    header: CmsMenuItemDto[];
    footerShop: CmsMenuItemDto[];
    footerCompany: CmsMenuItemDto[];
    footerPanel: CmsMenuItemDto[];
  };
  faqs: CmsFaqDto[];
  articles: CmsArticleDto[];
  claims: ClinicalClaimDto[];
}

export interface SeoAuditResultDto {
  score: number;
  grade: "A" | "B" | "C" | "D";
  wordCount: number;
  keywordCount: number;
  keywordDensityPct: number;
  checks: Array<{ key: string; passed: boolean; points: number; maxPoints: number; tipFa: string }>;
}

async function cmsJson<T>(path: string, init?: RequestInit, useAdmin = false): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(useAdmin ? getAdminHeaders() : {}),
  };
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...(init?.headers ?? {}) } });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = data?.message
      ? Array.isArray(data.message)
        ? data.message.join(" — ")
        : String(data.message)
      : `خطا (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

// Public CMS
export const fetchCmsBootstrap = () => cmsJson<CmsBootstrapPayload>("/cms/bootstrap");
export const fetchPublicArticles = (category?: string) =>
  cmsJson<{ items: CmsArticleDto[] }>(`/cms/articles${category ? `?category=${encodeURIComponent(category)}` : ""}`);
export const fetchPublicArticle = (slug: string) => cmsJson<CmsArticleDto>(`/cms/articles/${encodeURIComponent(slug)}`);
export const fetchPublicPage = (slug: string) => cmsJson<CmsPageDto>(`/cms/pages/${encodeURIComponent(slug)}`);
export const fetchPublicFaqs = (category?: string) =>
  cmsJson<{ items: CmsFaqDto[] }>(`/cms/faqs${category ? `?category=${encodeURIComponent(category)}` : ""}`);

// Admin CMS Studio
export const adminCmsListBlocks = () => cmsJson<{ items: SiteBlockDto[] }>("/admin/cms/blocks", undefined, true);
export const adminCmsUpsertBlock = (body: { key: string; titleFa: string; group: string; dataJson: Record<string, unknown>; isPublished: boolean }) =>
  cmsJson<SiteBlockDto>("/admin/cms/blocks", { method: "POST", body: JSON.stringify(body) }, true);

export const adminCmsListPages = () => cmsJson<{ items: CmsPageDto[] }>("/admin/cms/pages", undefined, true);
export const adminCmsGetPage = (slug: string) => cmsJson<CmsPageDto>(`/admin/cms/pages/${encodeURIComponent(slug)}`, undefined, true);
export const adminCmsUpsertPage = (body: Record<string, unknown>) =>
  cmsJson<{ page: CmsPageDto; seo: SeoAuditResultDto }>("/admin/cms/pages", { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsRestorePage = (pageId: string, revisionNo: number) =>
  cmsJson<CmsPageDto>(`/admin/cms/pages/${encodeURIComponent(pageId)}/restore/${revisionNo}`, { method: "POST" }, true);

export const adminCmsListArticles = () => cmsJson<{ items: CmsArticleDto[] }>("/admin/cms/articles", undefined, true);
export const adminCmsGetArticle = (slug: string) => cmsJson<CmsArticleDto>(`/admin/cms/articles/${encodeURIComponent(slug)}`, undefined, true);
export const adminCmsUpsertArticle = (body: Record<string, unknown>) =>
  cmsJson<{ article: CmsArticleDto; seo: SeoAuditResultDto }>("/admin/cms/articles", { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsRestoreArticle = (articleId: string, revisionNo: number) =>
  cmsJson<CmsArticleDto>(`/admin/cms/articles/${encodeURIComponent(articleId)}/restore/${revisionNo}`, { method: "POST" }, true);
export const adminCmsDeleteArticle = (id: string) =>
  cmsJson<{ deleted: boolean }>(`/admin/cms/articles/${encodeURIComponent(id)}`, { method: "DELETE" }, true);

export const adminCmsListMenus = () => cmsJson<{ items: CmsMenuItemDto[] }>("/admin/cms/menus", undefined, true);
export const adminCmsUpsertMenu = (body: Record<string, unknown>, id?: string) =>
  cmsJson<CmsMenuItemDto>(`/admin/cms/menus${id ? `?id=${encodeURIComponent(id)}` : ""}`, { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsDeleteMenu = (id: string) =>
  cmsJson<{ deleted: boolean }>(`/admin/cms/menus/${encodeURIComponent(id)}`, { method: "DELETE" }, true);

export const adminCmsListFaqs = () => cmsJson<{ items: CmsFaqDto[] }>("/admin/cms/faqs", undefined, true);
export const adminCmsUpsertFaq = (body: Record<string, unknown>, id?: string) =>
  cmsJson<CmsFaqDto>(`/admin/cms/faqs${id ? `?id=${encodeURIComponent(id)}` : ""}`, { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsDeleteFaq = (id: string) =>
  cmsJson<{ deleted: boolean }>(`/admin/cms/faqs/${encodeURIComponent(id)}`, { method: "DELETE" }, true);

export const adminCmsListClaims = () => cmsJson<{ items: ClinicalClaimDto[] }>("/admin/cms/claims", undefined, true);
export const adminCmsUpsertClaim = (body: Record<string, unknown>, id?: string) =>
  cmsJson<ClinicalClaimDto>(`/admin/cms/claims${id ? `?id=${encodeURIComponent(id)}` : ""}`, { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsTransitionClaim = (id: string, status: ClinicalClaimDto["status"], reviewerNote?: string) =>
  cmsJson<ClinicalClaimDto>(
    `/admin/cms/claims/${encodeURIComponent(id)}/transition`,
    { method: "POST", body: JSON.stringify({ status, reviewerNote }) },
    true,
  );

export const adminCmsListMedia = () => cmsJson<{ items: MediaAssetDto[] }>("/admin/cms/media", undefined, true);
export const adminCmsUploadMedia = (body: Record<string, unknown>) =>
  cmsJson<MediaAssetDto>("/admin/cms/media", { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsDeleteMedia = (id: string) =>
  cmsJson<{ deleted: boolean }>(`/admin/cms/media/${encodeURIComponent(id)}`, { method: "DELETE" }, true);

export const adminCmsScoreSeo = (body: Record<string, unknown>) =>
  cmsJson<SeoAuditResultDto>("/admin/cms/seo/score", { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsAutoLink = (bodyMd: string) =>
  cmsJson<{ bodyMd: string; insertedCount: number }>("/admin/cms/seo/autolink", { method: "POST", body: JSON.stringify({ bodyMd }) }, true);

export const adminCmsListRedirects = () => cmsJson<{ items: Array<{ id: string; sourcePath: string; targetPath: string; statusCode: number; isActive: boolean }> }>("/admin/cms/redirects", undefined, true);
export const adminCmsUpsertRedirect = (body: Record<string, unknown>) =>
  cmsJson<unknown>("/admin/cms/redirects", { method: "POST", body: JSON.stringify(body) }, true);
export const adminCmsDeleteRedirect = (id: string) =>
  cmsJson<unknown>(`/admin/cms/redirects/${encodeURIComponent(id)}`, { method: "DELETE" }, true);

export const adminCmsPublishScheduled = () =>
  cmsJson<{ promotedPages: number; promotedArticles: number; checkedAt: string }>(
    "/admin/cms/publish-scheduled",
    { method: "POST" },
    true,
  );

export const adminCmsExportSnapshot = () =>
  cmsJson<{ exportedAt: string; schemaVersion: string; counts: Record<string, number>; data: unknown }>(
    "/admin/cms/export",
    undefined,
    true,
  );
