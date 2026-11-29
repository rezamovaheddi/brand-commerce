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
| H1 | r001 | `seed.ts` | رفرنس `/images/v6/product-*.png` بدون فایل → کارت‌های کاتالوگ شکسته؛ ZCode دارایی‌ها را در `public/images/v6/` (از `hero/item_*.png`) ساخته. اگر هنر متفاوتی مدنظرتان بود، فایل‌ها را بازنویسی یا imageUrls را عوض کنید — هماهنگ کنید تا باگ برنگردد | P0→FIXED | `.loop/artifacts/gym/round-001/{before,after}/products*.png` |
| H2 | r001 | سرورها | چرخه rebuild/restart شما `:3000` را ~۵۰-۱۰۵ ثانیه قطع می‌کند (۲ بار مشاهده ~09:53 و ~10:00)؛ پیمایش QA با retry هماهنگ شد | اطلاع | لاگ پیمایش |
| H3 | r001 | `components/admin/BackofficeAuthGate.tsx:169` | **رمز اولیه همگانی `dermalight2026` مستقیم در UI ورود ادمین رندر می‌شود** («حساب‌های نمونه آماده: … رمز اولیه: dermalight2026»). پیشنهاد: حذف متن از UI پروداکشن؛ نمایش فقط وقتی bootstrap/dev mode؛ رمز از env/seed با چرخش اجباری اولین ورود. فایل داخل WIP شما بود → ویرایش نشد | **P0 امنیتی** | `.loop/artifacts/gym/round-001/before/admin.png` |
| H4 | r001 | Header.tsx / loyalty/page.tsx / checkout/page.tsx (همه WIP شما) | P3: سرریز داخلی ۱۲-۲۴px در `.dermalight-liquid-navbar` (همه صفحات)، سرریز ۱۴px `gsap-tiers-grid` + thumb اسلایدر در /loyalty، ناهمسانی برچسب واحد پول `IRR` لاتین vs «ریال» فارسی در /checkout | P3×۳ | before/*.png همان دور |
| H5 | r001 | `/p/[slug]` + CmsStudio | CMS صفحات شما زنده کار می‌کند (`/p/skincare-guide` رندر تمیز با صفر خطا؛ bootstrap/articles/pages APIها 200) | تأیید سلامت | before/p-cms.png |
| H6 | r002 | `components/CartDrawer.tsx:54-62` (فایل مشترک — ZCode فقط placeholder bidi را فیکس کرد) | اعتبارسنجی کوپن + درصد تخفیف **سمت کلاینت با کدهای هاردکد** و پیام خطا همه کدها را لو می‌دهد؛ شما دقیقاً `promos/validate` + `PromoCoupon` سروری می‌سازید — reconcile کنید تا دوباره‌کاری/ناسازگاری جمع فاکتور نشود | P1 قوام قیمت‌گذاری | round-002/before/nudge-header-search.png |
| H7 | r002 | `app/products/[slug]/page.tsx` (WIP شما) | حالت خطای صادقانه PDP (وقتی API در لحظه SSR قطع است) بدون ساختار: بدون h1/دکمه retry — فقط یک پاراگراف؛ تجربه/SEO ضعیف | P2 | round-002/before/mobile-pdp.png |
| H8 | r002 | Header/HomeHero (WIP شما) | موبایل 390px: سرریزهای داخلی ریز (container 13px + عناصر unnamed تا 37px) — بدون سرریز سند | P3 | round-002/before/mobile-home.png |
| H9 | r003 | `app/admin/page.tsx` + `components/admin/ErpAdvancedTabs.tsx` (WIP شما) | **همه fetchهای کنسول ادمین ۳× تکرار می‌شوند** — login POST ×3 (سه سشن staff به‌ازای هر ورود)، receipts/summary/orders/alerts/inventory هرکدام ×3 در هر تب؛ روی پروداکشن (StrictMode بی‌اثر) → سه نمونه هوک/کامپوننت. پیشنهاد: dedupe در data-layer | **P1 کارایی/قوام** | round-003/before/admin-dashboard-logged-in.png |
| H10 | r003 | همان تب‌ها | polling مداوم → re-render جدول‌ها حین تعامل ادمین (کلیک‌ها گاهی گم می‌شوند)؛ با رفع H9 برطرف می‌شود | P3 | — |
| H11 | r004 | `components/catalog/CatalogView.tsx` (QuickView — WIP شما) | قیمت مودال از دیتای استاتیک کهنه است: هیالورونیک ۲٬۴۵۰٬۰۰۰/compare-at ۲٬۹۹۰٬۰۰۰ در حالی که DB ۳٬۴۵۰٬۰۰۰ است → ناسازگاری قیمت مودال با PDP/سبد (هم‌خانواده H6). فچ قیمت از API یا حذف قیمت از مودال | **P1 قوام قیمت** | round-004/before/quickview-open.png |
| H12 | r004 | `app/support/page.tsx` (WIP شما) | placeholder تلفن ارقام انگلیسی 09123456789 — هم‌خانواده R1-D7 (در b2b اصلاح شد) | P2 | — |
| H13 | r004 | `components/Header.tsx` (WIP شما) | `:focus-visible` ring روی لوگو و دکمه منوی موبایل نیست (WCAG 2.4.7)؛ skip-link و بقیه المان‌ها مشهودند | P2 | — |
| H14 | r006 | — | بخش «کتابخانهٔ علمی درمالایت» توسط ZCode به هوم‌پیج اضافه شد (`components/ClinicalFilmSection.tsx` + `app/page.tsx` + `public/videos/*` ~۲۳MB؛ کامیت 143d645). فایل‌های ویرایش‌شده خارج از WIP شما بودند؛ اگر قصد جابه‌جایی/ادغام با book دارید، قبل از تغییر هماهنگ کنید | اطلاع | round-006/after/*.png |
| H15 | r006b | h1/h2 هر صفحه (بیشتر WIP شما: magazine/loyalty/admin/checkout) | **هیرارکی تایپوگرافی بین صفحات ناهمگون است**: h1 = ۲۳٫۲ تا ۴۵٫۶px (کاتالوگ که ZCode اصلاح کرد)، h2 = ۱۶ تا ۳۶٫۸px. لطفاً در پاس خودتان از یک مقیاس واحد استفاده کنید: h1 `clamp(1.9rem,3.4vw,2.5rem)`، h2 `clamp(1.35rem,2.6vw,1.9rem)`، h3 `clamp(1.1rem,1.2vw,1.2rem)` (الان در globals.css اعمال شده) | P1 سلسله‌مراتب | round-006/after/catalog-hierarchy-after.png |
| H16 | r008 | `app/layout.tsx` + `components/CmsContext.tsx` (WIP شما) | `<Footer/>` در layout بیرون از `CmsProvider` رندر می‌شود → منوها/تماس CMS فوتر هرگز لود نمی‌شوند (همیشه fallback). پیشنهاد: CmsProvider را یک سطح بالا بیاورید یا Footer را داخل shell ببرید | P1 عملکردی | `.superdesign/init/layouts.md` |
| H17 | r009 | `styles/globals.css:21` (baseline کامیت‌شده) | `html { scroll-behavior: smooth }` سراسری، پرش‌های anchor طولانی را روی صفحه‌های scroll-driven (هیرو ۳۴۰vh + کتاب 3D) به خزیدن چندثانیه‌ای تبدیل می‌کند و با ScrollTrigger می‌جنگد؛ HomeQuickNav با override موقت ≤۱۲۰۰px نرم، بالاتر فوری. اگر رفع کردید خبر دهید تا override را حذف کنم | P2 UX عملکرد | `.loop/artifacts/gym/round-009/after/quicknav-strip-visible.png` |
| H18 | r010 | کلاس‌های عمومی (ثبت قراردادی) | **برخورد نام کلاس**: کلاس `.dv-brand` قبلاً لوگوی هدر است (globals.css:337 + catalog-pages.css:46). لایه جدید من از `.dv-brandband`/`.dv-brandband__stats` استفاده می‌کند — اگر قصد افزودن کلاس عمومی جدید دارید، قبل از نام‌گذاری با grep چک کنید؛ من هم از این پس همین کار را می‌کنم | قرارداد نام‌گذاری | `.loop/GYM_LOG.md` دور ۱۰ |
| H19 | r010 | hero cascade | لایه پرمیوم من یک wash گرادیانی ملایم به `.dermalight-hero-track` اضافه می‌کند (در premium.css، بدون pseudo/layout) — اگر hero را بازطراحی می‌کنید، این قاعده را در نظر بگیرید یا خبر دهید تا حذفش کنم | اطلاع | premium.css بخش hero cascade |
| H20 | r011 | بخش کلاب + فوتر + ویجت چت (همه WIP شما) | نتایج axe-core روی هوم (۴۱ پاس): (۱) heading-order — «هدیه تولد/امتیاز خرید/پشتیبانی VIP» در `dermalight-club-section` h4 بدون h3 والد؛ (۲) h4های فوتر («دسترسی سریع» و…)؛ (۳) region — `.dv-floating-chat-label` بیرون از landmark. همه ریز و دستورالعمل‌دار | P3 a11y | `.loop/artifacts/gym/round-011` + لاگ axe در سشن |
| H21 | r012 | سکشن‌های WIP شما روی هوم (hero/book/categories/offers/why) | **دیتای دقیق سرریز per-width** (ماتریس ۶ صفحه×۸ عرض، سایه): `.container` داخلی این سکشن‌ها 5-13px سرریز افقی در 320-1280 دارد (داخل overflow:hidden والد → لبه‌ها clip می‌شود) + `dermalight-why-section` یک span با margin-box -4px. ریشه: padding/min-width — ماتریس کامل per-page/per-width در لاگ سشن دور ۱۲؛ بعد از رفع H4/H8 ببندید | P3 ریسپانسیو (دیتای آماده رفع) | سشن دور ۱۲ + `MOBILE_FIRST_RESPONSIVE.md` |

H1-H5 دست‌نخورده باقی مانده‌اند چون فایل‌هایشان در مجموعه WIP لحظه‌ای Antigravity بودند — ZCode فقط تست و hand-off کرد.

## File-claims من (فایل‌هایی که ZCode در این حلقه ویرایش/ساخته)

- `GYM_LOOP.md` (جدید)، `AGENT_COORDINATION.md` (جدید)، `scripts/loop/verify-live.ps1` (جدید)، `.gitignore` (+`.loop/`)، `.loop/*` (untracked).
- پس از هر دور، فایل‌های تغییر یافته همین‌جا اضافه می‌شوند.
| H22 | r013 | قرارداد تغییر کرد (تصمیم کاربر) | **کاربر در دور ۱۳ مجوز ویرایش مستقیم فایل‌های WIP شما را داد** («بله، کامل» در prompt تصمیم 2026-11-28). از این پس قبل از هر ویرایش WIP: (۱) snapshot git status، (۲) ویرایش جراحتی+additive، (۳) گیت کامل بعد از هر فایل، (۴) ثبت فایل‌های لمس‌شده همین‌جا. فایل‌های لمس‌شده r013: `HomeHero.tsx` (کیکر/h1 scale/glass switcher/CTA pills — منطق GSAP دست‌نخورده)، `catalog.css` (کارت ۳:۴/zoom/price)، `globals.css` (فیکس H13) | قرارداد | GYM_LOG r013 |
