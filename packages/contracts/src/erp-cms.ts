import { z } from "zod";

/**
 * Unified CMS & ERP Contracts (brand-commerce ↔ itrip-platform ↔ aroux30-site).
 * All wire payloads validated strictly with Zod. Money values stay integer minor units (IRR).
 */

export const StaffRoleSchema = z.enum([
  "SUPER_ADMIN",
  "OPS_MANAGER",
  "CMS_EDITOR",
  "QA_REVIEWER",
  "FINANCE_MANAGER",
  "SUPPORT_AGENT",
]);
export type StaffRole = z.infer<typeof StaffRoleSchema>;

export const StaffLoginSchema = z.object({
  username: z.string().min(2).max(80),
  password: z.string().min(4).max(120),
});
export type StaffLogin = z.infer<typeof StaffLoginSchema>;

export const StaffActorSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string(),
  role: StaffRoleSchema,
  authMode: z.enum(["staff_session", "admin_key"]),
});
export type StaffActor = z.infer<typeof StaffActorSchema>;

export const EditorialStatusSchema = z.enum(["DRAFT", "IN_REVIEW", "SCHEDULED", "PUBLISHED", "ARCHIVED"]);
export type EditorialStatus = z.infer<typeof EditorialStatusSchema>;

export const ClaimStatusSchema = z.enum([
  "DRAFT",
  "UNDER_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "EXPIRED",
  "RECALLED",
]);
export type ClaimStatus = z.infer<typeof ClaimStatusSchema>;

export const MenuLocationSchema = z.enum(["HEADER", "FOOTER_SHOP", "FOOTER_COMPANY", "FOOTER_PANEL"]);
export type MenuLocation = z.infer<typeof MenuLocationSchema>;

export const CmsSectionTypeSchema = z.enum([
  "hero_banner",
  "feature_grid",
  "rich_text",
  "clinical_evidence",
  "product_showcase",
  "faq_accordion",
  "cta_banner",
]);
export type CmsSectionType = z.infer<typeof CmsSectionTypeSchema>;

export const CmsPageSectionSchema = z.object({
  id: z.string().min(1),
  type: CmsSectionTypeSchema,
  titleFa: z.string().default(""),
  subtitleFa: z.string().optional(),
  bodyFa: z.string().optional(),
  badgeFa: z.string().optional(),
  ctaLabelFa: z.string().optional(),
  ctaHref: z.string().optional(),
  skus: z.array(z.string()).optional(),
  items: z
    .array(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        badge: z.string().optional(),
      }),
    )
    .optional(),
});
export type CmsPageSection = z.infer<typeof CmsPageSectionSchema>;

export const UpsertSiteBlockSchema = z.object({
  key: z.string().min(2).max(80),
  titleFa: z.string().min(1).max(120),
  group: z.string().min(1).max(40).default("storefront"),
  dataJson: z.record(z.unknown()),
  isPublished: z.boolean().default(true),
});
export type UpsertSiteBlock = z.infer<typeof UpsertSiteBlockSchema>;

export const UpsertCmsPageSchema = z.object({
  slug: z.string().min(2).max(120),
  titleFa: z.string().min(2).max(180),
  titleEn: z.string().max(180).optional(),
  summaryFa: z.string().max(400).optional(),
  status: EditorialStatusSchema.default("DRAFT"),
  sectionsJson: z.array(CmsPageSectionSchema).default([]),
  seoJson: z.record(z.unknown()).optional(),
  focusKeyword: z.string().max(100).optional(),
  scheduledAt: z.string().optional(),
  note: z.string().max(240).optional(),
});
export type UpsertCmsPage = z.infer<typeof UpsertCmsPageSchema>;

