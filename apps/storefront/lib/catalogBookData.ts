import type { BookSpreadData } from "../components/ThreeBookCanvas";

export interface SpreadShelfItem {
  sku: string;
  slug: string;
  name: string;
  role: string;
  image: string;
  accent: string;
}

export interface SpreadEntry extends BookSpreadData {
  quickSku: string;
  quickSlug: string;
  quickLabel: string;
  outlineTitle: string;
  keywords: string[];
  shelfItems: SpreadShelfItem[];
}

export const CATALOG_SPREADS: SpreadEntry[] = [
  {
    id: "spread-1",
    label: "گستره ۱ از ۶ — آیین پاک‌سازی و آماده‌سازی",
    chapter: "فصل اول • آیین مراقبت",
    outlineTitle: "آیین پاک‌سازی و آماده‌سازی پوست",
    quickSku: "DMV-CLN-150",
    quickSlug: "ethereal-gentle-cleanser",
    quickLabel: "+ افزودن فوم شست‌وشوی ملایم",
    keywords: ["پاک‌سازی", "فوم شستشو", "کلینزر", "pH متعادل", "هیالورونیک", "کرم بازسازی"],
    rightTitle: "مراحل مراقبت روزانه",
    rightLead:
      "ساختار راهنمای مراقبت پوست بر پایه تعادل سد دفاعی و رطوبت‌رسانی لایه‌ای طراحی شده است؛ ترتیب مصرف صحیح، جذب ترکیبات فعال را به حداکثر می‌رساند.",
    rightBullets: [
      "پاک‌سازی ملایم بدون آسیب به چربی مفید پوست",
      "آماده‌سازی با pH فیزیولوژیک ۵.۵ برای جذب بهتر",
      "اعمال سرم فعال روی پوست کمی مرطوب",
      "ماساژ روبه‌بالای صورت برای اکسیژن‌رسانی ملایم",
    ],
    rightHighlightTitle: "فوم شست‌وشوی ملایم درمالایت",
    rightHighlightDesc: "پاک‌کننده ملایم با کف ابریشمی و pH متعادل مناسب پوست‌های حساس.",
    rightPageNum: "صفحه ۰۱",
    rightImage: "/images/hero/item_pump.png",
    leftTitle: "شروع روتین با ترکیبات خالص",
    leftLead:
      "انتخاب شوینده و مرطوب‌کننده پایه، نخستین گام برای آرامش التهابات و حفظ شفافیت طبیعی پوست در طول روز است.",
    leftProducts: [
      {
        name: "سرم هیالورونیک",
        desc: "آبرسان عمقی و روشن‌کننده سلولی برای درخشش طبیعی.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#5C2E42",
        image: "/images/hero/item_dropper.png",
      },
      {
        name: "کرم بازسازی‌کننده",
        desc: "ترمیم سد دفاعی پوست با سرامید و شی‌باتر ارگانیک.",
        btnLabel: "+ افزودن کرم",
        btnColor: "#3D1F2D",
        image: "/images/hero/item_jar.png",
      },
    ],
    leftPageNum: "صفحه ۰۲",
    leftFooter: "کلکسیون علمی درمالایت",
    shelfItems: [
      {
        sku: "DMV-CLN-150",
        slug: "ethereal-gentle-cleanser",
        name: "فوم شست‌وشوی ملایم درمالایت",
        role: "گام اول • پاک‌سازی ابریشمی",
        image: "/images/hero/item_pump.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-SRM-30H",
        slug: "ethereal-hyaluronic-serum",
        name: "سرم هیالورونیک درمالایت",
        role: "گام دوم • آبرسانی عمقی",
        image: "/images/hero/item_dropper.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-MST-50",
        slug: "ethereal-barrier-moisturizer",
        name: "کرم بازسازی‌کننده درمالایت",
        role: "گام سوم • قفل رطوبت",
        image: "/images/hero/item_jar.png",
        accent: "#3D1F2D",
      },
    ],
  },
  {
    id: "spread-2",
    label: "گستره ۲ از ۶ — سرم‌های کلینیکی و آنتی‌اکسیدان",
    chapter: "فصل دوم • سرم‌های کلینیکی",
    outlineTitle: "سرم‌های تخصصی و ویتامین C",
    quickSku: "DMV-SRM-30C",
    quickSlug: "ethereal-vitamin-c-serum",
    quickLabel: "+ افزودن سرم ویتامین C",
    keywords: ["ویتامین C", "آنتی‌اکسیدان", "سرم", "روشن‌کننده", "هیالورونیک", "آلودگی"],
    rightTitle: "دفاع آنتی‌اکسیدانی هوشمند",
    rightLead:
      "رادیکال‌های آزاد و آلودگی شهری عامل اصلی کدر شدن پوست هستند؛ سرم‌های پایدار درمالایت با نفوذ هدفمند، شفافیت سلولی را بازیابی می‌کنند.",
    rightBullets: [
      "ویتامین C پایدار شده بدون تحریک پوست‌های حساس",
      "جذب سریع با بافت غیرچسبناک و مناسب زیر ضدآفتاب",
      "کمک به یکنواخت‌سازی رنگ چهره و کاهش خستگی پوست",
      "فرمولاسیون فاقد الکل خشک‌کننده و اسانس مصنوعی",
    ],
    rightHighlightTitle: "سرم ویتامین C شفافیت",
    rightHighlightDesc: "ترکیبات آنتی‌اکسیدان برای محافظت روزانه در برابر آلودگی محیطی.",
    rightPageNum: "صفحه ۰۳",
    rightImage: "/images/hero/item_dropper.png",
    leftTitle: "تلفیق پاک‌سازی و آبرسانی سبک",
    leftLead:
      "ترکیبات فعال با جذب سلولی سریع و pH متعادل برای حفظ سد دفاعی پوست در روتین روزانه.",
    leftProducts: [
      {
        name: "پاک‌کننده کرمی ملایم",
        desc: "پاک‌کننده لطیف بدون حس کشیدگی یا خشکی پس از شست‌وشو.",
        btnLabel: "+ افزودن پاک‌کننده",
        btnColor: "#5C2E42",
        image: "/images/hero/item_pump.png",
      },
      {
        name: "ژل کرم آبرسان سبک",
        desc: "آبرسانی مداوم ۲۴ ساعته با بافت ابریشمی زودجذب.",
        btnLabel: "+ افزودن مرطوب‌کننده",
        btnColor: "#3D1F2D",
        image: "/images/hero/item_tube.png",
      },
    ],
    leftPageNum: "صفحه ۰۴",
    leftFooter: "لاین سرم‌های درمالایت",
    shelfItems: [
      {
        sku: "DMV-SRM-30C",
        slug: "ethereal-vitamin-c-serum",
        name: "سرم ویتامین C شفافیت",
        role: "آنتی‌اکسیدان روزانه",
        image: "/images/hero/item_dropper.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-CLN-200",
        slug: "ethereal-cream-cleanser",
        name: "پاک‌کننده کرمی ملایم",
        role: "محافظ سد لیپیدی",
        image: "/images/hero/item_pump.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-MST-G50",
        slug: "ethereal-gel-moisturizer",
        name: "ژل کرم آبرسان سبک",
        role: "بافت ژل-کرم ۲۴ ساعته",
        image: "/images/hero/item_tube.png",
        accent: "#3D1F2D",
      },
    ],
  },
  {
    id: "spread-3",
    label: "گستره ۳ از ۶ — ترمیم سد دفاعی و رطوبت عمیق",
    chapter: "فصل سوم • ترمیم سد دفاعی",
    outlineTitle: "سرامیدها و قفل رطوبت ۲۴ ساعته",
    quickSku: "DMV-MST-50",
    quickSlug: "ethereal-barrier-moisturizer",
    quickLabel: "+ افزودن کرم بازسازی‌کننده",
    keywords: ["سرامید", "سد دفاعی", "مرطوب‌کننده", "ژل کرم", "آبرسان", "خشکی"],
    rightTitle: "معماری سد دفاعی پوست",
    rightLead:
      "سد لیپیدی سالم مانع تبخیر رطوبت و ورود عوامل حساسیت‌زا می‌شود؛ کمپلکس سرامیدهای سه‌گانه درمالایت دقیقاً ساختار طبیعی پوست را بازسازی می‌کند.",
    rightBullets: [
      "نسبت متوازن سرامید، کلسترول و اسیدهای چرب ضروری",
      "تسکین فوری قرمزی و احساس کشیدگی پوست‌های دهیدراته",
      "مناسب استفاده پس از لایه‌برداری یا در هوای سرد و خشک",
      "بافت مخملی بدون بستن منافذ (Non-Comedogenic)",
    ],
    rightHighlightTitle: "کرم بازسازی‌کننده درمالایت",
    rightHighlightDesc: "ترمیم سد دفاعی پوست با سرامید و شی‌باتر ارگانیک.",
    rightPageNum: "صفحه ۰۵",
    rightImage: "/images/hero/item_jar.png",
    leftTitle: "انتخاب بافت متناسب با نوع پوست",
    leftLead:
      "از پوست‌های خشک نیازمند تغذیه غنی تا پوست‌های مختلط و چرب که به آبرسانی سبک بدون چربی اضافه نیاز دارند.",
    leftProducts: [
      {
        name: "ژل کرم آبرسان سبک",
        desc: "فرمول Oil-Free با پانتنول و اسید هیالورونیک چندوزنی.",
        btnLabel: "+ افزودن ژل کرم",
        btnColor: "#5C2E42",
        image: "/images/hero/item_tube.png",
      },
      {
        name: "سرم هیالورونیک درمالایت",
        desc: "تقویت‌کننده رطوبت عمقی پیش از استفاده از کرم روز یا شب.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#3D1F2D",
        image: "/images/hero/item_dropper.png",
      },
    ],
    leftPageNum: "صفحه ۰۶",
    leftFooter: "مهندسی رطوبت درمالایت",
    shelfItems: [
      {
        sku: "DMV-MST-50",
        slug: "ethereal-barrier-moisturizer",
        name: "کرم بازسازی‌کننده درمالایت",
        role: "سرامید خالص • ترمیم‌کننده",
        image: "/images/hero/item_jar.png",
        accent: "#3D1F2D",
      },
      {
        sku: "DMV-MST-G50",
        slug: "ethereal-gel-moisturizer",
        name: "ژل کرم آبرسان سبک",
        role: "آبرسان بدون چربی",
        image: "/images/hero/item_tube.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-SRM-30H",
        slug: "ethereal-hyaluronic-serum",
        name: "سرم هیالورونیک درمالایت",
        role: "تقویت رطوبت عمقی",
        image: "/images/hero/item_dropper.png",
        accent: "#5C2E42",
      },
    ],
  },
  {
    id: "spread-4",
    label: "گستره ۴ از ۶ — روتین شبانه و بازسازی سلولی",
    chapter: "فصل چهارم • بازسازی شبانه",
    outlineTitle: "پروتکل بازسازی سلولی شبانه",
    quickSku: "DMV-SRM-30N",
    quickSlug: "ethereal-night-serum",
    quickLabel: "+ افزودن سرم شبانه",
    keywords: ["شبانه", "بازسازی", "پپتید", "روتین شب", "ضدچروک", "الاستیسیته"],
    rightTitle: "پروتکل بازسازی شبانه",
    rightLead:
      "هماهنگی پپتیدها و سرامیدهای خالص در ساعات استراحت شبانه برای ترمیم بافت خسته، افزایش الاستیسیته و بازیابی لطافت پوست.",
    rightBullets: [
      "گام اول شب: پاک‌سازی ملایم بدون آسیب به سد لیپیدی",
      "گام دوم شب: اعمال سرم پپتید و هیالورونیک اسید",
      "گام سوم شب: قفل رطوبت با کرم بازسازی‌کننده",
      "بیدار شدن با پوستی آرام، مرطوب و شفاف",
    ],
    rightHighlightTitle: "کرم بازسازی‌کننده شب",
    rightHighlightDesc: "غنی از سرامیدهای خالص برای ترمیم عمقی سد دفاعی در طول شب.",
    rightPageNum: "صفحه ۰۷",
    rightImage: "/images/hero/item_jar.png",
    leftTitle: "روتین کامل ۲۴ ساعته",
    leftLead:
      "انتخاب تخصصی متخصصان پوست برای بازگرداندن لطافت و کاهش حساسیت پوستی در ساعات طلایی ترمیم شبانه.",
    leftProducts: [
      {
        name: "سرم بازسازی شبانه",
        desc: "جذب فوری و تقویت‌کننده رطوبت عمقی و الاستیسیته شبانه.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#5C2E42",
        image: "/images/hero/item_dropper.png",
      },
      {
        name: "پاک‌کننده کرمی ملایم",
        desc: "پاک‌سازی آلودگی‌های روزانه و آرایش بدون خشکی.",
        btnLabel: "+ افزودن پاک‌کننده",
        btnColor: "#3D1F2D",
        image: "/images/hero/item_pump.png",
      },
    ],
    leftPageNum: "صفحه ۰۸",
    leftFooter: "پروتکل شبانه درمالایت",
    shelfItems: [
      {
        sku: "DMV-SRM-30N",
        slug: "ethereal-night-serum",
        name: "سرم بازسازی شبانه",
        role: "پپتید ترمیم‌کننده",
        image: "/images/hero/item_dropper.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-MST-50",
        slug: "ethereal-barrier-moisturizer",
        name: "کرم بازسازی‌کننده شب",
        role: "سرامید خالص • شبانه",
        image: "/images/hero/item_jar.png",
        accent: "#3D1F2D",
      },
      {
        sku: "DMV-CLN-200",
        slug: "ethereal-cream-cleanser",
        name: "پاک‌کننده کرمی ملایم",
        role: "پاک‌سازی ملایم شب",
        image: "/images/hero/item_pump.png",
        accent: "#5C2E42",
      },
    ],
  },
  {
    id: "spread-5",
    label: "گستره ۵ از ۶ — محافظت روزانه و ضدآفتاب",
    chapter: "فصل پنجم • محافظت SPF",
    outlineTitle: "ضدآفتاب فلوئید و دفاع روزانه",
    quickSku: "DMV-SUN-50",
    quickSlug: "ethereal-sunscreen-spf50",
    quickLabel: "+ افزودن ضدآفتاب SPF50",
    keywords: ["ضدآفتاب", "SPF50", "فلوئید", "UVA", "UVB", "صبح"],
    rightTitle: "محافظت نامرئی در برابر آفتاب",
    rightLead:
      "فیلترهای نسل جدید با طیف گسترده UVA/UVB بدون برجای گذاشتن رد سفیدی یا حس سنگینی؛ ایده‌آل برای استفاده روزانه و زیر آرایش.",
    rightBullets: [
      "محافظت بالا SPF50+ در برابر اشعه‌های فرابنفش",
      "بافت فلوئید فوق‌سبک بدون چربی و برق اضافی",
      "غنی‌شده با نیاسینامید و آنتی‌اکسیدان‌های آرامش‌بخش",
      "مناسب انواع پوست حتی پوست‌های مستعد جوش و حساس",
    ],
    rightHighlightTitle: "ضدآفتاب فلوئید SPF50",
    rightHighlightDesc: "بافت فوق‌سبک بدون رد سفیدی برای تکمیل مراقبت صبح.",
    rightPageNum: "صفحه ۰۹",
    rightImage: "/images/hero/item_tube.png",
    leftTitle: "تکمیل سپر دفاعی صبحگاهی",
    leftLead:
      "هم‌افزایی سرم ویتامین C با ضدآفتاب فلوئید، کارایی محافظت نوری را در برابر پیری زودرس دوچندان می‌کند.",
    leftProducts: [
      {
        name: "ضدآفتاب فلوئید روز",
        desc: "بافت فوق‌سبک بدون رد سفیدی برای تکمیل مراقبت صبح.",
        btnLabel: "+ افزودن ضدآفتاب",
        btnColor: "#3D1F2D",
        image: "/images/hero/item_tube.png",
      },
      {
        name: "سرم ویتامین C شفافیت",
        desc: "لایه آنتی‌اکسیدان زیر ضدآفتاب برای درخشش و حفاظت.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#5C2E42",
        image: "/images/hero/item_dropper.png",
      },
    ],
    leftPageNum: "صفحه ۱۰",
    leftFooter: "محافظت روزانه درمالایت",
    shelfItems: [
      {
        sku: "DMV-SUN-50",
        slug: "ethereal-sunscreen-spf50",
        name: "ضدآفتاب فلوئید SPF50",
        role: "محافظت صبحگاهی",
        image: "/images/hero/item_tube.png",
        accent: "#3D1F2D",
      },
      {
        sku: "DMV-SRM-30C",
        slug: "ethereal-vitamin-c-serum",
        name: "سرم ویتامین C شفافیت",
        role: "تقویت‌کننده زیر ضدآفتاب",
        image: "/images/hero/item_dropper.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-CLN-150",
        slug: "ethereal-gentle-cleanser",
        name: "فوم شست‌وشوی ملایم درمالایت",
        role: "آماده‌سازی صبح",
        image: "/images/hero/item_pump.png",
        accent: "#5C2E42",
      },
    ],
  },
  {
    id: "spread-6",
    label: "گستره ۶ از ۶ — شفافیت INCI و استاندارد علمی",
    chapter: "فصل ششم • شواهد علمی",
    outlineTitle: "شفافیت INCI، استانداردها و راهنما",
    quickSku: "DMV-SRM-30H",
    quickSlug: "ethereal-hyaluronic-serum",
    quickLabel: "+ افزودن سرم هیالورونیک",
    keywords: ["INCI", "ISO 22716", "مستندات", "آزمایشگاهی", "فاقد پارابن", "میکروبیوم"],
    rightTitle: "اطلاعات علمی و مستندات",
    rightLead:
      "تمامی ادعاها و درصدهای فرمولاسیون درمالایت بر پایه اسناد رسمی برند، آزمون‌های پایداری و استانداردهای بین‌المللی تولید ارائه می‌شوند.",
    rightBullets: [
      "فهرست کامل ترکیبات INCI بر پایه اسناد رسمی برند",
      "تولید مطابق استاندارد کیفیت ISO 22716 (GMP)",
      "فرمولاسیون فاقد پارابن، سولفات خشن و تست حیوانی",
      "شفافیت کامل در تاریخ انقضا و شرایط نگهداری",
    ],
    rightHighlightTitle: "تعهد شفافیت درمالایت",
    rightHighlightDesc: "اصالت، ایمنی و سازگاری با میکروبیوم طبیعی پوست.",
    rightPageNum: "صفحه ۱۱",
    rightImage: "/images/hero/item_dropper.png",
    leftTitle: "انتخاب آگاهانه و مشاوره تخصصی",
    leftLead:
      "برای دریافت راهنمای اختصاصی روتین بر اساس نوع پوست خود، می‌توانید محصولات منتخب هر گستره را مستقیم به سبد خرید اضافه کنید.",
    leftProducts: [
      {
        name: "سرم هیالورونیک",
        desc: "پرفروش‌ترین محصول آبرسان با سازگاری بالا برای انواع پوست.",
        btnLabel: "+ افزودن سرم",
        btnColor: "#5C2E42",
        image: "/images/hero/item_dropper.png",
      },
      {
        name: "کرم بازسازی‌کننده",
        desc: "تکمیل‌کننده روتین‌های درمانی و مراقبت روزانه.",
        btnLabel: "+ افزودن کرم",
        btnColor: "#3D1F2D",
        image: "/images/hero/item_jar.png",
      },
    ],
    leftPageNum: "صفحه ۱۲",
    leftFooter: "استاندارد شفافیت INCI",
    shelfItems: [
      {
        sku: "DMV-SRM-30H",
        slug: "ethereal-hyaluronic-serum",
        name: "سرم هیالورونیک درمالایت",
        role: "پرفروش‌ترین آبرسان",
        image: "/images/hero/item_dropper.png",
        accent: "#5C2E42",
      },
      {
        sku: "DMV-MST-50",
        slug: "ethereal-barrier-moisturizer",
        name: "کرم بازسازی‌کننده درمالایت",
        role: "مراقبت سد دفاعی",
        image: "/images/hero/item_jar.png",
        accent: "#3D1F2D",
      },
      {
        sku: "DMV-SUN-50",
        slug: "ethereal-sunscreen-spf50",
        name: "ضدآفتاب فلوئید SPF50",
        role: "محافظت نهایی",
        image: "/images/hero/item_tube.png",
        accent: "#3D1F2D",
      },
    ],
  },
];
