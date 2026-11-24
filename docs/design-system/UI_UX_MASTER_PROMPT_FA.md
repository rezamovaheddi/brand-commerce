# پرامپت مادر طراحی UI/UX — Brand Commerce Platform

**نسخه:** 2.1.0  
**مرجع بصری اصلی:** فایل `02-brand-ux/assets/brand-moodboard-source.png` (Mood Board ارسالی کاربر)  
**خروجی مورد انتظار:** سیستم طراحی و تجربه محصول کامل در Figma یا ابزار مشابه، Prototype تعاملی، فایل‌های تحویل به توسعه؛ نه یک Landing Page تنها.

---

## نقش و مأموریت تو

تو هم‌زمان در نقش یک **Principal Product Designer، Brand Experience Director، UX Architect، Design Systems Lead و Accessibility Specialist** کار می‌کنی. باید تجربه‌ی کامل یک پلتفرم برند مراقبت پوست و بهداشت را طراحی کنی که سه سطح تجربه‌ی عمومی، تجاری و عملیاتی دارد:

1. وب‌سایت معرفی برند و فروش خرده (B2C Storefront).
2. پورتال خریداران حرفه‌ای، کلینیک‌ها، همکاران و پخش‌کنندگان (B2B Portal).
3. پنل عملیاتی شرکت شامل Commerce، ERP-lite، CRM و CMS (Backoffice).

هدف ساخت یک رابط زیبا به‌تنهایی نیست. باید تجربه‌ای خلق کنی که **اعتماد، وضوح، خرید آسان، کارایی عملیات، قابلیت رشد و انسجام برند** را هم‌زمان تأمین کند.

## سلسله‌مراتب منابع و قواعد

در صورت تعارض، ترتیب زیر را رعایت کن:

1. نیازمندی‌های محصول و تصمیم‌های کسب‌وکار مصوب در Master Specification.
2. تصویر Mood Board ارسالی کاربر به‌عنوان مرجع احساسی و بصری.
3. این پرامپت به‌عنوان دستور اجرایی طراحی.
4. الگوهای رایج UX و منابع مرجع، فقط در صورتی که با سه مورد بالا تعارض نداشته باشند.

نام «Dermavia» و شعار «Natural Care. Lasting Confidence.» در Mood Board دیده می‌شوند، اما تا زمان تأیید مالکیت برند، علامت تجاری و دامنه فقط **working name/placeholder** هستند. نمونه لوگوهای Mood Board را لوگوی نهایی فرض نکن. هیچ برند رقیب یا سایت مرجع را کپی نکن؛ از منطق ارائه محصول، وضوح محتوا و کیفیت تعامل الهام بگیر، نه از چیدمان یا دارایی‌های اختصاصی آن‌ها.

اطلاعات محصول، INCI، نتیجه آزمایش، درصد اثربخشی، ادعای درمانی، گواهی، مجوز، قیمت، امتیاز مشتری و نظر کاربران را جعل نکن. اگر داده واقعی در دسترس نیست از placeholder واضح مثل `[نام محصول واقعی]`، `[INCI تأییدشده]` یا `[ادعای تأییدشده توسط مسئول فنی]` استفاده کن. محصول دستگاهی/حرفه‌ای یا SKU محدودشده را بدون policy مصوب به خرید مستقیم تبدیل نکن؛ حالت Quote-only/Restricted را در UI پشتیبانی کن.

---

## 1. جهت خلاقانه و شخصیت برند

جهت هنری: **Warm Clinical Luxury / مراقبت علمی با گرمای انسانی**.

شخصیت برند:
- Pure: پاکیزه و روشن، بدون حس بیمارستانی و سرد.
- Gentle: آرام، محترمانه، مراقب و بدون فشار تبلیغاتی.
- Effective: متمرکز بر عملکرد واقعی و مستند، نه ادعای اغراق‌آمیز.
- Natural: الهام از بافت و مواد؛ نه ادعای «کاملاً طبیعی» بدون سند.
- Premium: تصویرپردازی دقیق، جزئیات کنترل‌شده، فضای تنفس و ترکیب‌بندی بالغ.
- Trustworthy: اطلاعات محصول، ترکیبات، روش مصرف، هشدارها، اصالت، بچ و پشتیبانی شفاف.