export const UpsertCmsArticleSchema = z.object({
  slug: z.string().min(2).max(140),
  titleFa: z.string().min(3).max(200),
  titleEn: z.string().max(200).optional(),
  excerptFa: z.string().min(5).max(500),
  bodyMd: z.string().min(10).max(50_000),
  category: z.string().min(2).max(60).default("علم پوست"),
  tagsJson: z.array(z.string()).default([]),
  coverImageUrl: z.string().max(400).optional(),
  readTimeMin: z.coerce.number().int().min(1).max(60).default(4),
  authorName: z.string().min(2).max(100).default("تحریریه علمی درمالایت"),
  relatedSkusJson: z.array(z.string()).default([]),
  status: EditorialStatusSchema.default("DRAFT"),
  focusKeyword: z.string().max(100).optional(),
  metaTitle: z.string().max(160).optional(),
  metaDescription: z.string().max(320).optional(),
  isFeatured: z.boolean().default(false),
  scheduledAt: z.string().optional(),
  note: z.string().max(240).optional(),
});
export type UpsertCmsArticle = z.infer<typeof UpsertCmsArticleSchema>;

export const UpsertClaimSchema = z.object({
  productId: z.string().optional(),
  productSku: z.string().max(60).optional(),
  batchCode: z.string().min(2).max(60),
  claimStatementFa: z.string().min(5).max(500),
  claimStatementEn: z.string().max(500).optional(),
  evidenceRef: z.string().min(2).max(180),
  status: ClaimStatusSchema.default("DRAFT"),
  reviewerNote: z.string().max(400).optional(),
  expiresAt: z.string().optional(),
});
export type UpsertClaim = z.infer<typeof UpsertClaimSchema>;

export const UpsertMenuItemSchema = z.object({
  location: MenuLocationSchema,
  labelFa: z.string().min(1).max(80),
  href: z.string().min(1).max(240),
  badgeFa: z.string().max(40).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
  openInNewTab: z.boolean().default(false),
});
export type UpsertMenuItem = z.infer<typeof UpsertMenuItemSchema>;

export const UpsertFaqItemSchema = z.object({
  category: z.string().min(2).max(40).default("SUPPORT"),
  questionFa: z.string().min(3).max(300),
  answerFa: z.string().min(3).max(2000),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});
export type UpsertFaqItem = z.infer<typeof UpsertFaqItemSchema>;

export const CreateCategorySchema = z.object({
  slug: z.string().min(2).max(80),
  nameFa: z.string().min(2).max(100),
  nameEn: z.string().min(2).max(100),
  descriptionFa: z.string().max(400).optional(),
  imageUrl: z.string().max(300).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});
export type CreateCategory = z.infer<typeof CreateCategorySchema>;

export const CreateProductAdminSchema = z.object({
  slug: z.string().min(2).max(120),
  nameFa: z.string().min(2).max(160),
  nameEn: z.string().min(2).max(160),
  descriptionFa: z.string().max(2000).optional(),
  descriptionEn: z.string().max(2000).optional(),
  brand: z.string().max(80).default("DERMALIGHT"),
  badgeFa: z.string().max(60).optional(),
  imageUrl: z.string().max(400).optional(),
  compareAtPriceMinor: z.coerce.number().int().nonnegative().optional(),
  volumeLabel: z.string().max(80).optional(),
  skinTypesJson: z.array(z.string()).default([]),
  concernsJson: z.array(z.string()).default([]),
  benefitsJson: z.array(z.string()).default([]),
  inciText: z.string().max(2000).optional(),
  usageFa: z.string().max(1000).optional(),
  cautionsFa: z.string().max(1000).optional(),
  phLevel: z.string().max(40).optional(),
  originCountry: z.string().max(120).optional(),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isSample: z.boolean().default(false),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"),
  categorySlug: z.string().optional(),
  defaultVariant: z
    .object({
      sku: z.string().min(2).max(60),
      titleFa: z.string().min(1).max(100).default("نسخه استاندارد"),
      titleEn: z.string().min(1).max(100).default("Standard"),
      priceMinor: z.coerce.number().int().nonnegative(),
      unitCostMinor: z.coerce.number().int().nonnegative().default(0),
      initialStock: z.coerce.number().int().nonnegative().default(0),
      isColdChain: z.boolean().default(false),
    })
    .optional(),
});
export type CreateProductAdmin = z.infer<typeof CreateProductAdminSchema>;

