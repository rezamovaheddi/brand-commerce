/* eslint-disable no-console */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient, ProductStatus } from "@prisma/client";

try {
  for (const line of readFileSync(resolve(__dirname, "../.env"), "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1] as string]) process.env[m[1] as string] = (m[2] as string).trim();
  }
} catch {
  /* rely on environment */
}

const prisma = new PrismaClient();

function hashPassword(raw: string): string {
  return createHash("sha256").update(`dermalight-staff:${raw}`).digest("hex");
}

const categories = [
  {
    slug: "cleansers",
    nameFa: "پاک‌کننده‌ها",
    nameEn: "Cleansers",
    descriptionFa: "شوینده‌های ملایم با pH متعادل برای حفظ سد لیپیدی پوست",
    imageUrl: "/images/v6/product-cleanser.png",
    sortOrder: 1,
  },
  {
    slug: "serums",
    nameFa: "سرم‌ها",
    nameEn: "Serums",
    descriptionFa: "کمپلکس‌های درمانی تغلیظ‌شده با ترکیبات پایدار و مؤثر",
    imageUrl: "/images/v6/product-serum.png",
    sortOrder: 2,
  },
  {
    slug: "moisturizers",
    nameFa: "مرطوب‌کننده‌ها",
    nameEn: "Moisturizers",
    descriptionFa: "ترمیم‌کننده‌های سد دفاعی پوست با سرامید و اسکوالان کلینیکی",
    imageUrl: "/images/v6/product-cream.png",
    sortOrder: 3,
  },
  {
    slug: "sunscreens",
    nameFa: "ضدآفتاب‌ها",
    nameEn: "Sunscreens",
    descriptionFa: "محافظت پهن‌طیف UVA/UVB بدون رد سفیدی و بافت سبک",
    imageUrl: "/images/v6/product-sunscreen.png",
    sortOrder: 4,
  },
];

const products: Array<{
  slug: string;
  nameFa: string;
  nameEn: string;
  descriptionFa: string;
  descriptionEn: string;
  category: string;
  sku: string;
  titleFa: string;
  titleEn: string;
  priceMinor: number;
  unitCostMinor: number;
  compareAtPriceMinor?: number;
  imageUrl: string;
  badgeFa?: string;
  volumeLabel: string;
  skinTypes: string[];
  concerns: string[];
  benefits: string[];
  inciText: string;
  usageFa: string;
  cautionsFa: string;
  phLevel: string;
  isFeatured: boolean;
  isNew: boolean;
  isColdChain: boolean;
}> = [
  {
    slug: "ethereal-gentle-cleanser",
    nameFa: "فوم شست‌وشوی ملایم درمالایت",
    nameEn: "Dermalight Gentle Cleanser",
    descriptionFa:
      "ژل شست‌وشوی روزانه با pH متعادل، مناسب پوست حساس؛ بدون سولفات و بدون خشک‌کردن سد دفاعی پوست. (داده نمونه)",
    descriptionEn:
      "Daily pH-balanced gel cleanser for sensitive skin; sulfate-free and non-drying. (Sample data)",
    category: "cleansers",
    sku: "DMV-CLN-150",
    titleFa: "حجم ۱۵۰ میلی‌لیتر",
    titleEn: "150 ml",
    priceMinor: 1_890_000,
    unitCostMinor: 920_000,
    compareAtPriceMinor: 2_190_000,
    imageUrl: "/images/v6/product-cleanser.png",
    badgeFa: "پرفروش روتین پایه",
    volumeLabel: "۱۵۰ میلی‌لیتر",
    skinTypes: ["حساس", "مختلط", "نرمال"],
    concerns: ["التهاب و قرمزی", "خشکی پس از شست‌وشو"],
    benefits: ["تنظیم pH 5.5", "فاقد سولفات SLS/SLES", "حاوی پانتنول و بتائین"],
    inciText:
      "Aqua, Cocamidopropyl Betaine, Glycerin, Panthenol, Allantoin, Centella Asiatica Extract, Sodium PCA, Citric Acid",
    usageFa: "صبح و شب مقدار کمی روی پوست مرطوب ماساژ داده و با آب ولرم آبکشی شود.",
    cautionsFa: "تنها برای مصرف خارجی؛ از تماس مستقیم با داخل چشم پرهیز شود.",
    phLevel: "5.4 – 5.6",
    isFeatured: true,
    isNew: false,
    isColdChain: false,
  },
  {
    slug: "ethereal-cream-cleanser",
    nameFa: "پاک‌کننده کرمی ملایم درمالایت",
    nameEn: "Dermalight Cream Cleanser",
    descriptionFa:
      "امولسیون پاک‌کننده مغذی مناسب پوست خشک و حساس با روغن جوجوبا و گلیسیرین گیاهی. (داده نمونه)",
    descriptionEn:
      "Rich nourishing emulsion cleanser for dry skin, with jojoba oil. (Sample data)",
    category: "cleansers",
    sku: "DMV-CLN-200",
    titleFa: "حجم ۲۰۰ میلی‌لیتر",
    titleEn: "200 ml",
    priceMinor: 2_250_000,
    unitCostMinor: 1_080_000,
    imageUrl: "/images/v6/product-cleanser.png",
    volumeLabel: "۲۰۰ میلی‌لیتر",
    skinTypes: ["خشک", "حساس"],
    concerns: ["کشیدگی پوست", "سد دفاعی تضعیف‌شده"],
    benefits: ["حفظ رطوبت طبیعی", "پاک‌سازی آرایش سبک", "بافت کرمی غیرچرب"],
    inciText:
      "Aqua, Simmondsia Chinensis Seed Oil, Cetearyl Alcohol, Glycerin, Squalane, Bisabolol, Tocopherol",
    usageFa: "روی پوست خشک یا نم‌دار به آرامی ماساژ داده سپس با آب ولرم یا پد نرم پاک شود.",
    cautionsFa: "در جای خشک و خنک نگهداری شود.",
    phLevel: "5.5",
    isFeatured: false,
    isNew: true,
    isColdChain: false,
  },
  {
    slug: "ethereal-vitamin-c-serum",
    nameFa: "سرم ویتامین C شفافیت درمالایت",
    nameEn: "Dermalight Vitamin C Radiance Serum",
    descriptionFa:
      "سرم روشن‌کننده و آنتی‌اکسیدان با مشتق پایدار اتیل اسکوربیک اسید و ویتامین E در شیشه مقاوم در برابر UV. (داده نمونه)",
    descriptionEn:
      "Brightening serum with a stable vitamin C derivative and vitamin E. (Sample data)",
    category: "serums",
    sku: "DMV-SRM-30C",
    titleFa: "حجم ۳۰ میلی‌لیتر",
    titleEn: "30 ml",
    priceMinor: 3_950_000,
    unitCostMinor: 1_850_000,
    compareAtPriceMinor: 4_450_000,
    imageUrl: "/images/v6/product-serum.png",
    badgeFa: "توصیه کلینیک",
    volumeLabel: "۳۰ میلی‌لیتر (شیشه کهربایی)",
    skinTypes: ["نرمال", "مختلط", "کدر"],
    concerns: ["لک و ناهمواری رنگ پوست", "کدری و استرس اکسیداتیو"],
    benefits: ["شفافیت پوست", "فرمولاسیون پایدار در برابر اکسیداسیون", "جذب سریع"],
    inciText:
      "Aqua, 3-O-Ethyl Ascorbic Acid, Propanediol, Tocopherol, Ferulic Acid, Panthenol, Sodium Hyaluronate",
    usageFa: "صبح‌ها ۳ تا ۴ قطره روی پوست تمیز قبل از مرطوب‌کننده و ضدآفتاب استفاده شود.",
    cautionsFa: "پیش از مصرف گسترده تست پچ روی بازو انجام شود؛ از نور مستقیم خورشید دور نگه دارید.",
    phLevel: "4.6 – 4.9",
    isFeatured: true,
    isNew: true,
    isColdChain: true,
  },
  {
    slug: "ethereal-hyaluronic-serum",
    nameFa: "سرم هیالورونیک اسید درمالایت",
    nameEn: "Dermalight Triple Hyaluronic Serum",
    descriptionFa:
      "سرم آبرسان عمیق با هیالورونیک اسید چندوزنی و پانتنول برای پرسازی خطوط سطحی ناشی از کم‌آبی. (داده نمونه)",
    descriptionEn:
      "Hydrating serum with triple-weight hyaluronic acid. (Sample data)",
    category: "serums",
    sku: "DMV-SRM-30H",
    titleFa: "حجم ۳۰ میلی‌لیتر",
    titleEn: "30 ml",
    priceMinor: 3_450_000,
    unitCostMinor: 1_620_000,
    compareAtPriceMinor: 3_890_000,
    imageUrl: "/images/v6/product-serum.png",
    badgeFa: "آبرسان عمیق",
    volumeLabel: "۳۰ میلی‌لیتر",
    skinTypes: ["خشک", "حساس", "چرب", "مختلط"],
    concerns: ["دهیدراتاسیون", "خطوط ریز کم‌آبی"],
    benefits: ["جذب چندلایه رطوبت", "بافت سبک بدون چسبندگی", "فاقد اسانس"],
    inciText:
      "Aqua, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Panthenol, Glycerin, Madecassoside",
    usageFa: "صبح و شب روی پوست کمی نم‌دار بزنید و بلافاصله با مرطوب‌کننده قفل رطوبت انجام دهید.",
    cautionsFa: "روی زخم باز استفاده نشود.",
    phLevel: "5.2 – 5.6",
    isFeatured: true,
    isNew: false,
    isColdChain: false,
  },
  {
    slug: "ethereal-night-serum",
    nameFa: "سرم شب بازسازنده درمالایت",
    nameEn: "Dermalight Night Repair Serum",
    descriptionFa:
      "سرم شب تقویت‌کننده با کمپلکس پپتید و نیاسینامید برای بازیابی لطافت و استحکام پوست در طول استراحت شبانه. (داده نمونه)",
    descriptionEn:
      "Night serum with peptides and niacinamide for skin renewal. (Sample data)",
    category: "serums",
    sku: "DMV-SRM-30N",
    titleFa: "حجم ۳۰ میلی‌لیتر",
    titleEn: "30 ml",
    priceMinor: 4_250_000,
    unitCostMinor: 2_050_000,
    imageUrl: "/images/v6/product-serum.png",
    badgeFa: "روتین شبانه",
    volumeLabel: "۳۰ میلی‌لیتر",
    skinTypes: ["نرمال", "خشک", "بالغ"],
    concerns: ["تضعیف سد پوستی", "کاهش لطافت"],
    benefits: ["نیاسینامید متعادل", "کمپلکس پپتیدی", "ترمیم شبانه"],
    inciText:
      "Aqua, Niacinamide, Palmitoyl Tripeptide-1, Acetyl Hexapeptide-8, Ceramide NP, Glycerin",
    usageFa: "شب‌ها پس از پاک‌سازی ۳ قطره روی صورت و گردن ماساژ داده شود.",
    cautionsFa: "هم‌زمان با لایه‌بردارهای قوی اسیدی در یک نوبت مصرف نشود.",
    phLevel: "5.5",
    isFeatured: false,
    isNew: true,
    isColdChain: true,
  },
  {
    slug: "ethereal-barrier-moisturizer",
    nameFa: "کرم مرطوب‌کننده بازساز سد دفاعی درمالایت",
    nameEn: "Dermalight Barrier Repair Moisturizer",
    descriptionFa:
      "کرم روزانه بازسازنده با کمپلکس سرامید ۱، ۳ و ۶، اسکوالان گیاهی و کلسترول پوست برای ترمیم سد دفاعی. (داده نمونه)",
    descriptionEn:
      "Daily cream with ceramides and squalane to support the skin barrier. (Sample data)",
    category: "moisturizers",
    sku: "DMV-MST-50",
    titleFa: "حجم ۵۰ میلی‌لیتر",
    titleEn: "50 ml",
    priceMinor: 3_150_000,
    unitCostMinor: 1_450_000,
    compareAtPriceMinor: 3_550_000,
    imageUrl: "/images/v6/product-cream.png",
    badgeFa: "فرمول کلینیکی",
    volumeLabel: "۵۰ میلی‌لیتر (جار وکیوم)",
    skinTypes: ["خشک", "حساس", "نرمال"],
    concerns: ["پوسته‌ریزی و حساسیت", "اختلال سد دفاعی"],
    benefits: ["نسبت سرامید مشابه پوست", "تغذیه ۲۴ ساعته", "تأییدشده برای پوست مستعد حساسیت"],
    inciText:
      "Aqua, Squalane, Butyrospermum Parkii Butter, Ceramide NP, Ceramide AP, Cholesterol, Panthenol",
    usageFa: "صبح و شب به عنوان آخرین مرحله رطوبت‌رسانی روی صورت و گردن استفاده شود.",
    cautionsFa: "درب محصول پس از هر بار مصرف کاملاً بسته شود.",
    phLevel: "5.3",
    isFeatured: true,
    isNew: false,
    isColdChain: false,
  },
  {
    slug: "ethereal-gel-moisturizer",
    nameFa: "ژل کرم آبرسان سبک درمالایت",
    nameEn: "Dermalight Lightweight Gel Moisturizer",
    descriptionFa:
      "ژل‌کرم آبرسان فاقد چربی مناسب پوست چرب، مختلط و مستعد جوش با عصاره چای سبز و بتائین. (داده نمونه)",
    descriptionEn:
      "Lightweight oil-free gel for oily and combination skin. (Sample data)",
    category: "moisturizers",
    sku: "DMV-MST-G50",
    titleFa: "حجم ۵۰ میلی‌لیتر",
    titleEn: "50 ml",
    priceMinor: 2_850_000,
    unitCostMinor: 1_300_000,
    imageUrl: "/images/v6/product-cream.png",
    volumeLabel: "۵۰ میلی‌لیتر",
    skinTypes: ["چرب", "مختلط"],
    concerns: ["براقیت بیش از حد", "کم‌آبی بدون بستن منافذ"],
    benefits: ["غیرکومدون‌زا", "جذب آنی با حس ابریشمی", "کنترل تعادل چربی"],
    inciText:
      "Aqua, Glycerin, Betaine, Niacinamide, Camellia Sinensis Leaf Extract, Zinc PCA",
    usageFa: "صبح و شب مقدار مناسبی روی سرم یا پوست تمیز پخش شود.",
    cautionsFa: "فقط مصرف خارجی.",
    phLevel: "5.4",
    isFeatured: false,
    isNew: false,
    isColdChain: false,
  },
  {
    slug: "ethereal-sunscreen-spf50",
    nameFa: "فلوئید ضدآفتاب SPF50 درمالایت",
    nameEn: "Dermalight Matte Fluid SPF50",
    descriptionFa:
      "ضدآفتاب مات فاقد چربی با محافظت پهن‌طیف UVA/UVB بدون رد سفیدی و سازگار با زیرساز روزانه. (داده نمونه)",
    descriptionEn:
      "Matte oil-free SPF50 sunscreen with broad-spectrum filters. (Sample data)",
    category: "sunscreens",
    sku: "DMV-SUN-50",
    titleFa: "حجم ۵۰ میلی‌لیتر",
    titleEn: "50 ml",
    priceMinor: 3_650_000,
    unitCostMinor: 1_750_000,
    compareAtPriceMinor: 3_990_000,
    imageUrl: "/images/v6/product-sunscreen.png",
    badgeFa: "محافظت روزانه",
    volumeLabel: "۵۰ میلی‌لیتر",
    skinTypes: ["چرب", "مختلط", "حساس", "نرمال"],
    concerns: ["آفتاب‌سوختگی و پیگمنتاسیون", "سنگینی ضدآفتاب روی پوست"],
    benefits: ["SPF50+ / PA++++", "بدون رد سفیدی", "بافت فلوئیدی نامرئی"],
    inciText:
      "Aqua, Methylene Bis-Benzotriazolyl Tetramethylbutylphenol, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Niacinamide, Tocopherol",
    usageFa: "۲۰ دقیقه قبل از قرار گرفتن در نور خورشید به اندازه دو بند انگشت مصرف و هر ۲ ساعت تمدید شود.",
    cautionsFa: "از تابش مستقیم آفتاب به بسته محصول خودداری کنید.",
    phLevel: "6.0",
    isFeatured: true,
    isNew: true,
    isColdChain: false,
  },
];

async function main() {
  console.log("Seeding unified ERP + CMS + SAMPLE catalog data...");

  // 1. Staff accounts
  const staffSeeds = [
    {
      username: "admin",
      email: "admin@dermalight.ir",
      displayName: "مدیر ارشد سیستم (Super Admin)",
      role: "SUPER_ADMIN",
      passwordHash: hashPassword("dermalight2026"),
    },
    {
      username: "cms-editor",
      email: "cms@dermalight.ir",
      displayName: "سردبیر علمی و محتوا (CMS Editor)",
      role: "CMS_EDITOR",
      passwordHash: hashPassword("dermalight2026"),
    },
    {
      username: "erp-ops",
      email: "ops@dermalight.ir",
      displayName: "مدیر عملیات و انبار (Ops Manager)",
      role: "OPS_MANAGER",
      passwordHash: hashPassword("dermalight2026"),
    },
  ];
  for (const s of staffSeeds) {
    await prisma.staffUser.upsert({
      where: { username: s.username },
      update: { displayName: s.displayName, role: s.role, email: s.email },
      create: s,
    });
  }

  // 2. Default Warehouse & Supplier
  const mainWarehouse = await prisma.warehouse.upsert({
    where: { code: "WH-TEH-ISO1" },
    update: {},
    create: {
      code: "WH-TEH-ISO1",
      nameFa: "انبار کلین‌روم مرکزی تهران (ISO 22716)",
      city: "تهران",
      isColdChain: true,
      isDefault: true,
      isActive: true,
    },
  });

  await prisma.supplier.upsert({
    where: { code: "SUP-LAB-01" },
    update: {},
    create: {
      code: "SUP-LAB-01",
      nameFa: "لابراتوار تخصصی درمالایت (خط تولید پپتید و سرامید)",
      contactName: "دکتر سهراب مرادی",
      phone: "02188990011",
      email: "lab@dermalight.ir",
      city: "تهران — شهرک علمی تحقیقاتی",
      leadTimeDays: 5,
      paymentTerms: "تسویه ۳۰ روزه پس از تایید کنترل کیفیت و COA",
      isActive: true,
    },
  });

  // 3. Chart of Accounts (Double-Entry Ledger)
  const glAccounts: Array<{ code: string; nameFa: string; type: "ASSET" | "LIABILITY" | "EQUITY" | "REVENUE" | "EXPENSE" }> = [
    { code: "1010", nameFa: "بانک و درگاه پرداخت آنلاین", type: "ASSET" },
    { code: "1200", nameFa: "حساب‌های دریافتنی B2B", type: "ASSET" },
    { code: "1400", nameFa: "موجودی کالا در انبار کلین‌روم", type: "ASSET" },
    { code: "2100", nameFa: "مالیات و عوارض پرداختنی", type: "LIABILITY" },
    { code: "2200", nameFa: "حساب‌های پرداختنی تامین‌کنندگان", type: "LIABILITY" },
    { code: "4000", nameFa: "درآمد فروش محصولات درمالایت", type: "REVENUE" },
    { code: "5000", nameFa: "بهای تمام‌شده کالای فروش‌رفته (COGS)", type: "EXPENSE" },
    { code: "5100", nameFa: "تخفیف‌های کمپین و مرجوعی", type: "EXPENSE" },
  ];
  for (const acc of glAccounts) {
    await prisma.glAccount.upsert({
      where: { code: acc.code },
      update: { nameFa: acc.nameFa, type: acc.type },
      create: acc,
    });
  }

  // 4. Categories + Enriched Products + Variants + InventoryItem + Released FEFO Lot
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {
        nameFa: c.nameFa,
        nameEn: c.nameEn,
        descriptionFa: c.descriptionFa,
        imageUrl: c.imageUrl,
        sortOrder: c.sortOrder,
      },
      create: c,
    });
  }

  for (const p of products) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: p.category } });
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        badgeFa: p.badgeFa,
        imageUrl: p.imageUrl,
        compareAtPriceMinor: p.compareAtPriceMinor ?? null,
        volumeLabel: p.volumeLabel,
        skinTypesJson: p.skinTypes,
        concernsJson: p.concerns,
        benefitsJson: p.benefits,
        inciText: p.inciText,
        usageFa: p.usageFa,
        cautionsFa: p.cautionsFa,
        phLevel: p.phLevel,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
      },
      create: {
        slug: p.slug,
        nameFa: p.nameFa,
        nameEn: p.nameEn,
        descriptionFa: p.descriptionFa,
        descriptionEn: p.descriptionEn,
        brand: "DERMALIGHT",
        badgeFa: p.badgeFa,
        imageUrl: p.imageUrl,
        compareAtPriceMinor: p.compareAtPriceMinor ?? null,
        volumeLabel: p.volumeLabel,
        skinTypesJson: p.skinTypes,
        concernsJson: p.concerns,
        benefitsJson: p.benefits,
        inciText: p.inciText,
        usageFa: p.usageFa,
        cautionsFa: p.cautionsFa,
        phLevel: p.phLevel,
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        status: ProductStatus.ACTIVE,
        isSample: true,
        categoryId: category.id,
      },
    });

    const variant = await prisma.productVariant.upsert({
      where: { sku: p.sku },
      update: {
        unitCostMinor: p.unitCostMinor,
        compareAtPriceMinor: p.compareAtPriceMinor ?? null,
        isColdChain: p.isColdChain,
      },
      create: {
        sku: p.sku,
        productId: product.id,
        titleFa: p.titleFa,
        titleEn: p.titleEn,
        priceMinor: p.priceMinor,
        unitCostMinor: p.unitCostMinor,
        compareAtPriceMinor: p.compareAtPriceMinor ?? null,
        isColdChain: p.isColdChain,
        currency: "IRR",
        isDefault: true,
        status: ProductStatus.ACTIVE,
      },
    });

    const inventory = await prisma.inventoryItem.upsert({
      where: { variantId: variant.id },
      update: {},
      create: { variantId: variant.id, onHand: 25, reserved: 0 },
    });

    const initial = await prisma.inventoryLedger.findFirst({
      where: { variantId: variant.id, reason: "INITIAL" },
    });
    if (!initial) {
      await prisma.inventoryLedger.create({
        data: {
          variantId: variant.id,
          deltaOnHand: inventory.onHand,
          deltaReserved: 0,
          reason: "INITIAL",
          refType: "seed",
          refId: "sample-stock",
        },
      });
    }

    const lotCode = `LOT-${p.sku}-26A`;
    await prisma.inventoryLot.upsert({
      where: { lotNumber: lotCode },
      update: {},
      create: {
        variantId: variant.id,
        warehouseId: mainWarehouse.id,
        lotNumber: lotCode,
        unitCostMinor: p.unitCostMinor,
        onHand: 25,
        reserved: 0,
        quarantined: 0,
        manufactureDate: "2026-06-15",
        expiryDate: "2028-06-15",
        status: "RELEASED",
        coaHash: `sha256:coa-${p.sku.toLowerCase()}-26a`,
        createdById: "ops-seed",
        releasedById: "qa-seed",
      },
    });
  }

  // 5. Promo Coupons (Server-authoritative matching checkout UI codes)
  const coupons = [
    { code: "DERMALIGHT10", titleFa: "کد خوش‌آمدگویی ۱۰٪ درمالایت", discountType: "PERCENT" as const, value: 10, minOrderMinor: 1_000_000, maxDiscountMinor: 1_500_000 },
    { code: "DERMAVIA10", titleFa: "تخفیف ۱۰٪ کلکسیون علمی", discountType: "PERCENT" as const, value: 10, minOrderMinor: 1_000_000, maxDiscountMinor: 1_500_000 },
    { code: "SILVER7", titleFa: "مزایای سطح نقره‌ای باشگاه (۷٪)", discountType: "PERCENT" as const, value: 7, minOrderMinor: 500_000, maxDiscountMinor: 1_200_000 },
    { code: "GOLDVIP15", titleFa: "امتیاز سطح طلایی باشگاه مشتریان (۱۵٪)", discountType: "PERCENT" as const, value: 15, minOrderMinor: 2_000_000, maxDiscountMinor: 2_500_000 },
    { code: "DIAMOND20", titleFa: "جایزه ویژه گردونه شانس درماکلاب (۲۰٪)", discountType: "PERCENT" as const, value: 20, minOrderMinor: 2_500_000, maxDiscountMinor: 3_000_000 },
  ];
  for (const c of coupons) {
    await prisma.promoCoupon.upsert({
      where: { code: c.code },
      update: { titleFa: c.titleFa, value: c.value, minOrderMinor: c.minOrderMinor, maxDiscountMinor: c.maxDiscountMinor },
      create: c,
    });
  }

  // 6. CMS SiteBlocks (Live editable Site Content & DTCG Theme)
  const siteBlocks = [
    {
      key: "site.announcement",
      titleFa: "نوار اطلاع‌رسانی سراسری بالای سایت",
      group: "storefront",
      isPublished: true,
      dataJson: {
        active: true,
        tone: "clinical",
        badgeFa: "ISO 22716",
        textFa: "ارسال رایگان برای سفارش‌های بالای ۴٬۵۰۰٬۰۰۰ ریال — تمام فرمولاسیون‌ها در کلین‌روم کنترل‌شده تولید می‌شوند.",
        ctaLabelFa: "مشاهده کاتالوگ",
        ctaHref: "/products",
      },
    },
    {
      key: "home.hero",
      titleFa: "بخش هیرو صفحه اصلی",
      group: "homepage",
      isPublished: true,
      dataJson: {
        eyebrowFa: "لابراتوار پوست درمالایت • ISO 22716",
        headlineFa: "علم ملایم پوست؛ بازسازی سد دفاعی با شفافیت کامل ترکیبات",
        subheadlineFa:
          "مجموعه‌ای از فرمولاسیون‌های هدفمند با هیالورونیک اسید سه‌وزنی، سرامید مشابه پوست و مشتق پایدار ویتامین C؛ همگی همراه با گواهی اصالت بچ.",
        primaryCtaFa: "مشاهده کلکسیون علمی",
        primaryCtaHref: "/products",
        secondaryCtaFa: "روتین اختصاصی پوست من",
        secondaryCtaHref: "/p/skincare-guide",
        // Same value as FREE_SHIPPING_THRESHOLD_MINOR in packages/contracts/src/commerce-rules.ts.
        freeShippingThresholdMinor: 25_000_000,
      },
    },
    {
      key: "home.trust",
      titleFa: "ستون‌های اعتماد کلینیکی صفحه اصلی",
      group: "homepage",
      isPublished: true,
      dataJson: {
        pillars: [
          { title: "فهرست کامل INCI", detail: "اعلام شفاف تمام ترکیبات فعال و حلال‌ها پیش از خرید" },
          { title: "رهگیری بچ و سری ساخت (FEFO)", detail: "کنترل دوامضایی کلین‌روم و خروج بر اساس نزدیک‌ترین انقضا" },
          { title: "فرمولاسیون فاقد محرک‌های رایج", detail: "تنظیم‌شده با pH فیزیولوژیک پوست حساس و مستعد التهاب" },
        ],
      },
    },
    {
      key: "about.story",
      titleFa: "محتوای صفحه درباره لابراتوار درمالایت",
      group: "pages",
      isPublished: true,
      dataJson: {
        heroTitleFa: "علمی آرام، شفاف و قابل ردیابی برای سد دفاعی پوست",
        heroLeadFa:
          "درمالایت با تکیه بر استانداردهای کلین‌روم ISO 22716 و کنترل کیفی دوامضایی روی تک‌تک سری‌های ساخت، محصولات مراقبت از پوست روزانه را بدون ادعاهای اغراق‌آمیز ارائه می‌کند.",
        labCityFa: "تهران — واحد فرمولاسیون و کنترل کیفیت درمالایت",
      },
    },
    {
      key: "contact.info",
      titleFa: "اطلاعات تماس و پشتیبانی",
      group: "pages",
      isPublished: true,
      dataJson: {
        phone: "021-88990022",
        email: "care@dermalight.ir",
        hoursFa: "شنبه تا چهارشنبه ۹:۰۰ تا ۱۸:۰۰ | پنج‌شنبه ۹:۰۰ تا ۱۳:۳۰",
        addressFa: "تهران، بلوار کشاورز، مجتمع فناوری سلامت درمالایت، واحد کلینیک پشتیبانی",
      },
    },
    {
      key: "site.theme",
      titleFa: "استودیو تم و توکن‌های DTCG زنده",
      group: "design",
      isPublished: true,
      dataJson: {
        presetName: "Warm Clinical Luxury (پیش‌فرض درمالایت)",
        canvasBg: "#F7F0E9",
        surfaceBg: "#EFE5DE",
        inkColor: "#492E22",
        plumAction: "#7A4B60",
        plumHover: "#653C4F",
        goldAccent: "#C5A059",
        radiusScale: "20px",
      },
    },
  ];

  for (const b of siteBlocks) {
    await prisma.siteBlock.upsert({
      where: { key: b.key },
      update: { titleFa: b.titleFa, group: b.group },
      create: b,
    });
  }

  // 7. CMS Navigation Menus & FAQs
  const menuCount = await prisma.siteMenuItem.count();
  if (menuCount === 0) {
    await prisma.siteMenuItem.createMany({
      data: [
        { location: "HEADER", labelFa: "محصولات", href: "/products", sortOrder: 1, isActive: true },
        { location: "HEADER", labelFa: "مجله علمی", href: "/magazine", sortOrder: 2, isActive: true },
        { location: "HEADER", labelFa: "راهنمای روتین", href: "/p/skincare-guide", badgeFa: "جدید", sortOrder: 3, isActive: true },
        { location: "HEADER", labelFa: "باشگاه مشتریان", href: "/loyalty", sortOrder: 4, isActive: true },
        { location: "HEADER", labelFa: "مقایسه", href: "/compare", sortOrder: 5, isActive: true },
        { location: "HEADER", labelFa: "درباره ما", href: "/about", sortOrder: 6, isActive: true },
        { location: "HEADER", labelFa: "تماس و مشاوره", href: "/contact", sortOrder: 7, isActive: true },
        { location: "FOOTER_SHOP", labelFa: "کاتالوگ کامل", href: "/products", sortOrder: 1, isActive: true },
        { location: "FOOTER_SHOP", labelFa: "مقایسه فرمولاسیون", href: "/compare", sortOrder: 2, isActive: true },
        { location: "FOOTER_SHOP", labelFa: "باشگاه مشتریان", href: "/loyalty", sortOrder: 3, isActive: true },
        { location: "FOOTER_COMPANY", labelFa: "درباره کلین‌روم", href: "/about", sortOrder: 1, isActive: true },
        { location: "FOOTER_COMPANY", labelFa: "مجله تخصصی پوست", href: "/magazine", sortOrder: 2, isActive: true },
        { location: "FOOTER_COMPANY", labelFa: "پرتال همکاری B2B", href: "/b2b/portal", sortOrder: 3, isActive: true },
        { location: "FOOTER_PANEL", labelFa: "پنل کاربری و سفارش‌ها", href: "/account", sortOrder: 1, isActive: true },
        { location: "FOOTER_PANEL", labelFa: "پنل مدیریت ERP", href: "/admin", sortOrder: 2, isActive: true },
        { location: "FOOTER_PANEL", labelFa: "استودیو محتوا و CMS", href: "/admin/cms", sortOrder: 3, isActive: true },
      ],
    });
  }

  const faqCount = await prisma.faqItem.count();
  if (faqCount === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          category: "HOME",
          questionFa: "آیا تمام ترکیبات INCI محصولات درمالایت پیش از خرید قابل بررسی است؟",
          answerFa: "بله؛ فهرست کامل ترکیبات فعال و پایه هر محصول مستقیماً از پنل PIM و حاکمیت علمی در صفحه محصول نمایش داده می‌شود.",
          sortOrder: 1,
        },
        {
          category: "SUPPORT",
          questionFa: "نحوه رهگیری بچ ساخت و بازگشت کالای پلمب چگونه است؟",
          answerFa: "هر سفارش با شماره سری ساخت (Lot FEFO) ثبت می‌شود و در صورت نیاز می‌توانید از بخش پیگیری سفارش یا پنل پشتیبانی درخواست RMA ثبت کنید.",
          sortOrder: 2,
        },
        {
          category: "LOYALTY",
          questionFa: "امتیاز باشگاه مشتریان درماکلاب چگونه محاسبه و به تخفیف تبدیل می‌شود؟",
          answerFa: "پس از قطعی‌شدن پرداخت هر سفارش در سیستم مالی، به‌ازای هر ۱۰٬۰۰۰ ریال ۱ امتیاز در حساب شما ثبت می‌شود که قابل تبدیل به کد تخفیف واقعی است.",
          sortOrder: 3,
        },
      ],
    });
  }

  // 8. CMS Articles (Replacing browser localStorage as true DB authority)
  const initialArticles = [
    {
      slug: "skin-barrier-basics",
      titleFa: "بازسازی سد دفاعی پوست: نقش سرامید، کلسترول و pH متعادل",
      titleEn: "Skin Barrier Architecture",
      excerptFa: "چگونه نسبت فیزیولوژیک لیپیدهای پوستی از تبخیر آب اپیدرمی جلوگیری می‌کند و انتخاب شوینده مناسب چطور سد لیپیدی را حفظ می‌کند.",
      bodyMd:
        "سد دفاعی پوست (Stratum Corneum) مانند دیواری آجری از سلول‌های شاخی و ملات لیپیدی میان‌سلولی عمل می‌کند.\n\n## چرا pH متعادل شوینده حیاتی است؟\nاستفاده از شوینده‌های قلیایی باعث تورم پروتئین‌های سطحی و شست‌وشوی لیپیدهای محافظ می‌شود. انتخاب فوم شست‌وشوی ملایم درمالایت با pH حدود ۵.۵ کمک می‌کند رطوبت پایه حفظ شود.\n\n## نسبت طلایی سرامید و اسکوالان\nپس از شست‌وشو، استفاده از مرطوب‌کننده‌های حاوی سرامیدهای هم‌ساخت پوست به همراه سرم هیالورونیک اسید، التهاب روزانه و پوسته‌ریزی را کاهش می‌دهد.",
      category: "سد دفاعی پوست",
      tagsJson: ["سرامید", "سد دفاعی", "pH متعادل"],
      readTimeMin: 5,
      authorName: "دکتر مریم کیانی — تحریریه علمی",
      relatedSkusJson: ["DMV-MST-50", "DMV-CLN-150", "DMV-SRM-30H"],
      status: "PUBLISHED" as const,
      focusKeyword: "سد دفاعی پوست",
      seoScore: 86,
      isFeatured: true,
      publishedAt: new Date("2026-10-12T09:00:00Z"),
    },
    {
      slug: "hyaluronic-hydration-layering",
      titleFa: "لایه‌بندی اصولی سرم هیالورونیک اسید در اقلیم خشک",
      titleEn: "Hydration Layering Guide",
      excerptFa: "چرا زدن سرم آبرسان روی پوست کاملاً خشک نتیجه معکوس دارد و چگونه با قفل رطوبت، آبرسانی ۲۴ ساعته بسازیم.",
      bodyMd:
        "هیالورونیک اسید یک هومکتانت قدرتمند است که مولکول‌های آب را به سمت خود جذب می‌کند.\n\n## قانون طلایی پوست نم‌دار\nهمیشه سرم هیالورونیک اسید را بلافاصله بعد از پاک‌سازی روی پوست کمی نم‌دار بزنید و ظرف ۶۰ ثانیه روی آن مرطوب‌کننده سد دفاعی بزنید تا رطوبت حبس شود.",
      category: "آبرسانی علمی",
      tagsJson: ["هیالورونیک اسید", "آبرسانی", "روتین"],
      readTimeMin: 4,
      authorName: "تحریریه کلینیکی درمالایت",
      relatedSkusJson: ["DMV-SRM-30H", "DMV-MST-G50"],
      status: "PUBLISHED" as const,
      focusKeyword: "هیالورونیک اسید",
      seoScore: 82,
      isFeatured: false,
      publishedAt: new Date("2026-10-18T09:00:00Z"),
    },
    {
      slug: "vitamin-c-sunscreen-synergy",
      titleFa: "هم‌افزایی آنتی‌اکسیدان ویتامین C و ضدآفتاب در برابر رادیکال آزاد",
      titleEn: "Vitamin C and SPF Synergy",
      excerptFa: "چرا ترکیب سرم مشتق پایدار ویتامین C پیش از ضدآفتاب SPF50 بهترین سپر صبحگاهی برای جلوگیری از لک و کدری است.",
      bodyMd:
        "هیچ ضدآفتابی ۱۰۰ درصد پرتوهای UV و رادیکال‌های آزاد شهری را مسدود نمی‌کند؛ اینجاست که سرم آنتی‌اکسیدان صبحگاهی نقش مکمل ایفا می‌کند.\n\n## مشتق اتیل اسکوربیک اسید\nاستفاده از فرم‌های پایدار ویتامین C باعث می‌شود پیش از اکسیدشدن در شیشه، بیشترین اثربخشی روی روشن‌شدن تدریجی لک‌های سطحی حفظ شود.",
      category: "مراقبت صبحگاهی",
      tagsJson: ["ویتامین C", "ضدآفتاب", "آنتی‌اکسیدان"],
      readTimeMin: 6,
      authorName: "دکتر آرش نویدی — داروساز فرمولاسیون",
      relatedSkusJson: ["DMV-SRM-30C", "DMV-SUN-50"],
      status: "PUBLISHED" as const,
      focusKeyword: "ویتامین C",
      seoScore: 88,
      isFeatured: true,
      publishedAt: new Date("2026-10-25T09:00:00Z"),
    },
  ];
  for (const a of initialArticles) {
    await prisma.cmsArticle.upsert({
      where: { slug: a.slug },
      update: {},
      create: a,
    });
  }

  // 9. Clinical Claims (DB-backed replacing localStorage claims)
  const claimCount = await prisma.clinicalClaim.count();
  if (claimCount === 0) {
    await prisma.clinicalClaim.createMany({
      data: [
        {
          productSku: "DMV-SRM-30H",
          batchCode: "LOT-DMV-SRM-30H-26A",
          claimStatementFa: "تامین رطوبت ۲۴ ساعته لایه‌های سطحی با هیالورونیک اسید چندوزنی بدون مسدودسازی منافذ",
          evidenceRef: "COA-2026-HYA-01 / ISO 22716",
          status: "PUBLISHED",
          expiresAt: new Date("2027-06-15T00:00:00Z"),
          publishedAt: new Date(),
        },
        {
          productSku: "DMV-MST-50",
          batchCode: "LOT-DMV-MST-50-26A",
          claimStatementFa: "کاهش اتلاف آب ترانس‌اپیدرمی (TEWL) و بازسازی سد دفاعی با سرامید و اسکوالان",
          evidenceRef: "LAB-BAR-2026-04 / تست پچ ۴۸ ساعته",
          status: "PUBLISHED",
          expiresAt: new Date("2027-09-01T00:00:00Z"),
          publishedAt: new Date(),
        },
        {
          productSku: "DMV-SUN-50",
          batchCode: "LOT-DMV-SUN-50-26A",
          claimStatementFa: "محافظت پهن‌طیف UVA/UVB با شاخص SPF50+ و بافت فلوئیدی نامرئی",
          evidenceRef: "ISO-24444-SPF50-2026",
          status: "APPROVED",
          expiresAt: new Date("2027-11-01T00:00:00Z"),
        },
      ],
    });
  }

  // 10. CMS Landing Pages (Block Page Builder examples rendered at /p/[slug])
  await prisma.cmsPage.upsert({
    where: { slug: "skincare-guide" },
    update: {},
    create: {
      slug: "skincare-guide",
      titleFa: "راهنمای علمی طراحی روتین صبح و شب درمالایت",
      titleEn: "Clinical Skincare Routine Guide",
      summaryFa: "الگوی استاندارد ترکیب پاک‌کننده، سرم‌های هدفمند، ترمیم سد دفاعی و محافظت در برابر نور آفتاب.",
      status: "PUBLISHED",
      focusKeyword: "روتین مراقبت از پوست",
      seoScore: 84,
      publishedAt: new Date(),
      sectionsJson: [
        {
          id: "sec-hero-1",
          type: "hero_banner",
          badgeFa: "روتین کلینیکی ۴ مرحله‌ای",
          titleFa: "معماری صحیح مراقبت روزانه و شبانه پوست",
          subtitleFa: "هر فرمولاسیون درمالایت طوری طراحی شده که بدون تداخل فعال‌ها، مرحله قبلی را تکمیل کند.",
          ctaLabelFa: "مشاهده کاتالوگ محصولات",
          ctaHref: "/products",
        },
        {
          id: "sec-grid-2",
          type: "feature_grid",
          titleFa: "۴ گام اصلی در کلینیک درمالایت",
          items: [
            { badge: "گام ۱", title: "پاک‌سازی ملایم pH 5.5", description: "شست‌وشوی غیرقلیایی بدون آسیب به لیپیدهای طبیعی پوست" },
            { badge: "گام ۲", title: "درمان هدفمند با سرم", description: "صبح: ویتامین C پایدار | شب: هیالورونیک یا پپتید" },
            { badge: "گام ۳", title: "قفل رطوبت با سرامید", description: "کرم بازسازنده سد دفاعی برای جلوگیری از تبخیر آب" },
            { badge: "گام ۴", title: "محافظت پهن‌طیف SPF50", description: "تمدید منظم در روز برای حفظ اثر تمام مراحل قبلی" },
          ],
        },
        {
          id: "sec-prod-3",
          type: "product_showcase",
          titleFa: "محصولات پیشنهادی این پروتکل",
          skus: ["DMV-CLN-150", "DMV-SRM-30H", "DMV-MST-50", "DMV-SUN-50"],
        },
      ],
    },
  });

  console.log("Unified seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
