# Dermavia Ethereal v6.0 — سند پایه تصمیم‌های طراحی و تجربه کاربری

**وضعیت:** Starter Blueprint / Design Direction Lock (نسخه آغازین، نه پیاده‌سازی تولیدی)  
**مبنای بررسی:** فایل HTML واقعی `dermavia_ethereal_v5_0(3).html`، سند معماری v5.5 و سند ممیزی/نقشه راه v6.0  
**هدف:** تکامل مستقیم بهترین اجزای v5.0 + معماری ۹صفحه‌ای v5.5 + اصلاحات مهندسی v6.0، بدون حذف هویت سینمایی درماویا و بدون قربانی‌کردن کاربردپذیری خرید.

---

## 0. وضعیت منبع و حدود اطمینان

### فایل‌های واقعاً بررسی‌شده

| منبع | آنچه در منبع وجود دارد | وضعیت بررسی |
|---|---|---|
| `dermavia_ethereal_v5_0(3).html` | نمونه تک‌فایلی HTML/CSS/JS، سه محصول نمونه، هیرو و کاتالوگ، Collection، Loyalty و سه Dialog اصلی | کد خام بررسی شد؛ HTML حدود 166,083 بایت و 3,941 خط است؛ اسکریپت استخراج‌شده با `node --check` از نظر Syntax قبول شد |
| `ارتقای سامانه فروشگاهی درماویا(1).txt` | معماری v5.5، تعریف ۹ صفحه، لایه‌های رندر، UX فروشگاه، DTCG، RTL، Performance و QA | متن کامل بررسی شد |
| `ارتقا و بهینه_سازی سامانه درماویا(1).txt` | ممیزی/نقشه راه v6.0، رگرسیون‌های منتسب به v5.5، امنیت، عملکرد، ساختار ۱۰ ماژوله و QA-18 | متن کامل بررسی شد |

### مرز مهم شواهد

1. کد واقعی v5.0 در دسترس و مستقیماً بررسی شده است.
2. فایل اجرایی v5.5 در میان این سه منبع وجود ندارد؛ بنابراین گزارش قطع‌شدن JavaScript و Regressionهای آن، **یافته گزارش‌شده در سند ممیزی v6.0** است و در این مرحله روی خود فایل v5.5 بازتولید نشده است.
3. دو تصویر مرجع اصلی که اسناد به آن‌ها اشاره می‌کنند، در بسته سه‌فایلی حاضر نبودند. بنابراین توصیف نورپردازی و ترکیب‌بندی از متن اسناد استخراج شده است، نه از مقایسه تصویری مستقیم.
4. تلاش برای Screenshot گرفتن از HTML با Chromium در محیط اجرا به پایان نرسید. به همین دلیل هنوز ادعای Visual QA یا تطابق پیکسلی مطرح نمی‌شود.
5. قیمت‌ها، امتیازها، شمار دیدگاه‌ها، ادعاهای علمی/بالینی، Cruelty-Free، درصد اثربخشی، کدهای تخفیف و مزایای تجاری که در اسناد یا نمونه آمده‌اند، تا زمان تأیید مالک کسب‌وکار **داده نمایشی/پیشنهادی** محسوب می‌شوند و نباید به‌عنوان واقعیت منتشر شوند.

---

## 1. تصمیم طراحی کلان

### جهت نهایی

**Ethereal Cinematic Luxury + Editorial Skincare + Conversion-first Commerce**

- **Ethereal Cinematic Luxury:** هویت بصری اصلی؛ کهکشان نیلی، نور شامپاینی، کرم ابریشمی، بطری شیشه‌ای و کاتالوگ کتابی سه‌بعدی.
- **Editorial Skincare:** زبان تحریریه‌ای روشن و علمی برای روایت برند، مقالات، ترکیبات و محتوای آموزشی.
- **Conversion-first Commerce:** صفحات محصولات، جزئیات محصول، سبد و پرداخت با سلسله‌مراتب واضح، قیمت آشکار، فرم کوتاه و تعاملات مستقیم.

### قانون طلایی

شدت جلوه سینمایی باید با مرحله سفر مشتری کم شود:

`Home: Atmospheric → Products: Balanced → PDP: Focused → Cart: Functional → Checkout: Calm`

هیچ جلوه‌ای نباید خوانایی، قیمت، CTA، دسترسی صفحه‌کلید، عملکرد موبایل یا سرعت انجام کار را تضعیف کند.

### تصمیم‌های غیرقابل مذاکره

- هویت نیلی/طلایی/کرم و زبان نورپردازی v5.0 حفظ می‌شود.
- هیروی سه‌ستونه و سوئیچ «ویترین اکسیر / کاتالوگ کتابی» حفظ می‌شود.
- کاتالوگ سه‌بعدی واقعی RTL حفظ می‌شود، اما ورق سفید خالی و تعویض ناگهانی متن پذیرفته نیست.
- شیشه‌گرایی فقط روی سطوح زنده و محدود استفاده می‌شود؛ کارت‌های شبکه محصولات و مقالات Blur ندارند.
- صفحات خرید از پس‌زمینه‌های شلوغ و افکت‌های سنگین جدا می‌شوند.
- هیچ متن یا تصویر تولیدشده با AI نباید متن واقعی محصول، قیمت، واحد پول یا ادعای علمی را جعل کند.
- تمام صفحات از یک Shell، منبع داده، Cart Store، توکن و کنترل‌های مشترک استفاده می‌کنند.

---

## 2. حل تعارض‌های موجود در منابع