export const ReceiveInventoryLotSchema = z.object({
  variantId: z.string().min(1),
  warehouseId: z.string().min(1),
  lotNumber: z.string().min(2).max(60),
  quantity: z.coerce.number().int().positive().max(1_000_000),
  unitCostMinor: z.coerce.number().int().nonnegative().default(0),
  manufactureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  coaHash: z.string().max(128).optional(),
  autoRelease: z.boolean().default(false),
});
export type ReceiveInventoryLot = z.infer<typeof ReceiveInventoryLotSchema>;

export const CreateSupplierSchema = z.object({
  code: z.string().min(2).max(40),
  nameFa: z.string().min(2).max(120),
  contactName: z.string().min(2).max(80),
  phone: z.string().min(5).max(30),
  email: z.string().email().optional(),
  city: z.string().max(60).optional(),
  leadTimeDays: z.coerce.number().int().min(1).max(180).default(7),
  paymentTerms: z.string().max(120).optional(),
});
export type CreateSupplier = z.infer<typeof CreateSupplierSchema>;

export const CreatePurchaseOrderSchema = z.object({
  supplierId: z.string().min(1),
  warehouseId: z.string().min(1),
  note: z.string().max(400).optional(),
  lines: z
    .array(
      z.object({
        variantId: z.string().min(1),
        orderedQty: z.coerce.number().int().positive(),
        unitCostMinor: z.coerce.number().int().nonnegative(),
      }),
    )
    .min(1),
});
export type CreatePurchaseOrder = z.infer<typeof CreatePurchaseOrderSchema>;

export const ReceivePurchaseOrderSchema = z.object({
  invoiceRef: z.string().max(80).optional(),
  invoiceSubtotalMinor: z.coerce.number().int().nonnegative().optional(),
  manufactureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().max(400).optional(),
});
export type ReceivePurchaseOrder = z.infer<typeof ReceivePurchaseOrderSchema>;

export const CreateReturnRequestSchema = z.object({
  orderId: z.string().min(1),
  customerPhone: z.string().min(5).max(30),
  reasonFa: z.string().min(4).max(500),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        sku: z.string().min(1),
        quantity: z.coerce.number().int().positive(),
        condition: z.enum(["UNOPENED", "OPENED", "DAMAGED"]).default("UNOPENED"),
      }),
    )
    .min(1),
});
export type CreateReturnRequest = z.infer<typeof CreateReturnRequestSchema>;

export const UpsertPromoCouponSchema = z.object({
  code: z.string().min(3).max(40),
  titleFa: z.string().min(2).max(120),
  discountType: z.enum(["PERCENT", "FIXED_MINOR"]).default("PERCENT"),
  value: z.coerce.number().int().positive(),
  minOrderMinor: z.coerce.number().int().nonnegative().default(0),
  maxDiscountMinor: z.coerce.number().int().nonnegative().nullable().optional(),
  maxUses: z.coerce.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().nullable().optional(),
  issuerPhone: z.string().max(30).nullable().optional(),
  assignedPhone: z.string().max(30).nullable().optional(),
  productIdsJson: z.array(z.string()).nullable().optional(),
  referrerBonusPoints: z.coerce.number().int().nonnegative().default(0),
});
export type UpsertPromoCoupon = z.infer<typeof UpsertPromoCouponSchema>;

export const ValidateCouponRequestSchema = z.object({
  code: z.string().min(2).max(40),
  subtotalMinor: z.coerce.number().int().nonnegative(),
  phone: z.string().max(30).optional(),
  cartItems: z
    .array(
      z.object({
        productId: z.string(),
        lineTotalMinor: z.coerce.number().int().nonnegative(),
      }),
    )
    .optional(),
});
export type ValidateCouponRequest = z.infer<typeof ValidateCouponRequestSchema>;

