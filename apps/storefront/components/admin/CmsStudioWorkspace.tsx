"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  adminCmsAutoLink,
  adminCmsDeleteArticle,
  adminCmsDeleteFaq,
  adminCmsDeleteMedia,
  adminCmsDeleteMenu,
  adminCmsDeleteRedirect,
  adminCmsExportSnapshot,
  adminCmsGetArticle,
  adminCmsGetPage,
  adminCmsListArticles,
  adminCmsListBlocks,
  adminCmsListClaims,
  adminCmsListFaqs,
  adminCmsListMedia,
  adminCmsListMenus,
  adminCmsListPages,
  adminCmsListRedirects,
  adminCmsPublishScheduled,
  adminCmsRestoreArticle,
  adminCmsRestorePage,
  adminCmsScoreSeo,
  adminCmsTransitionClaim,
  adminCmsUploadMedia,
  adminCmsUpsertArticle,
  adminCmsUpsertBlock,
  adminCmsUpsertClaim,
  adminCmsUpsertFaq,
  adminCmsUpsertMenu,
  adminCmsUpsertPage,
  adminCmsUpsertRedirect,
  type ClinicalClaimDto,
  type CmsArticleDto,
  type CmsFaqDto,
  type CmsMenuItemDto,
  type CmsPageDto,
  type CmsSectionDto,
  type MediaAssetDto,
  type SeoAuditResultDto,
  type SiteBlockDto,
} from "../../lib/cms-client";
import { clearStaffAuth, cmsDeleteClaim, cmsDeletePage, getStoredStaffActor, hasBackofficeSession } from "../../lib/erp-client";
import { useCms } from "../CmsContext";
import BackofficeAuthGate from "./BackofficeAuthGate";
import BackofficeWorkspaceShell, { type BackofficeNavGroup } from "./BackofficeWorkspaceShell";

type StudioTab = "pages" | "blocks" | "articles" | "claims" | "navigation" | "media";

const STATUS_BADGES: Record<string, { label: string; bg: string; color: string }> = {
  DRAFT: { label: "پیش‌نویس", bg: "#F2EEE9", color: "#594F53" },
  IN_REVIEW: { label: "در صف بازبینی", bg: "#FBF6EC", color: "#7A5C33" },
  UNDER_REVIEW: { label: "در حال ممیزی علمی", bg: "#FBF6EC", color: "#7A5C33" },
  APPROVED: { label: "تأییدشده", bg: "#F6EFF2", color: "#8A566C" },
  SCHEDULED: { label: "زمان‌بندی‌شده", bg: "#F6EFF2", color: "#8A566C" },
  PUBLISHED: { label: "منتشرشده در سایت", bg: "#EBF3EF", color: "#2B5E4B" },
  EXPIRED: { label: "منقضی", bg: "#F2EEE9", color: "#594F53" },
  RECALLED: { label: "فراخوان / مسدود", bg: "#FCEEEE", color: "#9E3B3B" },
  ARCHIVED: { label: "آرشیوشده", bg: "#E8E2DC", color: "#594F53" },
};

const cardStyle: React.CSSProperties = {
  background: "#FFFFFF",
  border: "1px solid var(--dv-sand, #E8E2DC)",
  borderRadius: 20,
  padding: "20px 22px",
  boxShadow: "0 10px 28px rgba(31, 26, 28, 0.05)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  minHeight: 44,
  padding: "8px 12px",
  borderRadius: 12,
  border: "1px solid #E8E2DC",
  background: "#FFFFFF",
  fontFamily: "inherit",
  fontSize: "0.88rem",
};

const btnPrimary: React.CSSProperties = {
  minHeight: 44,
  padding: "0 18px",
  borderRadius: 999,
  border: "none",
  background: "#5C2E42",
  color: "#FFFFFF",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.86rem",
};

const btnSecondary: React.CSSProperties = {
  minHeight: 44,
  padding: "0 16px",
  borderRadius: 999,
  border: "1px solid #E8E2DC",
  background: "#FFFFFF",
  color: "#3D1F2D",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: "0.85rem",
};

