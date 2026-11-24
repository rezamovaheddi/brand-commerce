# Page Specifications — UX Handover

## 1. Home

**Goal:** برند، خانواده محصول، اثبات اعتماد و دو مسیر خرید خرد/همکاری را روشن کند.
- Header: logo، کاتالوگ، داستان، دانشنامه، همکاری، حساب و سبد.
- Hero: یک پیام اصلی، تصویر محصول/بافت، primary CTA «مشاهده محصولات» و secondary «همکاری با ما».
- Brand proof: فرایند کنترل کیفیت/ترکیبات/قابلیت ردیابی فقط در صورت evidence.
- Featured product family: ترکیب packshot و usage photograph؛ نه کارت‌های شبیه SaaS.
- Ingredient/education section: محتوای تأییدشده و غیرتشخیصی.
- B2B panel: مسیر همکاری و مزیت عملیاتی پخش‌کننده.
- Loyalty teaser: مزایا بدون وعده مالی گمراه‌کننده.
- Footer: اطلاعات فروشنده، پشتیبانی، legal pages، بازار/زبان.

## 2. Product Listing

- Filters: product family, format, concern/skin type فقط اگر ادعا و taxonomy تایید شده باشد، availability, price range.
- Sort: relevance, new, price ascending/descending.
- Product card: image، name، short verified description، size/variant، price visibility policy، availability/CTA.
- Empty state و no-result recommendations.

## 3. Product Detail

- Media gallery: packshot، texture، hand scale، usage steps.
- Name، format، size/variant، price و purchase eligibility.
- Key points: benefits from approved claims only.
- Ingredients/INCI، use instructions، warnings، storage, net content.
- Evidence/certifications documents with version/date if publishable.
- Lot/expiry details shown only where useful and accurate; never reveal warehouse-level sensitive data.
- FAQ، related products/routine bundle and support.
- Sticky CTA on mobile; no CTA if product is unavailable/quote-only.

## 4. B2C Checkout

1. Basket review: SKU, variant, quantity, promotion eligibility.
2. Address: required fields based on market.
3. Shipping: available service, delivery estimate, cost.
4. Payment: totals, tax, terms, provider handoff.
5. Result: pending/verified/failed; return URL never marks success.

## 5. Distributor Onboarding

- Step 1: organization details and registered identity.
- Step 2: contact person, role, documents and consent.
- Step 3: activity region, product lines, expected volume.
- Step 4: review state, request for correction, approval/rejection with reason.
- After approval: organization Owner invite, contract, price list and credit approval separated.

## 6. B2B Dashboard

- Organization switcher + membership role.
- credit limit/used/available/overdue only if approved.
- Quick Order, Repeat Order, RFQ, open Quotes, Orders in progress, invoice/statement.
- Price list name hidden or presented as customer-facing language (“قیمت اختصاصی شما”).

## 7. Quick Order

- Search SKU/name/barcode.
- Multiple line items with quantity, MOQ, pack multiple and price.
- CSV import preview; never commit invalid rows silently.
- Stock/price snapshot refreshed before submit.
- Approval threshold and credit eligibility visible before order.

## 8. RFQ/Quote

- RFQ fields with attachments and privacy notice.
- Sales workspace: qualification, assignment, due date, response SLA, internal notes.
- Quote revision with validity, line items, price, tax, MOQ, delivery, payment terms, assumptions and exclusions.
- Customer accept/reject/request change on current revision only.
- Accepted quote converts atomically to a draft/pending order; no duplicate copy/paste.

## 9. Custom Project (feature gated)

- Brief, target market, approximate volume, formulation/packaging need, regulatory docs, delivery date.
- Confidential file access scoped to assigned team.
- Feasibility result, NDA when needed, spec revisions, quote, sample approval, production milestones, QC release and delivery.

## 10. Loyalty/Referral

- Explain point value, caps, exclusions, expiry and return reversal in plain language.
- Show available vs pending points separately.
- Referral progress: invited → registered → qualifying order → delivered → return window passed → reward released.
- No countdown or reward guarantee that ignores fraud review.

## 11. Backoffice

- Dashboard: work queues, not vanity metrics; overdue, pending approvals, stock/expiry alerts, failed reconciliation.
- Every financial/inventory adjustment has reason, reference and approver.
- Data tables have saved filters, column selection, export permissions, server pagination and audit.
- Empty/error/stale states show ownership and next action.
