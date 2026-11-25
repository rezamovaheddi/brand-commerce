export interface MagazineArticle {
  id: string;
  topic: "science" | "routine" | "ingredients";
  category: string;
  title: string;
  summary: string;
  minutes: number;
  tone: "navy" | "warm" | "lilac";
  glyph: string;
  publishedAt: string;
  author: string;
  status?: "PUBLISHED" | "DRAFT";
  products: Array<{ sku: string; name: string; volume: string; slug: string }>;
  body: Array<[string, string]>;
}

export const DEFAULT_ARTICLES: MagazineArticle[] = [
  {
    id: "skin-barrier-basics",
    topic: "science",
    category: "علم پوست",
    title: "سد دفاعی پوست؛ از واژه تا شناخت روزمره",
    summary: "نگاهی علمی به نقش لیپیدهای بین‌سلولی، رطوبت اپیدرم و عواملی که پایداری سد پوستی را تغییر می‌دهند.",
    minutes: 5,
    tone: "navy",
    glyph: "✧",
    publishedAt: "۱۴۰۴/۱۱/۱۲",
    author: "دکتر مریم شریفی • سرپرست علمی درمالایت",
    status: "PUBLISHED",
    products: [
      {
        sku: "DMV-MST-50",
        name: "کرم مرطوب‌کننده و بازسازی سد دفاعی",
        volume: "۵۰ میلی‌لیتر",
        slug: "ethereal-barrier-moisturizer",
      },
    ],
    body: [
      [
        "شروع از یک مفهوم بیولوژیک ساده",
        "سطح پوست فقط یک پوشش ظاهری نیست؛ لایه شاخی (Stratum Corneum) در کنار سرامیدها، کلسترول و اسیدهای چرب آزاد، سد دفاعی بدن را در برابر تبخیر آب و عوامل محرک محیطی شکل می‌دهد.",
      ],
      [
        "نشانه‌های تضعیف سد دفاعی چیست؟",
        "احساس کشیدگی پس از شست‌وشو، پوسته‌ریزی خفیف، حساسیت به دما و قرمزی گذرا از رایج‌ترین نشانه‌های اختلال رطوبتی است. ثبت واکنش‌ها پیش از تغییر هم‌زمان چند محصول، ریشه‌یابی را بسیار ساده‌تر می‌کند.",
      ],
      [
        "رویکرد بالینی برای ترمیم تدریجی",
        "پرهیز از شوینده‌های سولفاته با pH قلیایی و جایگزینی با فرمولاسیون سرامیددار و پانتنول، طی ۲ تا ۴ هفته تعادل رطوبت و انعطاف لایه محافظ را بازمی‌گرداند.",
      ],
    ],
  },
  {
    id: "build-simple-routine",
    topic: "routine",
    category: "راهنمای روتین",
    title: "چطور یک روتین ۳ مرحله‌ای دقیق و قابل پیگیری بسازیم؟",
    summary: "ساختار استاندارد صبح و شب برای تداوم مراقبت و ارزیابی واقعی تاثیر هر فرمولاسیون روی پوست.",
    minutes: 4,
    tone: "warm",
    glyph: "◌",
    publishedAt: "۱۴۰۴/۱۱/۱۸",
    author: "تیم فرمولاسیون بالینی درمالایت",
    status: "PUBLISHED",
    products: [
      {
        sku: "DMV-SRM-30H",
        name: "سرم هیالورونیک اسید چندوزنی درمالایت",
        volume: "۳۰ میلی‌لیتر",
        slug: "ethereal-hyaluronic-serum",
      },
      {
        sku: "DMV-CLN-150",
        name: "فوم شست‌وشوی ملایم درمالایت",
        volume: "۱۵۰ میلی‌لیتر",
        slug: "ethereal-gentle-cleanser",
      },
    ],
    body: [
      [
        "سه گام پایه: پاک‌سازی، درمان، محافظت",
        "بهترین روتین پوستی لزوماً طولانی‌ترین نیست. سه مرحله‌ی استاندارد شامل شوینده متعادل، سرم هدفمند (آبرسان یا آنتی‌اکسیدان) و مرطوب‌کننده/ضدآفتاب، بیش از ۸۵٪ نیاز روزانه پوست را پوشش می‌دهد.",
      ],
      [
        "ترتیب لایه‌گذاری بر اساس ویسکوزیته",
        "همیشه از سبک‌ترین بافت بر پایه آب (سرم‌ها) روی پوست کمی مرطوب شروع کنید و سپس با بافت‌های کرمی و امولسیونی رطوبت را قفل نمایید.",
      ],
      [
        "پایش ۱۴ تا ۲۸ روزه",
        "چرخه نوسازی طبیعی اپیدرم حدود ۲۸ روز است؛ ارزیابی واقعی یک فرمولاسیون زمانی دقیق خواهد بود که حداقل ۳ هفته به‌صورت منظم و بدون تداخل مواد فعال متناقض مصرف شود.",
      ],
    ],
  },
  {
    id: "read-inci",
    topic: "ingredients",
    category: "ترکیبات",
    title: "خواندن فهرست INCI بدون گم‌شدن در نام‌های شیمیایی",
    summary: "چگونه ترتیب ترکیبات، نقش هر ماده مؤثره و غلظت تقریبی را روی برچسب علمی محصولات تشخیص دهیم؟",
    minutes: 6,
    tone: "lilac",
    glyph: "⌘",
    publishedAt: "۱۴۰۴/۱۱/۲۵",
    author: "مهندس سارا کیانی • بازبین INCI",
    status: "PUBLISHED",
    products: [
      {
        sku: "DMV-SRM-30H",
        name: "سرم هیالورونیک اسید درمالایت",
        volume: "۳۰ میلی‌لیتر",
        slug: "ethereal-hyaluronic-serum",
      },
    ],
    body: [
      [
        "منطق ترتیب نزولی تا مرز ۱ درصد",
        "طبق استاندارد جهانی INCI، ترکیباتی که بیش از ۱٪ فرمولاسیون را تشکیل می‌دهند دقیقاً به ترتیب وزن از زیاد به کم فهرست می‌شوند؛ معمولاً ۵ تا ۷ ردیف اول بدنه اصلی و عملکردی محصول را می‌سازند.",
      ],
      [
        "تفاوت نام علمی و اثر بالینی",
        "دیدن نامی مثل Sodium Hyaluronate به تنهایی وزن مولکولی یا خلوص آن را مشخص نمی‌کند. فرمولاسیون حرفه‌ای ترکیب وزن‌های مولکولی پایین و بالا را همراه با حلال‌های سازگار گزارش می‌دهد.",
      ],
      [
        "پرچم‌های حساسیت‌زا در پوست‌های واکنش‌پذیر",
        "بررسی نبود الکل دناتوره (Alcohol Denat)، اسانس‌های فرّار و نگهدارنده‌های آزادکننده فرمالدئید در انتهای فهرست، برای پوست‌های حساس ضروری است.",
      ],
    ],
  },
  {
    id: "patch-test-awareness",
    topic: "science",
    category: "علم پوست",
    title: "آزمون موضعی ۴۸ ساعته پیش از ورود اکتیوهای جدید",
    summary: "پروتکل عملی آزمایش تحریک‌پذیری موضعی پیش از استفاده کامل از سرم‌های لایه‌بردار و ویتامین C.",
    minutes: 4,
    tone: "warm",
    glyph: "◇",
    publishedAt: "۱۴۰۴/۱۲/۰۲",
    author: "دکتر کیوان راد • تضمین کیفیت",
    status: "PUBLISHED",
    products: [
      {
        sku: "DMV-SRM-30C",
        name: "سرم ویتامین C شفافیت درمالایت",
        volume: "۳۰ میلی‌لیتر",
        slug: "ethereal-vitamin-c-serum",
      },
    ],
    body: [
      [
        "چرا تست گوشه فک یا ساعد دقیق‌تر است؟",
        "ناحیه زیر خط فک نزدیک گوش یا بخش داخلی ساعد پوستی نازک و واکنش‌پذیر شبیه به گونه دارد، اما در صورت قرمزی خفیف ظاهر صورت را درگیر نمی‌کند.",
      ],
      [
        "بازه ارزیابی ۲۴ تا ۴۸ ساعته",
        "مقدار کمی از فرمولاسیون را روی ناحیه تمیز بزنید و تا ۴۸ ساعت واکنش‌های تاخیری (سوزش ماندگار، التهاب یا کهیر) را پایش کنید.",
      ],
      [
        "تفاوت سوزش گذرای اسیدی با تحریک آلرژیک",
        "در محصولات دارای ویتامین C یا اسیدهای AHA با pH حدود ۳.۵، احساس گرمای ملایم ۲ دقیقه‌ای طبیعی است، اما قرمزی پیش‌رونده نشانه توقف مصرف است.",
      ],
    ],
  },
  {
    id: "ingredient-transparency",
    topic: "ingredients",
    category: "ترکیبات",
    title: "شفافیت فرمولاسیون؛ استاندارد شواهد پیش از ادعا در درمالایت",
    summary: "چرا در درمالایت هیچ درصد یا ادعای بالینی بدون کد کارآزمایی، بچ‌نامبر و شناسه TTAC منتشر نمی‌شود؟",
    minutes: 5,
    tone: "navy",
    glyph: "✦",
    publishedAt: "۱۴۰۴/۱۲/۰۹",
    author: "واحد رگولاتوری و حاکمیت محتوا",
    status: "PUBLISHED",
    products: [
      {
        sku: "DMV-SUN-50",
        name: "ضدآفتاب فلوئید نامرئی SPF50 درمالایت",
        volume: "۵۰ میلی‌لیتر",
        slug: "ethereal-sunscreen-spf50",
      },
    ],
    body: [
      [
        "تفکیک اطلاعات تبلیغاتی از داده‌های آزمایشگاهی",
        "هر ادعای عملکردی در پرونده محصولات درمالایت مستقیماً به شماره مرجع آزمون (Stability / Patch Test / Efficacy) و بازه زمانی معتبر متصل است.",
      ],
      [
        "رهگیری بچ‌نامبر و کنترل زنجیره سرد",
        "پپتیدها، آنتی‌اکسیدان‌ها و سرم‌های فعال در صورت نگهداری نامناسب اکسید می‌شوند؛ ثبت تاریخ انقضا و نگهداری ایزوله رکن اصلی حفظ اثربخشی است.",
      ],
      [
        "چرخه فراخوان فوری محتوا",
        "در سامانه CMS حاکمیتی ما، هر بچ پس از اتمام تاریخ مصرف به‌صورت خودکار وارد وضعیت EXPIRED شده و انتشار ادعاهای مرتبط متوقف می‌شود.",
      ],
    ],
  },
  {
    id: "morning-evening",
    topic: "routine",
    category: "راهنمای روتین",
    title: "تفکیک روتین محافظتی صبح و پروتکل ترمیمی شب",
    summary: "چگونه مواد محافظتی آنتی‌اکسیدان و ضدآفتاب در روز و ترکیبات پپتیدی و سرامیدی در شب بهترین هم‌افزایی را می‌سازند؟",
    minutes: 3,
    tone: "lilac",
    glyph: "☼",
    publishedAt: "۱۴۰۴/۱۲/۱۴",
    author: "تیم تحریریه علمی درمالایت",
    status: "PUBLISHED",
    products: [
      {
        sku: "DMV-MST-50",
        name: "کرم بازسازی‌کننده سرامیدی شب",
        volume: "۵۰ میلی‌لیتر",
        slug: "ethereal-barrier-moisturizer",
      },
      {
        sku: "DMV-SUN-50",
        name: "ضدآفتاب فلوئید نامرئی SPF50 درمالایت",
        volume: "۵۰ میلی‌لیتر",
        slug: "ethereal-sunscreen-spf50",
      },
    ],
    body: [
      [
        "فلسفه صبح: سپر دفاعی در برابر UV و آلاینده‌ها",
        "در طول روز پوست با رادیکال‌های آزاد و اشعه UVA/UVB مواجه است؛ ترکیب سرم آنتی‌اکسیدان ویتامین C زیر فلوئید ضدآفتاب طیف وسیع بیشترین بازدهی پیشگیری از لک نوری را دارد.",
      ],
      [
        "فلسفه شب: بیشینه نفوذپذیری و ترمیم سلولی",
        "در ساعات خواب جریان خون مویرگی و نرخ ترمیم DNA افزایش می‌یابد و در عین حال تبخیر آب ترانس‌اپیدرمال اوج می‌گیرد؛ کرم سرامیدی شب رطوبت را حفظ می‌کند.",
      ],
      [
        "تثبیت عادت پایدار",
        "در پنل کاربری درمالایت می‌توانید پروفایل پوستی خود را ذخیره کنید تا در هر خرید ترتیب و محصولات متناسب با روتین شما پیشنهاد شوند.",
      ],
    ],
  },
];

