# Sitemap و Route Map

## Public Storefront

- `/[locale]` خانه
- `/[locale]/brand` داستان برند
- `/[locale]/products` کاتالوگ
- `/[locale]/categories/[slug]` دسته
- `/[locale]/products/[slug]` صفحه محصول
- `/[locale]/ingredients/[slug]` فرهنگ مواد/ترکیبات (در صورت تأیید علمی/حقوقی)
- `/[locale]/journal` مجله/بلاگ
- `/[locale]/journal/[slug]` مقاله
- `/[locale]/guides` راهنما و روش مصرف
- `/[locale]/professional` صفحه مشتری حرفه‌ای
- `/[locale]/distributors` همکاری/نمایندگی
- `/[locale]/distributors/apply` درخواست همکاری
- `/[locale]/devices` فقط اگر خط دستگاه تأیید شد
- `/[locale]/custom-orders` درخواست سفارشی/RFQ
- `/[locale]/loyalty` معرفی باشگاه
- `/[locale]/support` پشتیبانی/تماس/FAQ
- `/[locale]/shipping-returns` ارسال و مرجوعی
- `/[locale]/legal/*` شرایط، حریم خصوصی، کوکی، مرجوعی، شرایط پخش، باشگاه

## Account / B2C

- `/[locale]/account` داشبورد
- `/account/orders`, `/account/orders/[id]`
- `/account/addresses`, `/account/profile`, `/account/favorites`
- `/account/loyalty`, `/account/referrals`
- `/cart`, `/checkout`, `/checkout/result` (result فقط status نمایشی تا verify)
- `/track/[public-token]` رهگیری با token محدود و expiring

## B2B Portal

- `/[locale]/business` داشبورد سازمان
- `/business/organization`, `/business/members`, `/business/documents`
- `/business/catalog`, `/business/quick-order`, `/business/order-upload`
- `/business/quotes`, `/business/quotes/[id]`
- `/business/rfqs`, `/business/rfqs/new`
- `/business/orders`, `/business/orders/[id]`
- `/business/invoices`, `/business/statements`, `/business/credit`
- `/business/territory` فقط در صورت تصویب

## Backoffice

- `/admin/dashboard`
- `/admin/catalog/*`, `/admin/pricing/*`
- `/admin/orders/*`, `/admin/rfqs/*`, `/admin/quotes/*`
- `/admin/organizations/*`, `/admin/customers/*`, `/admin/crm/*`
- `/admin/inventory/*`, `/admin/procurement/*`, `/admin/fulfillment/*`
- `/admin/finance/*`, `/admin/reconciliation/*`
- `/admin/loyalty/*`, `/admin/referrals/*`
- `/admin/support/*`, `/admin/quality/*`, `/admin/recalls/*`
- `/admin/content/*` Payload Admin + Puck blocks؛ claim approvals
- `/admin/reports/*`, `/admin/settings/*`, `/admin/security/*`, `/admin/audit/*`

## Navigation rules

- Retail user نباید منو و اصطلاحات ERP را ببیند.
- Organization context در B2B همیشه visible است؛ تغییر سازمان باید صفحه/قیمت‌ها را recalculation کند.
- پخش‌کننده تأییدشده CTA «ورود به پنل کسب‌وکار» دارد.
- صفحات دستگاه‌ها فقط در صورت تصویب محصول و صلاحیت خریدار نمایش/فروش داده شوند.
- صفحه محصول تنها از PIM facts و claims تأییدشده استفاده کند.
