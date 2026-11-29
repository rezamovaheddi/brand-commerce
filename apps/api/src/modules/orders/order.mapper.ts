import { Order } from '@bc/contracts';

export type OrderStatusLiteral =
  | 'DRAFT'
  | 'CANCELLED'
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'REFUNDED';

export interface OrderLineRow {
  variantId: string;
  sku: string;
  productNameFa: string;
  productNameEn: string;
  titleFa: string;
  titleEn: string;
  quantity: number;
  unitPriceMinor: number;
  currency: string;
  lineTotalMinor: number;
}

export interface OrderRowWithLines {
  id: string;
  status: OrderStatusLiteral;
  currency: string;
  itemCount: number;
  subtotalMinor: number;
  discountMinor?: number;
  shippingMinor?: number;
  taxMinor?: number;
  totalMinor?: number;
  couponCode?: string | null;
  carrierName?: string | null;
  trackingCode?: string | null;
  shippedAt?: Date | null;
  deliveredAt?: Date | null;
  invoiceNo?: string | null;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  postalCode: string;
  addressLine: string;
  createdAt: Date;
  lines: readonly OrderLineRow[];
}

export function toOrderContract(row: OrderRowWithLines): Order {
  return {
    id: row.id,
    status: row.status,
    currency: row.currency,
    itemCount: row.itemCount,
    subtotalMinor: row.subtotalMinor,
    ...(row.discountMinor !== undefined ? { discountMinor: row.discountMinor } : {}),
    ...(row.shippingMinor !== undefined ? { shippingMinor: row.shippingMinor } : {}),
    ...(row.taxMinor !== undefined ? { taxMinor: row.taxMinor } : {}),
    ...(row.totalMinor !== undefined ? { totalMinor: row.totalMinor } : {}),
    ...(row.couponCode !== undefined ? { couponCode: row.couponCode } : {}),
    ...(row.carrierName !== undefined ? { carrierName: row.carrierName } : {}),
    ...(row.trackingCode !== undefined ? { trackingCode: row.trackingCode } : {}),
    ...(row.shippedAt !== undefined ? { shippedAt: row.shippedAt ? row.shippedAt.toISOString() : null } : {}),
    ...(row.deliveredAt !== undefined ? { deliveredAt: row.deliveredAt ? row.deliveredAt.toISOString() : null } : {}),
    ...(row.invoiceNo !== undefined ? { invoiceNo: row.invoiceNo } : {}),
    address: {
      fullName: row.fullName,
      phone: row.phone,
      province: row.province,
      city: row.city,
      postalCode: row.postalCode,
      addressLine: row.addressLine,
    },
    lines: row.lines.map((line) => ({
      variantId: line.variantId,
      sku: line.sku,
      productNameFa: line.productNameFa,
      productNameEn: line.productNameEn,
      titleFa: line.titleFa,
      titleEn: line.titleEn,
      quantity: line.quantity,
      unitPriceMinor: line.unitPriceMinor,
      currency: line.currency,
      lineTotalMinor: line.lineTotalMinor,
    })),
    createdAt: row.createdAt.toISOString(),
  };
}
