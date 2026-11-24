# Design System Specification

## 1. اصول

1. Palette محدود؛ رنگ رز روشن برای تزئین، CTA فقط با رنگ action تیره.
2. سلسله‌مراتب تایپوگرافی روشن؛ فونت نمایش در تیتر و متن UI در فرم/جدول.
3. فاصله‌گذاری بر مبنای 4px؛ تراکم صفحات ERP از صفحات فروشگاه بیشتر است.
4. سایه به‌صورت محدود برای overlay؛ جداسازی اصلی با رنگ، مرز و فضای خالی.
5. شکل محصول و سطح‌های مراقبت نرم و rounded؛ جدول‌ها و داده‌ها ساده و گوشه متوسط.
6. motion فقط برای feedback؛ هیچ انیمیشن دائمی و سنگین.
7. RTL/LTR با logical properties؛ از left/right hard-code شده اجتناب شود.

## 2. Typography scale

| Token | Desktop | Mobile | Weight | Use |
|---|---:|---:|---:|---|
| Display | clamp(44, 6vw, 76) px | 38–48px | 400 | Hero/brand story |
| H1 | 48–56px | 34–40px | 500 | page headline |
| H2 | 36–40px | 28–32px | 500 | section |
| H3 | 24–28px | 22–24px | 600 | card/product |
| Body L | 18px | 17px | 400 | intro |
| Body | 16px | 16px | 400 | content |
| UI | 14–16px | 14–16px | 500 | form/table |
| Caption | 12–13px | 12–13px | 400 | metadata, never critical legal text |

## 3. Layout

- Storefront max-width 1280px; B2B 1360px; Backoffice fluid full width.
- 12-column desktop grid; tablet 8; mobile 4.
- section spacing 72–96px desktop and 48–64px mobile.
- Product detail media 55–60% first viewport desktop, 100% width then sticky buy panel on mobile.
- Header has one primary CTA and clear navigation; no competing CTA colors.
- Checkout single-column on mobile; order summary collapsible with total visible.

## 4. Component catalogue

### Base
Button, Link, Input, Passwordless OTP, Textarea, Select, Combobox, Checkbox, Radio, Switch, Badge, Tooltip, Dialog, Sheet, Popover, Tabs, Accordion, Toast, Pagination, DataTable, FilterBar, DatePicker, CurrencyInput, FileUploader, StatusTimeline, EmptyState, Skeleton, ErrorPanel.

### Commerce
ProductCard, ProductGallery, ProductHero, VariantPicker, QuantityStepper, PriceDisplay, TaxBreakdown, CartLine, CartSummary, CouponField, StockMessage, DeliveryEstimator, OrderTimeline, RMAStatus, CompareTray, RoutineBundle.

### B2B
OrganizationSwitcher, OrganizationMemberTable, VerificationStatus, PriceListBadge, MOQIndicator, QuickOrderGrid, CSVImportPreview, CreditMeter, QuoteSummary, QuoteRevisionTimeline, ApprovalRequest, StatementTable.

### ERP
LotBadge, FEFOAllocationTable, StockMovementTable, PurchaseOrderEditor, GoodsReceiptChecklist, JournalPreview, PaymentReconciliationTable, ApprovalMatrix, AuditTimeline, ClaimGatePanel, RecallScopePanel.

### Loyalty/CRM
TierCard, PointsBalance, PointsLedgerTable, ReferralCard, ReferralJourney, TicketTimeline, ConsentPreferencePanel.

## 5. State contract

برای هر کامپوننت stateهای default، hover، focus-visible، pressed، disabled، loading، error، empty، success، pending و permission-denied تعریف شود. برای صفحه‌های حساس، stale، offline، partial و retryable نیز مستند شود. وضعیت فقط با رنگ نشان داده نشود؛ متن/آیکون و ARIA لازم است.

## 6. Accessibility

- هدف WCAG 2.2 AA.
- contrast متن عادی حداقل 4.5:1؛ متن بزرگ 3:1؛ focus indicator و non-text component contrast طبق WCAG بررسی شود.
- target حداقل 44×44px در تعامل موبایل.
- keyboard path و focus order با RTL واقعی تست شود.
- `prefers-reduced-motion`؛ احترام به zoom/reflow.
- متن جایگزین تصاویر معنادار؛ decorative image دارای empty alt.
- فرم‌ها label مستقل، inline error و summary در submit ناموفق داشته باشند.
- DataTable معادل دسترس‌پذیر برای موبایل داشته باشد.

## 7. RTL/LTR و Localization

- HTML `dir` بر اساس locale؛ logical CSS properties.
- تاریخ در DB UTC ISO timestamp؛ نمایش با timezone و تقویم locale.
- Jalali فقط در presentation و input adapter؛ ذخیره Gregorian UTC.
- ارقام بر اساس locale؛ SKU، barcode، email و شناسه‌ها LTR isolate شوند.
- ارز با currency code/exponent؛ تومان واحد نمایشی، نه ارز canonical.
- متن فارسی بلندتر از انگلیسی تست شود؛ label و button ثابت-height نباشند مگر نیاز.

## 8. Contrast validation snapshot

بر اساس محاسبه‌ی RGB relative luminance:
- Cocoa `#492E22` روی Canvas `#F7F0E9`: حدود 10.96:1.
- Warm Taupe `#705649` روی Canvas: حدود 5.97:1.
- Action `#7A4B60` روی سفید: حدود 6.99:1.
- Dusty Rose `#C38AA3` روی سفید: حدود 2.81:1؛ برای متن کوچک مجاز نیست.
- Grey `#8D8C91` روی Canvas: حدود 2.96:1؛ برای متن کوچک مجاز نیست.

این اعداد باید با رنگ‌های واقعی render شده، opacity، hover، dark mode و border state دوباره در تست طراحی بررسی شوند.
