# برنامه اجرایی طراحی و Handoff — v2.1.0

## ترتیب تحویل طراحی

| مرحله | Deliverable | معیار پذیرش |
|---|---|---|
| UX-01 Discovery | design audit، assumptions، persona matrix | همه‌ی ورودی‌ها و مجهولات ثبت شده‌اند |
| UX-02 IA | sitemap، navigation، task flows | تمام routeهای MVP و مسیرهای خروج/خطا پوشش دارند |
| UX-03 Wireframes | low-fi desktop/mobile برای صفحات اصلی | hierarchy و task completion قابل بررسی است |
| UX-04 Visual Direction | حداکثر ۳ exploration هم‌خانواده و یک direction منتخب | انتخاب مستند با rationale؛ تطابق Mood Board |
| UX-05 Foundations | tokens، typography، grid، radius، motion، RTL/LTR | tokens export و contrast matrix |
| UX-06 Components | component library + states + behavior | component spec، responsive و keyboard states |
| UX-07 Storefront | Home، listing، detail، cart، checkout، account | prototype مسیر خرید و failure branch |
| UX-08 B2B | onboarding، dashboard، quick order، RFQ/quote، credit | organization scope و permissions در UI روشن |
| UX-09 Backoffice | orders، PIM/claims، inventory، finance، CMS، CRM | data-dense workflows و audit/exception states |
| UX-10 Validation | usability، accessibility، responsive QA | issue log، fix evidence، sign-off |
| UX-11 Handoff | Figma dev mode، assets، tokens، specs | توسعه‌دهنده بدون حدس می‌تواند بسازد |

## Handoff card template برای هر صفحه

- Page ID / Route:
- Primary Persona:
- User Goal:
- Entry Points / Exit Points:
- Primary / Secondary Actions:
- Data Sources and fields:
- Permission / Eligibility conditions:
- State matrix (loading, empty, error, pending, success, denied, stale, offline):
- Responsive behavior:
- RTL/LTR behavior:
- Accessibility notes:
- Analytics events:
- Validation and edge cases:
- API expectations (read/write, no implementation assumptions):
- Acceptance criteria:
- Open questions / Owner:

## Visual QA checklist

- [ ] Mood Board alignment without copying the sample logo.
- [ ] One source of truth for tokens and semantic colors.
- [ ] Contrast tested for default/hover/disabled/error/focus.
- [ ] Persian and English typography tested with real strings and numerals.
- [ ] RTL and LTR tested on navigation, tables, icons and forms.
- [ ] Every page has loading/empty/error/pending/success/permission/stale/offline.
- [ ] Checkout clearly separates currency, taxes, discount, shipping and total.
- [ ] Payment pending is not styled as success.
- [ ] B2B contract prices/MOQ/credit have explanatory labels.
- [ ] Restricted and Quote-only products cannot appear as direct-buy.
- [ ] ERP tables support filters, sorting, pagination, column density and empty/error states.
- [ ] Bulk actions show scope and consequences before confirmation.
- [ ] Motion respects reduced-motion.
- [ ] Keyboard focus is visible and logical.
- [ ] Prototype links are connected and every control has a defined result.
- [ ] Visual baselines exist for target breakpoints.
