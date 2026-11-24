# Dermavia v6.0 — QA checklist (18 gates)

- [ ] **QA-01** — صفر SyntaxError/ReferenceError در ۹ صفحه و Dialogهای اصلی.
- [ ] **QA-02** — Deep-link/Reload/Back/Forward.
- [ ] **QA-03** — Cart/Wishlist/Coupon/Loyalty sync بین مسیرها و تب‌ها.
- [ ] **QA-04** — آزمون ۴ مرحله‌ای و نتیجه‌گیری فقط بر پایه داده معتبر.
- [ ] **QA-05** — تطابق Home/Book با مرجع؛ متن مخدوش و overlap صفر.
- [ ] **QA-06** — کنترل قبل/بعد RTL و ورق‌زدن واقعی در Safari.
- [ ] **QA-07** — Progress RTL و Swipe بدون اختلال اسکرول عمودی.
- [ ] **QA-08** — CLS هدف < 0.01؛ INP زیر 200ms و هدف داخلی 150ms.
- [ ] **QA-09** — GPU tier downgrade، توقف Worker خارج دید/هنگام Dialog.
- [ ] **QA-10** — عدم Empty Blur؛ Blur روی Grid Card صفر.
- [ ] **QA-11** — WCAG AA حداقل برای متن عمومی؛ AAA هدف برای سطوح اصلی.
- [ ] **QA-12** — کنترل‌های کلیدی 44×44px.
- [ ] **QA-13** — Dialog keyboard/focus/escape/close/backdrop.
- [ ] **QA-14** — Reduced Transparency/Motion و High Contrast.
- [ ] **QA-15** — خنثی‌شدن Payloadهای XSS در Search/Form/Review/Gift.
- [ ] **QA-16** — ورودی موبایل/کد پستی با رقم فارسی/عربی و موارد نامعتبر.
- [ ] **QA-17** — Checkout مهمان حداکثر ۸ فیلد اصلی، هزینه شفاف و ضد double-submit.
- [ ] **QA-18** — اعتبارسنجی توکن‌ها/Resolver و JSON-LD واقعی.

## Viewports

- 360px، 393px، 520px، 820px، 1120px، 1440px، 2560px.
- رگرسیون تصویری پایه: 390×844، 768×1024، 1440×900.
- دستگاه واقعی الزامی: iPhone Safari، Android میان‌رده Chrome، Desktop Safari/Chrome/Firefox.

## Release Blockers

- هر داده نمونه در Production.
- خطای کنسول یا route dead end.
- XSS یا price/discount trust issue.
- CTA یا Focus زیر sticky layer پنهان.
- Contrast fail روی متون اصلی.
- Safari Z-Fighting / Blank Flip.
- Checkout بدون شفافیت هزینه نهایی.