| موضوع | تعارض/ابهام منابع | تصمیم نهایی پیشنهادی برای v6.0 |
|---|---|---|
| تعداد لایه‌ها | هفت لایه رندرینگ بصری در v5.5؛ هشت لایه CSS در سند v6.0؛ یک بخش از سند v5.5 ترتیب هفت‌لایه CSS دیگری را نیز نشان می‌دهد | این دو مفهوم جدا ثبت می‌شوند: **۷ Rendering Layers** برای صحنه و **۸ CSS Cascade Layers** برای معماری استایل. ترتیب CSS: `tokens, base, atmosphere, components, catalog3d, pages, dialogs, utilities`؛ Shell در `components` قرار می‌گیرد تا لایه نهم ساخته نشود. |
| رنگ Cosmic 800 | HTML v5.0 مقدار `#253463` دارد؛ مثال DTCG سند v5.5 مقدار `#1E2B4D` را برای سطح اصلی کنتراست به‌کار می‌برد | هر دو در توکن‌ها نگهداری شده‌اند: `cosmic.800.legacy = #253463` و `cosmic.stage = #1E2B4D`. سطح متن‌دار Hero فعلاً از `cosmic.stage` استفاده می‌کند؛ قفل نهایی پس از تست کنتراست و بررسی Screenshot انجام شود. |
| تب INCI | فهرست ماژول‌های v6.0 به «تب INCI» اشاره می‌کند؛ دستور UX v5.5 استفاده از تب افقی را به‌دلیل پنهان‌شدن محتوا رد می‌کند | از تب افقی استفاده نمی‌شود. INCI یک بخش مستقل در جریان محتوای PDP است؛ دسکتاپ با Sticky TOC و موبایل با Accordion عمودی `<details>`. |
| کاتالوگ و موبایل | جلوه کتابی باید حفظ شود، اما حرکت سه‌بعدی و فیگورها برای موبایل هزینه دارند | تجربه Book در موبایل ساده‌تر و سبک‌تر می‌شود؛ کنترل قبلی/بعدی و نقاط صفحه‌بندی همیشه در دسترس‌اند؛ فیگورهای کناری حذف و ذرات خاموش/کم‌تراکم می‌شوند. |
| اعداد عملکرد | بودجه‌های CSS/JS/AVIF و کاهش VRAM در اسناد، مدل یا هدف معماری‌اند | در سند محصول با برچسب **Target** نگهداری می‌شوند تا پس از Build و تست روی دستگاه واقعی اندازه‌گیری شوند. |
| محتوای محصول | سه رکورد v5.0 شامل قیمت، Rating، Review Count و ادعاهای متنی‌اند | به‌عنوان `demo seed` نگهداری می‌شوند. قبل از انتشار باید از دیتابیس/مالک برند/مدارک محصول تأیید شوند. |

---

## 3. Design Decision Matrix — ماتریس تصمیم ۹ صفحه

### 3.1 جدول اصلی