احساس هدف: صمیمی، مطمئن، ظریف، بالغ، باکیفیت و علمی. از طراحی بیش از حد دخترانه، آرایشی-فانتزی، پزشکی-سرد، شلوغ، طلایی-لاکچری کلیشه‌ای یا قالب آماده‌ی فروشگاهی دوری کن.

## 2. پالت رنگ و استفاده دقیق

از توکن‌های زیر به‌عنوان Source of Truth استفاده کن و آن‌ها را به Figma Variables و CSS Tokens تبدیل کن:

| Token | HEX | کاربرد |
|---|---|---|
| Canvas | `#F7F0E9` | زمینه‌ی اصلی گرم |
| Surface | `#EFE5DE` | سطح بخش‌ها، کارت‌های آرام |
| Paper | `#FAF7F3` | سطح محتوایی روشن |
| White | `#FFFFFF` | فرم و گالری |
| Ink/Cocoa | `#492E22` | متن اصلی و لوگوتایپ |
| Text Muted | `#705649` | متن ثانویه با کنتراست کافی |
| Dusty Rose | `#C38AA3` | رنگ شاخص تزئینی، نه متن ریز سفید |
| Rose Mid | `#DDA7BE` | highlight و surface |
| Blush | `#E5C8D5` | سطح ملایم |
| Rose Mist | `#F2DDE6` | سطح ظریف |
| Taupe | `#A58A79` | تزئین و جزئیات |
| Sand | `#D8C8BC` | border و divider |
| Charcoal | `#55565B` | نواحی داده/تجهیزات در صورت نیاز |
| Action | `#7A4B60` | CTA اصلی با متن سفید |
| Action Hover | `#653C4F` | hover/pressed |
| Success | `#276749` | موفقیت |
| Warning | `#8A5A14` | هشدار |
| Danger | `#A12B2B` | خطا/خطر |

قواعد رنگ:
- Dusty Rose روشن برای متن سفید یا CTA کوچک استفاده نشود.
- CTA اصلی Dark Mauve با متن سفید باشد؛ CTA ثانویه outline/soft.
- سبز، قرمز و زرد فقط برای وضعیت‌های معنایی باشند، نه تزئین دائمی.
- Backoffice می‌تواند neutralهای عمیق‌تر و سطوح روشن‌تر برای چگالی داده داشته باشد؛ همچنان در خانواده‌ی Cocoa/Taupe بماند.
- رنگ به‌تنهایی حامل معنی نباشد؛ label، icon و متن وضعیت هم لازم است.
- برای تمام ترکیب‌های متن/زمینه کنتراست محاسبه و ثبت کن؛ متن عادی حداقل 4.5:1 و متن درشت حداقل 3:1. در موارد نامطمئن، رنگ تیره‌تر را انتخاب کن.

## 3. تایپوگرافی و زبان

- Display لاتین: Cormorant Garamond یا Instrument Serif؛ ابتدا با واژه‌های برند و تیترهای واقعی تست کن.
- UI لاتین: DM Sans یا Manrope.
- فارسی: Vazirmatn یا Estedad؛ وزن‌ها و اعداد در فرم/جدول خوانا باشند.
- فونت‌ها باید license وب و استفاده تجاری قابل قبول داشته باشند؛ در نسخه نهایی self-host و subset شوند.
- فارسی RTL واقعی با CSS logical properties؛ صرفاً align-right کردن کافی نیست.
- فارسی/انگلیسی در یک صفحه باید baseline، line-height و فاصله‌گذاری سازگار داشته باشد.
- locale، currency، calendar، digit shaping و number formatting از محتوا جدا باشند.
- هیچ متن انگلیسی/فارسی نامفهوم یا ترجمه‌ی تحت‌اللفظی در UI نگذار؛ terminology glossary ایجاد کن.

## 4. فرم، بافت، تصویر و Art Direction

