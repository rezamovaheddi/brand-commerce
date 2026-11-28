# UI/UX Reference Library — DERMALIGHT (brand-commerce)

منبع: فهرست ۵۰ ریپو/افزونه/Skill + ۳۷ مرجع طراحی (پیشنهاد کاربر) — **اداپت‌شده به این مخزن**.
این مخزن **Next.js 15 + NestJS است، نه وردپرس**: هر قلم وردپرس‌محور صریحاً N/A علامت خورده تا کسی سراغش نرود. قاعده همیشگی هم برقرار است: package.json مشترک با هارنس Antigravity است — **هیچ dependency جدیدی نصب نمی‌شود**؛ ابزارها با `npx` موقت اجرا می‌شوند.

## وضعیت فعلی (به‌روز: دور ۱۱)

| گروه | وضعیت |
|---|---|
| AI Skills نصب‌شده در پروژه | ۶ مورد جدید + ۴۷ مهارت محلی موجود |
| ابزارهای QA اجراشدنی (بدون نصب) | axe-core و Lighthouse از طریق npx |
| مراجع طراحی فعال | ADA Cosmetics + آسوپ/Ordinary (الگو، نه کپی) |
| افزونه‌های وردپرسی | **N/A** (این پروژه وردپرس نیست) |

## ۱. مهارت‌های AI نصب‌شده (از فهرست ۵۰تایی، بخش سوم)

نصب‌شده در `.agents/skills/` (هرکدام SKILL.md):

| # | مهارت | منبع | کاربرد در این پروژه |
|---|---|---|---|
| ۴۷ | `web-design-guidelines` | vercel-labs/agent-skills | ممیزی UI در برابر Web Interface Guidelines (دسترس‌پذیری/فرم/ناوبری) |
| ۴۸ | `impeccable` | pbakaus/impeccable | ارتقای کیفیت بصری: تایپوگرافی، رنگ، motion، سلسله‌مراتب — موتور پیشنهاد ارتقا |
| ۴۹ | `baseline-ui` | ibelick/ui-skills | پاک‌سازی سریع anti-slop: spacing/hierarchy/typography |
| ۴۶ | `ui-ux-pro-max` | nextlevelbuilder | انتخاب استایل/پالت/فونت‌پرینگ/UX guidelines با دیتابیس جستجومحور |
| ۴۲a | `ui-visual-composition` | hueyexe/frontend-agent-skills | ترکیب‌بندی بصری سکشن‌ها و صفحات |
| ۴۲b | `forms-inputs-checkout` | hueyexe/frontend-agent-skills | فرم‌ها و checkout — قلب تجاری سایت |