| صفحه | سطح اتمسفر | حفظ‌شده از v5.0 | ارتقا از v5.5 | اصلاح/تکمیل v6.0 | معیار موفقیت UX |
|---|---|---|---|---|---|
| **01 — Home / `index.html`** | حداکثر سینمایی، اما کنترل‌شده | هیرو سه‌ستونه، بطری SVG/رندر محصول، کارت سبد شناور دسکتاپ، سوئیچ Hero/Catalog، هدر کرمی، ذرات Stardust، فیگورها و موج کرم | AVIF/WebP آلفادار، هفت لایه رندر، کتاب سه‌بعدی RTL، موتور ذرات OffscreenCanvas، داده ساخت‌یافته | بطری با متریال شیشه/مایع بهتر؛ Cream Drip دارای عمق و بازتاب؛ Ripples ارگانیک؛ Muses غیرمزاحم با `pointer-events:none`; اصلاح ترتیب RTL؛ ۴ عمل در Dock؛ LCP priority؛ پرشدن بخش منتخب محصولات | در ۵ ثانیه اول کاربر برند/محصول/قیمت/CTA را تشخیص دهد؛ هیچ هم‌پوشانی با سبد یا CTA رخ ندهد؛ Hero در موبایل قابل استفاده و سبک باشد. |
| **02 — Products / `products.html`** | متعادل، بدون فیگور و Blur فراگیر | پالت، هدر، زبان کارت محصول و نمایش بصری بطری | شبکه responsive، فیلتر چندوجهی، URL state، فیلتر موبایل در Dialog، تصویر AVIF/WebP | فیلترهای نوع پوست/دغدغه/ترکیبات و حذفیات؛ OR در هر گروه و AND میان گروه‌ها؛ چیپ‌های فیلتر فعال؛ پاک‌سازی همه؛ ۴ مرتب‌سازی؛ قیمت واحد؛ حجم‌های ادغام‌شده؛ Swatch و تصویر در دست مدل؛ افزودن سریع | کاربر فیلتر فعال را می‌بیند، حذف می‌کند، صفحه را Reload می‌کند و همان نتیجه/وضعیت را بازمی‌یابد؛ قیمت/Rating/حجم پنهان نیست. |
| **03 — Product Detail / `product-detail.html`** | متمرکز، نورپردازی محدود اطراف محصول | زبان محصول لوکس و نمایش بطری/ظرف | گالری، Sticky TOC، محتوای علمی، Cross-sell و CTA چسبان | Thumbnailهای آشکار؛ تصویر در دست مدل و بافت روی پوست؛ زوم؛ انتخاب آشکار حجم ۳۰/۵۰؛ قیمت هر ml؛ هزینه ارسال/مرجوعی زیر CTA؛ INCI بخش مستقل؛ نقدها و نمودار توزیع؛ محصولات مکمل | اطلاعات تصمیم خرید بدون تب افقی و بدون اسکرول گم‌شونده قابل یافتن باشد؛ CTA همیشه قابل دسترس باشد و فوکوس را نپوشاند. |
| **04 — Checkout / `checkout.html`** | مینیمال و آرام؛ بدون Atmosphere و Canvas | رنگ کرم، اکسنت طلایی و تایپوگرافی فارسی | Enclosed Checkout، جریان مهمان، خلاصه مرحله‌ای | ۳ گام: تحویل، زمان/روش ارسال، پرداخت؛ حداکثر ۸ فیلد اصلی؛ کوپن و فیلدهای فرعی بازشونده؛ نشانی صورت‌حساب همسان به‌صورت پیش‌فرض؛ تاریخ شمسی؛ موبایل/کدپستی نرمال‌شده؛ سفارش مهمان؛ جلوگیری از دوبارکلیک | هزینه‌ها و تاریخ تحویل پیش از پرداخت شفاف؛ تکمیل بدون ساخت حساب؛ خطاها پس از Blur/Continue و بلافاصله پس از اصلاح پاک شوند. |
| **05 — Loyalty Club / `loyalty-club.html`** | Editorial Ethereal؛ ذرات کم‌تراکم اختیاری | طلایی/نیلی و زبان نشان‌های وفاداری | سه Tier و محاسبه‌گر امتیاز | Pearl / Gold / Ethereal VIP؛ نوار پیشرفت RTL؛ امتیاز و معادل اعتبار؛ تاریخچه تراکنش؛ مزایا و شرط ارتقا؛ ارسال رایگان اعضا؛ کد دعوت و Copy | کاربر بداند اکنون در چه سطحی است، چقدر تا سطح بعد مانده، هر خرید چه امتیازی می‌دهد و امتیاز چگونه خرج می‌شود. |
| **06 — Magazine / `magazine.html`** | مطالعه‌محور؛ کاغذ کرم و جوهر اسپرسو | بخش Editorial و روایت محتوایی | کارت‌های مقاله و Shoppable Editorial | دسته‌های علم پوست/روتین/ترکیبات؛ زمان مطالعه فارسی؛ تصویر مقاله با ابعاد رزروشده؛ نویسنده و تاریخ؛ لینک مستقیم محصول معرفی‌شده؛ افزودن محصول از مقاله؛ CTA مشاوره | متن با طول خط ۵۵–۷۰ نویسه خوانا باشد؛ محتوای مقاله ارزش مستقل داشته باشد و لینک خرید طبیعی/غیرتحمیلی باشد. |
| **07 — About / `about.html`** | Editorial Ethereal با نور آزمایشگاهی ملایم | روایت شاعرانه، رنگ و عناصر علمی | Timeline تعاملی و معماری محتوا | پنج محور اعتماد: پیدایش برند، ارزش‌ها، منشأ ترکیبات، فرایند فرمولاسیون، پایداری بسته‌بندی؛ ادعاهای Cruelty-Free/منشأ/پایداری فقط با سند تأییدشده؛ تصویر و مدرک مرتبط | اعتماد از شواهد و توضیحات قابل بررسی ایجاد شود، نه از ادعاهای تزئینی یا آمار بی‌منبع. |
| **08 — Contact / `contact.html`** | روشن، بدون ذرات و افکت سنگین | Dialog مشاوره و زبان گرم برند | فرم و FAQ و کانال‌های انسانی | راه تماس قابل کلیک؛ تلفن/ایمیل LTR؛ فرم با validation؛ آزمون مشاوره پوست؛ FAQ native `<details>`؛ پیام موفق/ناموفق و زمان پاسخ واقعی در صورت تأیید | کاربر بدون جست‌وجوی طولانی راه تماس را پیدا کند؛ فرم با صفحه‌کلید و موبایل کامل باشد. |
| **09 — Design System / `design-system.html`** | ابزارمحور، قابل تغییر میان ۵ سطح | پالت و کامپوننت‌های هویت | Living Spec و Resolver | بارگذاری Token/Resolver؛ تم‌های Cosmic, Parchment, HC-Dark, HC-Light, Reduced-Transparency؛ بازرس زنده کنتراست؛ Preview حالت‌ها؛ اندازه/Focus/RTL؛ خروجی توکن و وضعیت FPS | تغییر توکن در این ابزار باید به همان CSS و کامپوننت‌های تولیدی متصل باشد؛ نمونه آزمایشی جداگانه و واگرا نباشد. |

### 3.2 ساختار هر صفحه

#### Home

1. Header Capsule: برند، مسیرهای اصلی، جست‌وجو، سبد.
2. Hero Stage Switch: «ویترین اکسیر» / «کاتالوگ کتابی».
3. Hero Showcase: سبد/معرفی/بطری، با z-index و ناحیه‌های امن مستقل.
4. Cream Drip Canopy و Silky Ripples به‌عنوان لایه‌های تصویری، نه عناصر تعاملی.
5. صفحه کتاب: محتوای واقعی سمت چپ و راست، گاتر، جلد و ضخامت ورق؛ کنترل‌ها بیرون از سطح کتاب.
6. Featured Collection: کارت‌های ساده و بدون backdrop blur.
7. Loyalty teaser، Science/Brand teaser و Footer.

#### Products

1. Breadcrumb + heading و توضیح کوتاه.
2. شمار نتایج، Sort و Filter trigger.
3. خلاصه فیلترهای فعال + Clear all.
4. Desktop sidebar / Mobile filter dialog.
5. Product grid با cards یک‌دست، تصویر و اطلاعات واضح.
6. Empty state با پیشنهاد پاک‌سازی فیلتر.

#### PDP

1. Breadcrumb.
2. Gallery + Purchase Panel در ستون‌های جدا.
3. نام، Rating/Count واقعی، قیمت، حجم، قیمت واحد، CTA و سیاست ارسال/مرجوعی.
4. Summary Specifications.
5. Story/benefits — فقط ادعاهای تأییدشده.
6. INCI grouped table + glossary فارسی.
7. Usage / warnings / compatibility.
8. Routine cross-sell.
9. Reviews + verified purchase + response from brand.
10. Sticky mobile CTA.

#### Checkout

