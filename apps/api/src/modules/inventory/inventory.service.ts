import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface InventoryLine {
  variantId: string;
  quantity: number;
}

type Tx = Prisma.TransactionClient;

/**
 * Inventory-lite (P5 gate). All mutations are guarded, atomic column updates
 * (raw SQL so the availability predicate `onHand - reserved >= qty` is checked
 * in the same statement) and every mutation appends an InventoryLedger row.
 *
 * reserveInTx runs INSIDE the checkout transaction; release/convert/restock
 * open their own short transactions (called from order cancel, payment
 * success and sandbox refund).
 */
@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  /** Atomically reserves stock inside the caller's transaction. */
  async reserveInTx(tx: Tx, orderId: string, lines: InventoryLine[]): Promise<void> {
    const sortedLines = [...lines].sort((a, b) => a.variantId.localeCompare(b.variantId));
    for (const line of sortedLines) {
      const updated = await tx.$executeRaw`
        UPDATE "InventoryItem"
        SET "reserved" = "reserved" + ${line.quantity}
        WHERE "variantId" = ${line.variantId}
          AND "onHand" - "reserved" >= ${line.quantity}`;
      if (updated === 0) {
        throw new ConflictException('موجودی کافی نیست');
      }
      await tx.inventoryLedger.create({
        data: {
          variantId: line.variantId,
          deltaOnHand: 0,
          deltaReserved: line.quantity,
          reason: 'RESERVE',
          refType: 'order',
          refId: orderId,
        },
      });
    }
  }

  /** Cancelling an unpaid order releases its reservation back to available. */
  async releaseForOrder(orderId: string): Promise<void> {
    const lines = await this.prisma.orderLine.findMany({ where: { orderId } });
    await this.prisma.$transaction(async (tx) => {
      for (const line of lines) {
        // OEM/custom lines (empty variantId) have nothing reserved — skip.
        if (line.variantId === '') {
          continue;
        }
        const updated = await tx.$executeRaw`
          UPDATE "InventoryItem"
          SET "reserved" = "reserved" - ${line.quantity}
          WHERE "variantId" = ${line.variantId}
            AND "reserved" >= ${line.quantity}`;
        if (updated === 0) {
          // Already released (idempotent replay) — nothing to do.
          continue;
        }
        await this.releaseLotInTx(tx, line.variantId, line.lotNumber, line.quantity);
        await tx.inventoryLedger.create({
          data: {
            variantId: line.variantId,
            deltaOnHand: 0,
            deltaReserved: -line.quantity,
            reason: 'RELEASE',
            refType: 'order',
            refId: orderId,
          },
        });
      }
    });
  }

  /** Payment success converts the reservation into a real stock deduction. */
  async convertToSale(orderId: string, outerTx?: Tx): Promise<void> {
    const run = async (tx: Tx) => {
      const lines = await tx.orderLine.findMany({ where: { orderId } });
      for (const line of lines) {
        // OEM/custom lines (empty variantId) are not inventory-backed — skip.
        if (line.variantId === '') {
          continue;
        }
        const updated = await tx.$executeRaw`
          UPDATE "InventoryItem"
          SET "onHand" = "onHand" - ${line.quantity}, "reserved" = "reserved" - ${line.quantity}
          WHERE "variantId" = ${line.variantId}
            AND "reserved" >= ${line.quantity}`;
        if (updated === 0) {
          throw new ConflictException('وضعیت موجودی این سفارش ناسازگار است');
        }
        await this.convertLotToSaleInTx(tx, line.variantId, line.lotNumber, line.quantity);
        await tx.inventoryLedger.create({
          data: {
            variantId: line.variantId,
            deltaOnHand: -line.quantity,
            deltaReserved: -line.quantity,
            reason: 'SALE',
            refType: 'order',
            refId: orderId,
          },
        });
      }
    };
    if (outerTx) {
      await run(outerTx);
      return;
    }
    await this.prisma.$transaction(run);
  }

  /** Sandbox refund restocks the goods (real RMA flow arrives with P5). */
  async restockForOrder(orderId: string): Promise<void> {
    const lines = await this.prisma.orderLine.findMany({ where: { orderId } });
    await this.prisma.$transaction(async (tx) => {
      for (const line of lines) {
        // OEM/custom lines (empty variantId) were never stocked — skip.
        if (line.variantId === '') {
          continue;
        }
        await tx.$executeRaw`
          UPDATE "InventoryItem"
          SET "onHand" = "onHand" + ${line.quantity}
          WHERE "variantId" = ${line.variantId}`;
        await this.restockLotInTx(tx, line.variantId, line.lotNumber, line.quantity);
        await tx.inventoryLedger.create({
          data: {
            variantId: line.variantId,
            deltaOnHand: line.quantity,
            deltaReserved: 0,
            reason: 'RESTOCK',
            refType: 'order',
            refId: orderId,
          },
        });
      }
    });
  }

  private async releaseLotInTx(
    tx: Tx,
    variantId: string,
    lotNumber: string | null,
    quantity: number,
  ): Promise<void> {
    if (lotNumber) {
      await tx.inventoryLot.updateMany({
        where: { lotNumber, reserved: { gte: quantity } },
        data: { reserved: { decrement: quantity } },
      });
      return;
    }
    const activeLot = await tx.inventoryLot.findFirst({
      where: { variantId, status: 'RELEASED', reserved: { gte: quantity } },
      orderBy: { expiryDate: 'asc' },
      select: { id: true },
    });
    if (activeLot) {
      await tx.inventoryLot.updateMany({
        where: { id: activeLot.id, reserved: { gte: quantity } },
        data: { reserved: { decrement: quantity } },
      });
    }
  }

  private async convertLotToSaleInTx(
    tx: Tx,
    variantId: string,
    lotNumber: string | null,
    quantity: number,
  ): Promise<void> {
    if (lotNumber) {
      await tx.inventoryLot.updateMany({
        where: { lotNumber, reserved: { gte: quantity }, onHand: { gte: quantity } },
        data: { onHand: { decrement: quantity }, reserved: { decrement: quantity } },
      });
      return;
    }
    const activeLot = await tx.inventoryLot.findFirst({
      where: { variantId, status: 'RELEASED', reserved: { gte: quantity }, onHand: { gte: quantity } },
      orderBy: { expiryDate: 'asc' },
      select: { id: true },
    });
    if (activeLot) {
      await tx.inventoryLot.updateMany({
        where: { id: activeLot.id, reserved: { gte: quantity }, onHand: { gte: quantity } },
        data: { onHand: { decrement: quantity }, reserved: { decrement: quantity } },
      });
    }
  }

  private async restockLotInTx(
    tx: Tx,
    variantId: string,
    lotNumber: string | null,
    quantity: number,
  ): Promise<void> {
    if (lotNumber) {
      await tx.inventoryLot.updateMany({
        where: { lotNumber },
        data: { onHand: { increment: quantity } },
      });
      return;
    }
    const activeLot = await tx.inventoryLot.findFirst({
      where: { variantId, status: 'RELEASED' },
      orderBy: { expiryDate: 'asc' },
      select: { id: true },
    });
    if (activeLot) {
      await tx.inventoryLot.update({
        where: { id: activeLot.id },
        data: { onHand: { increment: quantity } },
      });
    }
  }
}