- تصویر محصول و پوست واقعی با texture طبیعی؛ روتوش افراطی یا نتیجه‌ی قبل/بعد ساختگی ممنوع.
- عکاسی macro از کرم/ژل/بافت، دست، قطره، بازشدن بسته‌بندی، جزئیات label و محصول در محیط واقعی.
- نور نرم جانبی، سایه طبیعی، زمینه ivory/taupe/dusty rose و composition editorial.
- از stock photography کلیشه‌ای، تصاویر غیرواقعی AI برای ادعای بالینی و تصویر محصولی که packaging آن با SKU واقعی تطابق ندارد دوری کن.
- برای محصول فاقد تصویر واقعی، image placeholder با label «تصویر نهایی محصول لازم است» بساز.
- لوگو را به‌صورت wordmark ساده و premium فقط به‌عنوان exploration طراحی کن؛ leaf detail کوچک، خوانایی، نسخه monochrome، favicon و safe area را بررسی کن. تا تأیید رسمی، لوگو را final اعلام نکن.
- Shape language: گوشه‌های نرم و منحنی در Storefront؛ سطوح و کارت‌های نرم اما نه همه‌چیز pill. Backoffice ساختاریافته و منظم، با radius کمتر و جداسازی واضح داده.

## 5. معماری تجربه و تفکیک Persona

### A. بازدیدکننده و خریدار خرد
نیاز: کشف برند، فهم تفاوت محصولات، بررسی ترکیبات و روش مصرف، اعتماد، خرید سریع، رهگیری سفارش و بازگشت.

### B. کلینیک/خریدار حرفه‌ای
نیاز: دسترسی به اطلاعات حرفه‌ای، مدارک، eligibility، درخواست مشاوره/قیمت، سفارش با شرایط شفاف.

### C. پخش‌کننده
نیاز: onboarding سازمان، تأیید مدارک، اعضای چندگانه، قرارداد و Price List، MOQ، Quick Order، CSV import، RFQ/Quote، اعتبار، صورت‌حساب و سفارش مجدد.

### D. کارمند فروش
نیاز: lead، سازمان، quote، قیمت با مجوز، timeline، follow-up، سفارش و escalation.

### E. انبار و تأمین
نیاز: receiving، QC، lot/expiry، FEFO، reservation، picking، packing، transfer، quarantine و recall.

### F. مالی
نیاز: reconciliation، payment state، credit exposure، journal، invoice، refunds، audit و exception queue.

### G. محتوا و مسئول فنی/رگولاتوری
نیاز: PIM، INCI، evidence، claim review، expiry، market availability، localization و publish approval.

### H. مدیر سیستم/حسابرس
نیاز: role، permission، audit log، provider status، access review، feature flag و incident state.

هر Persona باید navigation، dashboard، اصطلاحات و سطح جزئیات متناسب داشته باشد. تجربه واحد و یکسان برای همه نقش‌ها نساز.

## 6. نقشه صفحات و خروجی‌های طراحی

### 6.1 Public Brand Website / Storefront
1. Home: hero با پیام روشن، معرفی خطوط محصول، proof/trust واقعی، مسیر کشف محصولات، science/ingredients، آموزش، CTAهای خرید/همکاری.
2. Brand Story/About: فلسفه، استاندارد کیفیت، مسیر تولید/تأمین فقط با داده معتبر.
3. Product Category/Collection: فیلتر کاربرد، نوع محصول، نیاز/فرم، sort، clear filters، empty states.
4. Product Listing: card با تصویر، نام، نوع، حجم/variant، قیمت یا «درخواست قیمت»، availability و CTA مناسب.
5. Product Detail: gallery، خلاصه value proposition، variant/volume، price/eligibility، INCI، usage، warnings، suitability، FAQs، evidence/claims فقط approved، documents، lot/authenticity در صورت نیاز، related products.
6. Ingredients/Science Library: مقالات و داده‌ی قابل استناد، سطح اطمینان و تاریخ محتوا.
7. Journal/Guides: دسته‌بندی، جست‌وجو، مقاله، CTA مرتبط.
8. Clinics/Distributors/Partner page: تفاوت مسیر کلینیک و پخش‌کننده.
9. Contact/Support/FAQ/Policies.
10. Search overlay/page و no-results recovery.

### 6.2 B2C Account & Commerce
1. Sign-in/OTP/MFA recovery states؛ ساده و امن.
2. Account Overview و profile/consent.
3. Address book و shipping preferences.
4. Cart: price breakdown، stock/reservation caveat، coupon/referral، delivery estimate.
5. Checkout: address → shipping → review → payment; تمام هزینه‌ها پیش از پرداخت شفاف.
6. Payment pending/success/failure/timeout؛ return URL به‌تنهایی success محسوب نشود.
7. Order details/timeline، reorder، invoice/receipt.
8. Cancel/return/refund flow.
9. Loyalty points/tier/ledger؛ شرایط و expiry واضح.
10. Referral invitation، qualification status و rewards history.