1. لوگو و مسیر امن خرید؛ ناوبری غیرضروری حذف.
2. مراحل سه‌گانه با Progress RTL.
3. اطلاعات تحویل، نشانی و موبایل.
4. تاریخ و روش تحویل با هزینه مشخص.
5. روش پرداخت و جمع کل/تخفیف/ارسال.
6. سیاست حریم خصوصی و پیوند پشتیبانی.
7. صفحه تأیید سفارش با شناسه، خلاصه و دعوت اختیاری عضویت.

---

## 4. سیستم طراحی مشترک

### 4.1 پالت پایه استخراج‌شده از HTML و اسناد

| نقش | مقدار/رنگ | کاربرد |
|---|---|---|
| Cosmic 950 | `#0C132B` | پس‌زمینه کهکشانی عمیق |
| Cosmic 900 | `#152147` | سطح تیره ثانویه |
| Cosmic 800 legacy | `#253463` | رنگ موجود در CSS واقعی v5.0؛ تا زمان تعیین تکلیف به‌عنوان Legacy حفظ شود |
| Cosmic Stage | `#1E2B4D` | سطح اصلی متن‌دار Hero مطابق نمونه توکن و جدول کنتراست سند |
| Twilight 400 | `#877B9B` | رنگ میانی/مه‌آلود |
| Horizon 200 / 100 | `#DFC2AA` / `#EDD6C0` | افق و کرم گرم |
| Ivory 50 | `#FFFBF2` | متن روی سطح Cosmic |
| Cream 100 / 200 | `#F8F4ED` / `#F2ECE4` | Checkout، فرم‌ها و سطح روشن |
| Parchment | `#EFE8DC` | کتاب و Magazine |
| Gold 200 / 400 | `#F4D996` / `#DFC286` | Accent و CTA |
| Gold Bright / Pure / Rich / Deep | `#FFF4CF` / `#E2BE74` / `#C29340` / `#855E1C` | نور، گرادیان و تزئینات |
| Bronze Active | `#7D5618` | لینک فعال ناوبری روی کرم؛ نسبت گزارش‌شده 5.56:1 (AA، نه AAA) |
| Espresso 900 / Soft | `#231A15` / `#4E4037` | متن روی سطوح روشن |
| Success / Error | `#146C43` / `#B42318` | وضعیت معتبر/خطا؛ نسبت‌ها باید روی حالت‌های نهایی دوباره محاسبه شوند |

**قانون کنتراست:** نسبت‌های جدول منبع، خروجی گزارش/طراحی قبلی‌اند و جای تست مجدد را نمی‌گیرند. متن عادی باید حداقل WCAG AA را بگیرد؛ هدف v6 برای متن‌های اصلی و مسیرهای حساس AAA است. چون Bronze روی کرم در منبع فقط 5.56:1 گزارش شده، برای متن ریز/حساس AAA استفاده نشود مگر رنگ تیره‌تر یا سطح مناسب انتخاب شود.

### 4.2 تایپوگرافی

- خانواده اصلی: `Vazirmatn`؛ fallback: `Tahoma`, `Segoe UI`, `system-ui`, `sans-serif`.
- Body line-height هدف: 1.7–1.8؛ HTML v5.0 مقدار `1.75` دارد.
- از letter-spacing و italic برای متن فارسی پرهیز شود.
- عنوان‌ها با وزن و اندازه متمایز شوند؛ نه با طلایی کم‌کنتراست.
- متن لاتین، ایمیل، کد کوپن، شماره و INCI داخل `<bdi dir="ltr">` یا عنصر LTR مناسب قرار گیرد.
- فونت WOFF2 به‌صورت Subset و same-origin؛ حجم نهایی پس از اجرا اندازه‌گیری شود، نه از قبل قطعی فرض شود.

### 4.3 توکن‌های فاصله/شعاع/تعامل

- Radius pill: 9999px؛ panel large: 26px؛ card medium: 18px.
- هدف لمسی ترجیحی: حداقل 44×44 CSS px برای کنترل‌های پرتکرار.
- فاصله‌های 4px-based؛ فضای اطراف CTA و کنترل‌ها سخاوتمندانه.
- Focus ring واضح و دوگانه روی سطوح روشن/تیره؛ عنصر فوکوس‌شده زیر Nav یا Sticky CTA پنهان نشود.
- از CSS Logical Properties (`margin-inline`, `padding-inline`, `inset-inline`, `border-inline`) استفاده شود؛ جهت با `dir="rtl"` روی HTML کنترل شود، نه `row-reverse` سراسری.

### 4.4 Shell مشترک

- Capsule Navigation روشن با برند، لینک‌های خانه/محصولات/مجله/باشگاه/درباره، جست‌وجو و سبد.
- یک Cart Drawer مشترک در صفحات داخلی؛ در خانه دسکتاپ کارت سبد شناور حفظ می‌شود.
- موبایل: نوار CTA سبد/افزودن به سبد در محل منطقی، نه چندین آیکون شناور تکراری.
- Dock شناور در خانه حداکثر چهار عمل: سبد، علاقه‌مندی، تغییر حالت کتاب/ویترین، مشاور پوست.
- Footer شامل کنترل کاهش شفافیت/صرفه‌جویی، پیوندهای تماس و سیاست‌ها؛ اطلاعات تماس باید از مالک محصول تأیید شود.

---

## 5. معماری بصری: هفت لایه رندرینگ

