import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CheckoutRequest, Order, shippingMinorFor } from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import { toCartContract } from '../carts/cart.mapper';
import { toOrderContract } from '../orders/order.mapper';
import { InventoryService } from '../inventory/inventory.service';

const ORDER_INCLUDE = { lines: true } as const;

function normalizePhone(raw: string): string {
  const digits = raw
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\D/g, '');
  if (digits.startsWith('98') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  if (digits.startsWith('9') && digits.length === 10) {
    return `0${digits}`;
  }
  return digits;
}

@Injectable()
export class CheckoutService {
  private readonly idempotencyCache = new Map<string, string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
  ) {}

  async checkout(
    input: CheckoutRequest & { specialistId?: string },
    idempotencyKey?: string,
  ): Promise<Order> {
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

    let createdId: string;
    try {
      createdId = await this.prisma.$transaction(async (tx) => {
        // Server-authoritative promo coupon evaluation & atomic redemption inside tx
        let discountMinor = 0;
        let normalizedCoupon: string | null = null;
        if (input.couponCode && input.couponCode.trim().length > 0) {
          const codeUpper = input.couponCode.trim().toUpperCase();
          const coupon = await tx.promoCoupon.findUnique({ where: { code: codeUpper } });
          if (!coupon || !coupon.isActive) {
            throw new BadRequestException('کد تخفیف معتبر نیست یا غیرفعال شده است');
          }
          if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
            throw new BadRequestException('کد تخفیف منقضی شده است');
          }
          if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
            throw new BadRequestException('ظرفیت استفاده از این کد تخفیف تکمیل شده است');
          }
          if (coupon.assignedPhone) {
            const normalizedInputPhone = normalizePhone(input.address.phone);
            if (normalizedInputPhone !== coupon.assignedPhone) {
              throw new BadRequestException('این کد تخفیف اختصاصی برای کاربر دیگری صادر شده است');
            }
          }
          if (cart.subtotalMinor < coupon.minOrderMinor) {
            throw new BadRequestException('حداقل مبلغ سبد برای این کد تخفیف رعایت نشده است');
          }
          let discountBaseMinor = cart.subtotalMinor;
          if (Array.isArray(coupon.productIdsJson) && coupon.productIdsJson.length > 0) {
            const allowedProductIds = new Set(coupon.productIdsJson.map(String));
            const productIdByVariant = new Map(
              cartRow.items.map((rowItem) => [rowItem.variantId, rowItem.variant.productId]),
            );
            const eligibleSubtotalMinor = cart.items
              .filter((item) => {
                const productId = productIdByVariant.get(item.variantId);
                return productId ? allowedProductIds.has(productId) : false;
              })
              .reduce((sum, item) => sum + item.lineTotalMinor, 0);
            if (eligibleSubtotalMinor <= 0) {
              throw new BadRequestException('این کد تخفیف فقط روی محصولات منتخب تعریف شده است');
            }
            discountBaseMinor = eligibleSubtotalMinor;
          }
          const rawDiscount =
            coupon.discountType === 'PERCENT'
              ? Math.floor((discountBaseMinor * coupon.value) / 100)
              : coupon.value;
          discountMinor =
            coupon.maxDiscountMinor !== null ? Math.min(rawDiscount, coupon.maxDiscountMinor) : rawDiscount;
          discountMinor = Math.min(discountMinor, discountBaseMinor);
          normalizedCoupon = coupon.code;

          if (coupon.maxUses !== null) {
            const res = await tx.promoCoupon.updateMany({
              where: { code: normalizedCoupon, usedCount: { lt: coupon.maxUses } },
              data: { usedCount: { increment: 1 } },
            });
            if (res.count === 0) {
              throw new BadRequestException('ظرفیت استفاده از این کد تخفیف تکمیل شده است');
            }
          } else {
            await tx.promoCoupon.update({
              where: { code: normalizedCoupon },
              data: { usedCount: { increment: 1 } },
            });
          }
        }

        // Server-authoritative totals. Shipping follows the published rule for EVERY order.
        const netAfterDiscount = Math.max(0, cart.subtotalMinor - discountMinor);
        const shippingMinor = shippingMinorFor(netAfterDiscount);
        const totalMinor = netAfterDiscount + shippingMinor;

        // Optional specialist attachment when provided and active
        let verifiedSpecialistId: string | null = null;
        const rawSpecialistId = input.specialistId?.trim();
        if (rawSpecialistId) {
          const specialist = await tx.specialist.findFirst({
            where: { id: rawSpecialistId, isActive: true },
            select: { id: true },
          });
          if (specialist) {
            verifiedSpecialistId = specialist.id;
          }
        }

        // FEFO lot tag & COGS capture
        const variantMeta = await tx.productVariant.findMany({
          where: { id: { in: cart.items.map((i) => i.variantId) } },
          select: { id: true, unitCostMinor: true },
        });
        const costByVariant = new Map<string, number>();
        for (const vm of variantMeta) {
          costByVariant.set(vm.id, vm.unitCostMinor ?? 0);
        }

        const lotByVariant = new Map<string, string>();
        for (const item of cart.items) {
          const candidateLots = await tx.inventoryLot.findMany({
            where: { variantId: item.variantId, status: 'RELEASED' },
            orderBy: { expiryDate: 'asc' },
            select: { id: true, lotNumber: true, onHand: true, reserved: true },
          });
          for (const candidate of candidateLots) {
            if (candidate.onHand - candidate.reserved < item.quantity) {
              continue;
            }
            const reservedLot = await tx.$executeRaw`
              UPDATE "InventoryLot"
              SET "reserved" = "reserved" + ${item.quantity}
              WHERE "id" = ${candidate.id}
                AND "status" = 'RELEASED'
                AND "onHand" - "reserved" >= ${item.quantity}`;
            if (reservedLot === 1) {
              lotByVariant.set(item.variantId, candidate.lotNumber);
              break;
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
            discountMinor,
            shippingMinor,
            totalMinor,
            couponCode: normalizedCoupon,
            customerNote: input.customerNote ?? null,
            specialistId: verifiedSpecialistId,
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
            unitCostMinor: costByVariant.get(item.variantId) ?? 0,
            lotNumber: lotByVariant.get(item.variantId) ?? null,
            currency: item.currency,
            lineTotalMinor: item.lineTotalMinor,
          })),
        });
        await this.inventoryService.reserveInTx(
          tx,
          order.id,
          cart.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
        );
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
      if (this.idempotencyCache.size >= 500 && !this.idempotencyCache.has(cacheKey)) {
        const oldestKey = this.idempotencyCache.keys().next().value;
        if (oldestKey !== undefined) {
          this.idempotencyCache.delete(oldestKey);
        }
      }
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
