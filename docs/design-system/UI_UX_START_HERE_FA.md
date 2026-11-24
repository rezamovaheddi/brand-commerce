# راهنمای شروع کار با پرامپت UI/UX — v2.1.0

## فایل‌هایی که به ابزار طراحی/ایجنت بده

1. `UI_UX_MASTER_PROMPT_FA.md` — دستور مادر؛ نسخه انگلیسی در صورت نیاز ابزار.
2. `assets/brand-moodboard-source.png` — مرجع بصری اصلی ارسالی.
3. `design-tokens.css` — توکن‌های رنگ و طراحی.
4. `../MASTER_SPEC_COMPLETE_FA.md` — دامنه و نیازمندی‌های واقعی.
5. `../01-product/requirements-register.csv` — رجیستر مرجع نیازمندی‌ها.
6. `../01-product/personas-and-journeys-fa.md` و `../01-product/channel-and-product-eligibility-matrix-fa.csv`.
7. `../03-architecture/target-architecture-v2.1-fa.md` — محدودیت‌های دامنه، نقش و قرارداد.
8. `../07-roadmap/01-execution-backlog.csv` — فاز و خروجی‌های تحویل.

## دستور استفاده

- همه‌ی فایل‌ها را در یک context قابل دسترس قرار بده؛ اگر ابزار فقط یک فایل می‌پذیرد، ابتدا Master Prompt را وارد کن و سپس منابع را به‌ترتیب attach کن.
- از ایجنت نخواه در یک نوبت تمام صفحات و تمام اجزا را طراحی کند. پروژه را با مرحله‌بندی زیر جلو ببر.
- خروجی هر مرحله باید در Figma یا ابزار مقصد واقعاً ساخته شود؛ صرفاً شرح متنی یا تصویر رندرشده جای فایل طراحی و component system را نمی‌گیرد.
- قبل از ساخت ۲۰ صفحه، یک مسیر کامل و کوچک را اعتبارسنجی کن: Home → Listing → Product Detail → Cart → Checkout. سپس زبان بصری را به B2B و Backoffice گسترش بده.
- نام Dermavia، لوگو، متن علمی، ترکیبات، قیمت، نظر مشتری و گواهی فقط placeholder هستند تا داده/مالکیت تأیید شود.
- اصل Mood Board را حفظ کن، اما UI را به moodboard poster تبدیل نکن؛ خوانایی، سلسله‌مراتب، تبدیل و کارایی اولویت دارند.

## برنامه‌ی اجرای پیشنهادی

### Stage 1 — Audit و IA
فقط پرسوناها، معماری اطلاعات، sitemap، route map، navigation و journeyها را تحویل بگیر. رنگ و high-fidelity را هنوز شروع نکن.

### Stage 2 — Visual Direction
سه exploration محدود در قلمرو Warm Clinical Luxury بساز. با brand fit، readability، uniqueness، scalability و accessibility ارزیابی کن. یک گزینه را انتخاب کن.

### Stage 3 — Foundations
Variables، semantic tokens، typography، spacing, layout, grid، responsive rules، RTL/LTR و core components را بساز.

### Stage 4 — B2C MVP
Home، Category، Listing، Search، Product Detail، Cart، Checkout، account، order tracking، return و loyalty.

### Stage 5 — B2B
Organization onboarding، members/roles، price list، MOQ، quick order، RFQ، quote revisions، credit و invoice.

### Stage 6 — Backoffice
Dashboard، Orders workbench، PIM/Claims، Inventory/Lot/FEFO، Procurement، Finance، CRM/Support، CMS، Recall.

### Stage 7 — Prototype و تست
Prototype انتهابه‌انتها برای سه تجربه، شاخه‌های خطا و pending، تست responsive، keyboard، screen reader، RTL/LTR و usability.

### Stage 8 — Handoff
Tokens، component specifications، interaction rules، states، data contracts، assets/license inventory، visual regression baseline و sign-off.

## Definition of Done برای تحویل طراحی

- فایل Figma/ابزار مقصد واقعی با صفحات و naming مشخص.
- یک Design System canonical با variables و component variants.
- صفحات MVP برای desktop/tablet/mobile.
- حالت‌های loading، empty، error، pending، success، permission denied، stale و offline.
- B2C، B2B، Backoffice در یک هویت و با density/interaction profile مجزا.
- RTL/LTR و کنتراست WCAG 2.2 AA آزمایش شده‌اند.
- همه‌ی تصاویر دارای منبع/مجوز و placeholderهای واقعی مشخص‌اند.
- prototype مسیرهای واقعی را پوشش می‌دهد.
- هر صفحه handoff spec و acceptance criteria دارد.
- open questions و فرض‌ها ثبت شده و چیزی به‌عنوان fact جعل نشده است.