export default function CmsStudioWorkspace() {
  const searchParams = useSearchParams();
  const { reloadCms } = useCms();

  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<StudioTab>("pages");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  // Entities
  const [pages, setPages] = useState<CmsPageDto[]>([]);
  const [blocks, setBlocks] = useState<SiteBlockDto[]>([]);
  const [articles, setArticles] = useState<CmsArticleDto[]>([]);
  const [claims, setClaims] = useState<ClinicalClaimDto[]>([]);
  const [menus, setMenus] = useState<CmsMenuItemDto[]>([]);
  const [faqs, setFaqs] = useState<CmsFaqDto[]>([]);
  const [media, setMedia] = useState<MediaAssetDto[]>([]);
  const [redirects, setRedirects] = useState<Array<{ id: string; sourcePath: string; targetPath: string; statusCode: number; isActive: boolean }>>([]);

  // Page Builder Form
  const [pageSlug, setPageSlug] = useState("skincare-guide");
  const [pageTitleFa, setPageTitleFa] = useState("");
  const [pageSummaryFa, setPageSummaryFa] = useState("");
  const [pageStatus, setPageStatus] = useState<CmsPageDto["status"]>("PUBLISHED");
  const [pageScheduledAt, setPageScheduledAt] = useState("");
  const [pageKeyword, setPageKeyword] = useState("");
  const [pageSearch, setPageSearch] = useState("");
  const [pageSections, setPageSections] = useState<CmsSectionDto[]>([]);
  const [activePageDetail, setActivePageDetail] = useState<CmsPageDto | null>(null);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");

  // Article Studio Form + SEO
  const [artSlug, setArtSlug] = useState("");
  const [artTitle, setArtTitle] = useState("");
  const [artTitleEn, setArtTitleEn] = useState("");
  const [artExcerpt, setArtExcerpt] = useState("");
  const [artBody, setArtBody] = useState("");
  const [artCategory, setArtCategory] = useState("علم پوست");
  const [artAuthor, setArtAuthor] = useState("تحریریه علمی درمالایت");
  const [artSkus, setArtSkus] = useState("DMV-MST-50, DMV-SRM-30H");
  const [artCoverImageUrl, setArtCoverImageUrl] = useState("");
  const [artTags, setArtTags] = useState("");
  const [artReadTimeMin, setArtReadTimeMin] = useState("5");
  const [artMetaTitle, setArtMetaTitle] = useState("");
  const [artMetaDescription, setArtMetaDescription] = useState("");
  const [artIsFeatured, setArtIsFeatured] = useState(false);
  const [artKeyword, setArtKeyword] = useState("");
  const [artSearch, setArtSearch] = useState("");
  const [artStatus, setArtStatus] = useState<CmsArticleDto["status"]>("PUBLISHED");
  const [artScheduledAt, setArtScheduledAt] = useState("");
  const [activeArticleDetail, setActiveArticleDetail] = useState<CmsArticleDto | null>(null);
  const [seoAudit, setSeoAudit] = useState<SeoAuditResultDto | null>(null);

  // Site Block & Theme Studio
  const [selectedBlockKey, setSelectedBlockKey] = useState("site.announcement");
  const [blockTitleFa, setBlockTitleFa] = useState("");
  const [blockGroup, setBlockGroup] = useState("storefront");
  const [blockJsonText, setBlockJsonText] = useState("{}");
  const [themeVars, setThemeVars] = useState({
    canvasBg: "#F9F7F4",
    surfaceBg: "#F2EEE9",
    inkColor: "#3D1F2D",
    plumAction: "#5C2E42",
    plumHover: "#3D1F2D",
    goldAccent: "#C9A875",
  });

  // Claim Form
  const [editingClaimId, setEditingClaimId] = useState<string | null>(null);
  const [claimSku, setClaimSku] = useState("DMV-SRM-30H");
  const [claimBatch, setClaimBatch] = useState("LOT-DMV-26B");
  const [claimStatement, setClaimStatement] = useState("");
  const [claimEvidence, setClaimEvidence] = useState("");
  const [claimStatus, setClaimStatus] = useState<ClinicalClaimDto["status"]>("DRAFT");

  // Menu / FAQ / Redirect / Media Forms
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [menuLoc, setMenuLoc] = useState<CmsMenuItemDto["location"]>("HEADER");
  const [menuLabel, setMenuLabel] = useState("");
  const [menuHref, setMenuHref] = useState("/p/");
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqCat, setFaqCat] = useState("SUPPORT");
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");
  const [redirSrc, setRedirSrc] = useState("/old-guide");
  const [redirDst, setRedirDst] = useState("/magazine");
  const [mediaTitle, setMediaTitle] = useState("");
  const [mediaUrl, setMediaUrl] = useState("/images/v6/product-serum.png");

  const flash = useCallback((kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, bRes, aRes, cRes, mRes, fRes, medRes, rRes] = await Promise.all([
        adminCmsListPages(),
        adminCmsListBlocks(),
        adminCmsListArticles(),
        adminCmsListClaims(),
        adminCmsListMenus(),
        adminCmsListFaqs(),
        adminCmsListMedia(),
        adminCmsListRedirects(),
      ]);
      setPages(pRes.items);
      setBlocks(bRes.items);
      setArticles(aRes.items);
      setClaims(cRes.items);
      setMenus(mRes.items);
      setFaqs(fRes.items);
      setMedia(medRes.items);
      setRedirects(rRes.items);

      const themeBlk = bRes.items.find((b) => b.key === "site.theme");
      if (themeBlk?.dataJson) {
        const d = themeBlk.dataJson as Record<string, string>;
        setThemeVars((prev) => ({
          canvasBg: d.canvasBg || prev.canvasBg,
          surfaceBg: d.surfaceBg || prev.surfaceBg,
          inkColor: d.inkColor || prev.inkColor,
          plumAction: d.plumAction || prev.plumAction,
          plumHover: d.plumHover || prev.plumHover,
          goldAccent: d.goldAccent || prev.goldAccent,
        }));
      }
      const annBlk = bRes.items.find((b) => b.key === selectedBlockKey) || bRes.items[0];
      if (annBlk) {
        setSelectedBlockKey(annBlk.key);
        setBlockTitleFa(annBlk.titleFa);
        setBlockGroup(annBlk.group);
        setBlockJsonText(JSON.stringify(annBlk.dataJson, null, 2));
      }
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در دریافت داده‌های CMS");
    } finally {
      setLoading(false);
    }
  }, [flash, selectedBlockKey]);

  useEffect(() => {
    const initialTab = searchParams.get("tab") as StudioTab | null;
    if (initialTab && ["pages", "blocks", "articles", "claims", "navigation", "media"].includes(initialTab)) {
      setTab(initialTab);
    }
    if (hasBackofficeSession()) {
      setAuthed(true);
    }
  }, [searchParams]);

  const appliedEditRef = useRef<string | null>(null);

  useEffect(() => {
    if (authed) {
      void loadAll();
      const editSlug = searchParams.get("edit")?.trim();
      const activeTab = (searchParams.get("tab") as StudioTab | null) ?? tab;
      const editKey = editSlug ? `${activeTab}:${editSlug}` : null;
      if (editSlug && editKey && appliedEditRef.current !== editKey) {
        appliedEditRef.current = editKey;
        if (activeTab === "articles") {
          void selectArticleForEdit(editSlug);
        } else if (activeTab === "pages") {
          void selectPageForEdit(editSlug);
        }
      }
    }
  }, [authed, searchParams, loadAll, tab]);

  async function selectPageForEdit(slug: string) {
    try {
      const full = await adminCmsGetPage(slug);
      setActivePageDetail(full);
      setPageSlug(full.slug);
      setPageTitleFa(full.titleFa);
      setPageSummaryFa(full.summaryFa ?? "");
      setPageStatus(full.status);
      const sched = (full as CmsPageDto & { scheduledAt?: string | null }).scheduledAt;
      setPageScheduledAt(sched ? new Date(sched).toISOString().slice(0, 16) : "");
      setPageKeyword(full.focusKeyword ?? "");
      setPageSections(Array.isArray(full.sectionsJson) ? full.sectionsJson : []);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در بارگذاری صفحه");
    }
  }

  async function handleSavePage(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await adminCmsUpsertPage({
        slug: pageSlug.trim(),
        titleFa: pageTitleFa.trim(),
        summaryFa: pageSummaryFa.trim() || undefined,
        status: pageStatus,
        scheduledAt: pageStatus === "SCHEDULED" && pageScheduledAt ? new Date(pageScheduledAt).toISOString() : undefined,
        focusKeyword: pageKeyword.trim() || undefined,
        sectionsJson: pageSections,
      });
      flash("ok", `صفحه «${res.page.titleFa}» ذخیره و امتیاز سئو ${res.seo.score}/۱۰۰ ثبت شد.`);
      await loadAll();
      await selectPageForEdit(res.page.slug);
      await reloadCms();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در ذخیره صفحه");
    }
  }

  function addSection(type: CmsSectionDto["type"]) {
    setPageSections((prev) => [
      ...prev,
      {
        id: `sec-${Date.now()}`,
        type,
        titleFa:
          type === "hero_banner"
            ? "بنر معرفی کلینیکی جدید"
            : type === "feature_grid"
              ? "مزایای کلیدی فرمولاسیون"
              : type === "product_showcase"
                ? "محصولات منتخب مرتبط"
                : type === "cta_banner"
                  ? "دعوت به اقدام و مشاوره کلینیکی"
                  : type === "faq_accordion"
                    ? "سوالات متداول این راهنما"
                    : "بخش محتوایی جدید",
        subtitleFa: "زیرتیتر توضیحی کوتاه",
        bodyFa: "متن تخصصی مرتبط با این بخش...",
        badgeFa: type === "hero_banner" ? "استاندارد ISO 22716" : undefined,
        ctaLabelFa: type === "hero_banner" || type === "cta_banner" ? "مشاهده کاتالوگ" : undefined,
        ctaHref: type === "hero_banner" || type === "cta_banner" ? "/products" : undefined,
        skus: type === "product_showcase" ? ["DMV-CLN-150", "DMV-SRM-30H"] : undefined,
        items:
          type === "feature_grid"
            ? [{ badge: "ویژگی", title: "استاندارد ISO 22716", description: "کنترل کیفیت دقیق" }]
            : undefined,
      },
    ]);
  }

  function moveSection(index: number, delta: -1 | 1) {
    setPageSections((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function selectArticleForEdit(slug: string) {
    try {
      const full = await adminCmsGetArticle(slug);
      setActiveArticleDetail(full);
      setArtSlug(full.slug);
      setArtTitle(full.titleFa);
      setArtTitleEn(full.titleEn ?? "");
      setArtExcerpt(full.excerptFa);
      setArtBody(full.bodyMd);
      setArtCategory(full.category);
      setArtAuthor(full.authorName);
      setArtSkus(Array.isArray(full.relatedSkusJson) ? full.relatedSkusJson.join(", ") : "");
      setArtCoverImageUrl(full.coverImageUrl ?? "");
      setArtTags(Array.isArray(full.tagsJson) ? full.tagsJson.join(", ") : "");
      setArtReadTimeMin(String(full.readTimeMin ?? 5));
      setArtMetaTitle(full.metaTitle ?? "");
      setArtMetaDescription(full.metaDescription ?? "");
      setArtIsFeatured(Boolean(full.isFeatured));
      setArtKeyword(full.focusKeyword ?? "");
      setArtStatus(full.status);
      const artSched = (full as CmsArticleDto & { scheduledAt?: string | null }).scheduledAt;
      setArtScheduledAt(artSched ? new Date(artSched).toISOString().slice(0, 16) : "");
      const seo = await adminCmsScoreSeo({
        title: full.titleFa,
        excerpt: full.excerptFa,
        body: full.bodyMd,
        slug: full.slug,
        focusKeyword: full.focusKeyword ?? "",
      });
      setSeoAudit(seo);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در دریافت مقاله");
    }
  }

  async function handleSaveArticle(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await adminCmsUpsertArticle({
        slug: artSlug.trim(),
        titleFa: artTitle.trim(),
        titleEn: artTitleEn.trim() || undefined,
        excerptFa: artExcerpt.trim(),
        bodyMd: artBody,
        category: artCategory.trim(),
        authorName: artAuthor.trim(),
        relatedSkusJson: artSkus.split(",").map((s) => s.trim()).filter(Boolean),
        coverImageUrl: artCoverImageUrl.trim() || undefined,
        tagsJson: artTags.split(",").map((s) => s.trim()).filter(Boolean),
        readTimeMin: Number(artReadTimeMin) > 0 ? Number(artReadTimeMin) : 5,
        metaTitle: artMetaTitle.trim() || undefined,
        metaDescription: artMetaDescription.trim() || undefined,
        isFeatured: artIsFeatured,
        focusKeyword: artKeyword.trim() || undefined,
        status: artStatus,
        scheduledAt: artStatus === "SCHEDULED" && artScheduledAt ? new Date(artScheduledAt).toISOString() : undefined,
      });
      setSeoAudit(res.seo);
      flash("ok", `مقاله «${res.article.titleFa}» در دیتابیس ذخیره شد (امتیاز سئو: ${res.seo.score}/۱۰۰).`);
      await loadAll();
      await selectArticleForEdit(res.article.slug);
      await reloadCms();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در ذخیره مقاله");
    }
  }

  async function runLiveSeoCheck() {
    try {
      const res = await adminCmsScoreSeo({
        title: artTitle,
        excerpt: artExcerpt,
        body: artBody,
        slug: artSlug || "article",
        focusKeyword: artKeyword,
      });
      setSeoAudit(res);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در آنالیز سئو");
    }
  }

  async function runAutoLink() {
    try {
      const res = await adminCmsAutoLink(artBody);
      setArtBody(res.bodyMd);
      flash("ok", `${res.insertedCount} لینک داخلی خودکار به محصولات/مقالات درج شد.`);
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در لینک‌سازی خودکار");
    }
  }

  async function handleSaveThemeStudio(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminCmsUpsertBlock({
        key: "site.theme",
        titleFa: "استودیو تم و توکن‌های DTCG زنده",
        group: "design",
        dataJson: themeVars,
        isPublished: true,
      });
      flash("ok", "توکن‌های رنگ تم در کل سایت ذخیره و فوراً اعمال شدند!");
      await reloadCms();
      await loadAll();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در ذخیره تم");
    }
  }

  async function handleSaveBlock(e: React.FormEvent) {
    e.preventDefault();
    try {
      const parsed = JSON.parse(blockJsonText) as Record<string, unknown>;
      await adminCmsUpsertBlock({
        key: selectedBlockKey,
        titleFa: blockTitleFa,
        group: blockGroup,
        dataJson: parsed,
        isPublished: true,
      });
      flash("ok", `بلوک «${selectedBlockKey}» منتشر شد و در سایت فعال گردید.`);
      await reloadCms();
      await loadAll();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "JSON نامعتبر یا خطا در ذخیره بلوک");
    }
  }

  async function handleCreateClaim(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminCmsUpsertClaim(
        {
          productSku: claimSku.trim() || undefined,
          batchCode: claimBatch.trim(),
          claimStatementFa: claimStatement.trim(),
          evidenceRef: claimEvidence.trim(),
          status: claimStatus,
        },
        editingClaimId ?? undefined,
      );
      setEditingClaimId(null);
      setClaimStatement("");
      setClaimEvidence("");
      flash("ok", editingClaimId ? "ادعای علمی بروزرسانی شد." : "ادعای علمی در دیتابیس حاکمیت برند ثبت شد.");
      await loadAll();
      await reloadCms();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در ثبت ادعا");
    }
  }

  async function handleClaimTransition(id: string, status: ClinicalClaimDto["status"]) {
    try {
      await adminCmsTransitionClaim(id, status);
      flash("ok", `وضعیت ادعا به «${STATUS_BADGES[status]?.label ?? status}» تغییر یافت.`);
      await loadAll();
      await reloadCms();
    } catch (err) {
      flash("err", err instanceof Error ? err.message : "خطا در تغییر وضعیت");
    }
  }

  async function handleMediaFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await adminCmsUploadMedia({
          filename: file.name,
          titleFa: mediaTitle || file.name,
          mime: file.type || "image/png",
          folder: "uploads",
          base64: String(reader.result || ""),
        });
        flash("ok", `فایل «${file.name}» در کتابخانه رسانه آپلود شد.`);
        await loadAll();
      } catch (err) {
        flash("err", err instanceof Error ? err.message : "آپلود ناموفق بود");
      }
    };
    reader.readAsDataURL(file);
  }

  if (!authed) {
    return (
      <BackofficeAuthGate
        title="استودیو یکپارچه تولید محتوا، سئو و حاکمیت برند (CMS)"
        subtitle="برای مدیریت صفحات بلوک‌ساز، مقالات مجله، نوار اطلاع‌رسانی، تم DTCG، منوها و ادعاهای علمی متصل به دیتابیس وارد شوید."
        onAuthenticated={() => setAuthed(true)}
      />
    );
  }

  const actor = getStoredStaffActor();

  const cmsGroups: BackofficeNavGroup[] = [
    {
      id: "content-authoring",
      title: "ساخت و انتشار محتوا",
      items: [
        { id: "pages", label: "صفحه‌ساز تصویری", hint: "ساخت لندینگ و صفحات راهنما", badge: pages.length },
        { id: "articles", label: "مجله علمی و سئو فارسی", hint: "نگارش مقاله + امتیاز ۱۰۰", badge: articles.length },
      ],
    },
    {
      id: "brand-design",
      title: "ظاهر سایت، ناوبری و برند",
      items: [
        { id: "blocks", label: "تنظیمات سایت و رنگ‌بندی", hint: "نوار بالا، هیرو، تماس و تم", badge: blocks.length },
        { id: "navigation", label: "منوها، سوالات و ریدایرکت", hint: "مدیریت هدر، فوتر و FAQ", badge: menus.length + faqs.length },
        { id: "media", label: "کتابخانه تصاویر و رسانه", hint: "آپلود و مدیریت فایل‌ها", badge: media.length },
        { id: "claims", label: "ادعاهای علمی و سری ساخت", hint: "مستندات COA و کنترل کیفیت", badge: claims.length },
      ],
    },
  ];

  function parseBlockData(): Record<string, unknown> {
    try {
      const parsed = JSON.parse(blockJsonText) as unknown;
      return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }

  function updateBlockField(field: string, value: unknown) {
    const obj = parseBlockData();
    obj[field] = value;
    setBlockJsonText(JSON.stringify(obj, null, 2));
  }

  const blockData = parseBlockData();

  return (
    <BackofficeWorkspaceShell
      mode="cms"
      title="استودیو یکپارچه تولید محتوا، صفحه‌ساز و طراحی سایت (CMS)"
      subtitle="ویرایش ساده صفحات، مقالات علمی، رنگ‌بندی برند، منوها و نوار اطلاع‌رسانی بدون نیاز به کدنویسی"
      actorName={actor?.displayName ?? "ادمین کلید اصلی"}
      activeId={tab}
      onSelect={(id) => setTab(id as StudioTab)}
      groups={cmsGroups}
      onLogout={() => {
        clearStaffAuth();
        setAuthed(false);
      }}
      headerActions={
        <>
          <button
            type="button"
            onClick={async () => {
              const res = await adminCmsPublishScheduled();
              flash("ok", `زمان‌بندی بررسی شد: ${res.promotedPages} صفحه و ${res.promotedArticles} مقاله منتشر شدند.`);
              await loadAll();
              await reloadCms();
            }}
            style={{ ...btnSecondary, minHeight: 40, fontSize: "0.78rem" }}
          >
            انتشار زمان‌بندی‌ها
          </button>
          <button
            type="button"
            onClick={async () => {
              const snap = await adminCmsExportSnapshot();
              const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `dermalight-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              flash("ok", "فایل پشتیبان JSON کل محتوای CMS دانلود شد.");
            }}
            style={{ ...btnSecondary, minHeight: 40, fontSize: "0.78rem" }}
          >
            بکاپ JSON
          </button>
        </>
      }
    >

      {notice && (
        <div
          role="status"
          style={{
            marginBottom: 18,
            padding: "12px 16px",
            borderRadius: 14,
            background: notice.kind === "ok" ? "#EBF3EF" : "#FCEEEE",
            border: `1px solid ${notice.kind === "ok" ? "#CFE3D9" : "#FCEEEE"}`,
            color: notice.kind === "ok" ? "#2B5E4B" : "#9E3B3B",
            fontWeight: 600,
          }}
        >
          {notice.text}
        </div>
      )}

      {loading && <p style={{ color: "#705649", marginBottom: 12 }}>در حال همگام‌سازی با پایگاه داده...</p>}

      {/* TAB 1: BLOCK PAGE BUILDER */}
      {tab === "pages" && (
        <div className="dv-bo-split">
          <div style={cardStyle}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 10 }}>صفحات داینامیک (`/p/[slug]`)</h2>
            <input
              aria-label="جستجو در صفحات CMS"
              value={pageSearch}
              onChange={(e) => setPageSearch(e.target.value)}
              placeholder="جستجوی صفحه یا اسلاگ..."
              style={{ ...inputStyle, minHeight: 38, marginBottom: 10 }}
            />
            <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
              {pages
                .filter((p) => {
                  const q = pageSearch.trim().toLowerCase();
                  return !q || p.titleFa.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
                })
                .map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => void selectPageForEdit(p.slug)}
                  style={{
                    textAlign: "right",
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: pageSlug === p.slug ? "2px solid #5C2E42" : "1px solid #F2EEE9",
                    background: pageSlug === p.slug ? "#FFFFFF" : "#FFFFFF",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#3D1F2D" }}>{p.titleFa}</div>
                  <div style={{ fontSize: "0.78rem", color: "#705649", display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                    <span>/p/{p.slug}</span>
                    <span>سئو {p.seoScore}/۱۰۰ • {STATUS_BADGES[p.status]?.label ?? p.status}</span>
                  </div>
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  setActivePageDetail(null);
                  setPageSlug(`landing-${Date.now().toString().slice(-4)}`);
                  setPageTitleFa("صفحه لندینگ جدید");
                  setPageSummaryFa("");
                  setPageStatus("DRAFT");
                  setPageSections([{ id: "s1", type: "hero_banner", titleFa: "عنوان هیرو جدید", subtitleFa: "توضیح کوتاه", ctaLabelFa: "مشاهده محصولات", ctaHref: "/products" }]);
                }}
                style={{ ...btnSecondary, flex: 1 }}
              >
                + صفحه جدید
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePageDetail(null);
                  setPageSlug(`${pageSlug}-copy-${Date.now().toString().slice(-3)}`);
                  setPageTitleFa(`${pageTitleFa || "صفحه"} (کپی)`);
                  setPageStatus("DRAFT");
                  flash("ok", "صفحه کپی شد — نامک جدید را بررسی و ذخیره کنید.");
                }}
                style={{ ...btnSecondary, flex: 1 }}
              >
                تکثیر این صفحه
              </button>
            </div>

            {activePageDetail?.revisions && activePageDetail.revisions.length > 0 && (
              <div style={{ marginTop: 20, borderTop: "1px solid #F2EEE9", paddingTop: 14 }}>
                <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: 8 }}>تاریخچه نسخه‌ها (بازگردانی تک‌کلیکی)</h3>
                <div style={{ display: "grid", gap: 6 }}>
                  {activePageDetail.revisions.map((rev) => (
                    <div key={rev.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.78rem", padding: "6px 8px", background: "#FFFFFF", borderRadius: 8 }}>
                      <span>نسخه #{rev.revisionNo} — {rev.createdBy ?? "admin"}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminCmsRestorePage(activePageDetail.id, rev.revisionNo);
                          flash("ok", `نسخه #${rev.revisionNo} بازگردانی شد.`);
                          await selectPageForEdit(activePageDetail.slug);
                        }}
                        style={{ background: "transparent", border: "none", color: "#5C2E42", fontWeight: 700, cursor: "pointer" }}
                      >
                        بازیابی
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSavePage} style={{ ...cardStyle, display: "grid", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>ویرایشگر صفحه‌ساز بلوکی</h2>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {pageStatus === "PUBLISHED" && (
                  <Link href={`/p/${pageSlug}`} style={{ ...btnSecondary, display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
                    مشاهده صفحه زنده ↗
                  </Link>
                )}
                {activePageDetail && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await cmsDeletePage(activePageDetail.id);
                        flash("ok", `صفحه «${activePageDetail.titleFa}» حذف شد.`);
                        setActivePageDetail(null);
                        setPageTitleFa("");
                        setPageSummaryFa("");
                        setPageSections([]);
                        await loadAll();
                        await reloadCms();
                      } catch (err) {
                        flash("err", err instanceof Error ? err.message : "خطا در حذف صفحه");
                      }
                    }}
                    style={{ ...btnSecondary, color: "#9E3B3B" }}
                  >
                    حذف صفحه
                  </button>
                )}
                <button type="submit" style={btnPrimary}>ذخیره و ثبت نسخه جدید</button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                نامک (Slug)
                <input aria-label="نامک صفحه" value={pageSlug} onChange={(e) => setPageSlug(e.target.value)} required style={inputStyle} />
              </label>
              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                عنوان صفحه
                <input aria-label="عنوان صفحه" value={pageTitleFa} onChange={(e) => setPageTitleFa(e.target.value)} required style={inputStyle} />
              </label>
              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                کلمه کلیدی سئو
                <input aria-label="کلمه کلیدی سئو صفحه" value={pageKeyword} onChange={(e) => setPageKeyword(e.target.value)} placeholder="مثلاً روتین مراقبت از پوست" style={inputStyle} />
              </label>
              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                وضعیت انتشار
                <select aria-label="وضعیت انتشار صفحه" value={pageStatus} onChange={(e) => setPageStatus(e.target.value as CmsPageDto["status"])} style={inputStyle}>
                  <option value="DRAFT">پیش‌نویس</option>
                  <option value="IN_REVIEW">در صف بازبینی</option>
                  <option value="SCHEDULED">زمان‌بندی‌شده</option>
                  <option value="PUBLISHED">منتشرشده (زنده در سایت)</option>
                  <option value="ARCHIVED">آرشیو</option>
                </select>
              </label>
              {pageStatus === "SCHEDULED" && (
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  زمان انتشار زمان‌بندی‌شده
                  <input
                    aria-label="زمان انتشار صفحه"
                    type="datetime-local"
                    value={pageScheduledAt}
                    onChange={(e) => setPageScheduledAt(e.target.value)}
                    style={{ ...inputStyle, direction: "ltr" }}
                  />
                </label>
              )}
            </div>

            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              چکیده صفحه
              <input aria-label="چکیده صفحه" value={pageSummaryFa} onChange={(e) => setPageSummaryFa(e.target.value)} placeholder="توضیح متا و خلاصه صفحه" style={inputStyle} />
            </label>

            <div style={{ borderTop: "1px solid #F2EEE9", paddingTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                <strong style={{ fontSize: "0.92rem" }}>بلوک‌های بخش‌بندی صفحه ({pageSections.length})</strong>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button type="button" onClick={() => addSection("hero_banner")} style={btnSecondary}>+ هیرو بنر</button>
                  <button type="button" onClick={() => addSection("feature_grid")} style={btnSecondary}>+ گرید ویژگی</button>
                  <button type="button" onClick={() => addSection("product_showcase")} style={btnSecondary}>+ ویترین محصول</button>
                  <button type="button" onClick={() => addSection("rich_text")} style={btnSecondary}>+ متن علمی</button>
                  <button type="button" onClick={() => addSection("cta_banner")} style={btnSecondary}>+ بنر CTA</button>
                  <button type="button" onClick={() => addSection("faq_accordion")} style={btnSecondary}>+ سوالات FAQ</button>
                </div>
              </div>

              <div style={{ display: "grid", gap: 12 }}>
                {pageSections.map((sec, idx) => (
                  <div key={sec.id} style={{ padding: 14, borderRadius: 14, border: "1px solid #E8E2DC", background: "#FFFFFF", display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 800, color: "#5C2E42", fontSize: "0.82rem" }}>#{idx + 1} • {sec.type}</span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button type="button" onClick={() => moveSection(idx, -1)} style={btnSecondary}>↑</button>
                        <button type="button" onClick={() => moveSection(idx, 1)} style={btnSecondary}>↓</button>
                        <button
                          type="button"
                          onClick={() => setPageSections((prev) => prev.filter((_, i) => i !== idx))}
                          style={{ ...btnSecondary, color: "#9E3B3B" }}
                        >
                          حذف
                        </button>
                      </div>
                    </div>
                    <input
                      aria-label="عنوان بلوک"
                      value={sec.titleFa}
                      onChange={(e) =>
                        setPageSections((prev) => prev.map((item, i) => (i === idx ? { ...item, titleFa: e.target.value } : item)))
                      }
                      placeholder="عنوان بلوک"
                      style={inputStyle}
                    />
                    <input
                      aria-label="زیرتیتر یا توضیح بلوک"
                      value={sec.subtitleFa ?? sec.bodyFa ?? ""}
                      onChange={(e) =>
                        setPageSections((prev) => prev.map((item, i) => (i === idx ? { ...item, subtitleFa: e.target.value, bodyFa: e.target.value } : item)))
                      }
                      placeholder="متن یا زیرتیتر بلوک"
                      style={inputStyle}
                    />
                    {(sec.type === "hero_banner" || sec.type === "cta_banner" || sec.type === "rich_text") && (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <input
                          aria-label="متن دکمه CTA"
                          value={sec.ctaLabelFa ?? ""}
                          onChange={(e) =>
                            setPageSections((prev) => prev.map((item, i) => (i === idx ? { ...item, ctaLabelFa: e.target.value } : item)))
                          }
                          placeholder="عنوان دکمه (مثلاً مشاهده محصولات)"
                          style={inputStyle}
                        />
                        <input
                          aria-label="مسیر لینک CTA"
                          value={sec.ctaHref ?? ""}
                          onChange={(e) =>
                            setPageSections((prev) => prev.map((item, i) => (i === idx ? { ...item, ctaHref: e.target.value } : item)))
                          }
                          placeholder="/products"
                          style={{ ...inputStyle, direction: "ltr" }}
                        />
                      </div>
                    )}
                    {sec.type === "product_showcase" && (
                      <input
                        aria-label="کدهای SKU محصولات"
                        value={(sec.skus ?? []).join(", ")}
                        onChange={(e) =>
                          setPageSections((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, skus: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } : item,
                            ),
                          )
                        }
                        placeholder="SKU محصولات (مثلاً DMV-CLN-150, DMV-SRM-30H)"
                        style={inputStyle}
                      />
                    )}
                    {sec.type === "feature_grid" && (
                      <div style={{ display: "grid", gap: 8, paddingTop: 6, borderTop: "1px dashed #E8E2DC" }}>
                        {(sec.items ?? []).map((it, itemIdx) => (
                          <div key={`${sec.id}-it-${itemIdx}`} style={{ display: "grid", gridTemplateColumns: "90px 1fr 1.4fr auto", gap: 6 }}>
                            <input
                              aria-label="برچسب گام"
                              value={it.badge ?? ""}
                              onChange={(e) =>
                                setPageSections((prev) =>
                                  prev.map((s, si) =>
                                    si === idx
                                      ? { ...s, items: (s.items ?? []).map((x, xi) => (xi === itemIdx ? { ...x, badge: e.target.value } : x)) }
                                      : s,
                                  ),
                                )
                              }
                              placeholder="گام ۱"
                              style={inputStyle}
                            />
                            <input
                              aria-label="تیتر کارت ویژگی"
                              value={it.title}
                              onChange={(e) =>
                                setPageSections((prev) =>
                                  prev.map((s, si) =>
                                    si === idx
                                      ? { ...s, items: (s.items ?? []).map((x, xi) => (xi === itemIdx ? { ...x, title: e.target.value } : x)) }
                                      : s,
                                  ),
                                )
                              }
                              placeholder="عنوان ویژگی"
                              style={inputStyle}
                            />
                            <input
                              aria-label="توضیح کارت ویژگی"
                              value={it.description ?? ""}
                              onChange={(e) =>
                                setPageSections((prev) =>
                                  prev.map((s, si) =>
                                    si === idx
                                      ? { ...s, items: (s.items ?? []).map((x, xi) => (xi === itemIdx ? { ...x, description: e.target.value } : x)) }
                                      : s,
                                  ),
                                )
                              }
                              placeholder="توضیح کوتاه"
                              style={inputStyle}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setPageSections((prev) =>
                                  prev.map((s, si) =>
                                    si === idx ? { ...s, items: (s.items ?? []).filter((_, xi) => xi !== itemIdx) } : s,
                                  ),
                                )
                              }
                              style={{ ...btnSecondary, color: "#9E3B3B", padding: "0 10px" }}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            setPageSections((prev) =>
                              prev.map((s, si) =>
                                si === idx
                                  ? { ...s, items: [...(s.items ?? []), { badge: `گام ${(s.items?.length ?? 0) + 1}`, title: "ویژگی جدید", description: "توضیح علمی" }] }
                                  : s,
                              ),
                            )
                          }
                          style={{ ...btnSecondary, justifySelf: "start" }}
                        >
                          + افزودن کارت ویژگی به این گرید
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Live Page Builder WYSIWYG Mini Preview */}
              <div style={{ marginTop: 18, padding: 16, borderRadius: 16, border: "1px dashed #5C2E42", background: "#FFFFFF" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                  <strong style={{ fontSize: "0.88rem", color: "#5C2E42" }}>پیش‌نمایش زنده خروجی صفحه (`/p/{pageSlug}`)</strong>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("desktop")}
                      style={{ ...btnSecondary, minHeight: 32, padding: "0 12px", fontSize: "0.75rem", background: previewViewport === "desktop" ? "#5C2E42" : "#FFFFFF", color: previewViewport === "desktop" ? "#FFF" : "#3D1F2D" }}
                    >
                      دسکتاپ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewViewport("mobile")}
                      style={{ ...btnSecondary, minHeight: 32, padding: "0 12px", fontSize: "0.75rem", background: previewViewport === "mobile" ? "#5C2E42" : "#FFFFFF", color: previewViewport === "mobile" ? "#FFF" : "#3D1F2D" }}
                    >
                      موبایل (۳۹۰px)
                    </button>
                  </div>
                </div>
                <div style={{ display: "grid", gap: 10, maxWidth: previewViewport === "mobile" ? 390 : "100%", margin: previewViewport === "mobile" ? "0 auto" : 0, border: previewViewport === "mobile" ? "2px solid #3D1F2D" : "none", borderRadius: previewViewport === "mobile" ? 20 : 0, padding: previewViewport === "mobile" ? 12 : 0 }}>
                  {pageSections.map((sec) => (
                    <div key={`prev-${sec.id}`} style={{ padding: "12px 14px", borderRadius: 12, background: sec.type === "hero_banner" ? "#3D1F2D" : sec.type === "cta_banner" ? "#5C2E42" : "#FFFFFF", color: sec.type === "hero_banner" || sec.type === "cta_banner" ? "#FFFFFF" : "#3D1F2D", border: "1px solid #F2EEE9" }}>
                      <div style={{ fontSize: "0.72rem", opacity: 0.75 }}>{sec.type}</div>
                      <strong style={{ fontSize: "0.95rem" }}>{sec.titleFa}</strong>
                      {(sec.subtitleFa || sec.bodyFa) && <p style={{ margin: "4px 0 0", fontSize: "0.8rem", opacity: 0.88 }}>{sec.subtitleFa || sec.bodyFa}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: SITE BLOCKS & DTCG THEME STUDIO */}
      {tab === "blocks" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 20 }}>
          <form onSubmit={handleSaveThemeStudio} style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>استودیو زنده تم و توکن‌های DTCG کل سایت</h2>
            <p style={{ fontSize: "0.84rem", color: "#594F53", margin: 0 }}>
              رنگ‌های پایه سیستم طراحی Warm Clinical Luxury را مستقیماً در دیتابیس ذخیره و هم‌زمان روی متغیرهای CSS کل ویترین اعمال کنید.
            </p>
            {(
              [
                { k: "canvasBg", label: "پس‌زمینه کتان گرم (--dv-canvas)" },
                { k: "surfaceBg", label: "پس‌زمینه کارت‌ها (--dv-surface)" },
                { k: "inkColor", label: "رنگ متن اصلی (--dv-ink)" },
                { k: "plumAction", label: "رنگ دکمه اصلی (--dv-action)" },
                { k: "plumHover", label: "رنگ هاور دکمه (--dv-action-hover)" },
                { k: "goldAccent", label: "رنگ تاکیدی طلایی (--dv-gold)" },
              ] as const
            ).map((token) => (
              <label key={token.k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: "0.84rem", fontWeight: 600 }}>
                <span>{token.label}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    aria-label={`انتخاب رنگ ${token.label}`}
                    type="color"
                    value={themeVars[token.k]}
                    onChange={(e) => setThemeVars((prev) => ({ ...prev, [token.k]: e.target.value }))}
                    style={{ width: 44, height: 36, borderRadius: 8, border: "1px solid #E8E2DC", cursor: "pointer" }}
                  />
                  <input
                    aria-label={`کد هگز ${token.label}`}
                    value={themeVars[token.k]}
                    onChange={(e) => setThemeVars((prev) => ({ ...prev, [token.k]: e.target.value }))}
                    style={{ ...inputStyle, width: 110, direction: "ltr" }}
                  />
                </div>
              </label>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
              <button type="submit" style={btnPrimary}>ذخیره و اعمال زنده تم</button>
              <button
                type="button"
                onClick={() =>
                  setThemeVars({
                    canvasBg: "#F9F7F4",
                    surfaceBg: "#F2EEE9",
                    inkColor: "#3D1F2D",
                    plumAction: "#5C2E42",
                    plumHover: "#3D1F2D",
                    goldAccent: "#C9A875",
                  })
                }
                style={btnSecondary}
              >
                بازگردانی پیش‌فرض برند
              </button>
            </div>
          </form>

          <form onSubmit={handleSaveBlock} style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>ویرایشگر بلوک‌های زنده کل سایت</h2>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {blocks.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBlockKey(b.key);
                    setBlockTitleFa(b.titleFa);
                    setBlockGroup(b.group);
                    setBlockJsonText(JSON.stringify(b.dataJson, null, 2));
                  }}
                  style={{
                    minHeight: 38,
                    padding: "0 12px",
                    borderRadius: 999,
                    border: selectedBlockKey === b.key ? "2px solid #5C2E42" : "1px solid #E8E2DC",
                    background: selectedBlockKey === b.key ? "#FFFFFF" : "#FFFFFF",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {b.key}
                </button>
              ))}
            </div>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              عنوان بخش ({selectedBlockKey})
              <input aria-label="عنوان بلوک سایت" value={blockTitleFa} onChange={(e) => setBlockTitleFa(e.target.value)} style={inputStyle} />
            </label>

            {/* User-Friendly Visual Form Fields (replaces raw JSON requirement) */}
            <div style={{ display: "grid", gap: 10, padding: 14, borderRadius: 14, background: "#FFFFFF", border: "1px solid #F2EEE9" }}>
              <strong style={{ fontSize: "0.84rem", color: "#3D1F2D" }}>فیلدهای ویرایش آسان محتوا (بدون نیاز به JSON)</strong>
              {Object.entries(blockData).map(([k, val]) => {
                if (typeof val === "boolean") {
                  return (
                    <label key={k} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.84rem", fontWeight: 600 }}>
                      <input
                        aria-label={k === "active" ? "فعال بودن نمایش در سایت" : k}
                        type="checkbox"
                        checked={val}
                        onChange={(e) => updateBlockField(k, e.target.checked)}
                      />
                      <span>{k === "active" ? "فعال بودن نمایش در سایت" : k}</span>
                    </label>
                  );
                }
                if (typeof val === "string" || typeof val === "number") {
                  const FIELD_LABELS: Record<string, string> = {
                    badgeFa: "برچسب کوتاه",
                    textFa: "متن نوار اطلاع‌رسانی",
                    ctaLabelFa: "متن دکمه",
                    ctaHref: "لینک مقصد دکمه",
                    eyebrowFa: "برچسب بالایی تیتر",
                    headlineFa: "تیتر اصلی صفحه",
                    subheadlineFa: "توضیح زیرتیتر",
                    primaryCtaFa: "متن دکمه اصلی",
                    primaryCtaHref: "لینک دکمه اصلی",
                    secondaryCtaFa: "متن دکمه دوم",
                    secondaryCtaHref: "لینک دکمه دوم",
                    phone: "شماره تلفن پشتیبانی",
                    email: "ایمیل رسمی",
                    hoursFa: "ساعات پاسخ‌گویی",
                    addressFa: "نشانی حضوری",
                    heroTitleFa: "تیتر صفحه درباره ما",
                    heroLeadFa: "توضیح معرفی برند",
                    labCityFa: "موقعیت لابراتوار",
                  };
                  return (
                    <label key={k} style={{ fontSize: "0.8rem", fontWeight: 600 }}>
                      {FIELD_LABELS[k] ?? k}
                      <input
                        aria-label={FIELD_LABELS[k] ?? k}
                        value={String(val)}
                        onChange={(e) => updateBlockField(k, typeof val === "number" ? Number(e.target.value) : e.target.value)}
                        style={{ ...inputStyle, direction: k.toLowerCase().includes("href") || k === "email" || k === "phone" ? "ltr" : "rtl" }}
                      />
                    </label>
                  );
                }
                if (k === "pillars" && Array.isArray(val)) {
                  const pillars = val as Array<{ title?: string; detail?: string }>;
                  return (
                    <div key={k} style={{ display: "grid", gap: 8 }}>
                      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#3D1F2D" }}>ستون‌های اعتماد کلینیکی</span>
                      {pillars.map((p, idx) => (
                        <div key={`pil-${idx}`} style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr auto", gap: 6 }}>
                          <input
                            aria-label={`عنوان ستون اعتماد ${idx + 1}`}
                            value={p.title ?? ""}
                            onChange={(e) => {
                              const next = pillars.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x));
                              updateBlockField("pillars", next);
                            }}
                            placeholder="عنوان"
                            style={inputStyle}
                          />
                          <input
                            aria-label={`توضیح ستون اعتماد ${idx + 1}`}
                            value={p.detail ?? ""}
                            onChange={(e) => {
                              const next = pillars.map((x, i) => (i === idx ? { ...x, detail: e.target.value } : x));
                              updateBlockField("pillars", next);
                            }}
                            placeholder="توضیح"
                            style={inputStyle}
                          />
                          <button
                            type="button"
                            onClick={() => updateBlockField("pillars", pillars.filter((_, i) => i !== idx))}
                            style={{ ...btnSecondary, color: "#9E3B3B", padding: "0 10px" }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => updateBlockField("pillars", [...pillars, { title: "ستون جدید", detail: "توضیح علمی" }])}
                        style={{ ...btnSecondary, justifySelf: "start" }}
                      >
                        + افزودن ستون اعتماد
                      </button>
                    </div>
                  );
                }
                return null;
              })}
            </div>

            <details style={{ fontSize: "0.78rem", color: "#705649" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>ویرایش پیشرفته JSON (اختیاری برای توسعه‌دهندگان)</summary>
              <textarea
                aria-label="ساختار JSON بلوک"
                rows={8}
                value={blockJsonText}
                onChange={(e) => setBlockJsonText(e.target.value)}
                style={{ ...inputStyle, minHeight: 160, marginTop: 8, direction: "ltr", fontFamily: "monospace", fontSize: "0.78rem" }}
              />
            </details>

            <button type="submit" style={btnPrimary}>ذخیره و انتشار فوری در سایت</button>
          </form>
        </div>
      )}

      {/* TAB 3: MAGAZINE ARTICLES & 100-PT PERSIAN SEO STUDIO */}
      {tab === "articles" && (
        <div className="dv-bo-split">
          <div style={cardStyle}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 10 }}>مقالات مجله (ذخیره در PostgreSQL)</h2>
            <input
              aria-label="جستجو در مقالات مجله"
              value={artSearch}
              onChange={(e) => setArtSearch(e.target.value)}
              placeholder="جستجوی عنوان یا دسته مقاله..."
              style={{ ...inputStyle, minHeight: 38, marginBottom: 10 }}
            />
            <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
              {articles
                .filter((a) => {
                  const q = artSearch.trim().toLowerCase();
                  return !q || a.titleFa.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
                })
                .map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    border: artSlug === a.slug ? "2px solid #5C2E42" : "1px solid #F2EEE9",
                    background: artSlug === a.slug ? "#FFFFFF" : "#FFFFFF",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => void selectArticleForEdit(a.slug)}
                    style={{ width: "100%", textAlign: "right", border: "none", background: "transparent", cursor: "pointer", fontFamily: "inherit", padding: 0 }}
                  >
                    <div style={{ fontWeight: 700, color: "#3D1F2D", fontSize: "0.88rem" }}>{a.titleFa}</div>
                    <div style={{ fontSize: "0.75rem", color: "#705649", marginTop: 4 }}>
                      {a.category} • سئو {a.seoScore}/۱۰۰ • {STATUS_BADGES[a.status]?.label ?? a.status}
                    </div>
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveArticleDetail(null);
                setArtSlug(`guide-${Date.now().toString().slice(-4)}`);
                setArtTitle("");
                setArtExcerpt("");
                setArtBody("## مقدمه علمی\n");
                setArtStatus("DRAFT");
                setSeoAudit(null);
              }}
              style={{ ...btnSecondary, width: "100%" }}
            >
              + نگارش مقاله جدید
            </button>

            {activeArticleDetail?.revisions && activeArticleDetail.revisions.length > 0 && (
              <div style={{ marginTop: 18, borderTop: "1px solid #F2EEE9", paddingTop: 12 }}>
                <strong style={{ fontSize: "0.85rem", display: "block", marginBottom: 8 }}>نسخه‌های مقاله</strong>
                {activeArticleDetail.revisions.map((r) => (
                  <div key={r.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", padding: "4px 0" }}>
                    <span>نسخه {r.revisionNo}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminCmsRestoreArticle(activeArticleDetail.id, r.revisionNo);
                        flash("ok", `نسخه ${r.revisionNo} بازیابی شد.`);
                        await selectArticleForEdit(activeArticleDetail.slug);
                      }}
                      style={{ border: "none", background: "transparent", color: "#5C2E42", fontWeight: 700, cursor: "pointer" }}
                    >
                      بازگردانی
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "grid", gap: 18 }}>
            <form onSubmit={handleSaveArticle} style={{ ...cardStyle, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <h2 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>ویرایشگر مقاله + دستیار سئوی فارسی</h2>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button type="button" onClick={() => void runAutoLink()} style={btnSecondary}>لینک‌سازی داخلی خودکار</button>
                  <button type="button" onClick={() => void runLiveSeoCheck()} style={btnSecondary}>محاسبه امتیاز سئو</button>
                  {activeArticleDetail && (
                    <button
                      type="button"
                      onClick={async () => {
                        await adminCmsDeleteArticle(activeArticleDetail.id);
                        flash("ok", "مقاله حذف شد.");
                        setActiveArticleDetail(null);
                        await loadAll();
                      }}
                      style={{ ...btnSecondary, color: "#9E3B3B" }}
                    >
                      حذف مقاله
                    </button>
                  )}
                  <button type="submit" style={btnPrimary}>ذخیره در مجله</button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  نامک (Slug)
                  <input value={artSlug} onChange={(e) => setArtSlug(e.target.value)} required placeholder="barrier-repair-2026" style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  عنوان مقاله
                  <input value={artTitle} onChange={(e) => setArtTitle(e.target.value)} required placeholder="عنوان تخصصی مقاله" style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  دسته‌بندی
                  <input aria-label="دسته‌بندی مقاله" value={artCategory} onChange={(e) => setArtCategory(e.target.value)} style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  وضعیت انتشار
                  <select aria-label="وضعیت انتشار مقاله" value={artStatus} onChange={(e) => setArtStatus(e.target.value as CmsArticleDto["status"])} style={inputStyle}>
                    <option value="DRAFT">پیش‌نویس</option>
                    <option value="IN_REVIEW">بازبینی علمی</option>
                    <option value="SCHEDULED">زمان‌بندی‌شده</option>
                    <option value="PUBLISHED">منتشرشده در مجله</option>
                    <option value="ARCHIVED">آرشیو</option>
                  </select>
                </label>
                {artStatus === "SCHEDULED" && (
                  <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    زمان انتشار زمان‌بندی‌شده
                    <input
                      aria-label="زمان انتشار مقاله"
                      type="datetime-local"
                      value={artScheduledAt}
                      onChange={(e) => setArtScheduledAt(e.target.value)}
                      style={{ ...inputStyle, direction: "ltr" }}
                    />
                  </label>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  عنوان انگلیسی (اختیاری)
                  <input aria-label="عنوان انگلیسی مقاله" value={artTitleEn} onChange={(e) => setArtTitleEn(e.target.value)} placeholder="Barrier Repair Science" style={{ ...inputStyle, direction: "ltr" }} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  تصویر کاور (URL)
                  <input aria-label="تصویر کاور مقاله" value={artCoverImageUrl} onChange={(e) => setArtCoverImageUrl(e.target.value)} placeholder="/images/v6/journal-cover.png" style={{ ...inputStyle, direction: "ltr" }} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  برچسب‌ها (با ویرگول)
                  <input aria-label="برچسب‌های مقاله" value={artTags} onChange={(e) => setArtTags(e.target.value)} placeholder="سرامید, سد پوستی, آبرسانی" style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  زمان مطالعه (دقیقه)
                  <input aria-label="زمان مطالعه مقاله" type="number" min={1} value={artReadTimeMin} onChange={(e) => setArtReadTimeMin(e.target.value)} style={{ ...inputStyle, direction: "ltr" }} />
                </label>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, alignItems: "end" }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  عنوان سئو (Meta Title)
                  <input aria-label="عنوان سئو مقاله" value={artMetaTitle} onChange={(e) => setArtMetaTitle(e.target.value)} placeholder="عنوان اختصاصی موتور جستجو" style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  توضیحات سئو (Meta Description)
                  <input aria-label="توضیحات سئو مقاله" value={artMetaDescription} onChange={(e) => setArtMetaDescription(e.target.value)} placeholder="توضیح متا حداکثر ۱۶۰ کاراکتر" style={inputStyle} />
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44, fontSize: "0.84rem", fontWeight: 600, cursor: "pointer" }}>
                  <input type="checkbox" checked={artIsFeatured} onChange={(e) => setArtIsFeatured(e.target.checked)} />
                  مقاله ویژه (Featured در مجله)
                </label>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  کلمه کلیدی کانونی سئو
                  <input aria-label="کلمه کلیدی مقاله" value={artKeyword} onChange={(e) => setArtKeyword(e.target.value)} placeholder="مثلاً سرم هیالورونیک اسید" style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  کدهای SKU محصولات مرتبط
                  <input aria-label="SKU مرتبط مقاله" value={artSkus} onChange={(e) => setArtSkus(e.target.value)} placeholder="DMV-SRM-30H, DMV-MST-50" style={inputStyle} />
                </label>
                <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                  نام نویسنده
                  <input aria-label="نام نویسنده مقاله" value={artAuthor} onChange={(e) => setArtAuthor(e.target.value)} style={inputStyle} />
                </label>
              </div>

              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                چکیده / توضیحات متا
                <input value={artExcerpt} onChange={(e) => setArtExcerpt(e.target.value)} required placeholder="خلاصه مقاله برای کارت مجله و متا تگ سئو" style={inputStyle} />
              </label>

              <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                متن کامل مقاله (Markdown + تیترهای ##)
                <textarea rows={10} value={artBody} onChange={(e) => setArtBody(e.target.value)} required style={{ ...inputStyle, minHeight: 220 }} />
              </label>

              {/* Live Article Markdown Preview */}
              <div style={{ padding: 16, borderRadius: 14, background: "#FFFFFF", border: "1px dashed #E8E2DC" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <strong style={{ fontSize: "0.85rem", color: "#5C2E42" }}>پیش‌نمایش زنده مقاله در مجله</strong>
                  {artSlug && (
                    <Link href={`/magazine/${artSlug}`} style={{ fontSize: "0.78rem", color: "#3D1F2D", fontWeight: 700, textDecoration: "none" }}>
                      مشاهده صفحه مقاله ↗
                    </Link>
                  )}
                </div>
                <h3 style={{ margin: "0 0 6px", fontSize: "1.05rem", color: "#3D1F2D" }}>{artTitle || "عنوان مقاله"}</h3>
                <p style={{ margin: "0 0 10px", fontSize: "0.82rem", color: "#594F53" }}>{artExcerpt}</p>
                <div style={{ display: "grid", gap: 6, fontSize: "0.82rem", color: "#1F1A1C", lineHeight: 1.75 }}>
                  {artBody.split(/\n{2,}/).slice(0, 6).map((blk, i) =>
                    blk.trim().startsWith("#") ? (
                      <h4 key={i} style={{ margin: "6px 0 2px", fontSize: "0.92rem", color: "#5C2E42" }}>
                        {blk.replace(/^#+\s*/, "")}
                      </h4>
                    ) : (
                      <p key={i} style={{ margin: 0 }}>{blk}</p>
                    ),
                  )}
                </div>
              </div>
            </form>

            {seoAudit && (
              <div style={cardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 800, margin: 0 }}>
                    تحلیل‌گر سئوی فارسی (الگوی Rank-Math 100 امتیازی)
                  </h3>
                  <span style={{ padding: "4px 14px", borderRadius: 999, background: seoAudit.score >= 70 ? "#EBF3EF" : "#FBF6EC", color: seoAudit.score >= 70 ? "#2B5E4B" : "#7A5C33", fontWeight: 800 }}>
                    امتیاز: {seoAudit.score} از ۱۰۰ (رتبه {seoAudit.grade}) • {seoAudit.wordCount} کلمه
                  </span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 8 }}>
                  {seoAudit.checks.map((chk) => (
                    <div key={chk.key} style={{ padding: "8px 12px", borderRadius: 10, background: chk.passed ? "#EBF3EF" : "#FBF6EC", fontSize: "0.82rem", border: `1px solid ${chk.passed ? "#CFE3D9" : "#F7F2E8"}` }}>
                      <strong>{chk.passed ? "✓" : "!"} ({chk.points}/{chk.maxPoints}):</strong> {chk.tipFa}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CLINICAL CLAIMS & BATCH GOVERNANCE */}
      {tab === "claims" && (
        <div className="dv-bo-split">
          <form onSubmit={handleCreateClaim} style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, margin: 0 }}>
                {editingClaimId ? "ویرایش ادعای علمی" : "ثبت ادعای علمی / کنترل سری ساخت در DB"}
              </h2>
              {editingClaimId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingClaimId(null);
                    setClaimStatement("");
                    setClaimEvidence("");
                    setClaimStatus("DRAFT");
                  }}
                  style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.76rem" }}
                >
                  انصراف
                </button>
              )}
            </div>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              SKU محصول مرتبط
              <input aria-label="SKU ادعای علمی" value={claimSku} onChange={(e) => setClaimSku(e.target.value)} style={inputStyle} />
            </label>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              کد بچ / سری ساخت
              <input aria-label="کد بچ ادعای علمی" value={claimBatch} onChange={(e) => setClaimBatch(e.target.value)} required style={inputStyle} />
            </label>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              متن ادعای بالینی قابل نمایش
              <textarea rows={3} value={claimStatement} onChange={(e) => setClaimStatement(e.target.value)} required placeholder="مثلاً کاهش تبخیر آب اپیدرمی طی ۴۸ ساعت" style={{ ...inputStyle, minHeight: 80 }} />
            </label>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              شماره سند آزمایشگاهی / COA
              <input value={claimEvidence} onChange={(e) => setClaimEvidence(e.target.value)} required placeholder="ISO-22716-LAB-2026" style={inputStyle} />
            </label>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              وضعیت چرخه تأیید
              <select value={claimStatus} onChange={(e) => setClaimStatus(e.target.value as ClinicalClaimDto["status"])} style={inputStyle}>
                <option value="DRAFT">پیش‌نویس</option>
                <option value="UNDER_REVIEW">در حال ممیزی</option>
                <option value="APPROVED">تأییدشده</option>
                <option value="PUBLISHED">منتشرشده روی محصول</option>
              </select>
            </label>
            <button type="submit" style={btnPrimary}>
              {editingClaimId ? "ذخیره تغییرات ادعا" : "ثبت در پایگاه داده حاکمیت"}
            </button>
          </form>

          <div style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, margin: 0 }}>دفتر کل ادعاهای علمی و انطباق رگولاتوری</h2>
            {claims.map((c) => {
              const badge = STATUS_BADGES[c.status] ?? STATUS_BADGES.DRAFT;
              return (
                <div key={c.id} style={{ padding: 14, borderRadius: 14, border: "1px solid #F2EEE9", background: "#FFFFFF", display: "grid", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <strong style={{ color: "#3D1F2D" }}>{c.productSku ?? "عمومی"} • بچ {c.batchCode}</strong>
                    <span style={{ padding: "3px 10px", borderRadius: 999, background: badge.bg, color: badge.color, fontSize: "0.76rem", fontWeight: 700 }}>
                      {badge.label}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem" }}>{c.claimStatementFa}</p>
                  <div style={{ fontSize: "0.78rem", color: "#705649" }}>سند: {c.evidenceRef}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClaimId(c.id);
                        setClaimSku(c.productSku ?? "");
                        setClaimBatch(c.batchCode);
                        setClaimStatement(c.claimStatementFa);
                        setClaimEvidence(c.evidenceRef);
                        setClaimStatus(c.status);
                      }}
                      style={btnSecondary}
                    >
                      ویرایش
                    </button>
                    <button type="button" onClick={() => void handleClaimTransition(c.id, "APPROVED")} style={btnSecondary}>تایید QA</button>
                    <button type="button" onClick={() => void handleClaimTransition(c.id, "PUBLISHED")} style={btnSecondary}>انتشار در ویترین</button>
                    <button type="button" onClick={() => void handleClaimTransition(c.id, "EXPIRED")} style={btnSecondary}>انقضا</button>
                    <button type="button" onClick={() => void handleClaimTransition(c.id, "RECALLED")} style={{ ...btnSecondary, color: "#9E3B3B" }}>فراخوان فوری</button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await cmsDeleteClaim(c.id);
                          if (editingClaimId === c.id) setEditingClaimId(null);
                          flash("ok", "ادعای علمی حذف شد.");
                          await loadAll();
                          await reloadCms();
                        } catch (err) {
                          flash("err", err instanceof Error ? err.message : "خطا در حذف ادعا");
                        }
                      }}
                      style={{ ...btnSecondary, color: "#9E3B3B" }}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: MENUS, FAQS & SEO REDIRECTS */}
      {tab === "navigation" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 20 }}>
          <div style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, margin: 0 }}>منوساز زنده هدر و فوتر</h2>
            <div style={{ display: "grid", gap: 6 }}>
              <select aria-label="محل نمایش منو" value={menuLoc} onChange={(e) => setMenuLoc(e.target.value as CmsMenuItemDto["location"])} style={inputStyle}>
                <option value="HEADER">منوی بالای سایت (Header)</option>
                <option value="FOOTER_SHOP">ستون فروشگاه فوتر</option>
                <option value="FOOTER_COMPANY">ستون برند و آزمایشگاه فوتر</option>
                <option value="FOOTER_PANEL">ستون پنل‌ها و مدیریت فوتر</option>
              </select>
              <input aria-label="عنوان لینک" value={menuLabel} onChange={(e) => setMenuLabel(e.target.value)} placeholder="عنوان لینک (مثلاً راهنمای پوست)" style={inputStyle} />
              <input aria-label="آدرس لینک" value={menuHref} onChange={(e) => setMenuHref(e.target.value)} placeholder="/p/skincare-guide" style={{ ...inputStyle, direction: "ltr" }} />
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={async () => {
                    await adminCmsUpsertMenu(
                      { location: menuLoc, labelFa: menuLabel, href: menuHref, sortOrder: menus.length + 1, isActive: true },
                      editingMenuId ?? undefined,
                    );
                    setEditingMenuId(null);
                    setMenuLabel("");
                    setMenuHref("/p/");
                    flash("ok", editingMenuId ? "آیتم منو بروزرسانی شد." : "آیتم منو اضافه شد و در هدر/فوتر سایت اعمال می‌گردد.");
                    await loadAll();
                    await reloadCms();
                  }}
                  style={{ ...btnPrimary, flex: 1 }}
                >
                  {editingMenuId ? "ذخیره ویرایش منو" : "+ افزودن به منو"}
                </button>
                {editingMenuId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMenuId(null);
                      setMenuLabel("");
                      setMenuHref("/p/");
                    }}
                    style={btnSecondary}
                  >
                    انصراف
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
              {menus.map((m) => (
                <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#FFFFFF", borderRadius: 10, fontSize: "0.82rem" }}>
                  <span><strong>[{m.location}]</strong> {m.labelFa} ({m.href})</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMenuId(m.id);
                        setMenuLoc(m.location);
                        setMenuLabel(m.labelFa);
                        setMenuHref(m.href);
                      }}
                      style={{ border: "none", background: "transparent", color: "#5C2E42", fontWeight: 700, cursor: "pointer" }}
                    >
                      ویرایش
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminCmsDeleteMenu(m.id);
                        if (editingMenuId === m.id) setEditingMenuId(null);
                        await loadAll();
                        await reloadCms();
                      }}
                      style={{ border: "none", background: "transparent", color: "#9E3B3B", cursor: "pointer" }}
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, margin: 0 }}>مدیریت سوالات متداول (FAQ)</h2>
            <select aria-label="دسته‌بندی FAQ" value={faqCat} onChange={(e) => setFaqCat(e.target.value)} style={inputStyle}>
              <option value="HOME">صفحه اصلی</option>
              <option value="SUPPORT">پشتیبانی و پیگیری</option>
              <option value="LOYALTY">باشگاه مشتریان</option>
            </select>
            <input aria-label="متن پرسش" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="پرسش متداول..." style={inputStyle} />
            <textarea aria-label="متن پاسخ" rows={3} value={faqA} onChange={(e) => setFaqA(e.target.value)} placeholder="پاسخ دقیق..." style={{ ...inputStyle, minHeight: 80 }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={async () => {
                  await adminCmsUpsertFaq(
                    { category: faqCat, questionFa: faqQ, answerFa: faqA, sortOrder: faqs.length + 1, isActive: true },
                    editingFaqId ?? undefined,
                  );
                  setEditingFaqId(null);
                  setFaqQ("");
                  setFaqA("");
                  flash("ok", editingFaqId ? "پرسش متداول بروزرسانی شد." : "پرسش متداول در دیتابیس ذخیره شد.");
                  await loadAll();
                  await reloadCms();
                }}
                style={{ ...btnPrimary, flex: 1 }}
              >
                {editingFaqId ? "ذخیره ویرایش سوال" : "+ افزودن سوال متداول"}
              </button>
              {editingFaqId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingFaqId(null);
                    setFaqQ("");
                    setFaqA("");
                  }}
                  style={btnSecondary}
                >
                  انصراف
                </button>
              )}
            </div>
            <div style={{ display: "grid", gap: 6 }}>
              {faqs.map((f) => (
                <div key={f.id} style={{ padding: 10, background: "#FFFFFF", borderRadius: 10, fontSize: "0.82rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <strong>[{f.category}] {f.questionFa}</strong>
                    <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFaqId(f.id);
                          setFaqCat(f.category);
                          setFaqQ(f.questionFa);
                          setFaqA(f.answerFa);
                        }}
                        style={{ border: "none", background: "transparent", color: "#5C2E42", fontWeight: 700, cursor: "pointer" }}
                      >
                        ویرایش
                      </button>
                      <button type="button" onClick={async () => { await adminCmsDeleteFaq(f.id); if (editingFaqId === f.id) setEditingFaqId(null); await loadAll(); }} style={{ border: "none", background: "transparent", color: "#9E3B3B", cursor: "pointer" }}>حذف</button>
                    </div>
                  </div>
                  <p style={{ margin: "4px 0 0", color: "#594F53" }}>{f.answerFa}</p>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...cardStyle, display: "grid", gap: 12 }}>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, margin: 0 }}>مدیریت ریدایرکت‌های سئو (301/302)</h2>
            <input aria-label="مسیر مبدا" value={redirSrc} onChange={(e) => setRedirSrc(e.target.value)} placeholder="/old-url" style={{ ...inputStyle, direction: "ltr" }} />
            <input aria-label="مسیر مقصد" value={redirDst} onChange={(e) => setRedirDst(e.target.value)} placeholder="/new-url" style={{ ...inputStyle, direction: "ltr" }} />
            <button
              type="button"
              onClick={async () => {
                await adminCmsUpsertRedirect({ sourcePath: redirSrc, targetPath: redirDst, statusCode: 301, isActive: true });
                flash("ok", "قانون ریدایرکت ثبت شد.");
                await loadAll();
              }}
              style={btnPrimary}
            >
              ثبت ریدایرکت 301
            </button>
            <div style={{ display: "grid", gap: 6 }}>
              {redirects.map((r) => (
                <div key={r.id} style={{ display: "flex", justifyContent: "space-between", padding: 8, background: "#FFFFFF", borderRadius: 10, fontSize: "0.8rem" }}>
                  <span style={{ direction: "ltr" }}>{r.sourcePath} → {r.targetPath} ({r.statusCode})</span>
                  <button type="button" onClick={async () => { await adminCmsDeleteRedirect(r.id); await loadAll(); }} style={{ border: "none", background: "transparent", color: "#9E3B3B", cursor: "pointer" }}>حذف</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: MEDIA LIBRARY */}
      {tab === "media" && (
        <div style={{ ...cardStyle, display: "grid", gap: 16 }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>کتابخانه متمرکز رسانه و تصاویر محصولات</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, alignItems: "end" }}>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              عنوان تصویر
              <input value={mediaTitle} onChange={(e) => setMediaTitle(e.target.value)} placeholder="مثلاً تصویر سرم هیالورونیک" style={inputStyle} />
            </label>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              آدرس URL یا مسیر محلی
              <input aria-label="آدرس تصویر رسانه" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} style={{ ...inputStyle, direction: "ltr" }} />
            </label>
            <button
              type="button"
              onClick={async () => {
                await adminCmsUploadMedia({
                  filename: mediaUrl.split("/").pop() || "asset.png",
                  titleFa: mediaTitle || "تصویر جدید",
                  mime: "image/png",
                  url: mediaUrl,
                });
                flash("ok", "تصویر در کتابخانه ثبت شد.");
                await loadAll();
              }}
              style={btnPrimary}
            >
              ثبت با URL
            </button>
            <label style={{ fontSize: "0.82rem", fontWeight: 600 }}>
              یا آپلود مستقیم فایل
              <input aria-label="انتخاب فایل تصویر برای آپلود" type="file" accept="image/*" onChange={handleMediaFileUpload} style={{ display: "block", marginTop: 6 }} />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 12 }}>
            {media.map((m) => (
              <div key={m.id} style={{ padding: 10, borderRadius: 14, border: "1px solid #F2EEE9", background: "#FFFFFF", display: "grid", gap: 6 }}>
                <img src={m.resolvedUrl} alt={m.altFa || m.titleFa} style={{ width: "100%", height: 110, objectFit: "contain", borderRadius: 8, background: "#FFF" }} />
                <strong style={{ fontSize: "0.8rem" }}>{m.titleFa}</strong>
                <div style={{ fontSize: "0.72rem", color: "#705649", wordBreak: "break-all" }}>{m.resolvedUrl}</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(m.resolvedUrl);
                      flash("ok", "آدرس تصویر کپی شد.");
                    }}
                    style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem", flex: 1 }}
                  >
                    کپی لینک
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminCmsDeleteMedia(m.id);
                      await loadAll();
                    }}
                    style={{ ...btnSecondary, minHeight: 32, padding: "0 10px", fontSize: "0.74rem", color: "#9E3B3B" }}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </BackofficeWorkspaceShell>
  );
}
