import { Product, ProductStatus } from '@bc/contracts';

export interface ProductVariantRow {
  id: string;
  sku: string;
  titleFa: string;
  titleEn: string;
  priceMinor: number;
  unitCostMinor?: number;
  compareAtPriceMinor?: number | null;
  isColdChain?: boolean;
  currency: string;
  isDefault: boolean;
  status: ProductStatus;
  inventory: { onHand: number; reserved: number } | null;
}

export interface ProductRowWithRelations {
  id: string;
  slug: string;
  nameFa: string;
  nameEn: string;
  descriptionFa: string | null;
  descriptionEn: string | null;
  status: ProductStatus;
  isSample: boolean;
  brand?: string;
  badgeFa?: string | null;
  imageUrl?: string | null;
  compareAtPriceMinor?: number | null;
  volumeLabel?: string | null;
  skinTypesJson?: unknown;
  concernsJson?: unknown;
  benefitsJson?: unknown;
  inciText?: string | null;
  usageFa?: string | null;
  cautionsFa?: string | null;
  phLevel?: string | null;
  originCountry?: string | null;
  isFeatured?: boolean;
  isNew?: boolean;
  category: { slug: string; nameFa: string; nameEn: string } | null;
  variants: readonly ProductVariantRow[];
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((item): item is string => typeof item === 'string');
}

export function toContract(
  row: ProductRowWithRelations,
  meta?: { activeClaimsCount?: number; hasRecalledBatch?: boolean },
): Product {
  return {
    id: row.id,
    slug: row.slug,
    nameFa: row.nameFa,
    nameEn: row.nameEn,
    descriptionFa: row.descriptionFa,
    descriptionEn: row.descriptionEn,
    status: row.status,
    isSample: row.isSample,
    category: row.category
      ? { slug: row.category.slug, nameFa: row.category.nameFa, nameEn: row.category.nameEn }
      : null,
    variants: row.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      titleFa: variant.titleFa,
      titleEn: variant.titleEn,
      priceMinor: variant.priceMinor,
      ...(variant.unitCostMinor !== undefined ? { unitCostMinor: variant.unitCostMinor } : {}),
      ...(variant.compareAtPriceMinor !== undefined ? { compareAtPriceMinor: variant.compareAtPriceMinor } : {}),
      ...(variant.isColdChain !== undefined ? { isColdChain: variant.isColdChain } : {}),
      currency: variant.currency,
      isDefault: variant.isDefault,
      status: variant.status,
      availableToSell: Math.max(
        0,
        variant.inventory ? variant.inventory.onHand - variant.inventory.reserved : 0,
      ),
    })),
    ...(row.brand !== undefined ? { brand: row.brand } : {}),
    ...(row.badgeFa !== undefined ? { badgeFa: row.badgeFa } : {}),
    ...(row.imageUrl !== undefined ? { imageUrl: row.imageUrl } : {}),
    ...(row.compareAtPriceMinor !== undefined ? { compareAtPriceMinor: row.compareAtPriceMinor } : {}),
    ...(row.volumeLabel !== undefined ? { volumeLabel: row.volumeLabel } : {}),
    ...(asStringArray(row.skinTypesJson) !== undefined ? { skinTypes: asStringArray(row.skinTypesJson) } : {}),
    ...(asStringArray(row.concernsJson) !== undefined ? { concerns: asStringArray(row.concernsJson) } : {}),
    ...(asStringArray(row.benefitsJson) !== undefined ? { benefits: asStringArray(row.benefitsJson) } : {}),
    ...(row.inciText !== undefined ? { inciText: row.inciText } : {}),
    ...(row.usageFa !== undefined ? { usageFa: row.usageFa } : {}),
    ...(row.cautionsFa !== undefined ? { cautionsFa: row.cautionsFa } : {}),
    ...(row.phLevel !== undefined ? { phLevel: row.phLevel } : {}),
    ...(row.originCountry !== undefined ? { originCountry: row.originCountry } : {}),
    ...(row.isFeatured !== undefined ? { isFeatured: row.isFeatured } : {}),
    ...(row.isNew !== undefined ? { isNew: row.isNew } : {}),
    ...(meta?.activeClaimsCount !== undefined ? { activeClaimsCount: meta.activeClaimsCount } : {}),
    ...(meta?.hasRecalledBatch !== undefined ? { hasRecalledBatch: meta.hasRecalledBatch } : {}),
  };
}