| لایه | وظیفه | حضور |
|---|---|---|
| L1 — Cosmic Backdrop | تصویر/بافت AVIF و WebP پس‌زمینه | کامل در Home؛ ملایم در Loyalty/About؛ حذف در Checkout/Contact و سطوح مطالعه |
| L2 — Stardust Canvas | ذرات و رشته‌های نور با OffscreenCanvas و کنترل GPU | کامل در Home؛ کم‌تراکم در Loyalty/About؛ خاموش در مسیر خرید و موبایل ضعیف |
| L3 — Alpha Muses & Ripples | فیگورها و امواج آلفادار، جدا از DOM تعاملی | Home دسکتاپ؛ حذف فیگورهای کناری در موبایل |
| L4 — Hero Product / 3D Book | بطری محصول و کاتالوگ کتابی | صحنه اصلی Home؛ محصولات در Products/PDP با گالری کاربردی جایگزین می‌شوند |
| L5 — Cream Drip Canopy | هدر کرم حجمی و براق | Home؛ نسخه کوتاه‌شده در Products/PDP؛ حذف در Checkout |
| L6 — Glass Surfaces | شیشه‌گرایی هدفمند و محدود | Capsule Nav، سبد شناور و چند کنترل زنده؛ نه تمام کارت‌های Grid |
| L7 — Semantic RTL UI | متن، کنترل، DOM معنایی و دسترس‌پذیری | تمام ۹ صفحه؛ همیشه روشن و مستقل از افکت‌ها |

### 5.1 تکنیک‌های تصویری مورد تأیید

- بطری شیشه‌ای: لبه دوگانه/Fresnel، پیپت داخلی، مایع کهربایی، طوق طلایی و highlightهای کنترل‌شده.
- کرم چکان: حجم و Ambient Occlusion، بازتاب خمیده، حباب‌های کوچک محدود؛ نه یک مستطیل گرادیانی تخت.
- موج کرم: فرم ارگانیک و سایه نرم، نه سه بیضی strokeدار هم‌مرکز.
- Muses: لایه تصویر مستقل، پایین‌تر از محتوای قابل کلیک، بدون پوشاندن قیمت/CTA.
- کتاب: جلد، ضخامت لبه‌ها، Gutter، دو صفحه واقعی، سایه استوانه‌ای و محتوای clone زنده روی leaf.

### 5.2 محدودیت جلوه‌ها

- `backdrop-filter` روی کارت‌های Grid و مقاله ممنوع.
- حرکت مداوم داخل سطح Blur ممنوع.
- هر صفحه حداکثر یک تا چند سطح Glass واقعی و محدود داشته باشد؛ تعداد نهایی با تست دستگاه تعیین شود.
- `prefers-reduced-transparency`, `prefers-reduced-motion`, `prefers-contrast` و کنترل دستی کاهش افکت، مسیر مات قابل استفاده فراهم کنند.
- هیچ تصویر آلفادار نباید محل کلیک یا متن را بپوشاند.

---

## 6. رفتارهای مشترک و قواعد تعامل

### Cart / Wishlist / Store

- وضعیت واحد مشترک در هر ۹ صفحه؛ کلید دارای `schemaVersion: 6`.
- مهاجرت ایمن داده‌های نسخه‌های قدیمی پس از بررسی schema؛ داده نامعتبر Reset کنترل‌شده و بدون crash.
- `localStorage` برای حفظ محلی؛ `BroadcastChannel` و `storage` برای هماهنگی بین تب‌ها.
- مقدار قیمت، تخفیف، موجودی، کوپن و هزینه ارسال در Checkout باید از Backend/منبع معتبر دوباره محاسبه شود؛ Local Store مرجع قیمت نیست.
- نمایش دو آستانه ارسال/هدیه در سند v6.0 پیشنهاد شده: ۲٬۵۰۰٬۰۰۰ و ۴٬۵۰۰٬۰۰۰ تومان. این مبالغ صرفاً **پیشنهاد پیکربندی** هستند و قبل از عرضه باید تأیید تجاری شوند.

### جست‌وجو

- نتایج با `textContent` و ساخت Node امن ساخته شوند؛ رشته کاربر هرگز در HTML خام template نشود.
- Empty State شامل عبارت جست‌وجوشده با متن امن باشد.
- نتایج با `aria-live="polite"` اعلام شوند؛ Escape برای بستن پیشنهادها؛ Arrow keys برای حرکت در پیشنهادها.

### Catalog 3D

- در فارسی: «قبلی» سمت راست با فلش بازگشت به سمت راست؛ «بعدی» سمت چپ با فلش پیشروی به سمت چپ.
- کنترل Button و Dot همیشه جایگزین Swipe هستند؛ نیاز به کشیدن اجباری نیست.
- ArrowLeft/ArrowRight با منطق RTL آزموده شود؛ رفتار با کلیدها به سند QA گره بخورد.
- سوایپ با آستانه کنترل‌شده و `touch-action` طراحی شود تا اسکرول عمودی صفحه مسدود نشود.
- صفحه در حال چرخش باید محتوای واقعی پشت/روی leaf را تا پایان Transition حفظ کند؛ تعویض ناگهانی در فریم میانی ممنوع.
- Safari: لایه‌بندی سه‌بعدی از backdrop-filter/transform و سایر Flatting contexts ایزوله باشد؛ `translateZ` و جداسازی stacking context فقط با تست واقعی اعمال شود.

### Skin Quiz

سند v6.0 آزمون ۴ مرحله‌ای پیشنهاد می‌کند: نوع پوست، دغدغه اصلی، حساسیت/شرایطی که نیازمند احتیاط است، و ترجیح روتین صبح/کامل. نتیجه باید فقط از ruleهای تأییدشده کاتالوگ بیاید. «پیشنهاد روتین» ادعای تشخیص پزشکی نیست. افزودن همه محصولات و امتیاز +۱۰۰ در سند پیشنهاد شده، اما امتیاز/تخفیف باید با قوانین واقعی برنامه وفاداری تأیید شوند.

---

## 7. Responsive Strategy

### نقاط طراحی/آزمون

