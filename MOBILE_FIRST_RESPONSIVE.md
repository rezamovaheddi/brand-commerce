# MOBILE_FIRST_RESPONSIVE.md — دستورالعمل اجرایی دائمی (DERMALIGHT / brand-commerce)

منبع: «Mobile-First & Responsive Engineering Toolkit» کاربر — **اداپت‌شده به Next.js 15 + RTL فارسی** (موارد وردپرسی N/A). این فایل دستورالعمل اصلی همه دورهای آینده است. **مهم‌ترین اولویت مأموریت: موبایل‌فرست.**

## Mission

ممیزی، بازطراحی، پیاده‌سازی و راستی‌آزمایی کل فرانت‌اند برای تجربهٔ موبایل‌فرستِ یکدست، در دسترس و سریع — **بدون شکستن هویت بصری برند و بدون دست‌زدن به فایل‌های WIP آنتاگریویتی** (قرارداد AGENT_COORDINATION.md).

## ۱. استانداردهای الزامی (همه ایجنت‌ها)

| بخش | الزام |
|---|---|
| Layout | Mobile-First؛ Grid/Flexbox سیال؛ minmax/min/max |
| Typography | fluid با clamp() — مقیاس H15 (h1 clamp(1.9rem,3.4vw,2.5rem)…) |
| Breakpoints | مبتنی بر محتوا نه دستگاه؛ عرض‌های شکست موجود: 1024/860/820/768/720/640/600 (unify هدف H-series) |
| Navigation | منوی موبایل لمس‌پذیر؛ بدون تعامل hover-only |
| Buttons | هدف لمس ≥44px (برند) — استاندارد طراحی 44-48px |
| Images | aspect-ratio ثابت + next/image با سایز مناسب |
| Cards | تغییر هوشمند ستون‌ها (1→2→3→4/5) |
| Forms | inputmode/autocomplete درست؛ keyboard موبایل؛ خطای فارسی fa-zod |
| Tables | → کارت یا پیمایش افقی کنترل‌شده |
| Dialogs | focus trap، بستن آسان 44px، scrim برند |
| RTL | logical properties فقط؛ arrows/digits/alignment فارسی |
| Motion | reduced-motion همیشه محترم |

## ۲. ماتریس تست اجباری

عرض‌ها: **320 / 360 / 390 / 430 / 768 / 1024 / 1280 / 1440**
بررسی در هر عرض: بدون اسکرول افقی ناخواسته · بدون clip/overlap · تایپوگرافی خوانا · ناوبری سالم · اکشن‌های حیاتی مخفی نیستند · نسبت تصاویر سالم · فرم‌ها/دیالوگ‌ها در دسترس.
روی صفحات: `/` · `/products` · `/products/[slug]` · `/cart` · `/checkout` · `/b2b/apply` · `/support`.

## ۳. مهارت‌ها و ابزارهای این کار (نصب/تصمیم نهایی)

| منبع فهرست | وضعیت |
|---|---|
| #1 Jeo responsive-design | ✅ نصب شد (.agents/skills/responsive-design-jeo) — تشخیص breakpoint/overflow/reflow |
| #2 Wshobson responsive-design | ✅ نصب شد (responsive-design-wshobson) — container query/clamp/mobile-first |
| #3 PGraeff Frontend Design Pro | ⚠️ SKILL.md در ساختار مخزن یافت نشد → در دسترس نیست |
| #5 HTML & CSS (G1Joshi) | ✅ نصب شد (html-css) — Grid/Flexbox/container queries |
| #7/#8-11 Mobile UX Review/Auditor | N/A — اپ‌محور (طبق کاوِ خود سند) |
| Responsively App (#12) | جایگزین در محیط: setViewportSize مرورگر محیط (8 عرض ماتریس) |
| Playwright (#13) | در مخزن ممنوع (package.json مشترک) — ابزار مرورگر محیط |
| BackstopJS/Loki (#15/16) | رگرسیون بصری → مقایسه اسکرین‌شات round-XXX/before-after |
| web-vitals (#21) | از طریق Lighthouse (npx) |
| Tailwind/Bootstrap/Bulma (#22-25) | **N/A — سیستم توکن --dv-* برند قانون است**؛ هیچ فریم‌ورک CSS اضافه نمی‌شود |
| Open Props (#27) | الگوی مرجع توکن‌ها؛ بدون نصب |
| Swiper/Embla (#34/35) | فقط با نیاز واقعی اسلایدر لمسی؛ فعلاً بومی |
| Gutenberg/theme.json (#28-33) | N/A |

## ۴. ترتیب اجرای هر دور موبایل

1. **Audit**: پیمایش ماتریس با مرورگر محیط + سنجش scrollWidth/clientWidth، touch targets، clip
2. **Fix**: فایل‌های خودم مستقیم (globals/premium/home-upgrade/کامپوننت‌های خودم)؛ WIP → hand-off
3. **Verify**: اسکرین‌شات before/after در `.loop/artifacts/gym/round-XXX/{before,after}` + مقایسه
4. **Gates**: ۳۴۷ تست + tsc + lint + axe + کنتراست
5. **ثبت**: GYM_LOG + AGENT_COORDINATION (H-series)

## ۵. Definition of Done (از سند کاربر، کلمه‌به‌کلمه الزامی)

تغییر وقتی کامل است که: دسکتاپ سالم مانده · تبلت/موبایل وارسی شده · RTL وارسی شده · تعاملات اصلی کار می‌کنند · a11y چک شده · رگرسیون عملکرد چک شده · معماری پروژه سالم مانده. **جعل نتیجه تست ممنوع؛ گزارش دستگاه تست‌نشده ممنوع.**
