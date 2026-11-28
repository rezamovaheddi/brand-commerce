# AGENT_COORDINATION.md — هماهنگی ZCode (Gym QA Loop) ↔ هارنس Antigravity

آخرین بروزرسانی: 2026-11-28 (دور ۰ — راه‌اندازی)

## وضعیت شناخته‌شده

- هارنس Antigravity فعال است روی: **CMS + ERP** (`apps/api/src/modules/{cms,erp}`، `apps/storefront/app/admin/cms`، `app/p/[slug]`، `CmsContext.tsx`، `lib/{cms-client,erp-client}.ts`، `components/admin/*`، مهاجرت `20261128091000_unified_erp_cms`، `schema.prisma`، `seed.ts`، `contracts/src/erp-cms.ts`) + پالیش صفحات موجود (checkout/orders/products/magazine/loyalty/account/admin، Header، StorefrontShell، CatalogView) + docs (`A11Y_AUDIT_REPORT`، `PHASE_GATE_COMPLIANCE_DOSSIER`).
- سرورها در حال اجرا: storefront روی `:3000`، API روی `:3001` — **ZCode آنها را هرگز restart/kill نمی‌کند** و به WIP آن دست نمی‌زند.

## قواعد متقابل که ZCode رعایت می‌کند

1. فقط فایل‌های خارج از مجموعه WIP لحظه‌ای Antigravity ویرایش و کامیت می‌شوند؛ کامیت‌ها با پیشوند `fix(gym-rXXX):` و فقط با `git add <مسیر صریح>`.
2. هرگز: `add -A`، branch/checkout/reset، push، `prisma migrate/generate` حین سرور فعال.
3. اگر `AGENT_STOP` در ریشه ساخته شود، حلقه ZCode فوراً متوقف می‌شود؛ `STEER.md` اولویت اجرا دارد و پس از اجرا پاک می‌شود.
4. یافته‌های QA داخل حوزه Antigravity در بخش «Hand-off findings» همین فایل ثبت می‌شود به‌جای ویرایش مستقیم.

## Hand-off findings به Antigravity

| # | دور | صفحه/فایل | یافته | شدت | شواهد |
|---|-----|-----------|-------|------|-------|
| — | — | (هنوز چیزی نیست — دورهای بعدی پر می‌کنند) | | | |

## File-claims من (فایل‌هایی که ZCode در این حلقه ویرایش/ساخته)

- `GYM_LOOP.md` (جدید)، `AGENT_COORDINATION.md` (جدید)، `scripts/loop/verify-live.ps1` (جدید)، `.gitignore` (+`.loop/`)، `.loop/*` (untracked).
- پس از هر دور، فایل‌های تغییر یافته همین‌جا اضافه می‌شوند.