| عرض | رفتار/هدف |
|---:|---|
| 360px | موبایل کوچک؛ یک ستون؛ منو ساده؛ حذف Muses؛ افکت‌های Canvas خاموش یا حداقل؛ CTA قابل دسترس |
| 393px | موبایل مرجع؛ Cart Drawer، فیلتر Dialog، Accordion PDP، Checkout تک‌ستونه |
| 520px | مرز کوچک‌موبایل/موبایل؛ کارت‌ها و تیترها بدون overflow |
| 820px | Tablet؛ Grid دو ستونه در صورت فضای کافی؛ Nav فشرده؛ Hero از سه ستون به دو/یک ستون |
| 1120px | مرز Desktop متوسط؛ حداکثر عرض محتوا و کنترل شکست سه‌ستونه |
| 1440px | مرجع Desktop؛ Home سه‌ستونه و کتاب کامل |
| 2560px | نمایشگر بزرگ؛ محدودسازی max-width و جلوگیری از کشیده‌شدن متن/محصول |

Breakpointهای واقعی HTML v5.0 که دیده شد: 1120px، 820px و 520px. عرض‌های 360/393/1440/2560 در اسناد v6.0 به‌عنوان نقاط کنترل/QA آمده‌اند. بنابراین breakpoint جدید فقط پس از دیدن Screenshot و محتوای واقعی اضافه شود؛ هر viewport لزوماً breakpoint نیست.

---

## 8. معماری پیاده‌سازی پیشنهادی

### ساختار فایل

```text
src/
  tokens/
    dermavia-v6.tokens.json
    dermavia.resolver.json
    modes/
  styles/
    layers.css                  # 8 CSS @layer مطابق v6.0
    base-rtl.css
    shell.css
    atmosphere.css
    catalog-3d.css
    pages/
      home.css
      products.css
      pdp.css
      checkout.css
      loyalty.css
      magazine.css
      about.css
      contact.css
      design-system.css
  core/
    store.js                    # schemaVersion: 6 + migrations + cross-tab sync
    security.js                 # safe DOM helpers, normalization, validators
    router.js                   # history/popstate/hash + focus/title + optional View Transitions
    i18n-fa.js                  # currency/date/digits/formatting
    data.js                     # normalized product/content source
  engines/
    stardust.worker.js
    gpu-governor.js
    catalog3d.js
  components/
    navigation.js
    cart-drawer.js
    search-safe.js
    dialog-controller.js
    skin-quiz.js
  pages/
    home.js
    products.js
    pdp.js
    checkout.js
    loyalty.js
    magazine.js
    about.js
    contact.js
    design-system.js
  seo/
    structured-data.js
  assets/
    hero/
    products/
    editorial/
    textures/
tests/
scripts/
```

### مسئولیت ماژول‌ها

1. **Tokens / Resolver:** منبع حقیقت رنگ، سطح، فاصله، شعاع، نوع‌نوشتار و وضعیت دسترس‌پذیری.
2. **Styles:** هشت CSS Cascade Layer؛ split مسیرها؛ CSS بحرانی محدود برای هر صفحه.
3. **Store:** سبد، علاقه‌مندی، امتیاز، کوپن غیرحساس و داده‌های موقت؛ Migration از کلیدهای v5.
4. **Security / i18n:** safe DOM، Trusted Types policy، normalizeDigits، validateIranMobile، validateIranPostalCode، Persian formatting.
5. **Router:** deep link، Back/Forward، عنوان صفحه، اعلان route و انتقال فوکوس به H1؛ View Transitions فقط Progressive Enhancement.
6. **Stardust / GPU Governor:** Worker و OffscreenCanvas با fallback، DPR cap، pause خارج دید/در dialog، tier high/medium/low.
7. **Catalog 3D:** ورق‌زدن RTL، محتوا دوطرفه، keyboard/touch/button controls و Safari fallback.
8. **Shared Components:** Nav، Cart Drawer، Search Safe، Dialogs؛ state مشترک و رفتار مشترک.
9. **Page Controllers:** ۹ کنترلر مستقل برای هر مسیر.
10. **Skin Quiz / SEO:** آزمون روتین و JSON-LD برای Organization, ProductGroup, Offer, Article و انواع واقعاً واجد شرایط.

### نکته معماری

مدل MPA سبک با ES Modules و Shared Core به‌عنوان پایه حفظ شود. لازم نیست فقط برای گذار صفحات یک SPA سنگین وارد شود. View Transitions یک لایه پیشرفت بصری است، نه وابستگی حیاتی ناوبری.

---

## 9. امنیت، حریم خصوصی و صحت محتوا

- مسیر جست‌وجوی v5.0 که ورودی خام کاربر را داخل `innerHTML` قرار می‌دهد باید حذف شود.
- برای جست‌وجو، دیدگاه، فرم تماس، متن هدیه و نام‌ها از ساخت Node امن و `textContent` استفاده شود.
- Trusted Types + CSP با Nonce/Hash در معماری نهایی؛ `unsafe-inline` فقط اگر توجیه و محدودسازی دقیق داشته باشد.
- قیمت، موجودی، تخفیف، سبد، کوپن و ارسال در سمت سرور معتبرسازی شوند.
- شماره همراه ایران: ورودی فارسی/عربی به ASCII نرمال و سپس اعتبارسنجی؛ ذخیره رشته‌ای تا صفر ابتدایی حذف نشود.
- کد پستی: ۱۰ رقم رشته‌ای؛ قالب نمایش می‌تواند ۵-۵ باشد اما مقدار خام نرمال ذخیره شود.
- در آزمون پوست، پرسش حساس/بارداری نباید باعث ذخیره غیرضروری یا استفاده تبلیغاتی از داده حساس شود؛ هدف و مدت نگهداری باید روشن باشد.
- داده‌ها و تصاویر نمونه، در محیط Demo شناسه‌گذاری شوند؛ هیچ Rating/Review/Clinical claim ساختگی در Production نمایش داده نشود.
- JSON-LD فقط با فیلدهای واقعی و منطبق با صفحه خروجی تولید شود؛ FAQPage به‌تنهایی وعده Rich Result نمی‌دهد.

---

## 10. Performance Budgets — هدف‌های قابل اندازه‌گیری