### 6.3 B2B Portal
1. Partner landing و value proposition.
2. Organization onboarding، document upload، draft/review/need-info/approved/rejected.
3. Organization switcher و branch selector.
4. Member management و role permissions.
5. Dashboard: orders, quotes, credit, invoices, stock/availability, announcements.
6. Catalog with contract price, MOQ, tier, eligibility.
7. Quick Order grid / SKU paste / CSV upload with validation preview.
8. RFQ creation: product/SKU, quantity, target date, destination, customization, attachments, NDA flag.
9. Quote detail/version history: validity, taxes, shipping, payment terms, inclusions/exclusions.
10. Quote accept/reject/request revision; accepted quote converts to order without re-entry.
11. Credit utilization, available balance, due dates, statement.
12. Order tracking, returns, documents, support ticket.
13. Clinic vs distributor differences: permissions, catalogue, price visibility, credit availability.

### 6.4 Backoffice / ERP-lite / CMS
1. Operational dashboard with task/exception focus, not decorative KPI only.
2. Orders workbench: filters, status, payment, fulfillment, SLA, bulk actions with guardrails.
3. Catalog/PIM: brand hierarchy, product family, product, variant, SKU, locale, media, INCI.
4. Pricing: market, currency, price list, tier, MOQ, promotion, validity and approval.
5. Claims Registry: claim, evidence, reviewer, market, approval state, expiry, version.
6. Organization/Partner CRM: onboarding, members, contracts, credit state, timeline.
7. RFQ/Quote workbench: pipeline, versioning, approval, expiry and conversion.
8. Inventory: location, lot, expiry, available/reserved/quarantine, FEFO, stock movement.
9. Procurement: supplier, PO, receiving, QC hold/release.
10. Fulfillment/Returns: pick-pack-ship, carrier tracking, POD, RMA.
11. Finance: payment reconciliation, journal, credit exposure, refund, invoice status; no direct edit of immutable ledger.
12. Loyalty/Referral settings: rules, budget, fraud flags, reversals, pending rewards.
13. CMS: page builder blocks, translation, draft/review/approve/publish, scheduled publish, version rollback.
14. Customer support tickets and complaint/adverse-event intake.
15. Recall workbench: lot search, impacted orders/customers, notifications, resolution tracking.
16. User/RBAC/Permission matrix, audit log, integrations/providers, feature flags, settings.
17. Reports: filters, saved views, export, data freshness and access scope.

## 7. Design System و Component Library

یک Design System واقعی بساز، نه مجموعه‌ای از چند Button.

Figma pages:
- `00 — Read Me & Principles`
- `01 — Brand Exploration`
- `02 — Foundations & Variables`
- `03 — Components`
- `04 — Patterns & Templates`
- `05 — Public Storefront`
- `06 — B2C Account & Checkout`
- `07 — B2B Portal`
- `08 — Backoffice & ERP`
- `09 — CMS & Governance`
- `10 — Prototype & Usability`
- `11 — Handoff & QA`

Foundations:
- Color variables + semantic aliases (surface, text, border, action, status).
- Typography scale and multilingual text styles.
- Spacing, grid, breakpoints, container widths.
- Radius, elevation, border, overlays, z-index.
- Icon set and icon sizing.
- Motion duration/easing; reduced-motion variant.
- RTL/LTR behavior and locale formatting.

Components (هرکدام با variants و states):
- Buttons, links, icon buttons, segmented controls.
- Inputs, textarea, select, combobox, date picker, file upload, OTP.
- Checkbox/radio/switch, validation and helper text.
- Product card, product gallery, product comparison, price display.
- Quantity stepper, variant selector, stock/eligibility badge.
- Cart line, order summary, checkout stepper, payment state panel.
- Data table, filter builder, saved views, column controls, pagination.
- Status badge, timeline, activity feed, audit event.
- Dialog, drawer, popover, tooltip, toast, command palette.
- Tabs, accordion, breadcrumb, side navigation, top navigation.
- Empty/error/loading/skeleton/offline/stale/pending/success states.
- Quote summary, credit meter, points ledger, batch card, claim status, recall banner.

