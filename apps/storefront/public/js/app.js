
    (() => {
      "use strict";

      /* ----------------------------------------------------------------------
         ۱. ابزارهای فارسی‌سازی اعداد و قیمت‌ها
         ---------------------------------------------------------------------- */
      const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
      const toFa = (val) => String(val).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
      const formatToman = (num) => `${toFa(Number(num).toLocaleString("en-US"))} تومان`;
      const scrollBehavior = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      })[char]);

      /* ----------------------------------------------------------------------
         ۲. رندرگرهای سه‌بعدی برداری با کیفیت استودیویی (جایگزین JPG مات v4.5.0)
         ---------------------------------------------------------------------- */
      function renderProductSVG(type, idPrefix = "p") {
        // SVG IDs are generated only from a restricted identifier alphabet.
        idPrefix = String(idPrefix).replace(/[^a-zA-Z0-9_-]/g, "") || "p";
        type = ["serum", "jar", "pump"].includes(type) ? type : "pump";
        if (type === "serum") {
          return `
            <svg viewBox="0 0 240 340" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <linearGradient id="${idPrefix}-glass" x1="12%" y1="15%" x2="88%" y2="85%">
                  <stop offset="0%" stop-color="#fff8dc" />
                  <stop offset="22%" stop-color="#f6d27d" />
                  <stop offset="55%" stop-color="#df9e34" />
                  <stop offset="84%" stop-color="#b56f18" />
                  <stop offset="100%" stop-color="#f3cf7c" />
                </linearGradient>
                <linearGradient id="${idPrefix}-goldCap" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#7c571c" />
                  <stop offset="22%" stop-color="#fae6ad" />
                  <stop offset="46%" stop-color="#c6933c" />
                  <stop offset="70%" stop-color="#fff6d6" />
                  <stop offset="100%" stop-color="#875f21" />
                </linearGradient>
                <linearGradient id="${idPrefix}-bulb" x1="25%" y1="10%" x2="80%" y2="90%">
                  <stop offset="0%" stop-color="#ffffff" />
                  <stop offset="60%" stop-color="#f3ede2" />
                  <stop offset="100%" stop-color="#d4c6b2" />
                </linearGradient>
                <linearGradient id="${idPrefix}-shine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88" />
                  <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
                </linearGradient>
                <radialGradient id="${idPrefix}-coreGlow" cx="50%" cy="54%" r="48%">
                  <stop offset="0%" stop-color="#fff8d6" stop-opacity="0.92" />
                  <stop offset="65%" stop-color="#f5be54" stop-opacity="0.22" />
                  <stop offset="100%" stop-color="#b97214" stop-opacity="0" />
                </radialGradient>
              </defs>
              <!-- سایه تماسی پایه بطری -->
              <ellipse cx="120" cy="312" rx="68" ry="15" fill="rgba(55, 34, 12, 0.28)" />
              <!-- سری قطره‌چکان پرسلن سفید براق -->
              <path d="M104,78 C102,48 106,20 120,20 C134,20 138,48 136,78 Z" fill="url(#${idPrefix}-bulb)" />
              <ellipse cx="114" cy="44" rx="4.5" ry="14" fill="#ffffff" opacity="0.88" />
              <!-- طوق طلایی تزئینی براش‌خورده -->
              <rect x="86" y="76" width="68" height="40" rx="6" fill="url(#${idPrefix}-goldCap)" />
              <rect x="82" y="110" width="76" height="8" rx="3" fill="url(#${idPrefix}-goldCap)" />
              <line x1="88" y1="84" x2="152" y2="84" stroke="#fff8dc" stroke-opacity="0.55" stroke-width="1.2" />
              <!-- بدنه شیشه‌ای کریستالی و اکسیر کهربایی طلایی -->
              <path d="M84,118 C64,124 54,142 54,166 L54,284 C54,302 68,312 88,312 L152,312 C172,312 186,302 186,284 L186,166 C186,142 176,124 156,118 Z" fill="url(#${idPrefix}-glass)" stroke="#fff7dd" stroke-opacity="0.65" stroke-width="1.6" />
              <!-- ضخامت شیشه کریستالی کف بطری -->
              <path d="M58,282 C58,298 72,308 90,308 L150,308 C168,308 182,298 182,282 L182,290 C182,306 168,314 150,314 L90,314 C72,314 58,306 58,290 Z" fill="#fff8e4" opacity="0.72" />
              <!-- درخشش مرکزی اکسیر -->
              <ellipse cx="120" cy="218" rx="56" ry="74" fill="url(#${idPrefix}-coreGlow)" />
              <!-- لوله شیشه‌ای داخلی قطره‌چکان -->
              <rect x="115" y="122" width="10" height="148" rx="4" fill="rgba(255,253,245,0.28)" stroke="rgba(255,252,235,0.72)" stroke-width="1.2" />
              <path d="M116,270 L124,270 L121.5,286 C121,288 119,288 118.5,286 Z" fill="#fff7da" opacity="0.88" />
              <!-- خطوط انعکاس فرسنل روی لبه‌های شیشه -->
              <rect x="64" y="142" width="14" height="144" rx="7" fill="url(#${idPrefix}-shine)" />
              <rect x="166" y="146" width="8" height="138" rx="4" fill="#fff8e1" opacity="0.58" />
              <path d="M74,134 C86,124 102,122 114,122" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.82" />
              <!-- ذرات طلایی معلق در سرم -->
              <g fill="#fffbe6">
                <circle cx="94" cy="238" r="2.6" opacity="0.92" />
                <circle cx="144" cy="224" r="2.2" opacity="0.88" />
                <circle cx="106" cy="264" r="2" opacity="0.84" />
                <circle cx="136" cy="256" r="2.8" opacity="0.95" />
                <circle cx="152" cy="196" r="1.9" opacity="0.8" />
                <circle cx="88" cy="192" r="1.7" opacity="0.78" />
                <circle cx="126" cy="204" r="1.8" opacity="0.9" />
              </g>
            </svg>`;
        }

        if (type === "jar") {
          return `
            <svg viewBox="0 0 240 220" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <defs>
                <linearGradient id="${idPrefix}-jarLid" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#8a6526" />
                  <stop offset="26%" stop-color="#f9e6b2" />
                  <stop offset="52%" stop-color="#cfa04c" />
                  <stop offset="76%" stop-color="#fff6d9" />
                  <stop offset="100%" stop-color="#8a6526" />
                </linearGradient>
                <linearGradient id="${idPrefix}-jarBody" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#fffdf8" />
                  <stop offset="42%" stop-color="#ece2d3" />
                  <stop offset="80%" stop-color="#cbbba4" />
                  <stop offset="100%" stop-color="#f6efe2" />
                </linearGradient>
              </defs>
              <ellipse cx="120" cy="196" rx="84" ry="15" fill="rgba(42, 30, 18, 0.28)" />
              <!-- بدنه شیشه مات لوکس -->
              <rect x="40" y="76" width="160" height="114" rx="22" fill="url(#${idPrefix}-jarBody)" stroke="#fffdf7" stroke-width="1.8" />
              <rect x="46" y="168" width="148" height="16" rx="8" fill="#ffffff" opacity="0.58" />
              <!-- درب طلایی آینه‌ای -->
              <rect x="36" y="42" width="168" height="42" rx="11" fill="url(#${idPrefix}-jarLid)" stroke="#fff7df" stroke-width="1.2" />
              <rect x="40" y="76" width="160" height="7" fill="rgba(95, 65, 20, 0.35)" />
              <!-- انعکاس شیشه -->
              <rect x="54" y="92" width="18" height="76" rx="9" fill="#ffffff" opacity="0.65" />
              <rect x="174" y="96" width="8" height="70" rx="4" fill="#ffffff" opacity="0.45" />
              <!-- نشان طلایی حک‌شده درماویا -->
              <text x="120" y="132" text-anchor="middle" fill="#7d5618" font-family="Vazirmatn, sans-serif" font-size="14" font-weight="800">درماویا</text>
              <text x="120" y="149" text-anchor="middle" fill="#6b5642" font-family="system-ui, sans-serif" font-size="8.5" letter-spacing="2">CAVIAR CREME</text>
            </svg>`;
        }

        // بطری پمپی اسانس طلا
        return `
          <svg viewBox="0 0 220 340" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="${idPrefix}-pumpGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#876123" />
                <stop offset="28%" stop-color="#f8e3ab" />
                <stop offset="56%" stop-color="#c4943e" />
                <stop offset="80%" stop-color="#fff6d7" />
                <stop offset="100%" stop-color="#845d1f" />
              </linearGradient>
              <linearGradient id="${idPrefix}-pumpGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#fffaf0" />
                <stop offset="35%" stop-color="#ecd2a2" />
                <stop offset="72%" stop-color="#c99c58" />
                <stop offset="100%" stop-color="#f3dfc0" />
              </linearGradient>
            </defs>
            <ellipse cx="110" cy="316" rx="56" ry="13" fill="rgba(42, 30, 18, 0.28)" />
            <!-- نازل پمپ طلایی -->
            <path d="M96,34 L144,34 C150,34 152,44 144,46 L124,48 L124,66 L96,66 Z" fill="url(#${idPrefix}-pumpGold)" />
            <rect x="86" y="64" width="48" height="32" rx="5" fill="url(#${idPrefix}-pumpGold)" />
            <rect x="76" y="92" width="68" height="14" rx="4" fill="url(#${idPrefix}-pumpGold)" />
            <!-- استوانه کریستالی اسانس -->
            <rect x="58" y="106" width="104" height="206" rx="18" fill="url(#${idPrefix}-pumpGlass)" stroke="#fffaf0" stroke-width="1.6" />
            <!-- ستون نورانی ذرات طلا -->
            <ellipse cx="110" cy="212" rx="34" ry="78" fill="#fff6d4" opacity="0.45" />
            <rect x="68" y="120" width="12" height="174" rx="6" fill="#ffffff" opacity="0.65" />
            <g fill="#fffbe6">
              <circle cx="104" cy="168" r="2.2" />
              <circle cx="118" cy="196" r="2.8" />
              <circle cx="98" cy="224" r="2" />
              <circle cx="114" cy="248" r="2.5" />
              <circle cx="106" cy="272" r="1.9" />
            </g>
          </svg>`;
      }

      /* رندر دو سوآچ کرم سه‌بعدی حجمی با سایه تماسی واقعی برای صفحه کاتالوگ */
      function renderCreamSwatchesSVG() {
        return `
          <svg viewBox="0 0 220 175" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="swatch1" x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stop-color="#ffffff" />
                <stop offset="48%" stop-color="#efe8dc" />
                <stop offset="100%" stop-color="#d5c8b6" />
              </linearGradient>
              <linearGradient id="swatch2" x1="10%" y1="10%" x2="90%" y2="90%">
                <stop offset="0%" stop-color="#fff8ee" />
                <stop offset="46%" stop-color="#ebd9c3" />
                <stop offset="100%" stop-color="#cfb496" />
              </linearGradient>
              <filter id="swatchSoftShadow" x="-12%" y="-12%" width="128%" height="132%">
                <feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#5c4632" flood-opacity="0.22" />
              </filter>
            </defs>
            <!-- سوآچ اول: بافت ابریشمی مرواریدی -->
            <g filter="url(#swatchSoftShadow)">
              <path d="M36,78 C20,64 28,36 62,24 C102,10 156,12 186,20 C168,38 142,58 106,74 C76,88 50,90 36,78 Z" fill="url(#swatch1)" />
              <path d="M44,58 C66,42 110,28 158,24" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.92" />
              <path d="M56,70 C84,58 118,44 148,34" stroke="#dcd0be" stroke-width="2.2" stroke-linecap="round" opacity="0.7" />
            </g>
            <!-- سوآچ دوم: بافت طلایی-شامپاینی مغذی -->
            <g filter="url(#swatchSoftShadow)">
              <path d="M50,152 C34,136 44,108 82,92 C122,74 176,72 204,82 C184,104 156,128 120,146 C88,162 64,164 50,152 Z" fill="url(#swatch2)" />
              <path d="M62,130 C88,112 132,96 178,88" stroke="#fffdf9" stroke-width="5.2" stroke-linecap="round" opacity="0.88" />
              <path d="M74,144 C106,130 140,114 168,100" stroke="#c8ab8c" stroke-width="2.4" stroke-linecap="round" opacity="0.65" />
            </g>
          </svg>`;
      }

      /* تذهیب اسلیمی طلایی چهار گوشه صفحات کاتالوگ */
      function renderCornerOrnaments() {
        const svg = `<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M4 4 H36 C26 4 20 10 20 18 C20 12 14 10 10 14 C14 16 14 22 8 24 C14 24 18 28 18 36" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          <path d="M4 4 V36" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          <circle cx="11" cy="11" r="2" fill="currentColor" />
        </svg>`;
        return `
          <div class="page-gold-frame" aria-hidden="true"></div>
          <span class="corner-ornament corner-ornament--tr">${svg}</span>
          <span class="corner-ornament corner-ornament--tl">${svg}</span>
          <span class="corner-ornament corner-ornament--br">${svg}</span>
          <span class="corner-ornament corner-ornament--bl">${svg}</span>
        `;
      }

      /* ----------------------------------------------------------------------
         ۳. داده‌های اصیل محصولات و صفحات کاتالوگ (جایگزین کامل متون مخدوش AI)
         ---------------------------------------------------------------------- */
      const PRODUCTS = [
        {
          id: "elixir-gold",
          type: "serum",
          name: "اکسیر جوانساز سلولی",
          subtitle: "سرم نمونه • جزئیات در انتظار تأیید",
          volume: "۵۰ میلی‌لیتر",
          price: 2850000,
          rating: "امتیاز نمونه • نیازمند تأیید",
          badge: "محصول نمونه • نیازمند تأیید اطلاعات",
          desc: "نمونه نمایشی محصول؛ نام نهایی، فرمولاسیون، فهرست ترکیبات و توضیحات کاربردی باید با پرونده رسمی همین محصول تطبیق داده شوند.",
          ingredients: ["ترکیب نمونه ۱", "ترکیب نمونه ۲", "ترکیب نمونه ۳"],
          latinFormula: "Formula details pending product approval"
        },
        {
          id: "caviar-cream",
          type: "jar",
          name: "کرم مغذی بازسازنده خاویار",
          subtitle: "کرم مراقبت پوست • اطلاعات نمونه",
          volume: "۵۰ گرم",
          price: 2390000,
          rating: "امتیاز نمونه • نیازمند تأیید",
          badge: "محصول نمونه • نیازمند تأیید اطلاعات",
          desc: "نمونه نمایشی محصول؛ بافت، فرمولاسیون، ترکیبات، روش مصرف و هرگونه ادعای عملکردی پس از تأیید مستندات درج می‌شوند.",
          ingredients: ["ترکیب نمونه ۱", "ترکیب نمونه ۲", "ترکیب نمونه ۳"],
          latinFormula: "Formula details pending product approval"
        },
        {
          id: "lumina-essence",
          type: "pump",
          name: "اسانس پمپی درخشان‌کننده طلا",
          subtitle: "اسانس نمونه • جزئیات در انتظار تأیید",
          volume: "۶۰ میلی‌لیتر",
          price: 2150000,
          rating: "امتیاز نمونه • نیازمند تأیید",
          badge: "محصول نمونه • نیازمند تأیید اطلاعات",
          desc: "نمونه نمایشی محصول؛ ترکیبات، غلظت مواد مؤثره، سازگاری پوستی و توضیحات عملکردی باید از منبع رسمی محصول تأیید شوند.",
          ingredients: ["ترکیب نمونه ۱", "ترکیب نمونه ۲", "ترکیب نمونه ۳"],
          latinFormula: "Formula details pending product approval"
        }
      ];

      const CATALOG_SPREADS = [
        {
          label: "گستره ۱ از ۳ — مراحل مراقبت و کلکسیون طلایی",
          rightHTML: () => `
            ${renderCornerOrnaments()}
            <div class="page-inner">
              <div>
                <h2 class="page-heading">مراحل مراقبت</h2>
                <p class="page-lead">
                  ساختار راهنمای مراقبت در این بخش نمایش داده می‌شود؛ مراحل و ترتیب مصرف نهایی پس از تأیید دستورالعمل رسمی هر محصول تکمیل خواهند شد.
                </p>
              </div>

              <div class="care-steps-grid">
                <ul class="care-list">
                  <li><span class="care-bullet"></span><span>پاک‌سازی ملایم بدون آسیب به چربی مفید پوست</span></li>
                  <li><span class="care-bullet"></span><span>مرحله آماده‌سازی؛ محصول منتخب پس از تأیید کاتالوگ درج می‌شود</span></li>
                  <li><span class="care-bullet"></span><span>مرحله استفاده از سرم؛ مقدار مصرف مطابق برچسب رسمی محصول</span></li>
                  <li><span class="care-bullet"></span><span>مرحله مرطوب‌سازی؛ روش مصرف مطابق راهنمای رسمی محصول</span></li>
                  <li><span class="care-bullet"></span><span>ماساژ روبه‌بالای صورت برای جذب حداکثری</span></li>
                </ul>
                <div class="swatch-canvas-box">${renderCreamSwatchesSVG()}</div>
              </div>

              <div class="pump-feature-row">
                <div>
                  <h3 style="margin:0 0 6px; font-size:1.05rem; font-weight:800;">اسانس پمپی درخشان‌کننده</h3>
                  <p style="margin:0 0 10px; font-size:0.79rem; color:var(--text-espresso-soft); line-height:1.65;">
                    شرح فرمولاسیون و نقش مواد مؤثره پس از دریافت فهرست INCI و مستندات محصول در این قسمت درج می‌شود.
                  </p>
                  <button type="button" class="page-add-mini" data-quick-add="lumina-essence">
                    + افزودن اسانس (${formatToman(2150000)})
                  </button>
                </div>
                <div class="pump-frame">${renderProductSVG("pump", "catPump")}</div>
              </div>

              <div class="page-footer-num">
                <span>فصل اول • آیین مراقبت</span>
                <span>صفحه ۰۱</span>
              </div>
            </div>
          `,
          leftHTML: () => `
            ${renderCornerOrnaments()}
            <div class="page-inner">
              <div style="text-align:center;">
                <h2 class="page-heading">سرم اکسیر جوانی و کرم مغذی</h2>
                <p class="page-lead">
                  معرفی ترکیبات و سازگاری محصولات در این بخش بر اساس فهرست رسمی INCI و اسناد تأییدشده برند تکمیل می‌شود.
                </p>
              </div>

              <div class="silk-product-stage">
                <div class="mini-serum">${renderProductSVG("serum", "catSerum")}</div>
                <div class="mini-jar">${renderProductSVG("jar", "catJar")}</div>
              </div>

              <div class="page-duo-cols">
                <div class="page-product-col">
                  <h4>سرم اکسیر طلایی</h4>
                  <p>ترکیبات، غلظت مواد مؤثره و توضیحات کاربردی پس از تأیید پرونده رسمی محصول درج می‌شوند.</p>
                  <button type="button" class="page-add-mini" data-quick-add="elixir-gold">
                    + افزودن اکسیر
                  </button>
                </div>
                <div class="page-product-col">
                  <h4>کرم مراقبت خاویار</h4>
                  <p>فهرست کامل ترکیبات، سازگاری پوستی و توضیحات عملکردی نیازمند بررسی و تأیید مستندات محصول است.</p>
                  <button type="button" class="page-add-mini" data-quick-add="caviar-cream">
                    + افزودن کرم
                  </button>
                </div>
              </div>

              <div class="page-footer-num">
                <span>کلکسیون طلایی درماویا</span>
                <span>صفحه ۰۲</span>
              </div>
            </div>
          `
        },
        {
          label: "گستره ۲ از ۳ — فرمولاسیون و شفافیت اطلاعات",
          rightHTML: () => `
            ${renderCornerOrnaments()}
            <div class="page-inner">
              <div>
                <h2 class="page-heading">اطلاعات علمی و مستندات محصول</h2>
                <p class="page-lead">
                  این بخش پس از دریافت گزارش رسمی آزمون، شامل روش، جامعه آماری، بازه زمانی، نتایج و محدودیت‌ها تکمیل می‌شود.
                </p>
              </div>

              <div class="evidence-placeholder">
                <strong>محل درج نتایج مستند</strong>
                <p>درصدها و نمودارها فقط پس از ارائه گزارش معتبر، روش آزمون، جامعه آماری و مجوز انتشار نمایش داده می‌شوند.</p>
              </div>

              <div style="background:rgba(194,147,64,0.1); border:1px solid rgba(194,147,64,0.3); border-radius:12px; padding:12px 14px; font-size:0.81rem; line-height:1.7;">
                <strong>شفافیت فرمولاسیون:</strong> فهرست کامل ترکیبات، آزمون‌ها و گواهی‌ها باید بر پایه اسناد معتبر محصول تکمیل شوند.
              </div>

              <div class="page-footer-num">
                <span>فصل دوم • داده‌های آزمایشگاهی</span>
                <span>صفحه ۰۳</span>
              </div>
            </div>
          `,
          leftHTML: () => `
            ${renderCornerOrnaments()}
            <div class="page-inner">
              <div>
                <h2 class="page-heading">راهنمای استفاده از محصولات</h2>
                <p class="page-lead">
                  راهنمای نهایی صبح و شب پس از دریافت دستور مصرف رسمی و بررسی سازگاری محصولات تکمیل می‌شود.
                </p>
              </div>

              <div style="display:flex; flex-direction:column; gap:12px;">
                <div style="padding:14px; border-radius:12px; background:rgba(255,255,255,0.62); border:1px solid rgba(194,147,64,0.28);">
                  <strong style="color:var(--text-bronze-active); display:block; margin-bottom:4px;">راهنمای صبحگاهی</strong>
                  <p style="margin:0; font-size:0.81rem; color:var(--text-espresso-soft); line-height:1.65;">
                    متن این راهنما نمونه صفحه‌آرایی است؛ مقدار مصرف، ترتیب استفاده و توصیه‌های تکمیلی باید عیناً از دستورالعمل مصوب هر محصول وارد شوند.
                  </p>
                </div>

                <div style="padding:14px; border-radius:12px; background:rgba(255,255,255,0.62); border:1px solid rgba(194,147,64,0.28);">
                  <strong style="color:var(--text-bronze-active); display:block; margin-bottom:4px;">راهنمای شبانه</strong>
                  <p style="margin:0; font-size:0.81rem; color:var(--text-espresso-soft); line-height:1.65;">
                    دستور مصرف شبانه در این قسمت پس از بررسی فرمولاسیون، هشدارها و دستورالعمل رسمی محصول منتشر خواهد شد.
                  </p>
                </div>
              </div>

              <div style="text-align:center; margin-top:auto;">
                <button type="button" class="page-add-mini" data-quick-bundle="all">
                  + افزودن پکیج کامل صبح و شب (۳ محصول)
                </button>
              </div>

              <div class="page-footer-num">
                <span>راهنمای مصرف حرفه‌ای</span>
                <span>صفحه ۰۴</span>
              </div>
            </div>
          `
        },
        {
          label: "گستره ۳ از ۳ — باشگاه مشتریان و اطلاعات خرید",
          rightHTML: () => `
            ${renderCornerOrnaments()}
            <div class="page-inner">
              <div>
                <h2 class="page-heading">باشگاه مشتریان اثیری</h2>
                <p class="page-lead">
                  تجربه خرید لوکس درماویا با امتیازهای ماندگار و مشاوره اختصاصی ادامه می‌یابد.
                </p>
              </div>

              <ul class="care-list" style="gap:12px;">
                <li><span class="care-bullet"></span><span><strong>سطح مروارید:</strong> مزایا، نحوه کسب امتیاز و شرایط استفاده پس از تصویب برنامه وفاداری درج می‌شوند.</span></li>
                <li><span class="care-bullet"></span><span><strong>سطح طلایی:</strong> امتیازها، مزایای ارسال و هدایا پس از تأیید سیاست‌های فروشگاه اعلام می‌شوند.</span></li>
                <li><span class="care-bullet"></span><span><strong>سطح اثیری VIP:</strong> خدمات ویژه و شرایط عضویت پس از تعریف و اتصال سامانه واقعی نمایش داده می‌شوند.</span></li>
              </ul>

              <div style="margin-top:auto; text-align:center;">
                <button type="button" class="page-add-mini" id="catOpenConsultBtn">شروع مشاوره هوشمند پوست</button>
              </div>

              <div class="page-footer-num">
                <span>فصل سوم • عضویت VIP</span>
                <span>صفحه ۰۵</span>
              </div>
            </div>
          `,
          leftHTML: () => `
            ${renderCornerOrnaments()}
            <div class="page-inner">
              <div>
                <h2 class="page-heading">اطلاعات اصالت و آرامش خرید</h2>
                <p class="page-lead">
                  جزئیات اصالت کالا، بسته‌بندی، ارسال و مرجوعی باید با سیاست‌های مصوب فروشگاه در این بخش درج شوند.
                </p>
              </div>

              <div style="padding:16px; border-radius:14px; background:rgba(125,86,24,0.08); border:1px solid rgba(125,86,24,0.28); font-size:0.83rem; line-height:1.75;">
                <p style="margin:0 0 8px;"><strong>سیاست مرجوعی:</strong> شرایط، مهلت و استثناها پس از تأیید حقوقی و عملیاتی درج می‌شوند.</p>
                <p style="margin:0 0 8px;"><strong>بسته‌بندی و ارسال:</strong> شیوه بسته‌بندی، محافظت و زمان تحویل مطابق فرآیند واقعی فروشگاه اعلام می‌شود.</p>
                <p style="margin:0;"><strong>پشتیبانی:</strong> راه‌های ارتباطی و ساعت پاسخ‌گویی پس از تأیید مالک کسب‌وکار نمایش داده می‌شوند.</p>
              </div>

              <div style="margin-top:auto; text-align:center;">
                <button type="button" class="page-add-mini" id="catOpenCheckoutBtn">تکمیل سفارش و تسویه‌حساب</button>
              </div>

              <div class="page-footer-num">
                <span>تعهد بوتیک درماویا</span>
                <span>صفحه ۰۶</span>
              </div>
            </div>
          `
        }
      ];

      /* ----------------------------------------------------------------------
         ۴. وضعیت برنامه و استور سبد خرید (همگام با localStorage)
         ---------------------------------------------------------------------- */
      const STORAGE_KEY = "dermavia_v6_state";
      const LEGACY_STORAGE_KEY = "dermavia_v5_cart";
      const EMPTY_CART = [];
      const cartChannel = ("BroadcastChannel" in window) ? new BroadcastChannel("dermavia_cart_sync_v6") : null;
      let lastStateTimestamp = 0;

      function sanitizeCart(input) {
        if (!Array.isArray(input)) return [];
        return input
          .filter((item) => item && PRODUCTS.some((product) => product.id === item.id))
          .map((item) => ({ id: item.id, qty: Math.max(1, Math.min(99, Math.floor(Number(item.qty) || 1))) }))
          .slice(0, 30);
      }

      function readSavedState() {
        try {
          const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
          if (current && current.schemaVersion === 6) return current;
        } catch (_) {}
        return null;
      }

      function loadCart() {
        const current = readSavedState();
        if (current && Array.isArray(current.cart)) return sanitizeCart(current.cart);
        // One-time migration path from the v5.0 localStorage array.
        try {
          const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || "null");
          if (Array.isArray(legacy)) return sanitizeCart(legacy);
        } catch (_) {}
        return EMPTY_CART.map((item) => ({ ...item }));
      }

      function sanitizeWishlist(input) {
        if (!Array.isArray(input)) return [];
        return [...new Set(input.filter((id) => PRODUCTS.some((product) => product.id === id)))];
      }
      function sanitizeSavedForLater(input) {
        return sanitizeCart(input);
      }
      function sanitizeCoupon(input) {
        const code = String(input || "").trim().toUpperCase();
        return ["DERMAVIA10", "GOLDVIP15"].includes(code) ? code : "";
      }
      function sanitizePoints(input) {
        const value = Math.floor(Number(input));
        return Number.isFinite(value) ? Math.max(0, Math.min(10000000, value)) : 0;
      }

      const initialStoredState = readSavedState() || {};
      const state = {
        mode: "hero", // "hero" | "catalog"
        productIndex: 0,
        spreadIndex: 0,
        isFlipping: false,
        wishlist: new Set(sanitizeWishlist(initialStoredState.wishlist)),
        cart: loadCart(),
        savedForLater: sanitizeSavedForLater(initialStoredState.savedForLater),
        couponCode: sanitizeCoupon(initialStoredState.couponCode),
        loyaltyPoints: sanitizePoints(initialStoredState.loyaltyPoints)
      };
      lastStateTimestamp = Number(readSavedState()?.updatedAt) || 0;

      function saveCart() {
        state.cart = sanitizeCart(state.cart);
        state.wishlist = new Set(sanitizeWishlist([...state.wishlist]));
        const payload = {
          schemaVersion: 6,
          cart: sanitizeCart(state.cart),
          wishlist: sanitizeWishlist([...state.wishlist]),
          savedForLater: sanitizeSavedForLater(state.savedForLater),
          couponCode: sanitizeCoupon(state.couponCode),
          loyaltyPoints: sanitizePoints(state.loyaltyPoints),
          updatedAt: Math.max(Date.now(), lastStateTimestamp + 1)
        };
        lastStateTimestamp = payload.updatedAt;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); } catch (_) {}
        cartChannel?.postMessage({ type: "STATE_SYNC", payload });
      }

      function applyRemoteState(payload) {
        const incomingTimestamp = Number(payload?.updatedAt);
        if (!payload || payload.schemaVersion !== 6 || !Number.isFinite(incomingTimestamp) || incomingTimestamp <= lastStateTimestamp) return;
        lastStateTimestamp = incomingTimestamp;
        state.cart = sanitizeCart(payload.cart);
        state.wishlist = new Set(sanitizeWishlist(payload.wishlist));
        state.savedForLater = sanitizeSavedForLater(payload.savedForLater);
        state.couponCode = sanitizeCoupon(payload.couponCode);
        state.loyaltyPoints = sanitizePoints(payload.loyaltyPoints);
        renderCart();
        renderCollection();
      }

      cartChannel?.addEventListener("message", (event) => {
        if (event.data?.type === "STATE_SYNC") applyRemoteState(event.data.payload);
      });
      window.addEventListener("storage", (event) => {
        if (event.key !== STORAGE_KEY || !event.newValue) return;
        try { applyRemoteState(JSON.parse(event.newValue)); } catch (_) {}
      });

      function getProduct(id) {
        return PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
      }

      /* اعلان زنده غیرمزاحم */
      function showToast(msg) {
        const stack = document.getElementById("toastStack");
        const el = document.createElement("div");
        el.className = "toast-pill";
        el.textContent = msg;
        stack.appendChild(el);
        setTimeout(() => {
          el.style.opacity = "0";
          el.style.transition = "opacity 0.3s";
          setTimeout(() => el.remove(), 320);
        }, 2800);
      }

      /* ----------------------------------------------------------------------
         ۵. رندر ویترین محصول، سبد خرید، کاتالوگ سه‌بعدی و کلکسیون
         ---------------------------------------------------------------------- */
      const dom = {
        stage: document.getElementById("cinematicStage"),
        heroPanel: document.getElementById("heroStagePanel"),
        catalogPanel: document.getElementById("catalogStagePanel"),
        modeHeroBtn: document.getElementById("modeHeroBtn"),
        modeCatalogBtn: document.getElementById("modeCatalogBtn"),
        heroTagBadge: document.getElementById("heroTagBadge"),
        heroTitle: document.getElementById("heroProductTitle"),
        heroVolume: document.getElementById("heroProductVolume"),
        heroRating: document.getElementById("heroProductRating"),
        heroDesc: document.getElementById("heroProductDesc"),
        heroIngredients: document.getElementById("heroIngredientsRow"),
        heroPrice: document.getElementById("heroProductPrice"),
        heroBottleSlot: document.getElementById("heroBottleSlot"),
        cartList: document.getElementById("cartItemsList"),
        cartTotal: document.getElementById("cartTotalDisplay"),
        cartItemCountLabel: document.getElementById("cartItemCountLabel"),
        navCartCount: document.getElementById("navCartCount"),
        dockCartCount: document.getElementById("dockCartCount"),
        dockWishlistCount: document.getElementById("dockWishlistCount"),
        shippingBar: document.getElementById("shippingStatusBar"),
        bookPageRight: document.getElementById("bookPageRight"),
        bookPageLeft: document.getElementById("bookPageLeft"),
        bookFlipLeaf: document.getElementById("bookFlipLeaf"),
        book3DShell: document.getElementById("book3DShell"),
        catalogSpreadLabel: document.getElementById("catalogSpreadLabel"),
        pagerDots: document.getElementById("pagerDots"),
        collectionGrid: document.getElementById("collectionGrid")
      };

      function renderHeroProduct(animate = true) {
        const p = PRODUCTS[state.productIndex];
        if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          dom.heroBottleSlot.classList.add("is-switching");
          setTimeout(() => {
            dom.heroBottleSlot.innerHTML = renderProductSVG(p.type, "heroMain");
            dom.heroBottleSlot.classList.remove("is-switching");
          }, 190);
        } else {
          dom.heroBottleSlot.innerHTML = renderProductSVG(p.type, "heroMain");
        }

        dom.heroTagBadge.textContent = p.badge;
        dom.heroTitle.textContent = p.name;
        dom.heroVolume.textContent = p.volume;
        dom.heroRating.textContent = p.rating;
        dom.heroDesc.textContent = p.desc;
        dom.heroPrice.textContent = formatToman(p.price);
        const ingredientNodes = p.ingredients.map((ingredient) => {
          const pill = document.createElement("span");
          pill.className = "ingredient-pill";
          pill.textContent = ingredient;
          return pill;
        });
        dom.heroIngredients.replaceChildren(...ingredientNodes);

        renderPagerDots();
      }

      function renderCart() {
        const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
        const totalPrice = state.cart.reduce((sum, item) => sum + getProduct(item.id).price * item.qty, 0);

        dom.navCartCount.textContent = toFa(totalQty);
        dom.dockCartCount.textContent = toFa(totalQty);
        dom.cartItemCountLabel.textContent = `${toFa(totalQty)} قلم`;
        dom.cartTotal.textContent = formatToman(totalPrice);

        if (totalPrice >= 2500000) {
          dom.shippingBar.textContent = "ارسال رایگان (آستانه نمایشی) فعال شد";
        } else {
          const remain = Math.max(0, 2500000 - totalPrice);
          dom.shippingBar.textContent = `تا آستانه نمایشی ارسال رایگان: ${formatToman(remain)}`;
        }

        if (state.cart.length === 0) {
          const empty = document.createElement("div");
          empty.className = "cart-empty-state";
          empty.textContent = "سبد خرید شما خالی است. یکی از محصولات را به آن اضافه کنید.";
          dom.cartList.replaceChildren(empty);
        } else {
          dom.cartList.innerHTML = state.cart.map((entry) => {
            const p = getProduct(entry.id);
            return `
              <div class="cart-item">
                <div class="cart-thumb">${renderProductSVG(p.type, `thumb-${p.id}`)}</div>
                <div class="cart-item-info">
                  <div class="cart-item-name"></div>
                  <div class="cart-item-sub"></div>
                  <div class="cart-item-row">
                    <span class="cart-item-price">${formatToman(p.price * entry.qty)}</span>
                    <div class="qty-stepper" aria-label="تعداد ${escapeHTML(p.name)}">
                      <button type="button" class="qty-btn" data-cart-inc="${escapeHTML(p.id)}" aria-label="افزایش تعداد ${escapeHTML(p.name)}">+</button>
                      <span class="qty-val">${toFa(entry.qty)}</span>
                      <button type="button" class="qty-btn" data-cart-dec="${escapeHTML(p.id)}" aria-label="کاهش تعداد ${escapeHTML(p.name)}">−</button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join("");
          // Names and subtitles are written as text, not parsed as markup.
          [...dom.cartList.querySelectorAll(".cart-item")].forEach((node, index) => {
            const product = getProduct(state.cart[index].id);
            node.querySelector(".cart-item-name").textContent = product.name;
            node.querySelector(".cart-item-sub").textContent = product.subtitle;
          });
        }

        // The shared drawer is a clone of the canonical cart list; event delegation remains shared.
        const drawerItems = document.getElementById("cartDrawerItems");
        if (drawerItems) {
          drawerItems.replaceChildren(...[...dom.cartList.children].map((node) => node.cloneNode(true)));
          document.getElementById("cartDrawerTotal").textContent = formatToman(totalPrice);
          document.getElementById("cartDrawerCount").textContent = `${toFa(totalQty)} قلم`;
          document.getElementById("cartDrawerShipping").textContent = totalPrice >= 2500000
            ? "آستانه نمایشی ارسال رایگان تکمیل شده است."
            : `تا آستانه نمایشی ارسال رایگان ${formatToman(2500000 - totalPrice)} باقی مانده است.`;
        }
        const stickyPrice = document.getElementById("mobileStickyPrice");
        if (stickyPrice) stickyPrice.textContent = formatToman(getProduct(state.productIndex).price);
        const stickyCount = document.getElementById("mobileStickyCartCount");
        if (stickyCount) stickyCount.textContent = toFa(totalQty);
      }

      function addToCart(productId, showMsg = true) {
        if (!PRODUCTS.some((product) => product.id === productId)) return;
        const existing = state.cart.find((c) => c.id === productId);
        if (existing) existing.qty = Math.min(99, existing.qty + 1);
        else if (state.cart.length < 30) state.cart.push({ id: productId, qty: 1 });
        saveCart();
        renderCart();
        if (showMsg) showToast(`«${getProduct(productId).name}» به سبد خرید لوکس اضافه شد.`);
      }

      function updateCartQty(productId, delta) {
        if (!PRODUCTS.some((product) => product.id === productId)) return;
        const idx = state.cart.findIndex((c) => c.id === productId);
        if (idx === -1) return;
        state.cart[idx].qty += delta;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        saveCart();
        renderCart();
      }

      /* رندر کاتالوگ سه‌بعدی و انیمیشن ورق‌زدن RTL */
      function renderCatalogSpread(direction = null) {
        const spread = CATALOG_SPREADS[state.spreadIndex];
        dom.catalogSpreadLabel.textContent = spread.label;

        const applyContent = () => {
          dom.bookPageRight.innerHTML = spread.rightHTML();
          dom.bookPageLeft.innerHTML = spread.leftHTML();
        };

        if (!direction || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          applyContent();
          renderPagerDots();
          return;
        }

        if (state.isFlipping) return;
        state.isFlipping = true;
        dom.bookFlipLeaf.className = `flip-leaf ${direction === "next" ? "flip-leaf--forward" : "flip-leaf--backward"}`;

        setTimeout(() => {
          applyContent();
        }, 320);

        setTimeout(() => {
          dom.bookFlipLeaf.className = "flip-leaf";
          state.isFlipping = false;
        }, 740);

        renderPagerDots();
      }

      function renderPagerDots() {
        const total = state.mode === "hero" ? PRODUCTS.length : CATALOG_SPREADS.length;
        const current = state.mode === "hero" ? state.productIndex : state.spreadIndex;
        dom.pagerDots.innerHTML = Array.from({ length: total }, (_, i) => `
          <button type="button" class="pager-dot" data-pager-index="${i}" aria-current="${i === current ? "true" : "false"}" aria-label="رفتن به مورد ${toFa(i + 1)}"></button>
        `).join("");
      }

      function setStageMode(mode) {
        state.mode = mode;
        dom.stage.dataset.stageMode = mode;
        const isHero = mode === "hero";
        dom.heroPanel.hidden = !isHero;
        dom.catalogPanel.hidden = isHero;
        dom.modeHeroBtn.setAttribute("aria-pressed", String(isHero));
        dom.modeCatalogBtn.setAttribute("aria-pressed", String(!isHero));

        document.querySelectorAll(".nav-link[data-nav]").forEach((link) => {
          const active = link.dataset.nav === mode;
          link.classList.toggle("is-active", active);
          if (active) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        });

        renderPagerDots();
      }

      function renderCollection() {
        dom.dockWishlistCount.textContent = toFa(state.wishlist.size);
        dom.collectionGrid.innerHTML = PRODUCTS.map((p) => {
          const wished = state.wishlist.has(p.id);
          return `
            <article class="product-showcase-card">
              <div class="card-art-frame">
                ${renderProductSVG(p.type, `col-${p.id}`)}
                <button type="button" class="wishlist-heart-btn" data-wish-toggle="${escapeHTML(p.id)}" aria-pressed="${wished}" aria-label="افزودن ${escapeHTML(p.name)} به علاقه‌مندی‌ها">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="${wished ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.8-9.5-9.2C1 8.4 3.4 4.8 7 4.8c2.1 0 3.7 1.1 5 2.7 1.3-1.6 2.9-2.7 5-2.7 3.6 0 6 3.6 4.5 7C19.5 16.2 12 21 12 21Z"/></svg>
                </button>
              </div>
              <h3 class="card-meta-title">${escapeHTML(p.name)}</h3>
              <p class="card-meta-desc">${escapeHTML(p.desc)}</p>
              <div style="font-size:0.76rem; color:var(--text-hero-champagne);"><bdi dir="ltr">${escapeHTML(p.latinFormula)}</bdi></div>
              <div class="card-footer-row">
                <strong style="color:var(--text-hero-ivory); font-size:0.98rem;">${formatToman(p.price)}</strong>
                <button type="button" class="checkout-cta-btn" style="width:auto; height:38px; padding-inline:16px; font-size:0.84rem;" data-quick-add="${escapeHTML(p.id)}">
                  + افزودن به سبد
                </button>
              </div>
            </article>
          `;
        }).join("");
      }

      /* ----------------------------------------------------------------------
         ۶. ناوبری، جست‌وجوی زنده، تسویه‌حساب و مشاور هوشمند پوست
         ---------------------------------------------------------------------- */
      function stepPager(direction) {
        if (state.mode === "hero") {
          const len = PRODUCTS.length;
          state.productIndex = (state.productIndex + (direction === "next" ? 1 : -1) + len) % len;
          renderHeroProduct(true);
        } else {
          const len = CATALOG_SPREADS.length;
          state.spreadIndex = (state.spreadIndex + (direction === "next" ? 1 : -1) + len) % len;
          renderCatalogSpread(direction);
        }
      }

      document.getElementById("pagerPrevBtn").addEventListener("click", () => stepPager("prev"));
      document.getElementById("pagerNextBtn").addEventListener("click", () => stepPager("next"));

      dom.pagerDots.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pager-index]");
        if (!btn) return;
        const idx = Number(btn.dataset.pagerIndex);
        if (state.mode === "hero") {
          state.productIndex = idx;
          renderHeroProduct(true);
        } else {
          const dir = idx > state.spreadIndex ? "next" : "prev";
          state.spreadIndex = idx;
          renderCatalogSpread(dir);
        }
      });

      /* پشتیبانی کامل کیبورد RTL: در فارسی ArrowLeft به بعدی و ArrowRight به قبلی می‌رود */
      document.addEventListener("keydown", (e) => {
        if (e.target.matches("input, textarea, select")) return;
        if (document.querySelector("dialog[open]")) return;
        if (e.key === "ArrowLeft") stepPager("next");
        else if (e.key === "ArrowRight") stepPager("prev");
      });

      /* سوایپ لمسی کاتالوگ در موبایل و تبلت */
      let touchStartX = 0;
      dom.book3DShell.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      dom.book3DShell.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48) {
          stepPager(dx > 0 ? "next" : "prev");
        }
      }, { passive: true });

      /* سوئیچرهای حالت صحنه */
      dom.modeHeroBtn.addEventListener("click", () => setStageMode("hero"));
      dom.modeCatalogBtn.addEventListener("click", () => setStageMode("catalog"));
      document.getElementById("heroOpenCatalogBtn").addEventListener("click", () => setStageMode("catalog"));
      document.getElementById("dockToggleModeBtn").addEventListener("click", () => {
        setStageMode(state.mode === "hero" ? "catalog" : "hero");
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
      });
      document.getElementById("openCatalogFromLoyaltyBtn").addEventListener("click", () => {
        setStageMode("catalog");
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
      });

      document.querySelectorAll(".nav-link[data-nav]").forEach((link) => {
        link.addEventListener("click", (e) => {
          const target = link.dataset.nav;
          if (target === "hero" || target === "catalog") {
            e.preventDefault();
            setStageMode(target);
            window.scrollTo({ top: 0, behavior: scrollBehavior() });
          }
        });
      });

      /* دکمه بزرگ‌نمایی کاتالوگ */
      document.getElementById("catalogZoomBtn").addEventListener("click", (e) => {
        const pressed = e.currentTarget.getAttribute("aria-pressed") === "true";
        e.currentTarget.setAttribute("aria-pressed", String(!pressed));
        dom.book3DShell.classList.toggle("is-zoomed", !pressed);
      });

      /* رویدادهای سبد خرید و افزودن سریع در کل صفحه */
      document.getElementById("heroAddToCartBtn").addEventListener("click", () => {
        addToCart(PRODUCTS[state.productIndex].id);
      });

      document.addEventListener("click", (e) => {
        const inc = e.target.closest("[data-cart-inc]");
        if (inc) return updateCartQty(inc.dataset.cartInc, 1);

        const dec = e.target.closest("[data-cart-dec]");
        if (dec) return updateCartQty(dec.dataset.cartDec, -1);

        const quickAdd = e.target.closest("[data-quick-add]");
        if (quickAdd) return addToCart(quickAdd.dataset.quickAdd);

        const bundle = e.target.closest("[data-quick-bundle]");
        if (bundle) {
          PRODUCTS.forEach((p) => addToCart(p.id, false));
          showToast("پکیج کامل ۳ محصولی صبح و شب به سبد خرید اضافه شد.");
          return;
        }

        const wish = e.target.closest("[data-wish-toggle]");
        if (wish) {
          const id = wish.dataset.wishToggle;
          if (state.wishlist.has(id)) state.wishlist.delete(id);
          else state.wishlist.add(id);
          saveCart();
          renderCollection();
          showToast(state.wishlist.has(id) ? "به فهرست علاقه‌مندی‌ها اضافه شد." : "از فهرست علاقه‌مندی‌ها حذف شد.");
          return;
        }

        if (e.target.closest("#catOpenConsultBtn")) return openDialog("consultDialog");
        if (e.target.closest("#catOpenCheckoutBtn")) return openCheckout();

        const closeBtn = e.target.closest("[data-close-dialog]");
        if (closeBtn) closeBtn.closest("dialog")?.close();
      });

      /* جست‌وجوی زنده محصولات — ساخت DOM امن؛ ورودی کاربر هرگز به innerHTML وارد نمی‌شود. */
      const searchInput = document.getElementById("liveSearchInput");
      const searchBox = document.getElementById("searchResultsBox");

      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim();
        searchBox.replaceChildren();
        if (!q) {
          searchBox.classList.remove("is-open");
          searchInput.setAttribute("aria-expanded", "false");
          return;
        }
        const matches = PRODUCTS.filter((p) =>
          p.name.includes(q) || p.subtitle.includes(q) || p.ingredients.some((ingredient) => ingredient.includes(q))
        );
        if (matches.length === 0) {
          const empty = document.createElement("div");
          empty.className = "search-empty-state";
          empty.style.cssText = "padding:10px 12px; font-size:0.82rem; color:var(--text-espresso-soft);";
          empty.textContent = `محصولی با عبارت «${q}» یافت نشد.`;
          searchBox.append(empty);
        } else {
          matches.forEach((product) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "search-result-item";
            button.dataset.searchPick = product.id;
            button.setAttribute("role", "option");
            const label = document.createElement("span");
            const strong = document.createElement("strong");
            strong.textContent = product.name;
            const volume = document.createElement("small");
            volume.style.color = "var(--text-espresso-soft)";
            volume.textContent = product.volume;
            label.append(strong, document.createElement("br"), volume);
            const price = document.createElement("span");
            price.style.cssText = "color:var(--text-bronze-active);font-weight:700;";
            price.textContent = formatToman(product.price);
            button.append(label, price);
            searchBox.append(button);
          });
        }
        searchBox.classList.add("is-open");
        searchInput.setAttribute("aria-expanded", "true");
      });

      searchBox.addEventListener("click", (e) => {
        const pick = e.target.closest("[data-search-pick]");
        if (!pick) return;
        const idx = PRODUCTS.findIndex((p) => p.id === pick.dataset.searchPick);
        if (idx !== -1) {
          state.productIndex = idx;
          setStageMode("hero");
          renderHeroProduct(true);
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
        }
        searchBox.classList.remove("is-open");
        searchInput.setAttribute("aria-expanded", "false");
        searchInput.value = "";
      });

      document.addEventListener("click", (e) => {
        if (!e.target.closest(".search-box")) {
          searchBox.classList.remove("is-open");
          searchInput.setAttribute("aria-expanded", "false");
        }
      });

      /* مدیریت مودال‌های استاندارد <dialog> */
      document.querySelectorAll("dialog").forEach((dialog) => {
        dialog.addEventListener("click", (event) => {
          if (event.target === dialog) dialog.close();
        });
      });

      function openDialog(id) {
        const dlg = document.getElementById(id);
        if (dlg && typeof dlg.showModal === "function") dlg.showModal();
      }

      function openCartDrawer() {
        const drawer = document.getElementById("cartDrawerDialog");
        renderCart();
        if (drawer && !drawer.open) drawer.showModal();
      }

      function openCheckout() {
        if (state.cart.length === 0) {
          showToast("ابتدا حداقل یک محصول به سبد خرید اضافه کنید.");
          return;
        }
        document.getElementById("cartDrawerDialog")?.close();
        const summary = document.getElementById("checkoutSummaryBox");
        const total = state.cart.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
        summary.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${state.cart.map((item) => {
              const p = getProduct(item.id);
              return `<div style="display:flex; justify-content:space-between;"><span>${escapeHTML(p.name)} × ${toFa(item.qty)}</span><strong>${formatToman(p.price * item.qty)}</strong></div>`;
            }).join("")}
            <div style="display:flex; justify-content:space-between; border-top:1px dashed rgba(125,86,24,0.3); padding-top:8px; margin-top:4px; color:var(--text-bronze-active);">
              <strong>جمع نمونه (ارسال محاسبه نشده):</strong>
              <strong>${formatToman(total)}</strong>
            </div>
          </div>
        `;
        openDialog("checkoutDialog");
      }

      document.getElementById("openCheckoutBtn").addEventListener("click", openCheckout);
      document.getElementById("openCartMobileBtn").addEventListener("click", openCartDrawer);
      document.getElementById("dockCartBtn").addEventListener("click", openCartDrawer);
      document.getElementById("mobileStickyCartBtn").addEventListener("click", openCartDrawer);
      document.getElementById("mobileStickyAddBtn").addEventListener("click", () => addToCart(PRODUCTS[state.productIndex].id));
      document.getElementById("cartDrawerCheckoutBtn").addEventListener("click", () => { window.location.href = "checkout.html"; });
      document.getElementById("openConsultNavBtn").addEventListener("click", () => openDialog("consultDialog"));
      document.getElementById("dockConsultBtn").addEventListener("click", () => openDialog("consultDialog"));
      document.getElementById("openMobileMenuBtn").addEventListener("click", () => openDialog("mobileMenuDialog"));

      document.getElementById("dockWishlistBtn").addEventListener("click", () => {
        document.getElementById("collection").scrollIntoView({ behavior: scrollBehavior() });
        showToast(`${toFa(state.wishlist.size)} محصول در فهرست علاقه‌مندی‌های شما ثبت شده است.`);
      });

      document.getElementById("joinLoyaltyBtn").addEventListener("click", () => { window.location.href = "loyalty-club.html"; });

      /* مشاور هوشمند پوست */
      const quizRecs = {
        antiaging: { id: "elixir-gold", text: "پیشنهاد نمایشی برای مسیر نمونه: اکسیر جوانساز سلولی. ترکیبات و ادعاهای اثرگذاری باید با پرونده محصول تأیید شوند." },
        dry: { id: "caviar-cream", text: "پیشنهاد نمایشی برای مسیر نمونه: کرم مغذی خاویار. سازگاری با پوست و ادعاهای ترمیمی نیازمند بررسی تخصصی است." },
        dull: { id: "lumina-essence", text: "پیشنهاد نمایشی برای مسیر نمونه: اسانس درخشان‌کننده. اطلاعات ترکیبات و ادعاهای اثرگذاری باید تأیید شوند." },
        complete: { id: "elixir-gold", text: "این مسیر نمونه، یک روتین پیشنهادی را نشان می‌دهد؛ توصیه نهایی باید بر پایه اطلاعات معتبر محصول و ارزیابی متخصص انجام شود." }
      };

      document.getElementById("skinQuizGrid").addEventListener("click", (e) => {
        const opt = e.target.closest("[data-skin]");
        if (!opt) return;
        document.querySelectorAll("#skinQuizGrid .quiz-option").forEach((b) => b.classList.remove("is-selected"));
        opt.classList.add("is-selected");
        const rec = quizRecs[opt.dataset.skin];
        const box = document.getElementById("quizRecommendation");
        box.style.display = "block";
        box.innerHTML = `
          <p style="margin:0 0 10px;">${escapeHTML(rec.text)}</p>
          <button type="button" class="page-add-mini" data-quick-add="${escapeHTML(rec.id)}">+ افزودن پیشنهاد به سبد خرید</button>
        `;
      });

      /* منوی موبایل */
      document.getElementById("mobileMenuDialog").addEventListener("click", (e) => {
        const act = e.target.closest("[data-mobile-action]");
        if (!act) return;
        document.getElementById("mobileMenuDialog").close();
        const v = act.dataset.mobileAction;
        if (v === "hero" || v === "catalog") {
          setStageMode(v);
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
        } else if (v === "consult") {
          openDialog("consultDialog");
        } else if (v === "loyalty") {
          window.location.href = "loyalty-club.html";
        } else if (v === "collection") {
          window.location.href = "products.html";
        } else {
          document.getElementById(v)?.scrollIntoView({ behavior: scrollBehavior() });
        }
      });

      /* ----------------------------------------------------------------------
         ۷. موتور ذرات Canvas 2D موجود در v5.0 با حکمرانی سطح GPU
         اسپرایت‌های پیش‌رندرشده در Canvasهای detached؛ انتقال به Worker/OffscreenCanvas خارج از محدوده این آلفاست
         ---------------------------------------------------------------------- */
      const StardustEngine = (() => {
        const canvas = document.getElementById("stardust-canvas");
        const ctx = canvas.getContext("2d", { alpha: true });
        if (!ctx) return { init() {}, setTier() {} };
        let width = 0;
        let height = 0;
        let rafId = null;
        let particles = [];
        let sprites = [];
        let tier = detectInitialTier();
        let isRunning = false;
        let tick = 0;

        function detectInitialTier() {
          if (new URLSearchParams(window.location.search).has("qa")) return "low";
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(prefers-reduced-transparency: reduce)").matches) return "low";
          const cores = navigator.hardwareConcurrency || 4;
          const mem = navigator.deviceMemory || 4;
          if (cores <= 2 || mem <= 2) return "low";
          if (window.innerWidth < 820 || cores <= 4) return "medium";
          return "high";
        }

        /* پیش‌رندر اسپرایت‌های بوکه و ستاره روی Canvasهای detached در حافظه */
        function buildSprites() {
          const specs = [
            { size: 28, inner: "rgba(255, 251, 236, 0.95)", outer: "rgba(255, 232, 168, 0)" },
            { size: 42, inner: "rgba(246, 214, 134, 0.72)", outer: "rgba(246, 214, 134, 0)" },
            { size: 18, inner: "rgba(225, 236, 255, 0.90)", outer: "rgba(200, 220, 255, 0)" }
          ];
          sprites = specs.map((s) => {
            const c = document.createElement("canvas");
            c.width = s.size;
            c.height = s.size;
            const g = c.getContext("2d");
            const half = s.size / 2;
            const grad = g.createRadialGradient(half, half, 0, half, half, half);
            grad.addColorStop(0, s.inner);
            grad.addColorStop(0.38, s.inner.replace(/[\d.]+\)$/, "0.35)"));
            grad.addColorStop(1, s.outer);
            g.fillStyle = grad;
            g.fillRect(0, 0, s.size, s.size);
            return c;
          });
        }

        function countForTier(t) {
          if (t === "low") return 0;
          if (t === "medium") return 34;
          return 72;
        }

        function resize() {
          const dpr = Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.5 : 1);
          width = window.innerWidth;
          height = window.innerHeight;
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function seedParticles() {
          const count = countForTier(tier);
          particles = Array.from({ length: count }, (_, i) => ({
            x: (i * 197.3) % Math.max(width, 320),
            y: (i * 131.7) % Math.max(height, 320),
            vx: ((i % 7) - 3) * 0.08,
            vy: -0.14 - (i % 5) * 0.07,
            sprite: i % sprites.length,
            phase: i * 0.65
          }));
        }

        function drawGoldenRibbons() {
          if (tier === "low") return;
          ctx.save();
          ctx.lineWidth = 1.4;
          const wave = Math.sin(tick * 0.008) * 18;

          const grad = ctx.createLinearGradient(0, height * 0.4, width, height * 0.55);
          grad.addColorStop(0, "rgba(255, 240, 194, 0)");
          grad.addColorStop(0.3, "rgba(244, 217, 150, 0.24)");
          grad.addColorStop(0.65, "rgba(255, 248, 224, 0.30)");
          grad.addColorStop(1, "rgba(244, 217, 150, 0)");
          ctx.strokeStyle = grad;

          ctx.beginPath();
          ctx.moveTo(0, height * 0.48 + wave);
          ctx.bezierCurveTo(
            width * 0.32, height * 0.32 - wave,
            width * 0.68, height * 0.62 + wave,
            width, height * 0.42 - wave
          );
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, height * 0.54 - wave * 0.7);
          ctx.bezierCurveTo(
            width * 0.28, height * 0.66 + wave,
            width * 0.72, height * 0.36 - wave,
            width, height * 0.52 + wave * 0.6
          );
          ctx.stroke();
          ctx.restore();
        }

        function frame() {
          if (!isRunning) return;
          tick += 1;
          ctx.clearRect(0, 0, width, height);

          drawGoldenRibbons();

          for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -40) { p.y = height + 30; p.x = Math.random() * width; }
            if (p.x < -40) p.x = width + 30;
            if (p.x > width + 40) p.x = -30;

            ctx.globalAlpha = 0.42 + 0.5 * Math.sin(tick * 0.025 + p.phase);
            const sp = sprites[p.sprite];
            /* مختصات صحیح بدون اعشار برای پرهیز از ضدپلگی زیرپیکسلی */
            ctx.drawImage(sp, Math.floor(p.x), Math.floor(p.y));
          }
          ctx.globalAlpha = 1;
          rafId = requestAnimationFrame(frame);
        }

        function setTier(nextTier) {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(prefers-reduced-transparency: reduce)").matches) {
            nextTier = "low";
          }
          tier = nextTier;
          document.documentElement.dataset.gpuTier = nextTier;
          document.querySelectorAll("[data-gpu-set]").forEach((btn) => {
            btn.setAttribute("aria-pressed", String(btn.dataset.gpuSet === nextTier));
          });
          resize();
          seedParticles();
          if (nextTier === "low") {
            stop();
            ctx.clearRect(0, 0, width, height);
          } else {
            start();
          }
        }

        function start() {
          if (isRunning || tier === "low") return;
          isRunning = true;
          rafId = requestAnimationFrame(frame);
        }

        function stop() {
          isRunning = false;
          if (rafId) cancelAnimationFrame(rafId);
        }

        function init() {
          buildSprites();
          setTier(tier);
          window.addEventListener("resize", () => {
            resize();
            seedParticles();
          });
          document.addEventListener("visibilitychange", () => {
            if (document.hidden) stop();
            else start();
          });
        }

        return { init, setTier };
      })();

      document.querySelectorAll("[data-gpu-set]").forEach((btn) => {
        btn.addEventListener("click", () => {
          StardustEngine.setTier(btn.dataset.gpuSet);
          showToast(`سطح گرافیک تطبیقی روی «${btn.textContent}» تنظیم شد.`);
        });
      });

      /* راه‌اندازی اولیه */
      renderHeroProduct(false);
      renderCart();
      renderCatalogSpread(null);
      renderCollection();
      StardustEngine.init();
    })();
  