export const UpsertCustomerProfileSchema = z.object({
  fullName: z.string().max(100).optional(),
  email: z.string().max(120).optional(),
  skinType: z.string().max(60).optional(),
  concernsJson: z.array(z.string()).optional(),
  allergies: z.string().max(400).optional(),
  addressesJson: z.array(z.record(z.unknown())).optional(),
  wishlistSlugsJson: z.array(z.string()).optional(),
  consentMarketing: z.boolean().optional(),
});
export type UpsertCustomerProfile = z.infer<typeof UpsertCustomerProfileSchema>;

export const CreateManualJournalSchema = z.object({
  description: z.string().min(3).max(240),
  refType: z.string().min(2).max(40).default("MANUAL"),
  refId: z.string().min(1).max(80).default("manual"),
  lines: z
    .array(
      z.object({
        accountCode: z.string().min(2).max(20),
        debitMinor: z.coerce.number().int().nonnegative(),
        creditMinor: z.coerce.number().int().nonnegative(),
        memo: z.string().max(160).optional(),
      }),
    )
    .min(2),
});
export type CreateManualJournal = z.infer<typeof CreateManualJournalSchema>;

export const UpdateCategorySchema = CreateCategorySchema.partial();
export type UpdateCategory = z.infer<typeof UpdateCategorySchema>;

export const CreateVariantSchema = z.object({
  sku: z.string().min(2).max(60),
  titleFa: z.string().min(1).max(100),
  titleEn: z.string().min(1).max(100).default("Variant"),
  priceMinor: z.coerce.number().int().nonnegative(),
  unitCostMinor: z.coerce.number().int().nonnegative().default(0),
  initialStock: z.coerce.number().int().nonnegative().default(0),
  isColdChain: z.boolean().default(false),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("ACTIVE"),
});
export type CreateVariant = z.infer<typeof CreateVariantSchema>;

export const UpdateVariantSchema = z.object({
  sku: z.string().min(2).max(60).optional(),
  titleFa: z.string().min(1).max(100).optional(),
  titleEn: z.string().min(1).max(100).optional(),
  priceMinor: z.coerce.number().int().nonnegative().optional(),
  unitCostMinor: z.coerce.number().int().nonnegative().optional(),
  compareAtPriceMinor: z.coerce.number().int().nonnegative().nullable().optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  isColdChain: z.boolean().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
});
export type UpdateVariant = z.infer<typeof UpdateVariantSchema>;

export const UpdateProductAdminSchema = z.object({
  slug: z.string().min(2).max(120).optional(),
  categorySlug: z.string().nullable().optional(),
  nameFa: z.string().min(2).max(160).optional(),
  nameEn: z.string().min(2).max(160).optional(),
  descriptionFa: z.string().max(2000).nullable().optional(),
  descriptionEn: z.string().max(2000).nullable().optional(),
  brand: z.string().max(80).nullable().optional(),
  badgeFa: z.string().max(60).nullable().optional(),
  imageUrl: z.string().max(2000).nullable().optional(),
  compareAtPriceMinor: z.coerce.number().int().nonnegative().nullable().optional(),
  volumeLabel: z.string().max(80).nullable().optional(),
  skinTypesJson: z.array(z.string()).optional(),
  concernsJson: z.array(z.string()).optional(),
  benefitsJson: z.array(z.string()).optional(),
  inciText: z.string().max(2000).nullable().optional(),
  usageFa: z.string().max(1000).nullable().optional(),
  cautionsFa: z.string().max(1000).nullable().optional(),
  phLevel: z.string().max(40).nullable().optional(),
  originCountry: z.string().max(120).nullable().optional(),
  isFeatured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  isSample: z.boolean().optional(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).optional(),
  categoryId: z.string().nullable().optional(),
});
export type UpdateProductAdmin = z.infer<typeof UpdateProductAdminSchema>;

export const CreateWarehouseSchema = z.object({
  code: z.string().min(2).max(40),
  nameFa: z.string().min(2).max(120),
  city: z.string().max(60).default("تهران"),
  isColdChain: z.boolean().default(false),
  isDefault: z.boolean().default(false),
});
export type CreateWarehouse = z.infer<typeof CreateWarehouseSchema>;

