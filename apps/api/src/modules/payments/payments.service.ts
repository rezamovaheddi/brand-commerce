import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Payment, SandboxCallback, type PayOrderResponse } from '@bc/contracts';
import { assertOrderTransition, calculateLoyaltyTier } from '@bc/domain';
import { PrismaService } from '../../prisma/prisma.service';
import { OrdersService } from '../orders/orders.service';
import { toOrderContract } from '../orders/order.mapper';
import { InventoryService } from '../inventory/inventory.service';
import { toPaymentContract, type PaymentRow } from './payment.mapper';

const PAYMENT_SELECT = {
  id: true,
  orderId: true,
  amountMinor: true,
  currency: true,
  status: true,
  provider: true,
  isSandbox: true,
  createdAt: true,
} as const;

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
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersService: OrdersService,
    private readonly inventoryService: InventoryService,
    private readonly config: ConfigService,
  ) {}

  private sandboxSecret(): string {
    return this.config.get<string>('PAYMENT_SANDBOX_SECRET') ?? 'dev-sandbox-secret-change-me';
  }

  private sandboxModeEnabled(): boolean {
    return this.config.get<string>('PAYMENT_SANDBOX_MODE') === 'true';
  }

  private async recordSaleAccountingAndLoyalty(
    tx: Prisma.TransactionClient,
    orderId: string,
    paidAmountMinor: number,
  ): Promise<void> {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order) return;

    // 1. Balanced Double-Entry GL Journal (1010 Cash DR / 4000 Revenue CR + COGS)
    if (paidAmountMinor > 0) {
      const accs = await tx.glAccount.findMany({
        where: { code: { in: ['1010', '4000', '5000', '1400'] } },
      });
      const byCode = new Map(accs.map((a) => [a.code, a.id]));
      const cashId = byCode.get('1010');
      const revId = byCode.get('4000');
      const cogsId = byCode.get('5000');
      const invId = byCode.get('1400');

      const totalCogs = order.lines.reduce((s, l) => s + (l.unitCostMinor ?? 0) * l.quantity, 0);
      const journalLines: Array<{ accountId: string; debitMinor: number; creditMinor: number; memo: string }> = [];
      if (cashId && revId) {
        journalLines.push(
          { accountId: cashId, debitMinor: paidAmountMinor, creditMinor: 0, memo: `دریافت سفارش ${orderId}` },
          { accountId: revId, debitMinor: 0, creditMinor: paidAmountMinor, memo: `فروش سفارش ${orderId}` },
        );
      }
      if (cogsId && invId && totalCogs > 0) {
        journalLines.push(
          { accountId: cogsId, debitMinor: totalCogs, creditMinor: 0, memo: `بهای تمام‌شده ${orderId}` },
          { accountId: invId, debitMinor: 0, creditMinor: totalCogs, memo: `خروج موجودی ${orderId}` },
        );
      }
      if (journalLines.length >= 2) {
        await tx.glJournalEntry.create({
          data: {
            entryNo: `JE-SALE-${orderId.slice(-8)}-${Date.now().toString(36).toUpperCase()}`,
            description: `ثبت فروش و درآمد سفارش ${orderId}`,
            refType: 'ORDER',
            refId: orderId,
            postedBy: 'payment-gateway',
            lines: { create: journalLines },
          },
        });
        if (cashId) await tx.glAccount.update({ where: { id: cashId }, data: { balanceMinor: { increment: paidAmountMinor } } });
        if (revId) await tx.glAccount.update({ where: { id: revId }, data: { balanceMinor: { increment: paidAmountMinor } } });
        if (cogsId && totalCogs > 0) await tx.glAccount.update({ where: { id: cogsId }, data: { balanceMinor: { increment: totalCogs } } });
        if (invId && totalCogs > 0) await tx.glAccount.update({ where: { id: invId }, data: { balanceMinor: { decrement: totalCogs } } });
      }
    }

    // 2. Loyalty Points Accrual (1 pt per 10,000 IRR paid, idempotent per order)
    const existingEarn = await tx.loyaltyLedger.findFirst({
      where: { refType: 'ORDER', refId: orderId, reason: 'EARN_ORDER_PAID' },
      select: { id: true },
    });
    if (!existingEarn) {
      const earned = paidAmountMinor >= 10_000 ? Math.floor(paidAmountMinor / 10_000) : 0;
      const profile = await tx.customerProfile.upsert({
        where: { phone: order.phone },
        update: { fullName: order.fullName },
        create: { phone: order.phone, fullName: order.fullName },
      });

      if (earned > 0) {
        const nextPoints = profile.loyaltyPoints + earned;
        const nextLifetime = profile.lifetimeEarnedPoints + earned;
        const tier = calculateLoyaltyTier(nextLifetime);
        await tx.customerProfile.update({
          where: { id: profile.id },
          data: {
            loyaltyPoints: nextPoints,
            lifetimeEarnedPoints: nextLifetime,
            loyaltyTier: tier,
          },
        });
        await tx.loyaltyLedger.create({
          data: {
            customerId: profile.id,
            deltaPoints: earned,
            reason: 'EARN_ORDER_PAID',
            refType: 'ORDER',
            refId: orderId,
            note: `امتیاز خرید سفارش ${orderId}`,
          },
        });
      }

      if (profile.referredByCode) {
        const paidOrdersCount = await tx.order.count({
          where: {
            phone: order.phone,
            status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] },
          },
        });
        if (paidOrdersCount <= 1) {
          const referrer = await tx.customerProfile.findUnique({
            where: { referralCode: profile.referredByCode },
          });
          if (referrer && referrer.id !== profile.id) {
            const existingBonus = await tx.loyaltyLedger.findFirst({
              where: {
                customerId: referrer.id,
                refType: 'ORDER',
                refId: orderId,
                reason: 'REFERRAL_ORDER_BONUS',
              },
              select: { id: true },
            });
            if (!existingBonus) {
              const bonus = 100;
              const referrerNextPoints = referrer.loyaltyPoints + bonus;
              const referrerNextLifetime = referrer.lifetimeEarnedPoints + bonus;
              const referrerTier = calculateLoyaltyTier(referrerNextLifetime);
              await tx.customerProfile.update({
                where: { id: referrer.id },
                data: {
                  loyaltyPoints: referrerNextPoints,
                  lifetimeEarnedPoints: referrerNextLifetime,
                  loyaltyTier: referrerTier,
                },
              });
              await tx.loyaltyLedger.create({
                data: {
                  customerId: referrer.id,
                  deltaPoints: bonus,
                  reason: 'REFERRAL_ORDER_BONUS',
                  refType: 'ORDER',
                  refId: orderId,
                  note: `پاداش معرفی اولین خرید سفارش ${orderId}`,
                },
              });
            }
          }
        }
      }
    }

    if (order.couponCode) {
      const coupon = await tx.promoCoupon.findUnique({ where: { code: order.couponCode } });
      const buyerPhone = normalizePhone(order.phone);
      if (
        coupon?.issuerPhone &&
        coupon.referrerBonusPoints > 0 &&
        buyerPhone !== coupon.issuerPhone
      ) {
        const existingCommission = await tx.loyaltyLedger.findFirst({
          where: {
            refType: 'ORDER',
            refId: order.id,
            reason: 'REFERRAL_CODE_COMMISSION',
          },
          select: { id: true },
        });
        if (!existingCommission) {
          const existingIssuer = await tx.customerProfile.findUnique({
            where: { phone: coupon.issuerPhone },
          });
          const bonus = coupon.referrerBonusPoints;
          const nextPoints = (existingIssuer?.loyaltyPoints ?? 0) + bonus;
          const nextLifetime = (existingIssuer?.lifetimeEarnedPoints ?? 0) + bonus;
          const tier = calculateLoyaltyTier(nextLifetime);
          const issuerProfile = await tx.customerProfile.upsert({
            where: { phone: coupon.issuerPhone },
            update: {
              loyaltyPoints: nextPoints,
              lifetimeEarnedPoints: nextLifetime,
              loyaltyTier: tier,
            },
            create: {
              phone: coupon.issuerPhone,
              loyaltyPoints: nextPoints,
              lifetimeEarnedPoints: nextLifetime,
              loyaltyTier: tier,
            },
          });
          await tx.loyaltyLedger.create({
            data: {
              customerId: issuerProfile.id,
              deltaPoints: bonus,
              reason: 'REFERRAL_CODE_COMMISSION',
              refType: 'ORDER',
              refId: order.id,
              note: `پورسانت معرفی کد تخفیف ${coupon.code} برای سفارش ${order.id}`,
            },
          });
        }
      }
    }
  }

  /** Starts a sandbox payment for a DRAFT order (DRAFT → AWAITING_PAYMENT). */
  async pay(orderId: string, idempotencyKey?: string): Promise<PayOrderResponse> {
    if (idempotencyKey) {
      const existing = await this.prisma.payment.findUnique({
        where: { idempotencyKey },
        select: PAYMENT_SELECT,
      });
      if (existing) {
        return this.responseFor(existing as unknown as PaymentRow);
      }
    }

    const order = await this.ordersService.transition(orderId, 'AWAITING_PAYMENT');
    const payableAmount = order.totalMinor ?? order.subtotalMinor;
    const paymentRow = await this.prisma.payment.create({
      data: {
        orderId,
        amountMinor: payableAmount,
        currency: order.currency,
        status: 'PENDING',
        provider: 'sandbox',
        isSandbox: true,
        idempotencyKey: idempotencyKey ?? null,
      },
      select: PAYMENT_SELECT,
    });
    return { order, payment: toPaymentContract(paymentRow as unknown as PaymentRow) };
  }

  async callback(paymentId: string, body: SandboxCallback): Promise<Payment> {
    const expected = createHmac('sha256', this.sandboxSecret())
      .update(`${paymentId}.${body.result}`)
      .digest('hex');
    const provided = Buffer.from(body.signature, 'utf8');
    const expectedBuf = Buffer.from(expected, 'utf8');
    if (provided.length !== expectedBuf.length || !timingSafeEqual(provided, expectedBuf)) {
      throw new UnauthorizedException('امضای درگاه معتبر نیست');
    }

    const row = await this.getPaymentRow(paymentId);
    if (row.status === 'PENDING') {
      if (body.result === 'succeeded') {
        await this.prisma.$transaction(async (tx) => {
          await tx.payment.update({ where: { id: paymentId }, data: { status: 'SUCCEEDED' } });
          const orderRow = await tx.order.findUnique({ where: { id: row.orderId } });
          if (!orderRow) {
            throw new NotFoundException('سفارش یافت نشد');
          }
          try {
            assertOrderTransition(orderRow.status, 'PAID');
          } catch {
            throw new BadRequestException('این تغییر وضعیت سفارش مجاز نیست');
          }
          await tx.order.update({ where: { id: row.orderId }, data: { status: 'PAID' } });
          await this.inventoryService.convertToSale(row.orderId, tx);
          await this.recordSaleAccountingAndLoyalty(tx, row.orderId, row.amountMinor);
        });
        row.status = 'SUCCEEDED';
      } else {
        await this.prisma.payment.update({ where: { id: paymentId }, data: { status: 'FAILED' } });
        row.status = 'FAILED';
      }
      return toPaymentContract(row);
    }
    const terminal = row.status === 'SUCCEEDED' ? 'succeeded' : 'failed';
    if (body.result === terminal) {
      return toPaymentContract(row);
    }
    throw new BadRequestException('این پرداخت در وضعیت نهایی است');
  }

  async sandboxConfirm(paymentId: string, result: 'succeeded' | 'failed'): Promise<Payment> {
    if (!this.sandboxModeEnabled()) {
      throw new NotFoundException();
    }
    const signature = createHmac('sha256', this.sandboxSecret())
      .update(`${paymentId}.${result}`)
      .digest('hex');
    return this.callback(paymentId, { result, signature });
  }

  async get(paymentId: string): Promise<Payment> {
    return toPaymentContract(await this.getPaymentRow(paymentId));
  }

  async refund(paymentId: string): Promise<PayOrderResponse> {
    const row = await this.getPaymentRow(paymentId);
    if (row.status !== 'SUCCEEDED') {
      throw new BadRequestException('این وضعیت پرداخت قابل بازگشت نیست');
    }
    const order = await this.ordersService.transition(row.orderId, 'REFUNDED');
    await this.prisma.payment.update({ where: { id: paymentId }, data: { status: 'REFUNDED' } });
    await this.inventoryService.restockForOrder(row.orderId);
    row.status = 'REFUNDED';
    return { order, payment: toPaymentContract(row) };
  }

  private async getPaymentRow(paymentId: string): Promise<PaymentRow> {
    const row = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      select: PAYMENT_SELECT,
    });
    if (!row) {
      throw new NotFoundException('پرداخت یافت نشد');
    }
    return row as unknown as PaymentRow;
  }

  private async responseFor(paymentRow: PaymentRow): Promise<PayOrderResponse> {
    const order = await this.prisma.order.findUnique({
      where: { id: paymentRow.orderId },
      include: { lines: true },
    });
    if (!order) {
      throw new NotFoundException('سفارش یافت نشد');
    }
    return {
      order: toOrderContract(order as unknown as Parameters<typeof toOrderContract>[0]),
      payment: toPaymentContract(paymentRow),
    };
  }
}