| معیار | هدف v6.0 | وضعیت |
|---|---:|---|
| LCP دسکتاپ | ≤ 2.0s | هدف سخت‌گیرانه سند v5.5، نیازمند RUM/Lab verification |
| LCP موبایل | ≤ 2.5s | هدف سند؛ سقف Core Web Vitals خوب نیز 2.5s است |
| INP | ≤ 150ms | هدف سخت‌گیرانه‌تر سند؛ معیار Good عمومی 200ms |
| CLS | ≤ 0.05 | هدف سخت‌گیرانه سند؛ Good عمومی 0.1 |
| میانگین CSS ۹ صفحه | ≤ 48 KB raw / حدود ≤ 10 KB Brotli | بودجه هدف v5.5، نه اندازه فعلی |
| JS Brotli هر صفحه | 10.4–14.1 KB بر اساس جدول مسیرها | بودجه هدف اولیه؛ پس از Bundle واقعی اندازه‌گیری شود |
| تصویر بحرانی LCP | AVIF/WebP responsive؛ بدون lazy در LCP | باید با `srcset`, `sizes`, `width`, `height`, `fetchpriority` آزموده شود |
| Canvas/Blur | adaptive; pause offscreen; no grid-card blur | معیار تجربه دستگاه واقعی |
| dist | حدود ≤ 1.25 MB طبق هدف سند | پس از خروجی تولید اندازه‌گیری شود؛ دارایی‌های واقعی محصول/مقاله باید محاسبه شوند |

**مهم:** ادعای کاهش VRAM تا 87.7٪ و سقف ≤4MB در سند v6.0 مدل‌سازی/هدف است؛ بدون Web Inspector روی گوشی واقعی به‌عنوان نتیجه قطعی بازگو نشود.

---

## 11. QA Gate — ماتریس ۱۸گانه v6.0

| ID | معیار پذیرش | روش تست |
|---|---|---|
| QA-01 | صفر SyntaxError/ReferenceError در بارگذاری و پیمایش ۹ صفحه و ۳ Dialog اصلی | Console + E2E |
| QA-02 | Deep link، Reload، Back و Forward سالم | Browser navigation tests |
| QA-03 | همگام‌سازی Cart/Wishlist/Coupon/Loyalty میان ۹ صفحه و دو تب | Cross-tab E2E |
| QA-04 | Quiz چهارمرحله‌ای؛ نتیجه سه‌محصولی معتبر؛ افزودن بسته؛ امتیاز فقط طبق قانون تأییدشده | E2E + rules tests |
| QA-05 | Hero/Book بدون متن AI، هم‌پوشانی فیگور یا پوشاندن CTA | Visual QA در 360/393/820/1440/2560 |
| QA-06 | قبلی در سمت راست و بعدی سمت چپ؛ ورق زنده؛ بدون Z-fighting در Safari | iOS/macOS Safari + Chrome |
| QA-07 | Progress از راست به چپ؛ Swipe بدون قفل اسکرول عمودی | دستگاه لمسی واقعی |
| QA-08 | CLS < 0.01 و INP < 200ms در سناریوی آزمون؛ هدف داخلی INP ≤150ms | Lighthouse/Performance |
| QA-09 | GPU governor روی افت فریم downgrade کند و Worker در Dialog/Tab hidden متوقف شود | Safari Web Inspector + Chrome Layers |
| QA-10 | Empty Blur وجود نداشته باشد؛ Grid Card فاقد backdrop-filter باشد | Computed Styles + frame inspection |
| QA-11 | متن‌های معمولی/مهم حداقل AA و موارد Tier 1 هدف AAA؛ همه زوج‌ها با ابزار دوباره محاسبه شوند | Contrast test + manual |
| QA-12 | کنترل‌های اصلی 44×44px با فاصله مناسب | DOM/Box model در موبایل |
| QA-13 | Dialog: Escape، backdrop fallback، close، focus trap/return و Screen Reader | Safari/VoiceOver/NVDA |
| QA-14 | Reduced Transparency/Reduced Motion/High Contrast و کنترل دستی کار کند | Emulated media + manual |
| QA-15 | XSS payload در Search/Form/Review/Gift Note به متن خنثی تبدیل شود | Security tests |
| QA-16 | نرمال‌سازی ارقام فارسی/عربی و اعتبارسنجی موبایل/کد پستی معتبر/نامعتبر | Unit + property tests |
| QA-17 | Guest Checkout با حداکثر ۸ فیلد اصلی، coupon accordion، اطلاعات هزینه و ضد double-submit | Checkout E2E |
| QA-18 | Token/Resolver schema validation و JSON-LD واقعی/سازگار | DTCG Validator + Schema validator |

### دستگاه‌های الزامی

- iPhone واقعی با Safari و VoiceOver.
- Android میان‌رده با Chrome.
- Desktop Chrome/Edge و Firefox.
- Desktop Safari یا macOS Safari برای بررسی Book 3D و backdrop.
- در هر مسیر viewportهای 390×844، 768×1024 و 1440×900 حداقل؛ نقاط اضافی 360/393/820/1120/2560 برای Responsive sweep.

---

## 12. نقشه اجرای مرحله‌ای

### فاز 0 — تثبیت منبع و Baseline

- نسخه HTML فعلی به‌صورت immutable نگهداری شود.
- دریافت HTML/CSS/JS واقعی v5.5 و تصویرهای مرجع اصلی برای مقایسه دقیق.
- استخراج وضعیت واقعی Repository، فایل‌ها، مسیرها، assetها و testها.
- ثبت Screenshot و Lighthouse Baseline از ۹ صفحه، در صورت وجود پروژه چندصفحه‌ای.
- تفکیک data واقعی از demo seed و ثبت فهرست ادعاهای نیازمند تأیید.