export const UpdateWarehouseSchema = CreateWarehouseSchema.partial();
export type UpdateWarehouse = z.infer<typeof UpdateWarehouseSchema>;

export const UpdateSupplierSchema = CreateSupplierSchema.partial();
export type UpdateSupplier = z.infer<typeof UpdateSupplierSchema>;

export const UpsertSpecialistSchema = z.object({
  slug: z.string().min(2).max(80),
  fullName: z.string().min(2).max(120),
  titleFa: z.string().min(2).max(120),
  specialty: z.string().min(2).max(160).default("مشاوره پوست و روتین کلینیکال"),
  bioFa: z.string().max(1000).optional(),
  phone: z.string().max(30).optional(),
  email: z.string().max(120).optional(),
  avatarUrl: z.string().max(400).optional(),
  isActive: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
});
export type UpsertSpecialist = z.infer<typeof UpsertSpecialistSchema>;

export const AssignOrderSpecialistSchema = z.object({
  specialistId: z.string().min(1).nullable(),
  specialistNote: z.string().max(500).optional(),
});
export type AssignOrderSpecialist = z.infer<typeof AssignOrderSpecialistSchema>;

export const UpsertLoyaltyRewardSchema = z.object({
  slug: z.string().min(2).max(80),
  titleFa: z.string().min(2).max(160),
  descriptionFa: z.string().max(500).optional(),
  pointsCost: z.coerce.number().int().positive(),
  rewardType: z.enum(["COUPON_PERCENT", "COUPON_FIXED", "PRODUCT_GIFT", "CONSULTATION"]).default("COUPON_PERCENT"),
  discountValue: z.coerce.number().int().positive().default(10),
  minOrderMinor: z.coerce.number().int().nonnegative().default(500_000),
  maxDiscountMinor: z.coerce.number().int().nonnegative().optional(),
  isActive: z.boolean().default(true),
});
export type UpsertLoyaltyReward = z.infer<typeof UpsertLoyaltyRewardSchema>;

export const RedeemLoyaltySchema = z.object({
  rewardId: z.string().optional(),
  pointsToRedeem: z.coerce.number().int().positive().optional(),
});
export type RedeemLoyalty = z.infer<typeof RedeemLoyaltySchema>;

export const ClaimReferralSchema = z.object({
  phone: z.string().min(5).max(30),
  referralCode: z.string().min(3).max(40),
});
export type ClaimReferral = z.infer<typeof ClaimReferralSchema>;

export const AdjustCustomerLoyaltySchema = z.object({
  deltaPoints: z.coerce.number().int(),
  reason: z.string().min(2).max(120),
  note: z.string().max(300).optional(),
});
export type AdjustCustomerLoyalty = z.infer<typeof AdjustCustomerLoyaltySchema>;

export const ReviewReceiptSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().max(400).optional(),
});
export type ReviewReceipt = z.infer<typeof ReviewReceiptSchema>;

export const ShipOrderSchema = z.object({
  carrierName: z.string().min(2).max(80),
  trackingCode: z.string().min(2).max(80),
  invoiceNo: z.string().max(80).optional(),
});
export type ShipOrder = z.infer<typeof ShipOrderSchema>;

export const ResolveReturnSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "REFUNDED"]),
  refundMinor: z.coerce.number().int().nonnegative().default(0),
  resolutionNote: z.string().max(500).optional(),
});
export type ResolveReturn = z.infer<typeof ResolveReturnSchema>;

export const RecallLotSchema = z.object({
  reason: z.string().min(2).max(400),
});
export type RecallLot = z.infer<typeof RecallLotSchema>;

export const UpsertCustomerAdminSchema = z.object({
  phone: z.string().min(5).max(30),
  fullName: z.string().max(100).optional(),
  email: z.string().max(120).optional(),
  skinType: z.string().max(60).optional(),
  allergies: z.string().max(400).optional(),
  consentMarketing: z.boolean().default(true),
  referralCode: z.string().max(40).optional(),
});
export type UpsertCustomerAdmin = z.infer<typeof UpsertCustomerAdminSchema>;
