import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type {
  UpsertClaim,
  UpsertCmsArticle,
  UpsertCmsPage,
  UpsertFaqItem,
  UpsertMenuItem,
  UpsertSiteBlock,
} from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../admin/audit.service';
import { applyPersianAutoLinks, calculatePersianSeoScore } from './seo-analyzer';

@Injectable()
export class CmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async getBootstrap() {
    await this.publishDueScheduledContent('auto-bootstrap').catch(() => null);
    const [blocks, menus, faqs, featuredArticles, claims, categories, redirects] = await Promise.all([
      this.prisma.siteBlock.findMany({ where: { isPublished: true } }),
      this.prisma.siteMenuItem.findMany({
        where: { isActive: true },
        orderBy: [{ location: 'asc' }, { sortOrder: 'asc' }],
      }),
      this.prisma.faqItem.findMany({
        where: { isActive: true },
        orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
      }),
      this.prisma.cmsArticle.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: 12,
      }),
      this.prisma.clinicalClaim.findMany({
        where: { status: { in: ['PUBLISHED', 'RECALLED'] } },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.seoRedirect.findMany({ where: { isActive: true } }),
    ]);

    const blocksMap: Record<string, unknown> = {};
    for (const b of blocks) {
      blocksMap[b.key] = b.dataJson;
    }