const CMS_ARTICLES_KEY = "dermalight_cms_articles_v1";
const ARTICLE_BOOKMARKS_KEY = "dermalight_article_bookmarks_v1";

export function loadCmsArticles(): MagazineArticle[] {
  if (typeof window === "undefined") return DEFAULT_ARTICLES;
  try {
    const raw = window.localStorage.getItem(CMS_ARTICLES_KEY);
    if (!raw) return DEFAULT_ARTICLES;
    const custom = JSON.parse(raw) as MagazineArticle[];
    if (!Array.isArray(custom) || custom.length === 0) return DEFAULT_ARTICLES;
    const map = new Map<string, MagazineArticle>();
    for (const a of DEFAULT_ARTICLES) map.set(a.id, a);
    for (const c of custom) map.set(c.id, c);
    return Array.from(map.values());
  } catch {
    return DEFAULT_ARTICLES;
  }
}

export function loadPublishedArticles(): MagazineArticle[] {
  return loadCmsArticles().filter((a) => a.status !== "DRAFT");
}

export function saveCmsArticles(articles: MagazineArticle[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CMS_ARTICLES_KEY, JSON.stringify(articles));
  } catch {
    // Non-fatal
  }
}

export function getBookmarkedArticleIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ARTICLE_BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleArticleBookmark(id: string): string[] {
  const current = getBookmarkedArticleIds();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [id, ...current];
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(ARTICLE_BOOKMARKS_KEY, JSON.stringify(next));
    } catch {
      // Non-fatal
    }
  }
  return next;
}