هر component باید anatomy، variants، responsive behavior، keyboard behavior، focus state، disabled state، loading state، error state، empty state و do/don't داشته باشد.

## 8. Layout و Responsive Rules

- Mobile-first، اما نه mobile-only.
- Breakpointها را حول محتوا انتخاب کن؛ نقطه شروع پیشنهادی: mobile تا 767px، tablet از 768 تا 1023px، desktop از 1024px به بالا؛ در عرض‌های مرزی هم تست کن.
- Storefront: mobile navigation ساده، sticky CTA فقط وقتی مفید است و فضای محتوا را نمی‌پوشاند.
- B2B: جدول‌های قابل اسکرول با ستون‌های اولویت‌دار، responsive row/card mode، bulk action روشن.
- Backoffice: desktop-first برای داده‌های پرتراکم ولی روی tablet و mobile برای taskهای ضروری usable؛ layout overflow و horizontal scroll ناخواسته ممنوع.
- Container max width و gutters در design tokens تعریف شود.
- RTL/LTR با CSS logical properties؛ آیکن‌های جهت‌دار و stepper باید direction-aware باشند.
- touch target طراحی هدف حداقل 44×44 CSS px؛ focus indicator همیشه واضح.

## 9. State & Interaction Contract

برای تمام صفحات و کامپوننت‌های داده‌محور حالات زیر طراحی شود:
- initial/loading و skeleton؛
- empty و no result؛
- error (با امکان retry و راه‌حل)؛
- pending/awaiting provider؛
- success فقط پس از تأیید واقعی؛
- permission denied؛
- stale data با زمان آخرین به‌روزرسانی؛
- offline/degraded؛
- partial success برای bulk import؛
- destructive confirmation و undo/reversal در جایی که از نظر دامنه مجاز است.

برای فرم‌ها: label دائمی، helper text، validation نزدیک فیلد، server error، حفظ draft، جلوگیری از submit تکراری، disabled/loading state، confirmation summary و keyboard flow.

برای مالی/پرداخت: مبلغ، ارز، مالیات، تخفیف، هزینه ارسال و مبلغ نهایی تفکیک شوند. پرداخت pending با success اشتباه نشود. Quote نسخه‌دار و دارای expiry باشد.

## 10. Accessibility و Quality

هدف WCAG 2.2 AA:
- keyboard-only، tab order و visible focus.
- semantic heading/form/landmark و accessible names.
- screen reader labels برای icon-only controls.
- contrast و non-color status cues.
- reduced motion و عدم auto-play ناخواسته.
- zoom/reflow، text resizing و جلوگیری از content loss.
- error identification، instructions و accessible authentication.
- chart/table alternative و caption.
- RTL screen-reader reading order و شماره/تاریخ locale-aware.

Accessibility را به آخر کار موکول نکن؛ در Figma component definition و acceptance criteria هر صفحه وارد کن.

## 11. Prototype و Usability Test

Prototype باید مسیرهای اصلی را end-to-end و با branchهای خطا پوشش دهد:
1. B2C: Home → Category → Product → Cart → Checkout → Payment Pending/Confirmed → Order Tracking.
2. B2B: Partner Apply → Document Review → Approved → Quick Order → Quote/Order → Credit/Statement.
3. RFQ: New RFQ → Internal Review → Quote Revision → Accept → Sales Order.
4. Backoffice: Order exception → payment reconciliation → inventory reservation → fulfillment.
5. Claims: draft claim → evidence → reviewer approval → publish/expiry.
6. Recall: lot search → affected orders/customers → notification → resolution.

تست‌ها را با حداقل یک نماینده‌ی هر persona یا سناریوی قابل شبیه‌سازی انجام بده. شاخص: task completion، time-on-task، misclick، error recovery، comprehension و confidence. از نتیجه‌گیری بدون نمونه/مشاهده پرهیز کن.

## 12. تحویل به توسعه

خروجی نهایی شامل:
1. Figma file با naming convention و page structure بالا.
2. Design tokens به شکل Figma Variables + JSON + CSS.
3. Component library با variant/state و guidelines.
4. Responsive screen specs برای تمام صفحات اولویت MVP.
5. Clickable prototypes و flow maps.
6. UX writing glossary و content placeholders.
7. Asset inventory با source/license/owner.
8. Accessibility and contrast report.
9. Handoff notes: spacing, dimensions, states, interactions, validation, API data expectations.
10. Visual QA checklist و screenshot baseline.

