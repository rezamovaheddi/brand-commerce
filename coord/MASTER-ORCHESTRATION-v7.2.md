# مأموریت معماری هرمی چندسشنی و ارتقای ۳۶۰ درجه — نسخه ۷.۲ (آداپته‌شده برای `brand-commerce` / درمالایت)

این سند نسخه آداپته‌شده معماری هرمی ۳ لایه برای مخزن **`brand-commerce`** (Next.js 15 Storefront + Fastify/TypeScript API + Shared Contracts) در محیط **Antigravity (Windows PowerShell)** است.

---

## ۱. ساختار هرمی ۳ سطحی در Antigravity
1. **سطح ۱ — سشن مدیر کل (Root Coordinator):**
   - فقط نقشه راه، مالکیت فایل‌ها (`coord/OWNERSHIP.json`)، قراردادها (`coord/CONTRACTS.md`) و گزارش فازها (`coord/reports/phase-*.json`) را نگه می‌دارد.
   - فایل‌های بزرگ کد را مستقیم در ترد اصلی نمی‌خواند؛ برای اسکن و کارهای موازی از `invoke_subagent` استفاده می‌کند.
2. **سطح ۲ — ایجنت‌های فاز (`invoke_subagent` با `TypeName: "self"`):**
   - هر فاز (کاتالوگ، طراحی و UI/UX، اتصال واقعی Commerce/Loyalty، تست زنده مرورگر) به یک ایجنت فاز مستقل سپرده می‌شود.
   - مدیر فاز مالکیت فایل‌های آن فاز را قفل می‌کند و کارهای مستقل را به ایجنت‌های برگ می‌سپارد.
3. **سطح ۳ — ایجنت‌های برگ و مرورگر (`self`, `research`, `browser`):**
   - هر ایجنت برگ فقط روی **فایل‌های اختصاصی خودش** کار می‌کند، تغییر را اعمال می‌کند، `npx.cmd tsc --noEmit` را می‌زند و گزارش کوتاه برمی‌گرداند.
   - ایجنت `browser` (با `Model: "flash"`) تست زنده روی `http://localhost:3000` را انجام می‌دهد (HTTP 200، صفر خطای کنسول و شبکه، بررسی ریسپانسیو).

---

## ۲. قفل محدوده و واقعیت محیط اجرا (`brand-commerce`)
- **فرانت‌اند (`apps/storefront`):**
  - `brand-commerce/apps/storefront/app/**`
  - `brand-commerce/apps/storefront/components/**`
  - `brand-commerce/apps/storefront/styles/**`
  - `brand-commerce/apps/storefront/lib/**`
- **بک‌اند (`apps/api`):**
  - `brand-commerce/apps/api/src/**`
- **قراردادهای مشترک (`packages/contracts`):**
  - `brand-commerce/packages/contracts/src/**`
- **قوانین محیط ویندوز PowerShell:**
  - همیشه از `npm.cmd` و `npx.cmd` استفاده شود (اجرای مستقیم `npm`/`npx` مسدود است).
  - سرور `@bc/api` روی پورت `3001` و `@bc/storefront` روی پورت `3000` اجرا می‌شوند.

---

## ۳. قانون مالکیت انحصاری فایل و تک‌نویسنده (Single-Writer Lock)
- هیچ دو ایجنت هم‌زمان حق ندارند یک فایل مشترک را ویرایش کنند.
- ایجنت‌های برگ فایل‌های مرکزی (`globals.css`, `catalog.css`, `package.json`) را هم‌زمان ویرایش نمی‌کنند؛ تغییرات CSS/Config مرکزی توسط مدیر فاز یکپارچه می‌شود.
- پس از پایان هر موج موازی، `npx.cmd tsc --noEmit` در `brand-commerce/apps/storefront` و `brand-commerce/apps/api` اجرا می‌شود.

---

## ۴. استاندارد UI/UX و اتصال واقعی داده (ضد ویجت دکوری)
- **زبان بصری واحد (Warm Clinical Luxury):**
  - پس‌زمینه گرم Warm Alabaster (`#FBF8F5` / `#F2EEE9`)، رنگ اصلی Plum (`#5C2E42`)، Deep Plum (`#3D1F2D`)، Clinical Sage (`#2B5E4B`)، خطوط تفکیک `1px` (`#E8E2DC`)، کارت‌های `20–24px`، آیکون‌های `lucide-react` و انیمیشن‌های `framer-motion`.
- **اتصال واقعی داده:**
  - قیمت، موجودی و تنوع محصول فقط از API/Variant واقعی خوانده شود.
  - سبد خرید (`/api/v1/cart/items`)، سفارش‌ها، باشگاه مشتریان (`/loyalty`) و پنل مدیریت (`/admin`) همگی به بک‌اند واقعی متصل باشند.

---

## ۵. گیت‌های تایید نهایی (QA Gates)
1. **Typecheck Gate:** `npx.cmd tsc --noEmit` با کد خروج `0` در هر دو پکیج `apps/api` و `apps/storefront`.
2. **Live Browser Gate (`browser` subagent):**
   - وضعیت `HTTP 200` در تمام مسیرهای کلیدی (`/`, `/products`, `/products/[slug]`, `/cart`, `/checkout`, `/account`, `/brands`, `/loyalty`).
   - صفر خطای کنسول (`console.error` / `pageerror`) و صفر درخواست ناموفق شبکه (`>= 400`).
   - بررسی ریسپانسیو در عرض‌های `375px`، `768px`، `1280px` و `1440px`.
