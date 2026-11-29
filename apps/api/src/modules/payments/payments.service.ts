import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Payment, SandboxCallback, type PayOrderResponse } from '@bc/contracts';
import { calculateLoyaltyTier } from '@bc/domain';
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

  private async recordSaleAccountingAndLoyalty(orderId: string, paidAmountMinor: number): Promise<void> {
    const prismaAny = this.prisma as unknown as {
      order?: { findUnique: (args: Record<string, unknown>) => Promise<{ id: string; phone: string; fullName: string; lines: Array<{ quantity: number; unitCostMinor?: number }> } | null> };
      glAccount?: {
        findMany: (args: Record<string, unknown>) => Promise<Array<{ id: string; code: string }>>;
        update: (args: Record<string, unknown>) => Promise<unknown>;
      };
      glJournalEntry?: {
        create: (args: Record<string, unknown>) => Promise<unknown>;
      };
      customerProfile?: {
        upsert: (args: Record<string, unknown>) => Promise<{ id: string; loyaltyPoints: number }>;
        update: (args: Record<string, unknown>) => Promise<unknown>;
      };
      loyaltyLedger?: {
        create: (args: Record<string, unknown>) => Promise<unknown>;
      };
    };

    if (!prismaAny.order?.findUnique) return;
    const order = await prismaAny.order.findUnique({
      where: { id: orderId },
      include: { lines: true },
    });
    if (!order) return;

    // 1. Balanced Double-Entry GL Journal (1010 Cash DR / 4000 Revenue CR + COGS)
    if (prismaAny.glAccount && prismaAny.glJournalEntry && paidAmountMinor > 0) {
      const accs = await prismaAny.glAccount.findMany({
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
        await prismaAny.glJournalEntry.create({
          data: {
            entryNo: `JE-SALE-${orderId.slice(-8)}-${Date.now().toString(36).toUpperCase()}`,
            description: `ثبت فروش و درآمد سفارش ${orderId}`,
            refType: 'ORDER',
            refId: orderId,
            postedBy: 'payment-gateway',
            lines: { create: journalLines },
          },
        });
        if (cashId) await prismaAny.glAccount.update({ where: { id: cashId }, data: { balanceMinor: { increment: paidAmountMinor } } });
        if (revId) await prismaAny.glAccount.update({ where: { id: revId }, data: { balanceMinor: { increment: paidAmountMinor } } });
        if (cogsId && totalCogs > 0) await prismaAny.glAccount.update({ where: { id: cogsId }, data: { balanceMinor: { increment: totalCogs } } });
        if (invId && totalCogs > 0) await prismaAny.glAccount.update({ where: { id: invId }, data: { balanceMinor: { decrement: totalCogs } } });
      }
    }

    // 2. Loyalty Points Accrual (1 pt per 10,000 IRR paid)
    if (prismaAny.customerProfile && prismaAny.loyaltyLedger) {
      const earned = Math.max(10, Math.floor(paidAmountMinor / 10_000));
      const profile = await prismaAny.customerProfile.upsert({
        where: { phone: order.phone },
        update: { fullName: order.fullName },
        create: { phone: order.phone, fullName: order.fullName },
      });
      const newPoints = profile.loyaltyPoints + earned;
      const tier = calculateLoyaltyTier(newPoints);
      await prismaAny.customerProfile.update({
        where: { id: profile.id },
        data: { loyaltyPoints: newPoints, loyaltyTier: tier },
      });
      await prismaAny.loyaltyLedger.create({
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
    const payableAmount = order.totalMinor && order.totalMinor > 0 ? order.totalMinor : order.subtotalMinor;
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
        await this.prisma.payment.update({ where: { id: paymentId }, data: { status: 'SUCCEEDED' } });
        await this.ordersService.transition(row.orderId, 'PAID');
        await this.inventoryService.convertToSale(row.orderId);
        await this.recordSaleAccountingAndLoyalty(row.orderId, row.amountMinor);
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
