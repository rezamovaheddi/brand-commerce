# مأموریت حلقه پیوسته خودترمیمی و خودقوی‌سازی — نسخه اداپت‌شده برای مخزن brand-commerce (DERMAVIA)

> این فایل اداپت سه پرامپت اصلی (Downloads/1.1.md، 2.1.md، 3.1.md — نوشته‌شده برای مخزن `aroux30/site` با Visual Page Builder و مرجع المنتور) به واقعیت این مخزن است: **NestJS 11 + Next.js 15 fa/RTL + Prisma/PostgreSQL**، بدون ویرایشگر بصری، بدون مرجع المنتور روی این ماشین، با ۲۳ مسیر زنده فرانت‌اند.

## ۰) قرارداد همزیستی با هارنس Antigravity (خط قرمز شماره صفر — مقدم بر همه چیز)

هارنس Antigravity همزمان روی همین working tree کار می‌کند و WIP در جریان است (ماژول‌های `cms/` و `erp/` API، صفحات `app/admin/cms`، `app/p/[slug]`، `CmsContext.tsx`، `lib/cms-client.ts`، `lib/erp-client.ts`، `components/admin/*`، مهاجرت `20261128091000_unified_erp_cms`، `schema.prisma`، `seed.ts`، `contracts/src/erp-cms.ts` + پالیش صفحات موجود).

1. پیش از شروع هر دور، اسنپ‌شات تازه از `git status --porcelain` گرفته و در `.loop/wip_snapshot.txt` ثبت می‌شود؛ پیش از هر ویرایش، mtime فایل هدف چک می‌شود.
2. **ممنوع**: ویرایش/کامیت هر فایل داخل مجموعه WIP فعلی Antigravity. باگ‌های یافت‌شده در آن حوزه فقط در `AGENT_COORDINATION.md` تحویل می‌شوند.
3. **ممنوع**: `git add -A`، `git add .`، `git commit -a` — فقط add با مسیر صریح فایل‌های خودم.
4. **ممنوع**: کشتن/ری‌استارت سرورهای زنده `:3000` و `:3001` (مالکیت Antigravity/کاربر)، و `prisma migrate`/`generate` حین API فعال (EPERM/DLL).
5. **ممنوع**: branch/checkout/reset — همه روی `main` کار می‌کنیم؛ ایزولاسیون با کامیت‌های اتمیک `fix(gym-rXXX):` تضمین می‌شود. *(انحراف آگاهانه و مستند از اصل «شاخه ایزوله» پرامپت اصلی: checkout در working-tree مشترک، کانتکست کاری Antigravity را هم جابه‌جا می‌کند و مخرب است.)*
6. **هرگز push نکن** (ردیموتی وجود ندارد).
7. کنترل انسانی: فایل `AGENT_STOP` در ریشه → توقف فوری. فایل `STEER.md` در ریشه → اجرای دستور آن اولویت اول، سپس حذف فایل.

## ۱) خطوط قرمز پروژه‌محور (جایگزین خطوط قرمز اصلی)

1. **فایل‌های append-only**: `docs/execution/TEST_EVIDENCE_INDEX.md` و همه PNGهای `docs/evidence/` فقط اضافه؛ هرگز بازنویسی/حذف.
2. **مهاجرت‌های اعمال‌شده** `packages/database/prisma/migrations/**` دست‌نخوردنی.
3. **حوزه Antigravity** (ماژول‌های cms/erp API، صفحات admin/cms و app/p/[slug]، CmsContext، cms-client، erp-client، components/admin، contracts erp-cms، migration unified_erp_cms، schema.prisma، seed.ts): فقط تست و گزارش — ویرایش ممنوع.
4. **حفظ ۱۰۰٪ شواهد**: هیچ اسکرین‌شات/آرتیفکتی پاک نشود — همه در `.loop/artifacts/gym/round-XXX/before/` و `/after/` می‌مانند.
5. **ممنوعیت دستکاری تست**: هیچ skip/only/حذف assertion. در گیت نهایی هر دور، هر ۴ سوئیت jest کامل + tsc هر workspace + eslint باید سبز باشند.
6. **ممنوعیت دور زدن Vision**: هیچ دوری بدون عکس before/after واقعی از مرورگر زنده و باز کردن مستقیم تک‌تک PNGها با Vision معتبر نیست.
7. **قانون ثبت بدون حذف (Zero-Omission)**: هر یافته P0 تا P3 با مختصات/مسیر عکس در `.loop/state_ledger.json` ثبت شود.
8. ورودی‌های فارسی ترمینال در Git-Bash mojibake آرایشی دارد — **وضعیت HTTP معیار است**.

## ۲) گیت‌های تست اداپت‌شده (به‌جای «pytest ۶۲۲ + vitest ۳۶۹»)

```bash
npm test -w @bc/contracts && npm test -w @bc/domain && npm test -w @bc/api && npm run test:e2e -w @bc/api   # 183+ تست
npx tsc -p apps/storefront --noEmit          # و در صورت تغییر بک‌اند: npx tsc -p apps/api --noEmit (و packages/*)
npm run lint
```

- فرانت‌اند فعلاً صفر تست دارد؛ افزودن سوئیت تست storefront در صورت نیاز مجاز و مطلوب است.
- مرورگر: در مخزن playwright/puppeteer نصب نیست و برای حفظ `package.json`/`package-lock.json` مشترک، **نصب پرهیز می‌شود** — از ابزار مرورگر محیط (browser-use) استفاده کن. اگر روزی نصب لازم شد، فقط با هماهنگی صریح.

## ۳) نردبان وزنه‌های اداپت‌شده (سطوح واقعی این فروشگاه)

