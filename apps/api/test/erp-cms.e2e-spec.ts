import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { applyAppConfig } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';
import { calculatePersianSeoScore, applyPersianAutoLinks } from '../src/modules/cms/seo-analyzer';

/**
 * Integrated CMS & ERP verification suite (SEO Analyzer, Auto-Linker,
 * Promos, SiteBlocks, Claims governance & GL validation).
 */
describe('CMS & ERP Integration (e2e)', () => {
  let app: INestApplication;

  const store = {
    blocks: new Map<string, Record<string, unknown>>(),
    coupons: new Map<string, Record<string, unknown>>(),
    customers: new Map<string, Record<string, unknown>>(),
    glAccounts: [
      { id: 'acc-1010', code: '1010', nameFa: 'بانک و درگاه', type: 'ASSET', balanceMinor: 0 },
      { id: 'acc-4000', code: '4000', nameFa: 'فروش', type: 'REVENUE', balanceMinor: 0 },
    ],
    glLines: [
      { debitMinor: 1_500_000, creditMinor: 0 },
      { debitMinor: 0, creditMinor: 1_500_000 },
    ],
    auditLogs: [] as Array<Record<string, unknown>>,
    entityChanges: [] as Array<Record<string, unknown>>,
  };

  const fakePrisma = {
    $connect: async () => undefined,
    $disconnect: async () => undefined,
    $transaction: async <T>(fn: (tx: unknown) => Promise<T>): Promise<T> => fn(fakePrisma),
    siteBlock: {
      findMany: jest.fn(async () => Array.from(store.blocks.values())),
      findUnique: jest.fn(async ({ where }: { where: { key: string } }) => store.blocks.get(where.key) ?? null),
      upsert: jest.fn(async ({ where, create, update }: { where: { key: string }; create: Record<string, unknown>; update: Record<string, unknown> }) => {
        const prev = store.blocks.get(where.key);
        const row = prev
          ? { ...prev, ...update, version: ((prev.version as number) || 1) + 1 }
          : { id: `blk-${store.blocks.size + 1}`, ...create };
        store.blocks.set(where.key, row);
        return row;
      }),
    },
    siteMenuItem: { findMany: jest.fn(async () => []) },
    faqItem: { findMany: jest.fn(async () => []) },
    cmsPage: {
      findMany: jest.fn(async () => []),
      updateMany: jest.fn(async () => ({ count: 1 })),
    },
    cmsArticle: {
      findMany: jest.fn(async () => []),
      updateMany: jest.fn(async () => ({ count: 2 })),
    },
    clinicalClaim: { findMany: jest.fn(async () => []) },
    category: { findMany: jest.fn(async () => []) },
    seoRedirect: { findMany: jest.fn(async () => []) },
    promoCoupon: {
      findUnique: jest.fn(async ({ where }: { where: { code: string } }) => store.coupons.get(where.code) ?? null),
    },
    glAccount: {
      findMany: jest.fn(async () => store.glAccounts),
    },
    glJournalLine: {
      findMany: jest.fn(async () => store.glLines),
    },
    customerProfile: {
      findMany: jest.fn(async () => Array.from(store.customers.values())),
      findUnique: jest.fn(async ({ where }: { where: { phone: string } }) => store.customers.get(where.phone) ?? null),
      upsert: jest.fn(async ({ where, create, update }: { where: { phone: string }; create: Record<string, unknown>; update: Record<string, unknown> }) => {
        const prev = store.customers.get(where.phone);
        const row = prev ? { ...prev, ...update } : { id: `cust-${store.customers.size + 1}`, ...create };
        store.customers.set(where.phone, row);
        return row;
      }),
    },
    loyaltyLedger: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => ({ id: 'll-1', createdAt: new Date(), ...data })),
    },
    auditLog: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const entry = { id: `aud-${store.auditLogs.length + 1}`, createdAt: new Date(), ...data };
        store.auditLogs.push(entry);
        return entry;
      }),
    },
    entityChangeLog: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const entry = { id: `chg-${store.entityChanges.length + 1}`, createdAt: new Date(), ...data };
        store.entityChanges.push(entry);
        return entry;
      }),
    },
  };

  beforeAll(async () => {
    process.env.ADMIN_API_KEY = 'test-erp-cms-key';
    store.blocks.set('site.announcement', {
      id: 'blk-1',
      key: 'site.announcement',
      titleFa: 'اطلاعیه',
      group: 'storefront',
      isPublished: true,
      version: 1,
      dataJson: { active: true, textFa: 'ارسال رایگان آزمایشی' },
    });
    store.coupons.set('DERMALIGHT10', {
      id: 'cp-1',
      code: 'DERMALIGHT10',
      titleFa: 'تخفیف ۱۰٪',
      discountType: 'PERCENT',
      value: 10,
      minOrderMinor: 1_000_000,
      maxDiscountMinor: 1_500_000,
      maxUses: null,
      usedCount: 0,
      isActive: true,
      expiresAt: null,
    });

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(fakePrisma)
      .compile();

    app = moduleRef.createNestApplication();
    applyAppConfig(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('computes 100-pt Persian SEO score and auto-links keywords cleanly', () => {
    const body =
      '## ساختار سد دفاعی پوست\n' +
      Array.from({ length: 45 }, () => 'سد دفاعی پوست با سرامید و سرم هیالورونیک اسید تقویت می‌شود.').join(' ');
    const res = calculatePersianSeoScore({
      title: 'مراقبت از سد دفاعی پوست',
      excerpt: 'راهنمای علمی سد دفاعی پوست با فرمولاسیون ملایم',
      slug: 'skin-barrier-guide',
      focusKeyword: 'سد دفاعی پوست',
      body,
    });
    expect(res.score).toBeGreaterThanOrEqual(80);
    expect(res.wordCount).toBeGreaterThanOrEqual(150);

    const linked = applyPersianAutoLinks('برای آبرسانی عمیق از سرم هیالورونیک اسید استفاده کنید.', [
      { phrase: 'سرم هیالورونیک اسید', href: '/products/ethereal-hyaluronic-serum' },
    ]);
    expect(linked.insertedCount).toBe(1);
    expect(linked.bodyMd).toContain('[سرم هیالورونیک اسید](/products/ethereal-hyaluronic-serum)');
  });

  it('GET /api/v1/cms/bootstrap returns live SiteBlocks and saves updates with audit trail', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/cms/blocks')
      .set('x-admin-key', 'test-erp-cms-key')
      .send({
        key: 'site.announcement',
        titleFa: 'نوار بالای سایت',
        group: 'storefront',
        dataJson: { active: true, textFa: 'نسخه زنده CMS منتشر شد' },
        isPublished: true,
      })
      .expect(201);

    const res = await request(app.getHttpServer()).get('/api/v1/cms/bootstrap').expect(200);
    expect(res.body.blocks['site.announcement'].textFa).toBe('نسخه زنده CMS منتشر شد');
    expect(store.auditLogs.length).toBeGreaterThanOrEqual(1);
    expect(store.entityChanges.length).toBeGreaterThanOrEqual(1);
  });

  it('POST /api/v1/promos/validate enforces server-authoritative discounts & shipping', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/promos/validate')
      .send({ code: 'dermalight10', subtotalMinor: 3_000_000 })
      .expect(201);
    expect(res.body.valid).toBe(true);
    expect(res.body.discountMinor).toBe(300_000);
    expect(res.body.shippingMinor).toBe(550_000);
    expect(res.body.totalMinor).toBe(3_250_000);
  });

  it('POST /api/v1/admin/erp/gl/journals rejects unbalanced double-entry journals', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/admin/erp/gl/journals')
      .set('x-admin-key', 'test-erp-cms-key')
      .send({
        description: 'سند نامتوازن تستی',
        refType: 'MANUAL',
        refId: 'test-unbalanced',
        lines: [
          { accountCode: '1010', debitMinor: 500_000, creditMinor: 0 },
          { accountCode: '4000', debitMinor: 0, creditMinor: 400_000 },
        ],
      })
      .expect(400);
  });

  it('POST /api/v1/admin/cms/publish-scheduled and GET /export promote scheduled items & snapshot CMS', async () => {
    const pubRes = await request(app.getHttpServer())
      .post('/api/v1/admin/cms/publish-scheduled')
      .set('x-admin-key', 'test-erp-cms-key')
      .expect(201);
    expect(pubRes.body.promotedPages).toBe(1);
    expect(pubRes.body.promotedArticles).toBe(2);

    const expRes = await request(app.getHttpServer())
      .get('/api/v1/admin/cms/export')
      .set('x-admin-key', 'test-erp-cms-key')
      .expect(200);
    expect(expRes.body.schemaVersion).toBe('dermalight-cms-v2');
    expect(expRes.body.counts.blocks).toBeGreaterThanOrEqual(1);
  });

  it('GET /api/v1/admin/erp/gl/trial-balance & customer loyalty adjustment persist and audit', async () => {
    const tb = await request(app.getHttpServer())
      .get('/api/v1/admin/erp/gl/trial-balance')
      .set('x-admin-key', 'test-erp-cms-key')
      .expect(200);
    expect(tb.body.isBalanced).toBe(true);
    expect(tb.body.totalDebitMinor).toBe(1_500_000);

    const adj = await request(app.getHttpServer())
      .post('/api/v1/admin/erp/customers/09121112233/loyalty-adjust')
      .set('x-admin-key', 'test-erp-cms-key')
      .send({ deltaPoints: 120, note: 'هدیه کمپین VIP' })
      .expect(201);
    expect(adj.body.profile.loyaltyPoints).toBe(120);
    expect(adj.body.profile.loyaltyTier).toBe('نقره‌ای');

    const custList = await request(app.getHttpServer())
      .get('/api/v1/admin/erp/customers')
      .set('x-admin-key', 'test-erp-cms-key')
      .expect(200);
    expect(custList.body.items.length).toBeGreaterThanOrEqual(1);
  });
});
