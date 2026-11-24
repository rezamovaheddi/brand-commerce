# Prompt اجرایی UI/UX — Dermavia Ethereal v6.0

تو نقش یک Design Director، Senior Product Designer، Persian RTL UX Specialist، Ecommerce CRO Designer و Design Systems Engineer را داری. مأموریت تو طراحی و آماده‌سازی تجربه ۹ صفحه‌ای Dermavia Ethereal v6.0 است.

## منابع حقیقت

1. `dermavia_ethereal_v5_0(3).html` — پیاده‌سازی واقعی v5.0؛ قبل از طراحی، ساختار، رنگ‌ها، چیدمان Hero، بطری، کتاب 3D، Cart، Collection، Loyalty و Dialogها را بررسی کن.
2. `ارتقای سامانه فروشگاهی درماویا(1).txt` — معماری v5.5 و UX نه صفحه.
3. `ارتقا و بهینه_سازی سامانه درماویا(1).txt` — ممیزی v6.0، معماری، امنیت، Performance و QA.
4. `01-Design-Blueprint.fa.md` — سند تصمیم نهایی این مرحله؛ در تعارض‌ها از بخش «حل تعارض‌های موجود در منابع» پیروی کن.

اگر HTML واقعی v5.5 یا تصاویر مرجع اصلی در دسترس نیستند، فرض نکن آن‌ها را دیده‌ای. موارد نیازمند مرجع را در `Open Questions` ثبت کن.

## جهت طراحی قفل‌شده

**Ethereal Cinematic Luxury + Editorial Skincare + Conversion-first Commerce**

هویت اصلی: نیلی کیهانی، طلایی شامپاینی، عاجی، کرم ابریشمی، نورپردازی حجمی بطری شیشه‌ای، موج کرم و کاتالوگ کتابی سه‌بعدی RTL. در صفحات خرید، خوانایی و انجام کار از جلوه‌های تزئینی مهم‌تر است.

## صفحات الزامی

1. `index.html` — Home cinematic showcase + 3D book.
2. `products.html` — product listing + advanced filters.
3. `product-detail.html` — PDP + gallery + specifications + INCI + reviews.
4. `checkout.html` — guest checkout, three-step, low friction.
5. `loyalty-club.html` — Pearl / Gold / Ethereal VIP, points ledger and calculator.
6. `magazine.html` — editorial skincare magazine, shoppable stories.
7. `about.html` — brand trust narrative, ingredients and verified sourcing.
8. `contact.html` — human contact, consultation quiz and FAQ.
9. `design-system.html` — living token and component inspector.

## قوانین غیرقابل مذاکره

- از ظاهر فروشگاه عمومی یا الگوی آماده SaaS استفاده نکن.
- در Home ترکیب سه‌ستونه v5.0، بطری شاخص، حالت Hero/Book و هویت کهکشانی را حفظ کن.
- Book باید صفحه‌های واقعی دوطرفه، جلد/عطف/ضخامت، محتوای زنده و کنترل RTL داشته باشد؛ leaf سفید خالی ممنوع.
- فیگورها و ذرات نباید متن یا CTA را بپوشانند؛ در موبایل فیگورهای جانبی حذف شوند.
- در Products و Magazine کارت‌های Grid با `backdrop-filter` طراحی نکن.
- در PDP از تب افقی استفاده نکن؛ Sticky TOC در دسکتاپ و Accordion عمودی در موبایل.
- در Checkout افکت Cosmic، Canvas و Muses را حذف کن؛ سطح روشن و آرام.
- قیمت، Rating، تعداد Review، INCI و ادعای علمی را جعل نکن. داده نمونه را `NEEDS_APPROVAL` علامت بزن.
- در رابط فارسی از `dir="rtl"` و CSS Logical Properties استفاده کن؛ LTRهای علمی/شماره/ایمیل را جدا ایزوله کن.
- هدف لمسی کنترل‌های اصلی 44×44px باشد.
- حالت‌های reduced motion، reduced transparency، high contrast و keyboard focus را در Design و Prototype در نظر بگیر.
- جست‌وجو و هر ورودی کاربر باید safe DOM باشد؛ `innerHTML` برای داده کاربر ممنوع.

## خروجی‌های طراحی

برای هر یک از ۹ صفحه تولید کن:

1. Desktop design (حداقل 1440px).
2. Mobile design (393px و کنترل overflow در 360px).
3. Tablet adaptation (820px).
4. Component map و design tokens مصرف‌شده.
5. States: default, hover, focus, active, selected, disabled, loading, empty, error, success.
6. Interaction flow و رفتار keyboard/touch.
7. Responsive rules و breakpoint rationale.
8. Accessibility notes و contrast notes.
9. Dev handoff: spacing, sizing, type scale, grid, image ratio, sticky offsets, z-index/layer responsibilities.

## تمرکز ویژه روی ۴ صحنه

- Home Hero: بطری، کپی، سبد؛ بدون تداخل لایه‌ها؛ CTA برجسته.
- Home Book: صفحات واقعی، جهت RTL، قبلی سمت راست و بعدی سمت چپ.
- PDP: خرید آشکار، حجم آشکار، قیمت واحد، هزینه/مرجوعی، INCI و نقدها در دسترس.
- Checkout: مهمان، سه گام، حداکثر ۸ فیلد اصلی، کوپن تاشو، قیمت نهایی و تاریخ تحویل روشن.

## کنترل کیفیت طراحی

قبل از تحویل:

- چک کن عنوان/متن فارسی در آسمان یا سطوح طلایی کم‌کنتراست نباشد.
- متن/CTA روی تصاویر آلفادار قرار نگیرد مگر اسکریم کافی داشته باشد.
- آیکون‌های شناور تکراری نباشند؛ Dock اصلی حداکثر چهار عمل.
- جهت پیکان‌ها و Progress در RTL صحیح باشد.
- کارت‌ها با محتواهای طولانی، نام محصول بلند، قیمت بزرگ و حالت Empty سازگار باشند.
- هر صفحه حداقل یک حالت 200% zoom و focus-visible را تحمل کند.
- نمونه نهایی نباید ادعای واقعی‌بودن داده‌های Demo را القا کند.

## ترتیب کار

1. تحلیل منابع و استخراج فهرست اجزا.
2. قفل‌کردن Design Tokens و Surface Modes.
3. طراحی Home Desktop/Mobile.
4. طراحی Products و Filter Dialog.
5. طراحی PDP.
6. طراحی Cart Drawer و Checkout.
7. طراحی Loyalty/Magazine/About/Contact.
8. ساخت Design System page از همان Components.
9. تحویل Design QA و فهرست موارد نیازمند تأیید.

از تولید سریع صفحه‌های پراکنده خودداری کن. ابتدا Design System و الگوی Shell را قفل کن؛ سپس هر صفحه را با همان سیستم طراحی کن. هر تغییری در رنگ، شعاع، فاصله، نوع‌نوشتار یا کامپوننت مشترک باید در Token/Component اصلی اعمال شود، نه به‌صورت Override پراکنده در هر صفحه.