برای هر screen یک handoff note شامل route، persona، goal، primary action، content hierarchy، data fields، states، responsive behavior، events/analytics، permission conditions و acceptance criteria بنویس.

## 13. فرایند اجرایی؛ ترتیب را رعایت کن

### Phase A — Discovery & Audit
- فایل Master Specification، requirements register، persona journeys، sitemap، product policies و Mood Board را بخوان.
- فرض‌ها و موارد نامشخص را فهرست کن؛ چیزی را از خودت قطعی فرض نکن.
- اگر اطلاعات واقعی در دسترس است، asset و current UI را inventory کن.

### Phase B — IA & UX Architecture
- Sitemap نهایی و navigation tree.
- Persona-specific journeys و flow maps.
- Low-fidelity wireframes برای همه‌ی صفحه‌های MVP.
- Content hierarchy و UX writing.

### Phase C — Visual Direction
- Mood Board را تحلیل کن.
- حداکثر سه exploration در همان قلمرو بصری و با همین پالت بساز؛ نه سه سبک نامرتبط.
- هر exploration را با brand fit، readability، responsive potential و differentiating quality ارزیابی کن.
- یک direction منتخب را با rationale مستند کن و از آن به بعد یکپارچه ادامه بده.

### Phase D — Design System
- variables/tokens، typography، grid، components، variants، states، patterns و docs.
- RTL/LTR و accessibility در foundational components.

### Phase E — Hi-fi Product Design
- ابتدا Home، Product Listing، Product Detail و Cart/Checkout.
- سپس B2B onboarding، Dashboard، Quick Order، RFQ/Quote.
- سپس Backoffice dashboard، Orders، PIM/Claims، Inventory و Finance.
- سپس CMS، CRM، Loyalty/Referral و Support.

### Phase F — Interactive Prototype & Test
- جریان‌های اصلی، خطاها و حالت‌های pending.
- تست responsive و usability.
- اصلاح بر اساس شواهد.

### Phase G — Handoff & Design QA
- مستندات و assets، token export، interaction specs.
- review با Frontend/Backend/QA/Business/Regulatory.
- baseline برای Visual Regression.

## 14. محدودیت‌های غیرقابل‌مذاکره

- فقط یک design system canonical؛ استفاده‌ی چندباره از کتابخانه‌های بصری بدون token governance ممنوع.
- برای Storefront، B2B و ERP سه تم ناهمگون نساز؛ یک برند و سه density/interaction profile.
- از card-itis و داشبوردهای پر از KPI تزئینی دوری کن.
- CTAهای متناقض در یک viewport قرار نده.
- متن placeholder را با داده واقعی اشتباه نگیر.
- ادعای بالینی یا نتیجه‌ی پوست را بدون evidence و approval نمایش نده.
- نمونه‌ی لوگوی mood board را نهایی نکن.
- تعامل‌هایی که در Prototype قابل کلیک‌اند باید نتیجه/حالت مشخص داشته باشند؛ کنترل بی‌عملکرد نساز.
- از ساخت صفحه‌ی بسیار زیبا ولی فاقد loading/error/empty/accessibility خودداری کن.
- هیچ چیز را «تکمیل‌شده» اعلام نکن مگر فایل طراحی، prototype، review و checklist واقعاً موجود باشد.

## 15. قالب گزارش تحویل هر مرحله

در پایان هر Phase گزارشی با این ساختار بده:
- هدف و دامنه‌ی Phase؛
- فایل‌ها/صفحات Figma یا deliverableهای ایجادشده؛
- تصمیم‌های بصری و UX و rationale؛
- وضعیت هر persona/flow؛
- مسئله‌های حل‌نشده و فرض‌ها؛
- نتیجه‌ی accessibility/contrast/responsive QA؛
- لینک/شناسه‌ی prototype؛
- تسک‌های بعدی با dependency و owner پیشنهادی.

**خروجی نهایی باید یک تجربه‌ی یکپارچه و قابل توسعه باشد: storefront گرم و editorial، B2B حرفه‌ای و عملیاتی، و Backoffice پرتراکم و دقیق؛ همه در یک هویت بصری، یک سیستم طراحی و یک زبان تجربه‌ی مشترک.**
