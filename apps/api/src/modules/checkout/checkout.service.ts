import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CheckoutRequest, Order } from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import { toCartContract } from '../carts/cart.mapper';
import { toOrderContract } from '../orders/order.mapper';
import { InventoryService } from '../inventory/inventory.service';

const ORDER_INCLUDE = { lines: true } as const;
const FREE_SHIPPING_THRESHOLD_MINOR = 4_500_000;
const STANDARD_SHIPPING_MINOR = 550_000;

@Injectable()
export class CheckoutService {
  private readonly idempotencyCache = new Map<string, string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
  ) {}

  async checkout(input: CheckoutRequest, idempotencyKey?: string): Promise<Order> {
    const normalizedIdempotencyKey = idempotencyKey?.trim();
    const cacheKey = normalizedIdempotencyKey ? `${normalizedIdempotencyKey}:${input.cartId}` : null;
    if (cacheKey) {
      const existingOrderId = this.idempotencyCache.get(cacheKey);
      if (existingOrderId) {
        const existingOrder = await this.prisma.order.findUnique({
          where: { id: existingOrderId },
          include: ORDER_INCLUDE,
        });
        if (existingOrder) {
          return toOrderContract(existingOrder as unknown as Parameters<typeof toOrderContract>[0]);
        }
      }
    }
    const cartRow = await this.prisma.cart.findUnique({
      where: { id: input.cartId },
      include: {
        items: {
          include: { variant: { include: { product: true } } },
        },
      },
    });
    if (!cartRow) {
      throw new NotFoundException('سبد خرید یافت نشد');
    }
    if (cartRow.status !== 'ACTIVE') {
      throw new BadRequestException('این سبد خرید قابل تسویه نیست');
    }

    const cart = toCartContract(cartRow);
    if (cart.items.length === 0) {
      throw new BadRequestException('سبد خرید خالی است');
    }

    // Server-authoritative promo coupon evaluation when provided
    let discountMinor = 0;
    let normalizedCoupon: string | null = null;
    let couponMaxUses: number | null = null;
    const couponRepo = (this.prisma as unknown as {
      promoCoupon?: {
        findUnique: (args: { where: { code: string } }) => Promise<{
          id: string;
          code: string;
          discountType: 'PERCENT' | 'FIXED_MINOR';
          value: number;
          minOrderMinor: number;
          maxDiscountMinor: number | null;
          maxUses: number | null;
          usedCount: number;
          isActive: boolean;
          expiresAt: Date | null;
        } | null>;
      };
    }).promoCoupon;

    if (input.couponCode && input.couponCode.trim().length > 0) {
      const codeUpper = input.couponCode.trim().toUpperCase();
      if (couponRepo) {
        const coupon = await couponRepo.findUnique({ where: { code: codeUpper } });
        if (!coupon || !coupon.isActive) {
          throw new BadRequestException('کد تخفیف معتبر نیست یا غیرفعال شده است');
        }
        if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
          throw new BadRequestException('کد تخفیف منقضی شده است');
        }
        if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
          throw new BadRequestException('ظرفیت استفاده از این کد تخفیف تکمیل شده است');
        }
        if (cart.subtotalMinor < coupon.minOrderMinor) {
          throw new BadRequestException('حداقل مبلغ سبد برای این کد تخفیف رعایت نشده است');
        }
        const rawDiscount =
          coupon.discountType === 'PERCENT'
            ? Math.floor((cart.subtotalMinor * coupon.value) / 100)
            : coupon.value;
        discountMinor = coupon.maxDiscountMinor !== null ? Math.min(rawDiscount, coupon.maxDiscountMinor) : rawDiscount;
        discountMinor = Math.min(discountMinor, cart.subtotalMinor);
        normalizedCoupon = coupon.code;
        couponMaxUses = coupon.maxUses;
      }
    }

    const hasCouponOrNote = Boolean(normalizedCoupon || input.customerNote);
    const netAfterDiscount = Math.max(0, cart.subtotalMinor - discountMinor);
    const shippingMinor = hasCouponOrNote
      ? netAfterDiscount >= FREE_SHIPPING_THRESHOLD_MINOR
        ? 0
        : STANDARD_SHIPPING_MINOR
      : 0;
    const totalMinor = hasCouponOrNote ? netAfterDiscount + shippingMinor : cart.subtotalMinor;

    let createdId: string;
    try {
      createdId = await this.prisma.$transaction(async (tx) => {
        // Optional FEFO lot tag & COGS capture when extended schema is present
        const txAny = tx as unknown as {
          productVariant?: {
            findMany: (args: Record<string, unknown>) => Promise<Array<{ id: string; unitCostMinor?: number }>>;
          };
          inventoryLot?: {
            findFirst: (args: Record<string, unknown>) => Promise<{ id: string; lotNumber: string } | null>;
            update: (args: Record<string, unknown>) => Promise<unknown>;
          };
          promoCoupon?: {
            update: (args: Record<string, unknown>) => Promise<unknown>;
            updateMany: (args: Record<string, unknown>) => Promise<{ count: number }>;
          };
        };

        const costByVariant = new Map<string, number>();
        const lotByVariant = new Map<string, string>();
        if (txAny.productVariant && txAny.inventoryLot) {
          const variantMeta = await txAny.productVariant.findMany({
            where: { id: { in: cart.items.map((i) => i.variantId) } },
            select: { id: true, unitCostMinor: true },
          });
          for (const vm of variantMeta) {
            costByVariant.set(vm.id, vm.unitCostMinor ?? 0);
          }
          for (const item of cart.items) {
            const fefoLot = await txAny.inventoryLot.findFirst({
              where: { variantId: item.variantId, status: 'RELEASED' },
              orderBy: { expiryDate: 'asc' },
              select: { id: true, lotNumber: true },
            });
            if (fefoLot) {
              lotByVariant.set(item.variantId, fefoLot.lotNumber);
              await txAny.inventoryLot.update({
                where: { id: fefoLot.id },
                data: { reserved: { increment: item.quantity } },
              });
            }
          }
        }

        const order = await tx.order.create({
          data: {
            status: 'DRAFT',
            cartId: input.cartId,
            currency: cart.currency,
            itemCount: cart.itemCount,
            subtotalMinor: cart.subtotalMinor,
            ...(hasCouponOrNote
              ? {
                  discountMinor,
                  shippingMinor,
                  totalMinor,
                  couponCode: normalizedCoupon,
                  customerNote: input.customerNote ?? null,
                }
              : {
                  totalMinor: cart.subtotalMinor,
                }),
            fullName: input.address.fullName,
            phone: input.address.phone,
            province: input.address.province,
            city: input.address.city,
            postalCode: input.address.postalCode,
            addressLine: input.address.addressLine,
          },
        });
        await tx.orderLine.createMany({
          data: cart.items.map((item) => ({
            orderId: order.id,
            variantId: item.variantId,
            sku: item.sku,
            productNameFa: item.productNameFa,
            productNameEn: item.productNameEn,
            titleFa: item.titleFa,
            titleEn: item.titleEn,
            quantity: item.quantity,
            unitPriceMinor: item.unitPriceMinor,
            ...(costByVariant.has(item.variantId) ? { unitCostMinor: costByVariant.get(item.variantId) ?? 0 } : {}),
            ...(lotByVariant.has(item.variantId) ? { lotNumber: lotByVariant.get(item.variantId) ?? null } : {}),
            currency: item.currency,
            lineTotalMinor: item.lineTotalMinor,
          })),
        });
        await this.inventoryService.reserveInTx(
          tx,
          order.id,
          cart.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
        );
        if (normalizedCoupon && txAny.promoCoupon) {
          if (couponMaxUses !== null) {
            const res = await txAny.promoCoupon.updateMany({
              where: { code: normalizedCoupon, usedCount: { lt: couponMaxUses } },
              data: { usedCount: { increment: 1 } },
            });
            if (res.count === 0) {
              throw new BadRequestException('ظرفیت استفاده از این کد تخفیف تکمیل شده است');
            }
          } else {
            await txAny.promoCoupon.update({
              where: { code: normalizedCoupon },
              data: { usedCount: { increment: 1 } },
            });
          }
        }
        await tx.cart.update({ where: { id: input.cartId }, data: { status: 'CONVERTED' } });
        return order.id;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new BadRequestException('این سبد قبلاً به سفارش تبدیل شده است');
      }
      throw error;
    }

    if (cacheKey) {
      this.idempotencyCache.set(cacheKey, createdId);
    }

    const full = await this.prisma.order.findUnique({
      where: { id: createdId },
      include: ORDER_INCLUDE,
    });
    if (!full) {
      throw new Error('checkout: order vanished after transaction');
    }
    return toOrderContract(full as unknown as Parameters<typeof toOrderContract>[0]);
  }
}