وضعیت از `.loop/GYM_LOG.md` + `.loop/state_ledger.json` خوانده می‌شود؛ تا پاک شدن کامل یک وزنه (صفر P0/P1 و سپس صفر P2 همان وزنه) به وزنه بعدی نرو.

- **وزنه ۱ — ۵ کیلو (واضحات)**: صفحات `/`، `/products`، یک `/products/[slug]`، `/cart`، `/checkout`، `/orders`، `/admin`، `/b2b/apply`، `/support`، `/magazine`، `/p/[slug]` (فقط تست)، `/design-system`، `/loyalty`، `/about`، `/contact`، `/compare`: خطای کنسول/pageerror، Hydration، 4xx/5xx شبکه، لینک/دکمه مرده، سرریز افقی (`scrollWidth > clientWidth`)، هم‌پوشانی/بریدگی متن RTL، رنگ نامعتبر/پرش به #000، دکمه مخفی، `window.alert/confirm` بومی.
- **وزنه ۲ — ۱۵ کیلو (نوج زنده فلوهای مصرف‌کننده)**: فیلتر/جستجو/صفحه‌بندی `CatalogView`، QuickView، سبد (تغییر تعداد/حذف)، add-to-cart روی PDP، مقایسه، جستجوی هدر، CartDrawer، اعتبارسنجی checkout (تلفن/کدپستی فارسی)، ثبت سفارش + پرداخت sandbox + رفاند، OOS (ناموجود).
- **وزنه ۳ — ۲۵ کیلو (پنل‌ها و B2B)**: `/admin` (سفارش‌ها/موجودی/تنظیم/CRM/audit)، `/b2b/apply` + پورتال RFQ با کلید سازمانی، `/support`، `/account`، `/loyalty`، `/magazine`، تست خواندنی `CmsStudio`؛ guardها (بدون کلید → 401/404، کلید غلط → 401).
- **وزنه ۴ — ۴۰ کیلو (ریسپانسیو + RTL + WCAG)**: ۱۴۴۰×۹۰۰ / ۷۶۸×۱۰۲۴ / ۳۹۰×۸۴۴ + `npm run contrast:check` + `npm run a11y:audit` + بازرسی چشمی. (دارک‌مود اثر فعال ندارد — `design-tokens-v2.css` ایمپورت نشده؛ مستند و به‌جای آن تمرکز روی Light/RTL.)
- **وزنه ۵ — ۵۵ کیلو (پایداری)**: صفحه سنگین (کاتالوگ کامل)، edge cases (ورودی فارسی طولانی/خالی، قطع API و honest-error، حفظ سبد)، `npm run budget:check`، `regression:verify`، `arch:fitness`.
- **وزنه ۶ — ۷۰ کیلو (پاریتی دیزاین‌سیستم برند — جایگزین پورت المنتور که اینجا معنا ندارد)**: پاریتی `tokens/brand.tokens.json` (DTCG) ↔ `styles/tokens.css` (`--dv-*`) ↔ `generated-tokens.css`، پاریتی با پروتوتایپ `_sources/dermavia/DERMAVIA_ETHEREAL_V6_ALPHA`، گزارش `TOKEN_PARITY`، حذف دوگانگی توکن.
- **وزنه ۷ — بی‌پایان**: میکرو-UX: hover/focus کیبورد، toast/خطاها، میکروتایپوگرافی فارسی، next/dynamic برای باندل، کارایی.

## ۴) چرخه اجباری هر دور (۷ قدم)

1. **کارنامه**: `.loop/GYM_LOG.md`، `.loop/state_ledger.json`، `git log -8 --oneline`؛ بروزرسانی `.loop/wip_snapshot.txt` از `git status --porcelain`؛ چک `AGENT_STOP`/`STEER.md`؛ smoke: GET `/` و health.
2. **شکار زنده + Vision**: مرورگر واقعی روی `http://127.0.0.1:3000`؛ جمع‌آوری console/network/computed؛ اسکرین‌شات در `.loop/artifacts/gym/round-XXX/before/`؛ **الزامی: باز کردن همه PNGها با Vision**؛ ثبت یافته‌ها؛ انتخاب خوشه ۴-۸ باگ هم‌ریشه P0/P1 (یا پاکسازی P2 همان وزنه پس از صفر شدن P0/P1). یافته‌های حوزه Antigravity → `AGENT_COORDINATION.md`.
3. **اصلاح ریشه‌ای**: در لایه‌های مربوط (UI ← client lib ← API ← domain/contracts)؛ فقط فایل‌های خارج از WIP Antigravity؛ بدون استاب/هاردکد.
4. **قفل رگرسیون**: برای هر باگ، حداقل یک assertion واقعی به jest (unit/e2e) یا چک اسکریپتی دائمی.
5. **verify-live**: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/loop/verify-live.ps1` — سلامت سرورها بدون ری‌استارت (هات‌ریلود dev را پوشش می‌دهد).
6. **اثبات بعد**: همان نماها در `after/`؛ مقایسه Vision با before؛ گیت کامل تست‌ها (بند ۲). در بن‌بست پس از ۲ تلاش: revert فقط تغییرات خودم (`git checkout -- <فایل‌های خودم>`)، ثبت در `.loop/NEEDS_HUMAN.md`، رفتن به باگ بعدی.
7. **ثبت**: کامیت اتمیک `fix(gym-rXXX):` فقط با مسیرهای صریح؛ آپدیت `GYM_LOG` + `state_ledger` + گزارش دور؛ یافته‌های حوزه Antigravity در `AGENT_COORDINATION.md`.

**پایان**: پس از صفر شدن وزنه‌های ۱ تا ۵ + گیت کامل → عبارت `GYM_ALL_5_LEVELS_MASTERED`؛ پس از وزنه ۶ → `GYM_ALL_LEVELS_AND_BRAND_PARITY_MASTERED`.