    return {
      blocks: blocksMap,
      menus: {
        header: menus.filter((m) => m.location === 'HEADER'),
        footerShop: menus.filter((m) => m.location === 'FOOTER_SHOP'),
        footerCompany: menus.filter((m) => m.location === 'FOOTER_COMPANY'),
        footerPanel: menus.filter((m) => m.location === 'FOOTER_PANEL'),
      },
      faqs,
      articles: featuredArticles,
      claims,
      categories,
      redirects,
    };
  }

  // ---- Site Blocks & Theme Studio ------------------------------------------

  async listSiteBlocks() {
    return { items: await this.prisma.siteBlock.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] }) };
  }

  async upsertSiteBlock(input: UpsertSiteBlock, actorId: string) {
    const existing = await this.prisma.siteBlock.findUnique({ where: { key: input.key } });
    const row = await this.prisma.siteBlock.upsert({
      where: { key: input.key },
      update: {
        titleFa: input.titleFa,
        group: input.group,
        dataJson: input.dataJson as Prisma.InputJsonValue,
        isPublished: input.isPublished,
        version: { increment: 1 },
        updatedBy: actorId,
      },
      create: {
        key: input.key,
        titleFa: input.titleFa,
        group: input.group,
        dataJson: input.dataJson as Prisma.InputJsonValue,
        isPublished: input.isPublished,
        version: 1,
        updatedBy: actorId,
      },
    });
    await this.auditService.record({
      action: 'CMS_BLOCK_UPSERT',
      entityType: 'site_block',
      entityId: row.id,
      actorId,
      detailsJson: { key: row.key, version: row.version },
    });
    await this.auditService.recordEntityChange({
      entityType: 'site_block',
      entityId: row.id,
      operation: existing ? 'UPDATE' : 'CREATE',
      actorId,
      changes: [{ field: input.key, oldValue: existing?.dataJson ?? null, newValue: input.dataJson }],
    });
    return row;
  }

  // ---- Block Page Builder + Revisions --------------------------------------

  async listPages(includeAll = false) {
    const items = await this.prisma.cmsPage.findMany({
      where: includeAll ? undefined : { status: 'PUBLISHED' },
      orderBy: { updatedAt: 'desc' },
    });
    return { items };
  }

  async getPageBySlug(slug: string, allowDraft = false) {
    const page = await this.prisma.cmsPage.findUnique({
      where: { slug },
      include: { revisions: { orderBy: { revisionNo: 'desc' }, take: 15 } },
    });
    if (!page || (!allowDraft && page.status !== 'PUBLISHED')) {
      throw new NotFoundException('صفحه مورد نظر یافت نشد');
    }
    return page;
  }

  async upsertPage(input: UpsertCmsPage, actorId: string) {
    const bodyText = input.sectionsJson
      .map((s) => `${s.titleFa} ${s.subtitleFa ?? ''} ${s.bodyFa ?? ''} ${(s.items ?? []).map((i) => `${i.title} ${i.description ?? ''}`).join(' ')}`)
      .join('\n## ');
    const seo = calculatePersianSeoScore({
      title: input.titleFa,
      excerpt: input.summaryFa ?? '',
      body: bodyText,
      slug: input.slug,
      focusKeyword: input.focusKeyword,
    });

    const existing = await this.prisma.cmsPage.findUnique({
      where: { slug: input.slug },
      include: { revisions: { orderBy: { revisionNo: 'desc' }, take: 1 } },
    });

    const page = await this.prisma.cmsPage.upsert({
      where: { slug: input.slug },
      update: {
        titleFa: input.titleFa,
        titleEn: input.titleEn ?? null,
        summaryFa: input.summaryFa ?? null,
        status: input.status,
        sectionsJson: input.sectionsJson as unknown as Prisma.InputJsonValue,
        seoJson: (input.seoJson ?? {}) as Prisma.InputJsonValue,
        focusKeyword: input.focusKeyword ?? null,
        seoScore: seo.score,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : existing?.publishedAt ?? null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
        updatedBy: actorId,
      },
      create: {
        slug: input.slug,
        titleFa: input.titleFa,
        titleEn: input.titleEn ?? null,
        summaryFa: input.summaryFa ?? null,
        status: input.status,
        sectionsJson: input.sectionsJson as unknown as Prisma.InputJsonValue,
        seoJson: (input.seoJson ?? {}) as Prisma.InputJsonValue,
        focusKeyword: input.focusKeyword ?? null,
        seoScore: seo.score,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
        createdBy: actorId,
        updatedBy: actorId,
      },
    });

    const nextRevNo = (existing?.revisions?.[0]?.revisionNo ?? 0) + 1;
    await this.prisma.cmsPageRevision.create({
      data: {
        pageId: page.id,
        revisionNo: nextRevNo,
        titleFa: page.titleFa,
        sectionsJson: page.sectionsJson as Prisma.InputJsonValue,
        seoJson: (page.seoJson ?? undefined) as Prisma.InputJsonValue | undefined,
        note: input.note ?? `نسخه ${nextRevNo}`,
        createdBy: actorId,
      },
    });

    await this.auditService.record({
      action: 'CMS_PAGE_SAVE',
      entityType: 'cms_page',
      entityId: page.id,
      actorId,
      detailsJson: { slug: page.slug, status: page.status, revisionNo: nextRevNo, seoScore: seo.score },
    });
    return { page, seo };
  }

  async restorePageRevision(pageId: string, revisionNo: number, actorId: string) {
    const rev = await this.prisma.cmsPageRevision.findUnique({
      where: { pageId_revisionNo: { pageId, revisionNo } },
    });
    if (!rev) throw new NotFoundException('نسخه صفحه یافت نشد');
    const updated = await this.prisma.cmsPage.update({
      where: { id: pageId },
      data: {
        titleFa: rev.titleFa,
        sectionsJson: rev.sectionsJson as Prisma.InputJsonValue,
        seoJson: (rev.seoJson ?? undefined) as Prisma.InputJsonValue | undefined,
        status: 'DRAFT',
        updatedBy: actorId,
      },
    });
    await this.auditService.record({
      action: 'CMS_PAGE_RESTORE',
      entityType: 'cms_page',
      entityId: pageId,
      actorId,
      detailsJson: { restoredRevision: revisionNo },
    });
    return updated;
  }

  async deletePage(id: string, actorId: string) {
    await this.prisma.cmsPage.delete({ where: { id } });
    await this.auditService.record({
      action: 'CMS_PAGE_DELETE',
      entityType: 'cms_page',
      entityId: id,
      actorId,
    });
    return { deleted: true };
  }

  // ---- Editorial Articles + Revisions --------------------------------------

  async listArticles(includeAll = false, category?: string) {
    const items = await this.prisma.cmsArticle.findMany({
      where: {
        ...(includeAll ? {} : { status: 'PUBLISHED' }),
        ...(category ? { category } : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { publishedAt: 'desc' }, { createdAt: 'desc' }],
    });
    return { items };
  }

  async getArticleBySlug(slug: string, allowDraft = false) {
    const article = await this.prisma.cmsArticle.findUnique({
      where: { slug },
      include: { revisions: { orderBy: { revisionNo: 'desc' }, take: 15 } },
    });
    if (!article || (!allowDraft && article.status !== 'PUBLISHED')) {
      throw new NotFoundException('مقاله مورد نظر یافت نشد');
    }
    return article;
  }

  async upsertArticle(input: UpsertCmsArticle, actorId: string) {
    const seo = calculatePersianSeoScore({
      title: input.titleFa,
      excerpt: input.excerptFa,
      body: input.bodyMd,
      slug: input.slug,
      focusKeyword: input.focusKeyword,
      metaTitle: input.metaTitle,
      metaDescription: input.metaDescription,
    });

    const existing = await this.prisma.cmsArticle.findUnique({
      where: { slug: input.slug },
      include: { revisions: { orderBy: { revisionNo: 'desc' }, take: 1 } },
    });

    const article = await this.prisma.cmsArticle.upsert({
      where: { slug: input.slug },
      update: {
        titleFa: input.titleFa,
        titleEn: input.titleEn ?? null,
        excerptFa: input.excerptFa,
        bodyMd: input.bodyMd,
        category: input.category,
        tagsJson: input.tagsJson as Prisma.InputJsonValue,
        coverImageUrl: input.coverImageUrl ?? null,
        readTimeMin: input.readTimeMin,
        authorName: input.authorName,
        relatedSkusJson: input.relatedSkusJson as Prisma.InputJsonValue,
        status: input.status,
        focusKeyword: input.focusKeyword ?? null,
        seoScore: seo.score,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
        isFeatured: input.isFeatured,
        publishedAt: input.status === 'PUBLISHED' ? existing?.publishedAt ?? new Date() : existing?.publishedAt ?? null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      },
      create: {
        slug: input.slug,
        titleFa: input.titleFa,
        titleEn: input.titleEn ?? null,
        excerptFa: input.excerptFa,
        bodyMd: input.bodyMd,
        category: input.category,
        tagsJson: input.tagsJson as Prisma.InputJsonValue,
        coverImageUrl: input.coverImageUrl ?? null,
        readTimeMin: input.readTimeMin,
        authorName: input.authorName,
        relatedSkusJson: input.relatedSkusJson as Prisma.InputJsonValue,
        status: input.status,
        focusKeyword: input.focusKeyword ?? null,
        seoScore: seo.score,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
        isFeatured: input.isFeatured,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
        scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      },
    });

    const nextRevNo = (existing?.revisions?.[0]?.revisionNo ?? 0) + 1;
    await this.prisma.cmsArticleRevision.create({
      data: {
        articleId: article.id,
        revisionNo: nextRevNo,
        titleFa: article.titleFa,
        bodyMd: article.bodyMd,
        note: input.note ?? `نسخه ${nextRevNo}`,
        createdBy: actorId,
      },
    });

    await this.auditService.record({
      action: 'CMS_ARTICLE_SAVE',
      entityType: 'cms_article',
      entityId: article.id,
      actorId,
      detailsJson: { slug: article.slug, status: article.status, revisionNo: nextRevNo },
    });

    return { article, seo };
  }

  async restoreArticleRevision(articleId: string, revisionNo: number, actorId: string) {
    const rev = await this.prisma.cmsArticleRevision.findUnique({
      where: { articleId_revisionNo: { articleId, revisionNo } },
    });
    if (!rev) throw new NotFoundException('نسخه مقاله یافت نشد');
    const updated = await this.prisma.cmsArticle.update({
      where: { id: articleId },
      data: { titleFa: rev.titleFa, bodyMd: rev.bodyMd, status: 'DRAFT' },
    });
    await this.auditService.record({
      action: 'CMS_ARTICLE_RESTORE',
      entityType: 'cms_article',
      entityId: articleId,
      actorId,
      detailsJson: { restoredRevision: revisionNo },
    });
    return updated;
  }

  async deleteArticle(id: string, actorId: string) {
    await this.prisma.cmsArticle.delete({ where: { id } });
    await this.auditService.record({
      action: 'CMS_ARTICLE_DELETE',
      entityType: 'cms_article',
      entityId: id,
      actorId,
    });
    return { deleted: true };
  }

  // ---- Menus & FAQs & Redirects --------------------------------------------

  async listMenus() {
    return {
      items: await this.prisma.siteMenuItem.findMany({
        orderBy: [{ location: 'asc' }, { sortOrder: 'asc' }],
      }),
    };
  }

  async upsertMenuItem(input: UpsertMenuItem & { id?: string }, actorId: string) {
    const row = input.id
      ? await this.prisma.siteMenuItem.update({
          where: { id: input.id },
          data: {
            location: input.location,
            labelFa: input.labelFa,
            href: input.href,
            badgeFa: input.badgeFa ?? null,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
            openInNewTab: input.openInNewTab,
          },
        })
      : await this.prisma.siteMenuItem.create({
          data: {
            location: input.location,
            labelFa: input.labelFa,
            href: input.href,
            badgeFa: input.badgeFa ?? null,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
            openInNewTab: input.openInNewTab,
          },
        });
    await this.auditService.record({
      action: 'CMS_MENU_UPSERT',
      entityType: 'site_menu_item',
      entityId: row.id,
      actorId,
    });
    return row;
  }

  async deleteMenuItem(id: string) {
    await this.prisma.siteMenuItem.delete({ where: { id } });
    return { deleted: true };
  }

  async listFaqs(category?: string, includeInactive = false) {
    return {
      items: await this.prisma.faqItem.findMany({
        where: {
          ...(category ? { category } : {}),
          ...(includeInactive ? {} : { isActive: true }),
        },
        orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
      }),
    };
  }

  async upsertFaq(input: UpsertFaqItem & { id?: string }, actorId: string) {
    const row = input.id
      ? await this.prisma.faqItem.update({
          where: { id: input.id },
          data: {
            category: input.category,
            questionFa: input.questionFa,
            answerFa: input.answerFa,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          },
        })
      : await this.prisma.faqItem.create({
          data: {
            category: input.category,
            questionFa: input.questionFa,
            answerFa: input.answerFa,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
          },
        });
    await this.auditService.record({
      action: 'CMS_FAQ_UPSERT',
      entityType: 'faq_item',
      entityId: row.id,
      actorId,
    });
    return row;
  }

  async deleteFaq(id: string) {
    await this.prisma.faqItem.delete({ where: { id } });
    return { deleted: true };
  }

  // ---- Clinical Claims Governance ------------------------------------------

  async listClaims(includeAll = false) {
    return {
      items: await this.prisma.clinicalClaim.findMany({
        where: includeAll ? undefined : { status: { in: ['PUBLISHED', 'APPROVED', 'RECALLED'] } },
        orderBy: { updatedAt: 'desc' },
      }),
    };
  }

  async upsertClaim(input: UpsertClaim & { id?: string }, actorId: string) {
    const data = {
      productId: input.productId ?? null,
      productSku: input.productSku ?? null,
      batchCode: input.batchCode,
      claimStatementFa: input.claimStatementFa,
      claimStatementEn: input.claimStatementEn ?? null,
      evidenceRef: input.evidenceRef,
      status: input.status,
      reviewerNote: input.reviewerNote ?? null,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
    };
    const row = input.id
      ? await this.prisma.clinicalClaim.update({ where: { id: input.id }, data })
      : await this.prisma.clinicalClaim.create({ data });
    await this.auditService.record({
      action: 'CMS_CLAIM_UPSERT',
      entityType: 'clinical_claim',
      entityId: row.id,
      actorId,
      detailsJson: { batchCode: row.batchCode, status: row.status },
    });
    return row;
  }

  async transitionClaim(id: string, status: UpsertClaim['status'], reviewerNote: string | undefined, actorId: string) {
    const existing = await this.prisma.clinicalClaim.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('ادعای علمی یافت نشد');

    const updated = await this.prisma.clinicalClaim.update({
      where: { id },
      data: {
        status,
        reviewerNote: reviewerNote ?? existing.reviewerNote,
        publishedAt: status === 'PUBLISHED' ? new Date() : existing.publishedAt,
      },
    });

    await this.auditService.recordEntityChange({
      entityType: 'clinical_claim',
      entityId: id,
      operation: 'STATUS_CHANGE',
      actorId,
      changes: [{ field: 'status', oldValue: existing.status, newValue: status }],
    });
    return updated;
  }

  async deleteClaim(id: string, actorId: string) {
    await this.prisma.clinicalClaim.delete({ where: { id } });
    await this.auditService.record({
      action: 'CMS_CLAIM_DELETE',
      entityType: 'clinical_claim',
      entityId: id,
      actorId,
    });
    return { deleted: true };
  }

  // ---- Media Asset Library -------------------------------------------------

  async listMedia(folder?: string) {
    const rows = await this.prisma.mediaAsset.findMany({
      where: folder ? { folder } : undefined,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        filename: true,
        titleFa: true,
        altFa: true,
        folder: true,
        mime: true,
        sizeBytes: true,
        url: true,
        createdBy: true,
        createdAt: true,
      },
    });
    return {
      items: rows.map((r) => ({
        ...r,
        resolvedUrl: r.url ?? `/backend/cms/media/${r.id}`,
      })),
    };
  }

  async uploadMedia(
    input: { filename: string; titleFa: string; altFa?: string; folder?: string; mime: string; url?: string; base64?: string },
    actorId: string,
  ) {
    const allowedMimes = new Set([
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
      'application/pdf',
      'video/mp4',
    ]);
    const normalizedMime = input.mime.trim().toLowerCase();
    if (!allowedMimes.has(normalizedMime)) {
      throw new BadRequestException('نوع فایل رسانه (MIME) مجاز نیست');
    }

    const cleanUrl = input.url?.trim();
    if (cleanUrl) {
      if (!/^(https?:\/\/|\/)/i.test(cleanUrl)) {
        throw new BadRequestException('آدرس رسانه باید با http://، https:// یا / شروع شود');
      }
    }

    let dataBytes: Uint8Array<ArrayBuffer> | undefined;
    let sizeBytes = 0;
    if (input.base64) {
      const cleaned = input.base64.includes(',') ? input.base64.split(',')[1] ?? '' : input.base64;
      const buf = Buffer.from(cleaned, 'base64');
      dataBytes = new Uint8Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)) as Uint8Array<ArrayBuffer>;
      sizeBytes = dataBytes.byteLength;
      if (sizeBytes > 2 * 1024 * 1024) {
        throw new BadRequestException('حداکثر حجم فایل رسانه ۲ مگابایت است');
      }
    } else if (!cleanUrl) {
      throw new BadRequestException('آدرس تصویر یا فایل الزامی است');
    }

    const row = await this.prisma.mediaAsset.create({
      data: {
        filename: input.filename,
        titleFa: input.titleFa,
        altFa: input.altFa ?? input.titleFa,
        folder: input.folder ?? 'general',
        mime: normalizedMime,
        sizeBytes,
        url: cleanUrl ?? null,
        dataBytes: dataBytes ?? null,
        createdBy: actorId,
      },
    });
    await this.auditService.record({
      action: 'CMS_MEDIA_UPLOAD',
      entityType: 'media_asset',
      entityId: row.id,
      actorId,
      detailsJson: { filename: row.filename, sizeBytes: row.sizeBytes },
    });
    return {
      id: row.id,
      filename: row.filename,
      titleFa: row.titleFa,
      altFa: row.altFa,
      folder: row.folder,
      mime: row.mime,
      sizeBytes: row.sizeBytes,
      resolvedUrl: row.url ?? `/backend/cms/media/${row.id}`,
    };
  }

  async getMediaBinary(id: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new NotFoundException('رسانه یافت نشد');
    return asset;
  }

  async deleteMedia(id: string) {
    await this.prisma.mediaAsset.delete({ where: { id } });
    return { deleted: true };
  }

  // ---- SEO Analyzer, Auto-Link & Redirects ---------------------------------

  async analyzeSeo(body: { title: string; excerpt?: string; body: string; slug: string; focusKeyword?: string; metaTitle?: string; metaDescription?: string }) {
    return calculatePersianSeoScore(body);
  }

  async autoLinkText(bodyMd: string) {
    const [products, articles] = await Promise.all([
      this.prisma.product.findMany({ where: { status: 'ACTIVE' }, select: { nameFa: true, slug: true } }),
      this.prisma.cmsArticle.findMany({ where: { status: 'PUBLISHED' }, select: { titleFa: true, slug: true } }),
    ]);
    const targets = [
      ...products.map((p) => ({ phrase: p.nameFa.replace(' اتیریال', '').replace(' درمالایت', ''), href: `/products/${p.slug}` })),
      ...articles.map((a) => ({ phrase: a.titleFa.split(':')[0] ?? a.titleFa, href: `/magazine/${a.slug}` })),
      { phrase: 'سرم هیالورونیک اسید', href: '/products/ethereal-hyaluronic-serum' },
      { phrase: 'ویتامین C', href: '/products/ethereal-vitamin-c-serum' },
      { phrase: 'سد دفاعی پوست', href: '/products/ethereal-barrier-moisturizer' },
      { phrase: 'ضدآفتاب', href: '/products/ethereal-sunscreen-spf50' },
    ];
    return applyPersianAutoLinks(bodyMd, targets, 4);
  }

  async listRedirects() {
    return { items: await this.prisma.seoRedirect.findMany({ orderBy: { createdAt: 'desc' } }) };
  }

  async upsertRedirect(input: { sourcePath: string; targetPath: string; statusCode?: number; isActive?: boolean }, actorId: string) {
    const row = await this.prisma.seoRedirect.upsert({
      where: { sourcePath: input.sourcePath },
      update: { targetPath: input.targetPath, statusCode: input.statusCode ?? 301, isActive: input.isActive ?? true },
      create: { sourcePath: input.sourcePath, targetPath: input.targetPath, statusCode: input.statusCode ?? 301, isActive: input.isActive ?? true },
    });
    await this.auditService.record({ action: 'CMS_REDIRECT_UPSERT', entityType: 'seo_redirect', entityId: row.id, actorId });
    return row;
  }

  async deleteRedirect(id: string) {
    await this.prisma.seoRedirect.delete({ where: { id } });
    return { deleted: true };
  }

  // ---- Scheduled Publishing & JSON Snapshot Export (Strapi/Sanity pattern) -

  async publishDueScheduledContent(actorId = 'scheduler') {
    const now = new Date();
    const [pagesRes, articlesRes] = await Promise.all([
      this.prisma.cmsPage.updateMany({
        where: { status: 'SCHEDULED', scheduledAt: { lte: now } },
        data: { status: 'PUBLISHED', publishedAt: now },
      }),
      this.prisma.cmsArticle.updateMany({
        where: { status: 'SCHEDULED', scheduledAt: { lte: now } },
        data: { status: 'PUBLISHED', publishedAt: now },
      }),
    ]);
    const promotedPages = pagesRes.count ?? 0;
    const promotedArticles = articlesRes.count ?? 0;
    if (promotedPages > 0 || promotedArticles > 0) {
      await this.auditService.record({
        action: 'CMS_SCHEDULED_PUBLISH',
        entityType: 'cms_scheduler',
        entityId: now.toISOString(),
        actorId,
        detailsJson: { promotedPages, promotedArticles },
      });
    }
    return { promotedPages, promotedArticles, checkedAt: now.toISOString() };
  }

  async exportAllCmsJson() {
    const [blocks, pages, articles, menus, faqs, redirects, claims] = await Promise.all([
      this.prisma.siteBlock.findMany({ orderBy: { key: 'asc' } }),
      this.prisma.cmsPage.findMany({ orderBy: { slug: 'asc' } }),
      this.prisma.cmsArticle.findMany({ orderBy: { slug: 'asc' } }),
      this.prisma.siteMenuItem.findMany({ orderBy: [{ location: 'asc' }, { sortOrder: 'asc' }] }),
      this.prisma.faqItem.findMany({ orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }] }),
      this.prisma.seoRedirect.findMany({ orderBy: { createdAt: 'desc' } }),
      this.prisma.clinicalClaim.findMany({ orderBy: { updatedAt: 'desc' } }),
    ]);
    return {
      exportedAt: new Date().toISOString(),
      schemaVersion: 'dermalight-cms-v2',
      counts: {
        blocks: blocks.length,
        pages: pages.length,
        articles: articles.length,
        menus: menus.length,
        faqs: faqs.length,
        redirects: redirects.length,
        claims: claims.length,
      },
      data: { blocks, pages, articles, menus, faqs, redirects, claims },
    };
  }
}