مهارت‌های محلی هم‌پوشان که به آن‌ها ارجاع می‌دهیم: `uiux-master-design`، `design-taste-frontend`، `brand-ux-design`، `a11y-audit`، `design-token-engineering`، `contrast-and-color-audit`، `responsive-breakpoint-audit`.
N/A از همان فهرست: WordPress Skills (#41 — وردپرس نداریم)، Addy Osmani skills (#50 — پوشش‌داده‌شده با بالا)، AI Agent Skills Library (#45 — هم‌پوشان).

## ۲. ابزارهای QA — بدون دست‌زدن به package.json

| ابزار (فهرست) | اجرا | محدوده |
|---|---|---|
| axe-core (#13) | `npx axe-cli <url>` | نقض‌های WCAG خودکار |
| Lighthouse (#14) | `npx lighthouse <url> --quiet` | عملکرد/a11y/SEO |
| Pa11y (#16) | `npx pa11y <url>` | a11y تکرارپذیر |
| Playwright (#12) | **repo ندارد و عمداً نصب نمی‌شود** — ابزار مرورگر محیط | نوج تعاملی |
| Storybook (#11) | N/A فعلاً (کامپوننت-پoor؛ پس از ساخت primitives تصمیم جدا) | — |
| Lighthouse CI (#15) | پس از git remote/CI واقعی | — |

**قفل رگرسیون موجود**: `scripts/verify-catalog-assets.mjs` + گیت‌های jest/tsc/lint + `contrast:check` و `a11y:audit` مخزن.

## ۳. مراجع طراحی (بخش‌های ۱، ۲ و ۵ فهرست ۳۷تایی) — نقشه per-page

قاعده طلایی (از خود فهرست): **الگو بردار نه کپی؛ رفتار واقعی را در دسکتاپ و موبایل تحلیل کن** و محدودیت مالکیت معنوی uiux-master-design را رعایت کن.

| صفحه/سطح | مرجع اصلی | چه چیزی می‌گیریم | وضعیت |
|---|---|---|---|
| هوم — هویت/سلسله‌مراتب | **Aesop** (#28) | مینیمالیسم، عکاسی محصول، فضای سفید، روایت برند | لایه پرمیوم r010 نشسته؛ عمیق‌سازی هیرو = hand-off (WIP) |
| هوم — بخش علمی | **The Ordinary** (#30) | شفافیت ترکیبات، دسته‌بندی تخصصی، آموزش | ClinicalFilmSection + BrandStatement ✓ |
| کاتالوگ/PLP | **Sephora** (#35) + Baymard (#14) | فیلتر faceted، مرتب‌سازی، چگالی گرید، کارت ۳:۴ | CatalogView = WIP آنتاگریویتی → hand-off H20 پیشنهادها |
| PDP | Baymard + Tatcha (#36) | ساختار اعتماد، گالری، واریانت‌ها، CTA | PDP = WIP → hand-off |
| سبد/Checkout | **Baymard Institute** (تحقیقات checkout) | قوانین ۳۰گانه فرم checkout، نوار پیشرفت، کاهش اضطراب | checkout = WIP → hand-off |
| B2B | Sephora B2B/ساختار فروش سازمانی | فرم چندمرحله‌ای، شفافیت قیمت | b2b فایل‌های خودم ✓ (زود-فارسی، ۴۴px) |
| موبایل | **Mobbin** (#11) | الگوهای واقعی موبایل، ناوبری پایین | پاس ۳۹۰/۷۶۸ انجام شده؛ deep-dive بعدی |
| اصول | Laws of UX (#16) + NN/g (#15) | Fitts، Hick، peak-end — برای چینش CTA | راهنمای دائمی |
| گالری ایده | Awwwards/SiteInspire/Land-book (فقط الهام) | جهت بصری | موردی، نه دائمی |

N/A کامل: بخش ۴ فهرست (WordPress Showcase / Elementor Showcase — وردپرس نداریم).

## ۴. کتابخانه‌های فرانت‌اند (بخش اول فهرست) — تصمیم‌ها

| ابزار | تصمیم |
|---|---|
| GSAP (#17) | در مخزن هست (کتاب 3D) — فقط آنتاگریویتی دست می‌زند |
| Swiper (#18) | بدون npm: اسلایدرهای موجود CSS/JS بومی‌اند؛ در صورت نیاز بومی می‌سازیم (قاعده no-new-deps) |
| Lottie (#19) | فعلاً نه — وزن JS؛ انیمیشن‌ها CSS/GSAP موجود |
| **Lucide (#20)** | الگوی آیکون: SVG inline با stroke یکنواخت ۱.۵px داخل کامپوننت‌های خودم (هم‌خوان با وزن بصری برند) |
| axe-core/Lighthouse/Pa11y | با npx — بخش ۲ همین سند |

## ۵. چرخه اجرا (Reference → Design → Development → QA)

1. **Reference**: مرجع هر صفحه از جدول بخش ۳ + نوج واقعی دسکتاپ/موبایل
2. **Design**: `impeccable` + `ui-ux-pro-max` + `design-system.md` (قرارداد وفاداری برند) → واریانت در `.superdesign/design-variants/`
3. **Development**: فایل‌های خودم مستقیم؛ فایل‌های WIP آنتاگریویتی → hand-off H-series
4. **QA**: گیت‌های مخزن (۳۴۷ تست/tsc/lint/contrast/a11y) + npx axe/lighthouse + شواهد اسکرین‌شات

## ۶. نقشه اجرایی صفحه‌به‌صفحه (باقی‌مانده ارتقا)

| صفحه | اقدام بعدی | مرجع | مهارت |
|---|---|---|---|
| هوم — هیرو | بازطراحی سوئیچر واریانت + تایپ display (WIP آن‌ها → hand-off H21) | Aesop | impeccable |
| کاتالوگ | گرید ۳:۴، فیلتر چسبان، مرتب‌سازی (WIP → hand-off H22) | Sephora/Baymard | web-design-guidelines |
| PDP | بلوک اعتماد بالای CTA، گالری zoom (WIP → hand-off H23) | Baymard/Tatcha | ui-visual-composition |
| فرم‌ها | ممیزی کامل با مهارت فرم‌ها (فایل‌های خودم) | — | forms-inputs-checkout |
| موبایل | الگوهای Mobbin روی ناوبری پایین موجود (WIP → hand-off) | Mobbin | baseline-ui |