**Gate:** هیچ بازطراحی/بازنویسی قبل از تثبیت مرجع و Snapshot انجام نشود.

### فاز 1 — Design Tokens و Content Contract

- نهایی‌سازی توکن‌های رنگ با رفع تعارض Cosmic Stage.
- تعریف پنج Surface Mode و دو Script Mode.
- تعریف قرارداد داده Product/INCI/Review/Offer/Shipping/Loyalty.
- آزمون اتوماتیک کنتراست و تولید CSS از JSON.

**Gate:** Token JSON و Resolver بدون reference شکسته؛ همه زوج‌های متن/سطح تست‌شده.

### فاز 2 — Core Shell و امنیت

- Nav، Cart Drawer، Wishlist، Search Safe، Dialog controller.
- Store v6 با migration و cross-tab sync.
- i18n/fa، Persian Number/date، mobile/postal normalization.
- حذف تمام sinkهای ناامن `innerHTML`.

**Gate:** QA-01/02/03/13/15/16 در Core پاس شوند.

### فاز 3 — Home Cinematic و Catalog 3D

- Hero سه‌ستونه و سوئیچر دوحالته.
- بطری، Cream Drip، Ripples و Muses با فایل‌های مستقل آلفادار.
- Stardust Worker و GPU Governor.
- Book 3D RTL با محتوای دوطرفه زنده.

**Gate:** QA-05/06/07/09/10 در Safari و موبایل پاس شوند.

### فاز 4 — قیف خرید

- Products listing/filter/search/sort.
- PDP: gallery/specification/INCI/reviews/cross-sell.
- Cart/Drawer/Shipping Gift Threshold.
- Checkout مهمان.

**Gate:** تمام مسیرهای Add → Cart → Checkout → Confirmation بدون placeholder یا قیمت محلی غیرمعتبر.

### فاز 5 — صفحات وفاداری و محتوا

- Loyalty tiers, points ledger, invitation.
- Magazine shoppable articles.
- About trust story + evidence.
- Contact form + consultation quiz.

**Gate:** هیچ testimonial/claim/benefit/metric ساختگی منتشر نشود.

### فاز 6 — Design System، QA و انتشار

- Live token inspector.
- ۹ صفحه × viewportهای مرجع × حالت‌های accessibility.
- Playwright E2E، visual regression، axe، performance budget، security.
- حذف assets مفهومی/کش build از dist.
- انتشار نسخه فقط پس از عبور QA-01 تا QA-18.

**Gate:** Release Candidate با گزارش واقعی تست، نه صرفاً چک‌لیست تیک‌خورده.

---

## 13. اولویت پیاده‌سازی و ترتیب نمایش برای طراح UI/UX

برای طراحی اولیه در ابزار UI، ترتیب پیشنهادی این است:

1. **Home Desktop + Home Mobile:** قفل‌کردن DNA بصری و سناریوی Hero/Book.
2. **Products Desktop + Filter Mobile Dialog:** تثبیت منطق کشف محصول.
3. **PDP Desktop + PDP Mobile:** تثبیت اطلاعات علمی، انتخاب حجم و CTA.
4. **Cart Drawer + Checkout Mobile/Desktop:** تثبیت قیف تبدیل.
5. **Loyalty + Magazine + About + Contact:** توسعه زبان Editorial و محتوای برند.
6. **Design System page:** نمایش همان توکن‌ها و کامپوننت‌های تولیدی، نه نسخه‌ای مستقل.

برای هر صفحه حداقل این Stateها طراحی شوند: default, hover, focus, active, selected, disabled, loading, empty, error, success, reduced-motion, reduced-transparency, high-contrast.

---

## 14. مواردی که پیش از نهایی‌کردن طراحی باید از مالک برند تأیید شوند

- لوگوی نهایی، نسخه تک‌رنگ و نسبت ابعاد.
- نام رسمی و املای دقیق محصول‌ها، SKU، سایزها، قیمت‌ها و موجودی.
- INCI رسمی و مدارک هر ادعای علمی/بالینی.
- Ratings و Reviews واقعی و مجوز نمایش تصاویر خریداران.
- ضمانت/مرجوعی ۱۴روزه، شرایط ارسال، هزینه‌ها و آستانه‌های ارسال رایگان/هدیه.
- قوانین دقیق امتیاز و سطح‌های Loyalty، ارزش هر امتیاز، انقضا و شرایط VIP.
- کدهای کوپن معتبر و محدودیت‌ها.
- اطلاعات تماس و ساعات پاسخ واقعی.
- مجوز ادعاهای Cruelty-Free، پایداری، منشأ ترکیبات و بسته‌بندی.
- سیاست حریم خصوصی آزمون پوست و مدت نگهداری داده.

تا زمان تأیید، داده‌ها به‌صورت Placeholder داخلی با برچسب `NEEDS_APPROVAL` نگهداری شوند و در Production نمایش داده نشوند.

---

## 15. تعریف Done برای UI/UX

یک صفحه «طراحی‌شده» محسوب نمی‌شود مگر اینکه:

- Desktop و Mobile هر دو کامل باشند.
- تمام stateهای تعاملی مهم مشخص باشند.
- جریان اصلی کاربر بدون متن مبهم و بدون آیکون تکراری اجرا شود.
- Focus، keyboard، target size، contrast، reduced motion/transparency لحاظ شده باشد.
- RTL در ساختار DOM و رفتارهای قبلی/بعدی درست باشد.
- داده‌های نمونه و واقعی از هم جدا باشند.
- Dev Handoff شامل spacing/token/component/responsive/breakpoint/state/interaction باشد.
- نسخه نهایی با پیاده‌سازی واقعی و تست Screenshot مقایسه شود.

**خروجی این سند، قفل تصمیم طراحی v6.0 است؛ اجرای نهایی فقط بعد از دریافت منبع v5.5 و تصاویر مرجع و بررسی ساختار Repository باید آغاز شود.**
