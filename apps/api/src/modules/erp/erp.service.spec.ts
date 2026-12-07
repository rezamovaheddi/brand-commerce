import 'reflect-metadata';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../admin/audit.service';
import { OrdersService } from '../orders/orders.service';
import { InventoryService } from '../inventory/inventory.service';
import { ErpService } from './erp.service';

describe('ErpService (PIM, Referral & Lucky Wheel)', () => {
  let service: ErpService;
  let prismaMock: {
    product: { findUnique: jest.Mock; update: jest.Mock };
    category: { findUnique: jest.Mock };
    productVariant: { findUnique: jest.Mock; update: jest.Mock };
    inventoryItem: { upsert: jest.Mock };
    inventoryLedger: { create: jest.Mock };
    customerProfile: { findUnique: jest.Mock; findMany: jest.Mock; update: jest.Mock; upsert: jest.Mock };
    order: { count: jest.Mock };
    loyaltyLedger: { findFirst: jest.Mock; create: jest.Mock };
    promoCoupon: { create: jest.Mock };
    $transaction: jest.Mock;
  };
  let auditMock: { record: jest.Mock; recordEntityChange: jest.Mock };

  beforeEach(async () => {
    prismaMock = {
      product: { findUnique: jest.fn(), update: jest.fn() },
      category: { findUnique: jest.fn() },
      productVariant: { findUnique: jest.fn(), update: jest.fn() },
      inventoryItem: { upsert: jest.fn() },
      inventoryLedger: { create: jest.fn() },
      customerProfile: { findUnique: jest.fn(), findMany: jest.fn(), update: jest.fn(), upsert: jest.fn() },
      order: { count: jest.fn().mockResolvedValue(0) },
      loyaltyLedger: { findFirst: jest.fn(), create: jest.fn() },
      promoCoupon: { create: jest.fn() },
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(prismaMock)),
    };
    auditMock = {
      record: jest.fn().mockResolvedValue(undefined),
      recordEntityChange: jest.fn().mockResolvedValue(undefined),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ErpService,
        { provide: PrismaService, useValue: prismaMock as unknown as PrismaService },
        { provide: AuditService, useValue: auditMock as unknown as AuditService },
        { provide: OrdersService, useValue: {} as OrdersService },
        { provide: InventoryService, useValue: {} as InventoryService },
      ],
    }).compile();

    service = moduleRef.get(ErpService);
  });

  describe('updateProductExtended()', () => {
    it('rejects duplicate slug with BadRequestException', async () => {
      prismaMock.product.findUnique
        .mockResolvedValueOnce({ id: 'p1', slug: 'old-slug', status: 'ACTIVE', nameFa: 'سرم' })
        .mockResolvedValueOnce({ id: 'p2', slug: 'taken-slug' });

      await expect(
        service.updateProductExtended('p1', { slug: 'taken-slug' }, 'admin-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('updates slug and originCountry and records audit changes', async () => {
      prismaMock.product.findUnique
        .mockResolvedValueOnce({ id: 'p1', slug: 'old-slug', status: 'ACTIVE', nameFa: 'سرم' })
        .mockResolvedValueOnce(null);
      prismaMock.product.update.mockResolvedValue({
        id: 'p1',
        slug: 'new-slug',
        originCountry: 'کره جنوبی',
      });

      const res = await service.updateProductExtended(
        'p1',
        { slug: 'new-slug', originCountry: 'کره جنوبی' },
        'admin-1',
      );
      expect(res.slug).toBe('new-slug');
      expect(prismaMock.product.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'p1' },
          data: expect.objectContaining({ slug: 'new-slug', originCountry: 'کره جنوبی' }),
        }),
      );
      expect(auditMock.recordEntityChange).toHaveBeenCalled();
    });
  });

  describe('updateVariantCostAndPrice()', () => {
    it('rejects negative stock', async () => {
      prismaMock.productVariant.findUnique.mockResolvedValue({
        id: 'v1',
        sku: 'SKU-1',
        priceMinor: 1000,
        unitCostMinor: 500,
        inventory: { onHand: 10 },
      });

      await expect(
        service.updateVariantCostAndPrice('v1', { stock: -3 }, 'admin-1'),
      ).rejects.toThrow(BadRequestException);
    });

    it('updates InventoryItem and creates InventoryLedger ADJUSTMENT when stock changes', async () => {
      prismaMock.productVariant.findUnique.mockResolvedValue({
        id: 'v1',
        sku: 'SKU-1',
        priceMinor: 1000,
        unitCostMinor: 500,
        inventory: { onHand: 10 },
      });
      prismaMock.productVariant.update.mockResolvedValue({ id: 'v1', priceMinor: 1200 });

      await service.updateVariantCostAndPrice('v1', { priceMinor: 1200, stock: 15 }, 'admin-1');

      expect(prismaMock.inventoryItem.upsert).toHaveBeenCalledWith({
        where: { variantId: 'v1' },
        update: { onHand: 15 },
        create: { variantId: 'v1', onHand: 15, reserved: 0 },
      });
      expect(prismaMock.inventoryLedger.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          variantId: 'v1',
          deltaOnHand: 5,
          reason: 'ADJUSTMENT',
          refType: 'erp_variant_edit',
        }),
      });
    });
  });

  describe('claimReferral()', () => {
    it('prevents self-referral', async () => {
      prismaMock.customerProfile.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: 'c1',
          phone: '09123456789',
          referralCode: 'DL-6789',
          loyaltyPoints: 0,
          lifetimeEarnedPoints: 0,
          notesJson: null,
        });

      await expect(service.claimReferral('09123456789', 'DL-6789')).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when referral code does not match any user', async () => {
      prismaMock.customerProfile.findUnique.mockResolvedValue(null);

      await expect(service.claimReferral('09123456789', 'DL-9999')).rejects.toThrow(NotFoundException);
    });

    it('awards +100 to referrer and +50 to invitee', async () => {
      prismaMock.customerProfile.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: 'ref-1',
          phone: '09121112222',
          referralCode: 'DL-2222',
          loyaltyPoints: 100,
          lifetimeEarnedPoints: 100,
          notesJson: null,
        });
      prismaMock.customerProfile.upsert.mockResolvedValue({
        id: 'inv-1',
        phone: '09123456789',
        loyaltyPoints: 50,
        loyaltyTier: 'نقره‌ای',
      });

      const res = await service.claimReferral('09123456789', 'DL-2222');
      expect(res.ok).toBe(true);
      expect(res.inviteePointsAdded).toBe(50);
      expect(res.referrerPointsAdded).toBe(100);
      expect(prismaMock.customerProfile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'ref-1' },
          data: expect.objectContaining({
            loyaltyPoints: { increment: 100 },
            lifetimeEarnedPoints: 200,
          }),
        }),
      );
    });
  });

  describe('spinLoyaltyWheel()', () => {
    it('blocks second spin within 24 hours for same phone', async () => {
      prismaMock.customerProfile.findUnique.mockResolvedValue({ id: 'c1', phone: '09123456789' });
      prismaMock.loyaltyLedger.findFirst.mockResolvedValue({ id: 'led-1', reason: 'WHEEL_SPIN' });

      await expect(service.spinLoyaltyWheel('09123456789')).rejects.toThrow(BadRequestException);
    });

    it('returns a valid prize and creates ledger or coupon', async () => {
      prismaMock.customerProfile.findUnique.mockResolvedValue(null);
      prismaMock.customerProfile.upsert.mockResolvedValue({ id: 'c1', loyaltyPoints: 50 });

      const res = await service.spinLoyaltyWheel('09123456789');
      expect(res.prizeIndex).toBeGreaterThanOrEqual(0);
      expect(res.prizeIndex).toBeLessThan(6);
      expect(res.code).toBeTruthy();
      expect(prismaMock.loyaltyLedger.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ reason: 'WHEEL_SPIN', refType: 'lucky_wheel' }),
        }),
      );
    });
  });
});
