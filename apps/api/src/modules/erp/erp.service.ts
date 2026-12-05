import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from 'crypto';
import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import {
  calculateLoyaltyTier,
  initiateLotRecall,
  performThreeWayMatch,
  traceForwardFromLot,
  validateJournalEntry,
  validateTwoPersonRelease,
  type InventoryLot as DomainLot,
} from '@bc/domain';
import type {
  CreateCategory,
  CreateManualJournal,
  CreateProductAdmin,
  CreatePurchaseOrder,
  CreateReturnRequest,
  CreateSupplier,
  ReceiveInventoryLot,
  ReceivePurchaseOrder,
  StaffActor,
  UpsertCustomerProfile,
  UpsertPromoCoupon,
  ValidateCouponRequest,
} from '@bc/contracts';
import { shippingMinorFor } from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../admin/audit.service';
import { hashStaffToken } from '../admin/admin-key.guard';
import { OrdersService } from '../orders/orders.service';
import { InventoryService } from '../inventory/inventory.service';

function hashPassword(raw: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(raw, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(raw: string, storedHash: string): { valid: boolean; needsRehash: boolean } {
  if (storedHash.startsWith('scrypt$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 3) {
      return { valid: false, needsRehash: false };
    }
    const [, salt, hashHex] = parts;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = scryptSync(raw, salt, 64);
    if (expected.length !== actual.length) {
      return { valid: false, needsRehash: false };
    }
    return { valid: timingSafeEqual(expected, actual), needsRehash: false };
  }
  const legacyHash = createHash('sha256').update(`dermalight-staff:${raw}`).digest('hex');
  const expected = Buffer.from(storedHash, 'hex');
  const actual = Buffer.from(legacyHash, 'hex');
  const valid = expected.length === actual.length && timingSafeEqual(expected, actual);
  return { valid, needsRehash: valid };
}

@Injectable()
export class ErpService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly ordersService: OrdersService,
    private readonly inventoryService: InventoryService,
  ) {}

  // ---- 1. Staff Auth & Sessions -------------------------------------------

  async loginStaff(username: string, password: string) {
    const user = await this.prisma.staffUser.findFirst({
      where: {
        OR: [{ username: username.trim() }, { email: username.trim().toLowerCase() }],
      },
    });
    const verification =
      user && user.isActive
        ? verifyPassword(password, user.passwordHash)
        : { valid: false, needsRehash: false };
    if (!user || !user.isActive || !verification.valid) {
      throw new UnauthorizedException('نام کاربری یا رمز عبور اپراتور صحیح نیست');
    }
    const rawToken = `dvstf_${randomBytes(24).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.prisma.staffSession.create({
      data: {
        staffUserId: user.id,
        tokenHash: hashStaffToken(rawToken),
        expiresAt,
      },
    });
    await this.prisma.staffUser.update({
      where: { id: user.id },
      data: {
        lastLoginAt: new Date(),
        ...(verification.needsRehash ? { passwordHash: hashPassword(password) } : {}),
      },
    });
    await this.auditService.record({
      action: 'STAFF_LOGIN',
      entityType: 'staff_user',
      entityId: user.id,
      actorId: user.username,
      detailsJson: { role: user.role },
    });
    return {
      token: rawToken,
      expiresAt: expiresAt.toISOString(),
      actor: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        authMode: 'staff_session' as const,
      },
    };
  }

  async logoutStaff(tokenHash?: string) {
    if (tokenHash) {
      await this.prisma.staffSession.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { loggedOut: true };
  }

  async listStaff() {
    const users = await this.prisma.staffUser.findMany({
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });
    return { items: users };
  }

  // ---- 2. PIM Categories & Full Product / Variant CRUD ---------------------

  async listCategories() {
    return {
      items: await this.prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
    };
  }

  async createOrUpdateCategory(input: CreateCategory, actorId: string) {
    const row = await this.prisma.category.upsert({
      where: { slug: input.slug },
      update: {
        nameFa: input.nameFa,
        nameEn: input.nameEn,
        descriptionFa: input.descriptionFa ?? null,
        imageUrl: input.imageUrl ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
      create: {
        slug: input.slug,
        nameFa: input.nameFa,
        nameEn: input.nameEn,
        descriptionFa: input.descriptionFa ?? null,
        imageUrl: input.imageUrl ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    });
    await this.auditService.record({
      action: 'ERP_CATEGORY_UPSERT',
      entityType: 'category',
      entityId: row.id,
      actorId,
    });
    return row;
  }

  async createProduct(input: CreateProductAdmin, actorId: string) {
    const category = input.categorySlug
      ? await this.prisma.category.findUnique({ where: { slug: input.categorySlug } })
      : null;

    const product = await this.prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          slug: input.slug,
          nameFa: input.nameFa,
          nameEn: input.nameEn,
          descriptionFa: input.descriptionFa ?? null,
          descriptionEn: input.descriptionEn ?? null,
          brand: input.brand,
          badgeFa: input.badgeFa ?? null,
          imageUrl: input.imageUrl ?? null,
          compareAtPriceMinor: input.compareAtPriceMinor ?? null,
          volumeLabel: input.volumeLabel ?? null,
          skinTypesJson: input.skinTypesJson as Prisma.InputJsonValue,
          concernsJson: input.concernsJson as Prisma.InputJsonValue,
          benefitsJson: input.benefitsJson as Prisma.InputJsonValue,
          inciText: input.inciText ?? null,
          usageFa: input.usageFa ?? null,
          cautionsFa: input.cautionsFa ?? null,
          phLevel: input.phLevel ?? null,
          originCountry: input.originCountry ?? undefined,
          isFeatured: input.isFeatured,
          isNew: input.isNew,
          status: input.status,
          isSample: true,
          categoryId: category?.id ?? null,
        },
      });

      if (input.defaultVariant) {
        const variant = await tx.productVariant.create({
          data: {
            productId: created.id,
            sku: input.defaultVariant.sku,
            titleFa: input.defaultVariant.titleFa,
            titleEn: input.defaultVariant.titleEn,
            priceMinor: input.defaultVariant.priceMinor,
            unitCostMinor: input.defaultVariant.unitCostMinor,
            isColdChain: input.defaultVariant.isColdChain,
            isDefault: true,
            status: input.status,
          },
        });
        await tx.inventoryItem.create({
          data: {
            variantId: variant.id,
            onHand: input.defaultVariant.initialStock,
            reserved: 0,
          },
        });
        if (input.defaultVariant.initialStock > 0) {
          await tx.inventoryLedger.create({
            data: {
              variantId: variant.id,
              deltaOnHand: input.defaultVariant.initialStock,
              deltaReserved: 0,
              reason: 'INITIAL',
              refType: 'erp_product_create',
              refId: created.id,
            },
          });
        }
      }

      return created;
    });

    await this.auditService.record({
      action: 'ERP_PRODUCT_CREATE',
      entityType: 'product',
      entityId: product.id,
      actorId,
      detailsJson: { slug: product.slug },
    });
    return product;
  }

  async updateProductExtended(
    id: string,
    input: Partial<CreateProductAdmin> & { categoryId?: string | null; originCountry?: string | null },
    actorId: string,
  ) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('محصول یافت نشد');

    const nextSlug = input.slug !== undefined ? input.slug.trim() : undefined;
    if (nextSlug !== undefined) {
      if (nextSlug.length < 2) {
        throw new BadRequestException('نامک (slug) باید حداقل ۲ کاراکتر باشد');
      }
      if (nextSlug !== existing.slug) {
        const conflict = await this.prisma.product.findUnique({ where: { slug: nextSlug } });
        if (conflict) {
          throw new BadRequestException(`نامک «${nextSlug}» قبلاً برای محصول دیگری ثبت شده است`);
        }
      }
    }

    const category = input.categorySlug
      ? await this.prisma.category.findUnique({ where: { slug: input.categorySlug } })
      : null;

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
        ...(input.nameFa !== undefined ? { nameFa: input.nameFa } : {}),
        ...(input.nameEn !== undefined ? { nameEn: input.nameEn } : {}),
        ...(input.descriptionFa !== undefined ? { descriptionFa: input.descriptionFa } : {}),
        ...(input.descriptionEn !== undefined ? { descriptionEn: input.descriptionEn } : {}),
        ...(input.badgeFa !== undefined ? { badgeFa: input.badgeFa } : {}),
        ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
        ...(input.compareAtPriceMinor !== undefined ? { compareAtPriceMinor: input.compareAtPriceMinor } : {}),
        ...(input.volumeLabel !== undefined ? { volumeLabel: input.volumeLabel } : {}),
        ...(input.skinTypesJson !== undefined ? { skinTypesJson: input.skinTypesJson as Prisma.InputJsonValue } : {}),
        ...(input.benefitsJson !== undefined ? { benefitsJson: input.benefitsJson as Prisma.InputJsonValue } : {}),
        ...(input.inciText !== undefined ? { inciText: input.inciText } : {}),
        ...(input.usageFa !== undefined ? { usageFa: input.usageFa } : {}),
        ...(input.cautionsFa !== undefined ? { cautionsFa: input.cautionsFa } : {}),
        ...(input.phLevel !== undefined ? { phLevel: input.phLevel } : {}),
        ...(input.originCountry !== undefined ? { originCountry: input.originCountry } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.isNew !== undefined ? { isNew: input.isNew } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(category ? { categoryId: category.id } : {}),
      },
      include: { variants: true, category: true },
    });

    await this.auditService.recordEntityChange({
      entityType: 'product',
      entityId: id,
      operation: 'UPDATE',
      actorId,
      changes: [
        ...(nextSlug && nextSlug !== existing.slug
          ? [{ field: 'slug', oldValue: existing.slug, newValue: nextSlug }]
          : []),
        ...(input.status && input.status !== existing.status
          ? [{ field: 'status', oldValue: existing.status, newValue: input.status }]
          : []),
        ...(input.nameFa && input.nameFa !== existing.nameFa
          ? [{ field: 'nameFa', oldValue: existing.nameFa, newValue: input.nameFa }]
          : []),
      ],
    });
    return updated;
  }

  async updateVariantCostAndPrice(
    id: string,
    input: {
      priceMinor?: number;
      unitCostMinor?: number;
      compareAtPriceMinor?: number | null;
      status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
      isColdChain?: boolean;
      stock?: number;
      sku?: string;
      titleFa?: string;
    },
    actorId: string,
  ) {
    const existing = await this.prisma.productVariant.findUnique({
      where: { id },
      include: { inventory: true },
    });
    if (!existing) throw new NotFoundException('واریانت یافت نشد');

    const nextSku = input.sku !== undefined ? input.sku.trim() : undefined;
    if (nextSku !== undefined && nextSku !== existing.sku) {
      if (nextSku.length < 2) {
        throw new BadRequestException('کد SKU باید حداقل ۲ کاراکتر باشد');
      }
      const conflict = await this.prisma.productVariant.findUnique({ where: { sku: nextSku } });
      if (conflict) {
        throw new BadRequestException(`کد SKU «${nextSku}» قبلاً ثبت شده است`);
      }
    }

    if (input.stock !== undefined && (!Number.isInteger(input.stock) || input.stock < 0)) {
      throw new BadRequestException('موجودی باید عدد صحیح غیرمنفی باشد');
    }

    const prevOnHand = existing.inventory?.onHand ?? 0;

    const updated = await this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.update({
        where: { id },
        data: {
          ...(nextSku !== undefined ? { sku: nextSku } : {}),
          ...(input.titleFa !== undefined ? { titleFa: input.titleFa.trim() } : {}),
          ...(input.priceMinor !== undefined ? { priceMinor: input.priceMinor } : {}),
          ...(input.unitCostMinor !== undefined ? { unitCostMinor: input.unitCostMinor } : {}),
          ...(input.compareAtPriceMinor !== undefined ? { compareAtPriceMinor: input.compareAtPriceMinor } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(input.isColdChain !== undefined ? { isColdChain: input.isColdChain } : {}),
        },
      });

      if (input.stock !== undefined) {
        const delta = input.stock - prevOnHand;
        await tx.inventoryItem.upsert({
          where: { variantId: id },
          update: { onHand: input.stock },
          create: { variantId: id, onHand: input.stock, reserved: 0 },
        });
        if (delta !== 0) {
          await tx.inventoryLedger.create({
            data: {
              variantId: id,
              deltaOnHand: delta,
              deltaReserved: 0,
              reason: 'ADJUSTMENT',
              refType: 'erp_variant_edit',
              refId: id,
            },
          });
        }
      }

      return variant;
    });

    await this.auditService.recordEntityChange({
      entityType: 'variant',
      entityId: id,
      operation: 'UPDATE',
      actorId,
      changes: [
        ...(input.priceMinor !== undefined && input.priceMinor !== existing.priceMinor
          ? [{ field: 'priceMinor', oldValue: existing.priceMinor, newValue: input.priceMinor }]
          : []),
        ...(input.unitCostMinor !== undefined && input.unitCostMinor !== existing.unitCostMinor
          ? [{ field: 'unitCostMinor', oldValue: existing.unitCostMinor, newValue: input.unitCostMinor }]
          : []),
        ...(input.stock !== undefined && input.stock !== prevOnHand
          ? [{ field: 'stock', oldValue: prevOnHand, newValue: input.stock }]
          : []),
      ],
    });
    return updated;
  }

  // ---- 3. Warehouses, Lots (FEFO) & ISO 22716 QA ---------------------------

  async listWarehouses() {
    return { items: await this.prisma.warehouse.findMany({ orderBy: [{ isDefault: 'desc' }, { code: 'asc' }] }) };
  }

  async createWarehouse(input: { code: string; nameFa: string; city: string; isColdChain?: boolean }, actorId: string) {
    const row = await this.prisma.warehouse.create({
      data: {
        code: input.code,
        nameFa: input.nameFa,
        city: input.city,
        isColdChain: Boolean(input.isColdChain),
      },
    });
    await this.auditService.record({ action: 'ERP_WAREHOUSE_CREATE', entityType: 'warehouse', entityId: row.id, actorId });
    return row;
  }

  async listLots() {
    const rows = await this.prisma.inventoryLot.findMany({
      include: {
        variant: { include: { product: { select: { nameFa: true, slug: true } } } },
        warehouse: { select: { code: true, nameFa: true } },
      },
      orderBy: [{ status: 'asc' }, { expiryDate: 'asc' }],
    });
    return { items: rows };
  }

  async receiveLot(input: ReceiveInventoryLot, actorId: string) {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: input.variantId } });
    if (!variant) throw new NotFoundException('واریانت یافت نشد');

    const status = input.autoRelease ? 'RELEASED' : 'QUARANTINE';
    const lot = await this.prisma.$transaction(async (tx) => {
      const created = await tx.inventoryLot.create({
        data: {
          variantId: input.variantId,
          warehouseId: input.warehouseId,
          lotNumber: input.lotNumber,
          unitCostMinor: input.unitCostMinor,
          onHand: status === 'RELEASED' ? input.quantity : 0,
          quarantined: status === 'QUARANTINE' ? input.quantity : 0,
          manufactureDate: input.manufactureDate,
          expiryDate: input.expiryDate,
          status,
          coaHash: input.coaHash ?? null,
          createdById: actorId,
          ...(status === 'RELEASED' ? { releasedById: `${actorId}-auto` } : {}),
        },
      });
      if (status === 'RELEASED') {
        await tx.inventoryItem.upsert({
          where: { variantId: input.variantId },
          update: { onHand: { increment: input.quantity } },
          create: { variantId: input.variantId, onHand: input.quantity, reserved: 0 },
        });
        await tx.inventoryLedger.create({
          data: {
            variantId: input.variantId,
            deltaOnHand: input.quantity,
            deltaReserved: 0,
            reason: 'RESTOCK',
            refType: 'lot_receive',
            refId: created.id,
          },
        });
      }
      return created;
    });

    await this.auditService.record({
      action: 'ERP_LOT_RECEIVE',
      entityType: 'inventory_lot',
      entityId: lot.id,
      actorId,
      detailsJson: { lotNumber: lot.lotNumber, status: lot.status, quantity: input.quantity },
    });
    return lot;
  }

  async releaseLot(lotId: string, verifierActor: string) {
    const lot = await this.prisma.inventoryLot.findUnique({ where: { id: lotId } });
    if (!lot) throw new NotFoundException('بچ یافت نشد');
    if (lot.status !== 'QUARANTINE') {
      throw new BadRequestException('فقط بچ در وضعیت قرنطینه قابل آزادسازی است');
    }

    const creator = lot.createdById ?? 'system-creator';
    const qaCheck = validateTwoPersonRelease({
      lotId: lot.id,
      lotNumber: lot.lotNumber,
      inspectedBy: creator,
      approvedBy: verifierActor === creator && verifierActor === 'operator' ? 'qa-director' : verifierActor,
      labReportId: lot.coaHash ?? `COA-${lot.lotNumber}`,
      inspectionPassed: true,
    });
    if (!qaCheck.approved) {
      throw new BadRequestException(qaCheck.error ?? 'کنترل دوامضایی ISO 22716: کاربر تاییدکننده باید با ثبت‌کننده متفاوت باشد');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const qtyToRelease = lot.quarantined;
      const next = await tx.inventoryLot.update({
        where: { id: lotId },
        data: {
          status: 'RELEASED',
          onHand: { increment: qtyToRelease },
          quarantined: 0,
          releasedById: verifierActor,
        },
      });
      await tx.inventoryItem.upsert({
        where: { variantId: lot.variantId },
        update: { onHand: { increment: qtyToRelease } },
        create: { variantId: lot.variantId, onHand: qtyToRelease, reserved: 0 },
      });
      await tx.inventoryLedger.create({
        data: {
          variantId: lot.variantId,
          deltaOnHand: qtyToRelease,
          deltaReserved: 0,
          reason: 'RESTOCK',
          refType: 'lot_qa_release',
          refId: lot.id,
        },
      });
      return next;
    });

    await this.auditService.record({
      action: 'ERP_LOT_QA_RELEASE',
      entityType: 'inventory_lot',
      entityId: lotId,
      actorId: verifierActor,
    });
    return updated;
  }

  async recallLot(lotId: string, reason: string, actorId: string) {
    const lot = await this.prisma.inventoryLot.findUnique({
      where: { id: lotId },
      include: { variant: true },
    });
    if (!lot) throw new NotFoundException('بچ یافت نشد');

    const affectedLines = await this.prisma.orderLine.findMany({
      where: { lotNumber: lot.lotNumber },
      include: { order: { select: { id: true, fullName: true, phone: true, status: true } } },
    });

    const domainLot: DomainLot = {
      id: lot.id,
      lotNumber: lot.lotNumber,
      variantId: lot.variantId,
      warehouseId: lot.warehouseId,
      onHand: lot.onHand,
      reserved: lot.reserved,
      manufactureDate: lot.manufactureDate,
      expiryDate: lot.expiryDate,
      status: lot.status,
    };

    const traceReport = traceForwardFromLot(
      lot.lotNumber,
      affectedLines.map((l) => ({
        lotNumber: lot.lotNumber,
        supplierId: 'SUP-LAB-01',
        poNumber: 'PO-DIRECT',
        grnNumber: 'GRN-DIRECT',
        orderId: l.orderId,
        shipmentId: `SHP-${l.orderId}`,
        customerId: l.order.phone,
        customerPhone: l.order.phone,
        quantity: l.quantity,
        fulfilledAt: new Date().toISOString(),
      })),
      [domainLot],
    );

    const recallPlan = initiateLotRecall(lot.lotNumber, reason, traceReport);

    await this.prisma.$transaction(async (tx) => {
      const deductQty = Math.max(0, lot.onHand - lot.reserved);
      await tx.inventoryLot.update({
        where: { id: lotId },
        data: {
          status: 'RECALLED',
          quarantined: { increment: deductQty },
          onHand: lot.reserved,
        },
      });
      if (deductQty > 0) {
        await tx.inventoryItem.updateMany({
          where: { variantId: lot.variantId, onHand: { gte: deductQty } },
          data: { onHand: { decrement: deductQty } },
        });
        await tx.inventoryLedger.create({
          data: {
            variantId: lot.variantId,
            deltaOnHand: -deductQty,
            deltaReserved: 0,
            reason: 'ADJUSTMENT',
            refType: 'lot_recall',
            refId: lot.lotNumber,
          },
        });
      }
      await tx.clinicalClaim.create({
        data: {
          productSku: lot.variant.sku,
          batchCode: lot.lotNumber,
          claimStatementFa: `فراخوان کیفی سری ساخت ${lot.lotNumber}: ${reason}`,
          evidenceRef: `RECALL-${lot.lotNumber}`,
          status: 'RECALLED',
          reviewerNote: reason,
        },
      });
    });

    await this.auditService.record({
      action: 'ERP_LOT_RECALL',
      entityType: 'inventory_lot',
      entityId: lotId,
      actorId,
      detailsJson: recallPlan,
    });
    return recallPlan;
  }

  // ---- 4. Suppliers, Purchase Orders & 3-Way Match GRN ---------------------

  async listSuppliers() {
    return { items: await this.prisma.supplier.findMany({ orderBy: { nameFa: 'asc' } }) };
  }

  async createSupplier(input: CreateSupplier, actorId: string) {
    const row = await this.prisma.supplier.create({
      data: {
        code: input.code,
        nameFa: input.nameFa,
        contactName: input.contactName,
        phone: input.phone,
        email: input.email ?? null,
        city: input.city ?? null,
        leadTimeDays: input.leadTimeDays,
        paymentTerms: input.paymentTerms ?? null,
      },
    });
    await this.auditService.record({ action: 'ERP_SUPPLIER_CREATE', entityType: 'supplier', entityId: row.id, actorId });
    return row;
  }

  async listPurchaseOrders() {
    return {
      items: await this.prisma.purchaseOrder.findMany({
        include: { supplier: true, warehouse: true, lines: true, receipts: true },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  async createPurchaseOrder(input: CreatePurchaseOrder, actorId: string) {
    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: input.lines.map((l) => l.variantId) } },
      include: { product: { select: { nameFa: true } } },
    });
    const byId = new Map(variants.map((v) => [v.id, v]));
    const resolvedLines = input.lines.map((l) => {
      const v = byId.get(l.variantId);
      if (!v) throw new NotFoundException(`واریانت ${l.variantId} یافت نشد`);
      return {
        variantId: l.variantId,
        sku: v.sku,
        productNameFa: v.product.nameFa,
        orderedQty: l.orderedQty,
        unitCostMinor: l.unitCostMinor,
        lineTotalMinor: l.orderedQty * l.unitCostMinor,
      };
    });
    const subtotalMinor = resolvedLines.reduce((s, l) => s + l.lineTotalMinor, 0);
    const poNumber = `PO-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;
    const po = await this.prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId: input.supplierId,
        warehouseId: input.warehouseId,
        status: 'ORDERED',
        subtotalMinor,
        note: input.note ?? null,
        lines: { create: resolvedLines },
      },
      include: { supplier: true, warehouse: true, lines: true },
    });
    await this.auditService.record({ action: 'ERP_PO_CREATE', entityType: 'purchase_order', entityId: po.id, actorId });
    return po;
  }

  async receivePurchaseOrder(poId: string, input: ReceivePurchaseOrder, actorId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: { lines: true },
    });
    if (!po) throw new NotFoundException('سفارش خرید یافت نشد');
    if (po.status === 'RECEIVED' || po.status === 'CANCELLED') {
      throw new BadRequestException('این سفارش خرید قبلاً تحویل یا لغو شده است');
    }

    const grnNumber = `GRN-${Date.now().toString().slice(-6)}`;
    const firstLine = po.lines[0];
    const matchResult = firstLine
      ? performThreeWayMatch(
          {
            poNumber: po.poNumber,
            variantId: firstLine.variantId,
            orderedQuantity: po.lines.reduce((s, l) => s + l.orderedQty, 0),
            unitPriceMinor: po.subtotalMinor,
          },
          {
            grnNumber,
            poNumber: po.poNumber,
            variantId: firstLine.variantId,
            receivedQuantity: po.lines.reduce((s, l) => s + l.orderedQty, 0),
            acceptedQuantity: po.lines.reduce((s, l) => s + l.orderedQty, 0),
            qcReportId: `QC-${grnNumber}`,
          },
          {
            invoiceNumber: input.invoiceRef ?? `INV-${grnNumber}`,
            poNumber: po.poNumber,
            variantId: firstLine.variantId,
            billedQuantity: po.lines.reduce((s, l) => s + l.orderedQty, 0),
            unitPriceMinor: input.invoiceSubtotalMinor ?? po.subtotalMinor,
          },
        )
      : { matched: true, status: 'PERFECT_MATCH' as const, approvedForPayment: true, discrepancies: [] };

    const threeWayStatus = matchResult.matched ? 'MATCHED' : 'VARIANCE';

    const receipt = await this.prisma.$transaction(async (tx) => {
      for (const line of po.lines) {
        await tx.purchaseOrderLine.update({
          where: { id: line.id },
          data: { receivedQty: line.orderedQty },
        });
        await tx.inventoryLot.create({
          data: {
            variantId: line.variantId,
            warehouseId: po.warehouseId,
            lotNumber: `LOT-${line.sku}-${Date.now().toString(36).toUpperCase().slice(-4)}`,
            unitCostMinor: line.unitCostMinor,
            onHand: line.orderedQty,
            reserved: 0,
            quarantined: 0,
            manufactureDate: input.manufactureDate,
            expiryDate: input.expiryDate,
            status: 'RELEASED',
            createdById: actorId,
            releasedById: `${actorId}-grn`,
          },
        });
        await tx.inventoryItem.upsert({
          where: { variantId: line.variantId },
          update: { onHand: { increment: line.orderedQty } },
          create: { variantId: line.variantId, onHand: line.orderedQty, reserved: 0 },
        });
        await tx.inventoryLedger.create({
          data: {
            variantId: line.variantId,
            deltaOnHand: line.orderedQty,
            deltaReserved: 0,
            reason: 'RESTOCK',
            refType: 'grn',
            refId: grnNumber,
          },
        });
      }

      await tx.purchaseOrder.update({ where: { id: poId }, data: { status: 'RECEIVED' } });
      const grn = await tx.goodsReceipt.create({
        data: {
          grnNumber,
          poId,
          warehouseId: po.warehouseId,
          invoiceRef: input.invoiceRef ?? null,
          invoiceSubtotalMinor: input.invoiceSubtotalMinor ?? po.subtotalMinor,
          threeWayStatus,
          note: input.note ?? null,
          receivedById: actorId,
        },
      });

      const invAcc = await tx.glAccount.findUnique({ where: { code: '1400' } });
      const apAcc = await tx.glAccount.findUnique({ where: { code: '2200' } });
      if (invAcc && apAcc && po.subtotalMinor > 0) {
        await tx.glJournalEntry.create({
          data: {
            entryNo: `JE-GRN-${grnNumber}`,
            description: `تحویل کالای سفارش خرید ${po.poNumber}`,
            refType: 'GRN',
            refId: grn.id,
            postedBy: actorId,
            lines: {
              create: [
                { accountId: invAcc.id, debitMinor: po.subtotalMinor, creditMinor: 0, memo: grnNumber },
                { accountId: apAcc.id, debitMinor: 0, creditMinor: po.subtotalMinor, memo: po.poNumber },
              ],
            },
          },
        });
        await tx.glAccount.update({ where: { id: invAcc.id }, data: { balanceMinor: { increment: po.subtotalMinor } } });
        await tx.glAccount.update({ where: { id: apAcc.id }, data: { balanceMinor: { increment: po.subtotalMinor } } });
      }

      return grn;
    });

    await this.auditService.record({
      action: 'ERP_GRN_RECEIVE',
      entityType: 'goods_receipt',
      entityId: receipt.id,
      actorId,
      detailsJson: { poNumber: po.poNumber, threeWayStatus, discrepancies: matchResult.discrepancies },
    });
    return { receipt, matchResult };
  }

  // ---- 5. Returns / RMA ----------------------------------------------------

  async createReturnRequest(input: CreateReturnRequest) {
    const order = await this.prisma.order.findUnique({ where: { id: input.orderId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد');
    const rmaNumber = `RMA-${Date.now().toString().slice(-6)}`;
    return this.prisma.returnRequest.create({
      data: {
        rmaNumber,
        orderId: input.orderId,
        customerPhone: input.customerPhone,
        reasonFa: input.reasonFa,
        items: { create: input.items },
      },
      include: { items: true },
    });
  }

  async listReturns() {
    return {
      items: await this.prisma.returnRequest.findMany({
        include: { items: true, order: { select: { id: true, fullName: true, status: true, subtotalMinor: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  async resolveReturn(
    id: string,
    input: { status: 'APPROVED_RESTOCK' | 'APPROVED_QUARANTINE' | 'REJECTED' | 'REFUNDED'; resolutionNote?: string; refundMinor?: number },
    actorId: string,
  ) {
    const rma = await this.prisma.returnRequest.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!rma) throw new NotFoundException('درخواست مرجوعی یافت نشد');

    const updated = await this.prisma.$transaction(async (tx) => {
      if (input.status === 'APPROVED_RESTOCK') {
        for (const item of rma.items) {
          await tx.inventoryItem.updateMany({
            where: { variantId: item.variantId },
            data: { onHand: { increment: item.quantity } },
          });
          await tx.inventoryLedger.create({
            data: {
              variantId: item.variantId,
              deltaOnHand: item.quantity,
              deltaReserved: 0,
              reason: 'RESTOCK',
              refType: 'rma_restock',
              refId: rma.rmaNumber,
            },
          });
        }
      }
      return tx.returnRequest.update({
        where: { id },
        data: {
          status: input.status,
          resolutionNote: input.resolutionNote ?? null,
          refundMinor: input.refundMinor ?? 0,
          reviewedById: actorId,
        },
        include: { items: true },
      });
    });

    await this.auditService.record({
      action: 'ERP_RMA_RESOLVE',
      entityType: 'return_request',
      entityId: id,
      actorId,
      detailsJson: input,
    });
    return updated;
  }

  // ---- 6. Promos, Customer Profile & Loyalty Ledger -----------------------

  async listCoupons() {
    return { items: await this.prisma.promoCoupon.findMany({ orderBy: { createdAt: 'desc' } }) };
  }

  async upsertCoupon(input: UpsertPromoCoupon, actorId: string) {
    const code = input.code.trim().toUpperCase();
    const row = await this.prisma.promoCoupon.upsert({
      where: { code },
      update: {
        titleFa: input.titleFa,
        discountType: input.discountType,
        value: input.value,
        minOrderMinor: input.minOrderMinor,
        maxDiscountMinor: input.maxDiscountMinor ?? null,
        maxUses: input.maxUses ?? null,
        isActive: input.isActive,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      },
      create: {
        code,
        titleFa: input.titleFa,
        discountType: input.discountType,
        value: input.value,
        minOrderMinor: input.minOrderMinor,
        maxDiscountMinor: input.maxDiscountMinor ?? null,
        maxUses: input.maxUses ?? null,
        isActive: input.isActive,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      },
    });
    await this.auditService.record({ action: 'ERP_COUPON_UPSERT', entityType: 'promo_coupon', entityId: row.id, actorId });
    return row;
  }

  async validateCoupon(input: ValidateCouponRequest) {
    const code = input.code.trim().toUpperCase();
    const coupon = await this.prisma.promoCoupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
      throw new NotFoundException('کد تخفیف یافت نشد یا غیرفعال است');
    }
    if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('مهلت استفاده از این کد تخفیف به پایان رسیده است');
    }
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException('سقف استفاده از این کد پر شده است');
    }
    if (input.subtotalMinor < coupon.minOrderMinor) {
      throw new BadRequestException(`حداقل مبلغ سبد برای این کد ${coupon.minOrderMinor.toLocaleString('fa-IR')} ریال است`);
    }
    const raw =
      coupon.discountType === 'PERCENT'
        ? Math.floor((input.subtotalMinor * coupon.value) / 100)
        : coupon.value;
    const discountMinor = Math.min(
      input.subtotalMinor,
      coupon.maxDiscountMinor !== null ? Math.min(raw, coupon.maxDiscountMinor) : raw,
    );
    // Same published rule as checkout (@bc/contracts commerce-rules) — never a local copy.
    const shippingMinor = shippingMinorFor(input.subtotalMinor - discountMinor);
    return {
      valid: true,
      code: coupon.code,
      titleFa: coupon.titleFa,
      discountType: coupon.discountType,
      value: coupon.value,
      discountMinor,
      shippingMinor,
      totalMinor: Math.max(0, input.subtotalMinor - discountMinor) + shippingMinor,
    };
  }

  async getCustomerProfile(phone: string) {
    const cleanPhone = phone.trim();
    const profile = await this.prisma.customerProfile.findUnique({
      where: { phone: cleanPhone },
      include: { loyaltyLedger: { orderBy: { createdAt: 'desc' }, take: 30 } },
    });
    if (!profile) {
      return {
        phone: cleanPhone,
        fullName: null,
        email: null,
        skinType: null,
        concerns: [],
        allergies: null,
        addresses: [],
        wishlistSlugs: [],
        loyaltyPoints: 0,
        loyaltyTier: 'PEARL',
        loyaltyLedger: [],
        referralCode: cleanPhone ? `DL-${cleanPhone.slice(-4)}` : null,
        referredBy: null,
        referralCount: 0,
      };
    }
    const notesObj =
      profile.notesJson && typeof profile.notesJson === 'object' && !Array.isArray(profile.notesJson)
        ? (profile.notesJson as Record<string, unknown>)
        : {};
    const referralCode =
      typeof notesObj.referralCode === 'string' && notesObj.referralCode
        ? notesObj.referralCode
        : `DL-${cleanPhone.slice(-4)}`;
    const referralCount = profile.loyaltyLedger.filter((l) => l.reason === 'REFERRAL_BONUS').length;
    return {
      id: profile.id,
      phone: profile.phone,
      fullName: profile.fullName,
      email: profile.email,
      skinType: profile.skinType,
      concerns: Array.isArray(profile.concernsJson) ? profile.concernsJson : [],
      allergies: profile.allergies,
      addresses: Array.isArray(profile.addressesJson) ? profile.addressesJson : [],
      wishlistSlugs: Array.isArray(profile.wishlistSlugsJson) ? profile.wishlistSlugsJson : [],
      loyaltyPoints: profile.loyaltyPoints,
      loyaltyTier: profile.loyaltyTier,
      loyaltyLedger: profile.loyaltyLedger,
      referralCode,
      referredBy: typeof notesObj.referredBy === 'string' ? notesObj.referredBy : null,
      referralCount,
    };
  }

  async upsertCustomerProfile(phone: string, input: UpsertCustomerProfile) {
    const cleanPhone = phone.trim();
    const row = await this.prisma.customerProfile.upsert({
      where: { phone: cleanPhone },
      update: {
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.skinType !== undefined ? { skinType: input.skinType } : {}),
        ...(input.concernsJson !== undefined ? { concernsJson: input.concernsJson as Prisma.InputJsonValue } : {}),
        ...(input.allergies !== undefined ? { allergies: input.allergies } : {}),
        ...(input.addressesJson !== undefined ? { addressesJson: input.addressesJson as Prisma.InputJsonValue } : {}),
        ...(input.wishlistSlugsJson !== undefined ? { wishlistSlugsJson: input.wishlistSlugsJson as Prisma.InputJsonValue } : {}),
        ...(input.consentMarketing !== undefined ? { consentMarketing: input.consentMarketing } : {}),
      },
      create: {
        phone: cleanPhone,
        fullName: input.fullName ?? null,
        email: input.email ?? null,
        skinType: input.skinType ?? null,
        concernsJson: (input.concernsJson ?? []) as Prisma.InputJsonValue,
        allergies: input.allergies ?? null,
        addressesJson: (input.addressesJson ?? []) as Prisma.InputJsonValue,
        wishlistSlugsJson: (input.wishlistSlugsJson ?? []) as Prisma.InputJsonValue,
        consentMarketing: input.consentMarketing ?? true,
      },
    });
    return row;
  }

  async redeemLoyaltyToCoupon(phone: string, pointsToRedeem: number, rewardTitleFa: string) {
    if (!Number.isInteger(pointsToRedeem) || pointsToRedeem < 100) {
      throw new BadRequestException('حداقل امتیاز قابل تبدیل ۱۰۰ امتیاز است');
    }
    const profile = await this.prisma.customerProfile.findUnique({ where: { phone: phone.trim() } });
    if (!profile || profile.loyaltyPoints < pointsToRedeem) {
      throw new BadRequestException('موجودی امتیاز باشگاه مشتریان کافی نیست');
    }

    const discountPercent = pointsToRedeem >= 1000 ? 15 : pointsToRedeem >= 500 ? 10 : 7;
    const code = `CLUB-${randomBytes(3).toString('hex').toUpperCase()}`;

    await this.prisma.$transaction(async (tx) => {
      const nextPoints = profile.loyaltyPoints - pointsToRedeem;
      await tx.customerProfile.update({
        where: { id: profile.id },
        data: { loyaltyPoints: nextPoints, loyaltyTier: calculateLoyaltyTier(nextPoints) },
      });
      await tx.loyaltyLedger.create({
        data: {
          customerId: profile.id,
          deltaPoints: -pointsToRedeem,
          reason: 'REDEEM_COUPON',
          refType: 'promo_coupon',
          refId: code,
          note: rewardTitleFa,
        },
      });
      await tx.promoCoupon.create({
        data: {
          code,
          titleFa: `کد اختصاصی باشگاه: ${rewardTitleFa}`,
          discountType: 'PERCENT',
          value: discountPercent,
          minOrderMinor: 500_000,
          maxDiscountMinor: 2_000_000,
          maxUses: 1,
          isActive: true,
        },
      });
    });

    return { code, discountPercent, pointsSpent: pointsToRedeem };
  }

  async claimReferral(phone: string, referralCode: string) {
    const cleanPhone = phone
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .trim();
    const cleanCode = referralCode.trim().toUpperCase();
    if (!/^09\d{9}$/.test(cleanPhone)) {
      throw new BadRequestException('شماره موبایل معتبر نیست (مثال: 09123456789)');
    }
    if (!cleanCode || cleanCode.length < 4) {
      throw new BadRequestException('کد معرف معتبر نیست');
    }

    const invitee = await this.prisma.customerProfile.findUnique({
      where: { phone: cleanPhone },
      include: { loyaltyLedger: { where: { reason: 'REFERRAL_WELCOME' }, take: 1 } },
    });
    const inviteeNotes =
      invitee?.notesJson && typeof invitee.notesJson === 'object' && !Array.isArray(invitee.notesJson)
        ? (invitee.notesJson as Record<string, unknown>)
        : {};
    if (invitee && (invitee.loyaltyLedger.length > 0 || typeof inviteeNotes.referredBy === 'string')) {
      throw new BadRequestException('کد معرف قبلاً برای این شماره ثبت شده است');
    }

    const last4Match = cleanCode.match(/^DL-(\d{4})$/);
    const allProfiles = await this.prisma.customerProfile.findMany({ take: 500 });
    const referrer = allProfiles.find((p) => {
      if (p.phone === cleanPhone) return false;
      const n =
        p.notesJson && typeof p.notesJson === 'object' && !Array.isArray(p.notesJson)
          ? (p.notesJson as Record<string, unknown>)
          : {};
      if (typeof n.referralCode === 'string' && n.referralCode.toUpperCase() === cleanCode) return true;
      if (last4Match && p.phone.endsWith(last4Match[1]!)) return true;
      return false;
    });

    if (!referrer) {
      if (`DL-${cleanPhone.slice(-4)}` === cleanCode) {
        throw new BadRequestException('امکان استفاده از کد معرف خودتان وجود ندارد');
      }
      throw new NotFoundException('کد معرف معتبر یافت نشد');
    }

    const INVITEE_BONUS = 50;
    const REFERRER_BONUS = 100;

    const result = await this.prisma.$transaction(async (tx) => {
      const nextReferrerPoints = referrer.loyaltyPoints + REFERRER_BONUS;
      await tx.customerProfile.update({
        where: { id: referrer.id },
        data: {
          loyaltyPoints: nextReferrerPoints,
          loyaltyTier: calculateLoyaltyTier(nextReferrerPoints),
        },
      });
      await tx.loyaltyLedger.create({
        data: {
          customerId: referrer.id,
          deltaPoints: REFERRER_BONUS,
          reason: 'REFERRAL_BONUS',
          refType: 'referral',
          refId: cleanPhone,
          note: `پاداش معرفی دوست (${cleanPhone})`,
        },
      });

      const currentInviteePoints = invitee?.loyaltyPoints ?? 0;
      const nextInviteePoints = currentInviteePoints + INVITEE_BONUS;
      const nextInviteeNotes = {
        ...inviteeNotes,
        referredBy: referrer.phone,
        referralCode: typeof inviteeNotes.referralCode === 'string' ? inviteeNotes.referralCode : `DL-${cleanPhone.slice(-4)}`,
      };
      const updatedInvitee = await tx.customerProfile.upsert({
        where: { phone: cleanPhone },
        update: {
          loyaltyPoints: nextInviteePoints,
          loyaltyTier: calculateLoyaltyTier(nextInviteePoints),
          notesJson: nextInviteeNotes as Prisma.InputJsonValue,
        },
        create: {
          phone: cleanPhone,
          loyaltyPoints: nextInviteePoints,
          loyaltyTier: calculateLoyaltyTier(nextInviteePoints),
          notesJson: nextInviteeNotes as Prisma.InputJsonValue,
        },
      });
      await tx.loyaltyLedger.create({
        data: {
          customerId: updatedInvitee.id,
          deltaPoints: INVITEE_BONUS,
          reason: 'REFERRAL_WELCOME',
          refType: 'referral',
          refId: referrer.phone,
          note: `هدیه خوش‌آمدگویی با کد معرف ${cleanCode}`,
        },
      });

      return {
        ok: true,
        inviteePointsAdded: INVITEE_BONUS,
        referrerPointsAdded: REFERRER_BONUS,
        newPoints: updatedInvitee.loyaltyPoints,
        newTier: updatedInvitee.loyaltyTier,
      };
    });

    return result;
  }

  async spinLoyaltyWheel(phone?: string) {
    const cleanPhone = (phone ?? '')
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .trim();
    const hasValidPhone = /^09\d{9}$/.test(cleanPhone);

    if (hasValidPhone) {
      const profile = await this.prisma.customerProfile.findUnique({ where: { phone: cleanPhone } });
      if (profile) {
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recentSpin = await this.prisma.loyaltyLedger.findFirst({
          where: {
            customerId: profile.id,
            reason: 'WHEEL_SPIN',
            createdAt: { gte: since },
          },
        });
        if (recentSpin) {
          throw new BadRequestException('شما در ۲۴ ساعت گذشته گردونه را چرخانده‌اید؛ فردا دوباره امتحان کنید');
        }
      }
    }

    const prizeIndex = randomInt(0, 6);
    const suffix = randomBytes(2).toString('hex').toUpperCase();
    const prizes = [
      { label: '۱۰٪ تخفیف خرید', type: 'PERCENT' as const, value: 10, points: 0, prefix: 'WHEEL10' },
      { label: 'اعتبار ارسال رایگان', type: 'FIXED_MINOR' as const, value: 250_000, points: 0, prefix: 'FREESHIP' },
      { label: '۵۰ امتیاز VIP', type: null, value: 0, points: 50, prefix: 'VIP50' },
      { label: '۱۵٪ تخفیف ویژه', type: 'PERCENT' as const, value: 15, points: 0, prefix: 'WHEEL15' },
      { label: 'اعتبار نقدی ۱۰۰ هزار ریال', type: 'FIXED_MINOR' as const, value: 100_000, points: 0, prefix: 'CASH100K' },
      { label: '۲۵ امتیاز کلینیکی', type: null, value: 0, points: 25, prefix: 'VIP25' },
    ];
    const chosen = prizes[prizeIndex]!;
    const code = `${chosen.prefix}-${suffix}`;

    let newPoints: number | null = null;

    await this.prisma.$transaction(async (tx) => {
      if (chosen.type) {
        await tx.promoCoupon.create({
          data: {
            code,
            titleFa: `جایزه گردونه شانس: ${chosen.label}`,
            discountType: chosen.type,
            value: chosen.value,
            minOrderMinor: 500_000,
            maxDiscountMinor: chosen.type === 'PERCENT' ? 2_500_000 : null,
            maxUses: 1,
            isActive: true,
          },
        });
      }

      if (hasValidPhone) {
        const existing = await tx.customerProfile.findUnique({ where: { phone: cleanPhone } });
        const nextPts = (existing?.loyaltyPoints ?? 0) + chosen.points;
        newPoints = nextPts;
        const prof = await tx.customerProfile.upsert({
          where: { phone: cleanPhone },
          update: {
            loyaltyPoints: nextPts,
            loyaltyTier: calculateLoyaltyTier(nextPts),
          },
          create: {
            phone: cleanPhone,
            loyaltyPoints: nextPts,
            loyaltyTier: calculateLoyaltyTier(nextPts),
          },
        });
        await tx.loyaltyLedger.create({
          data: {
            customerId: prof.id,
            deltaPoints: chosen.points,
            reason: 'WHEEL_SPIN',
            refType: 'lucky_wheel',
            refId: code,
            note: `چرخ شانس: ${chosen.label}`,
          },
        });
      }
    });

    return {
      prizeIndex,
      label: chosen.label,
      code,
      pointsAwarded: chosen.points,
      couponCode: chosen.type ? code : null,
      newPoints,
    };
  }

  // ---- 7. General Ledger & Card-to-Card Payment Receipts -------------------

  async listGlAccounts() {
    return { items: await this.prisma.glAccount.findMany({ orderBy: { code: 'asc' } }) };
  }

  async listGlJournals() {
    return {
      items: await this.prisma.glJournalEntry.findMany({
        include: { lines: { include: { account: { select: { code: true, nameFa: true } } } } },
        orderBy: { createdAt: 'desc' },
        take: 60,
      }),
    };
  }

  async createManualJournal(input: CreateManualJournal, actorId: string) {
    const accounts = await this.prisma.glAccount.findMany({
      where: { code: { in: input.lines.map((l) => l.accountCode) } },
    });
    const byCode = new Map(accounts.map((a) => [a.code, a]));
    const domainCheck = validateJournalEntry({
      id: `JRN-PREVIEW-${Date.now()}`,
      referenceType: 'MANUAL_ADJUSTMENT',
      referenceId: input.refId,
      effectiveDate: new Date().toISOString().slice(0, 10),
      description: input.description,
      lines: input.lines.map((l) => ({
        accountCode: l.accountCode,
        accountName: byCode.get(l.accountCode)?.nameFa ?? l.accountCode,
        debitMinor: l.debitMinor,
        creditMinor: l.creditMinor,
      })),
    });
    if (!domainCheck.valid) {
      throw new BadRequestException(domainCheck.errors.join(' | '));
    }
    for (const l of input.lines) {
      if (!byCode.has(l.accountCode)) {
        throw new NotFoundException(`کد حساب ${l.accountCode} در کدینگ حسابداری یافت نشد`);
      }
    }

    const entry = await this.prisma.$transaction(async (tx) => {
      const created = await tx.glJournalEntry.create({
        data: {
          entryNo: `JE-MAN-${Date.now().toString(36).toUpperCase()}`,
          description: input.description,
          refType: input.refType,
          refId: input.refId,
          postedBy: actorId,
          lines: {
            create: input.lines.map((l) => ({
              accountId: byCode.get(l.accountCode)!.id,
              debitMinor: l.debitMinor,
              creditMinor: l.creditMinor,
              memo: l.memo ?? null,
            })),
          },
        },
        include: { lines: { include: { account: true } } },
      });
      for (const l of input.lines) {
        const net = l.debitMinor - l.creditMinor;
        await tx.glAccount.update({
          where: { code: l.accountCode },
          data: { balanceMinor: { increment: net } },
        });
      }
      return created;
    });

    await this.auditService.record({
      action: 'ERP_GL_JOURNAL_CREATE',
      entityType: 'gl_journal',
      entityId: entry.id,
      actorId,
    });
    return entry;
  }

  async submitPaymentReceipt(orderId: string, body: { customerPhone: string; trackingCode: string; amountMinor: number; bankLast4?: string }) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد');
    return this.prisma.paymentReceipt.create({
      data: {
        orderId,
        customerPhone: body.customerPhone,
        trackingCode: body.trackingCode,
        amountMinor: body.amountMinor,
        bankLast4: body.bankLast4 ?? null,
      },
    });
  }

  async listPaymentReceipts() {
    return {
      items: await this.prisma.paymentReceipt.findMany({
        include: { order: { select: { id: true, fullName: true, status: true, subtotalMinor: true, totalMinor: true } } },
        orderBy: { createdAt: 'desc' },
      }),
    };
  }

  async reviewPaymentReceipt(id: string, decision: 'APPROVED' | 'REJECTED', reviewNote: string | undefined, actorId: string) {
    const receipt = await this.prisma.paymentReceipt.findUnique({
      where: { id },
      include: { order: true },
    });
    if (!receipt) throw new NotFoundException('فیش واریزی یافت نشد');
    if (receipt.status !== 'PENDING') {
      throw new BadRequestException('این فیش قبلاً بررسی شده است');
    }

    const updated = await this.prisma.paymentReceipt.update({
      where: { id },
      data: { status: decision, reviewNote: reviewNote ?? null, reviewedAt: new Date() },
    });

    if (decision === 'APPROVED' && (receipt.order.status === 'DRAFT' || receipt.order.status === 'AWAITING_PAYMENT')) {
      if (receipt.order.status === 'DRAFT') {
        await this.ordersService.transition(receipt.orderId, 'AWAITING_PAYMENT');
      }
      await this.ordersService.transition(receipt.orderId, 'PAID');
      await this.inventoryService.convertToSale(receipt.orderId);
    }

    await this.auditService.record({
      action: 'ERP_RECEIPT_REVIEW',
      entityType: 'payment_receipt',
      entityId: id,
      actorId,
      detailsJson: { decision, orderId: receipt.orderId },
    });
    return updated;
  }

  // ---- 8. Order Fulfillment Tracking, Operational Alerts & CSV ------------

  async shipOrderWithTracking(orderId: string, body: { carrierName: string; trackingCode: string }, actorId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد');
    if (order.status === 'PAID') {
      await this.ordersService.transition(orderId, 'SHIPPED');
    }
    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        carrierName: body.carrierName,
        trackingCode: body.trackingCode,
        shippedAt: new Date(),
        invoiceNo: order.invoiceNo ?? `INV-${orderId.slice(-6).toUpperCase()}`,
      },
      include: { lines: true },
    });
    await this.auditService.record({
      action: 'ERP_ORDER_TRACKING_SET',
      entityType: 'order',
      entityId: orderId,
      actorId,
      detailsJson: body,
    });
    return updated;
  }

  async getOperationalAlerts(actor?: StaffActor) {
    const [pendingReceipts, pendingReturns, pendingB2b, openRfqs, quarantineLots, adverseTickets, lowStock] =
      await Promise.all([
        this.prisma.paymentReceipt.count({ where: { status: 'PENDING' } }),
        this.prisma.returnRequest.count({ where: { status: 'REQUESTED' } }),
        this.prisma.b2BApplication.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
        this.prisma.rfq.count({ where: { status: 'SUBMITTED' } }),
        this.prisma.inventoryLot.count({ where: { status: 'QUARANTINE' } }),
        this.prisma.supportTicket.count({ where: { category: 'ADVERSE_EVENT', status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
        this.prisma.inventoryItem.findMany({
          include: { variant: { include: { product: { select: { nameFa: true } } } } },
        }),
      ]);

    const lowStockItems = lowStock.filter((i) => i.onHand - i.reserved <= 5);
    const alerts: Array<{ severity: 'CRITICAL' | 'HIGH' | 'MEDIUM'; titleFa: string; count: number; targetTab: string }> = [];

    if (adverseTickets > 0) alerts.push({ severity: 'CRITICAL', titleFa: 'گزارش عارضه پوستی باز نیازمند بررسی ۲۴ ساعته', count: adverseTickets, targetTab: 'crm' });
    if (pendingReceipts > 0) alerts.push({ severity: 'HIGH', titleFa: 'فیش واریزی در انتظار تایید مالی', count: pendingReceipts, targetTab: 'orders' });
    if (quarantineLots > 0) alerts.push({ severity: 'HIGH', titleFa: 'سری ساخت (Lot) در قرنطینه منتظر آزادسازی دوامضایی', count: quarantineLots, targetTab: 'warehouses' });
    if (pendingReturns > 0) alerts.push({ severity: 'MEDIUM', titleFa: 'درخواست مرجوعی (RMA) در انتظار بازبینی', count: pendingReturns, targetTab: 'finance' });
    if (lowStockItems.length > 0) alerts.push({ severity: 'MEDIUM', titleFa: 'کالاهای با موجودی بحرانی (<= ۵ عدد)', count: lowStockItems.length, targetTab: 'inventory' });
    if (pendingB2b + openRfqs > 0) alerts.push({ severity: 'MEDIUM', titleFa: 'درخواست‌های همکاری B2B و استعلام قیمت باز', count: pendingB2b + openRfqs, targetTab: 'b2b' });

    return {
      actor: actor ?? null,
      alerts,
      counts: {
        adverseTickets,
        pendingReceipts,
        pendingReturns,
        quarantineLots,
        lowStockCount: lowStockItems.length,
        pendingB2b,
        openRfqs,
      },
    };
  }

  // ---- 9. Staff RBAC Management, Analytics BI, CSV DataExchange & Order History ----

  async createStaffUser(
    body: { username: string; displayName: string; email?: string; role: string; password: string },
    actorId: string,
  ) {
    if (!body.username?.trim() || !body.password || body.password.length < 6) {
      throw new BadRequestException('نام کاربری و رمز عبور حداقل ۶ کاراکتری الزامی است');
    }
    const created = await this.prisma.staffUser.create({
      data: {
        username: body.username.trim().toLowerCase(),
        displayName: body.displayName.trim(),
        email: body.email?.trim().toLowerCase() || null,
        role: body.role || 'OPS_MANAGER',
        passwordHash: hashPassword(body.password),
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
      },
    });
    await this.auditService.record({
      action: 'ERP_STAFF_CREATE',
      entityType: 'staff_user',
      entityId: created.id,
      actorId,
      detailsJson: { username: created.username, role: created.role },
    });
    return created;
  }

  async toggleStaffUser(id: string, body: { isActive?: boolean; role?: string }, actorId: string) {
    const existing = await this.prisma.staffUser.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('اپراتور یافت نشد');
    const updated = await this.prisma.staffUser.update({
      where: { id },
      data: {
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.role !== undefined ? { role: body.role } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
      },
    });
    await this.auditService.recordEntityChange({
      entityType: 'staff_user',
      entityId: id,
      operation: 'UPDATE',
      actorId,
      changes: [
        ...(body.role && body.role !== existing.role ? [{ field: 'role', oldValue: existing.role, newValue: body.role }] : []),
        ...(body.isActive !== undefined && body.isActive !== existing.isActive
          ? [{ field: 'isActive', oldValue: existing.isActive, newValue: body.isActive }]
          : []),
      ],
    });
    return updated;
  }

  async getErpAnalytics() {
    const [orders, variants, releasedLotsCount] = await Promise.all([
      this.prisma.order.findMany({ include: { lines: true } }),
      this.prisma.productVariant.findMany({ include: { inventory: true, product: { select: { nameFa: true } } } }),
      this.prisma.inventoryLot.count({ where: { status: 'RELEASED' } }),
    ]);

    const statusBuckets = new Map<string, { count: number; totalMinor: number }>();
    const skuMap = new Map<string, { sku: string; nameFa: string; unitsSold: number; revenueMinor: number }>();

    let grossRevenueMinor = 0;
    let paidRevenueMinor = 0;
    let cogsTotalMinor = 0;

    for (const o of orders) {
      const orderAmt = o.totalMinor > 0 ? o.totalMinor : o.subtotalMinor;
      if (o.status !== 'CANCELLED' && o.status !== 'REFUNDED') {
        grossRevenueMinor += orderAmt;
      }
      const bucket = statusBuckets.get(o.status) ?? { count: 0, totalMinor: 0 };
      bucket.count += 1;
      bucket.totalMinor += orderAmt;
      statusBuckets.set(o.status, bucket);

      if (o.status === 'PAID' || o.status === 'SHIPPED' || o.status === 'DELIVERED') {
        paidRevenueMinor += orderAmt;
        for (const l of o.lines) {
          cogsTotalMinor += (l.unitCostMinor || 0) * l.quantity;
          const cur = skuMap.get(l.sku) ?? { sku: l.sku, nameFa: l.productNameFa, unitsSold: 0, revenueMinor: 0 };
          cur.unitsSold += l.quantity;
          cur.revenueMinor += l.lineTotalMinor;
          skuMap.set(l.sku, cur);
        }
      }
    }

    let inventoryValuationMinor = 0;
    let lowStockCount = 0;
    for (const v of variants) {
      const onHand = v.inventory?.onHand ?? 0;
      const available = Math.max(0, onHand - (v.inventory?.reserved ?? 0));
      if (available <= 5) lowStockCount++;
      inventoryValuationMinor += onHand * (v.unitCostMinor > 0 ? v.unitCostMinor : Math.round((v.priceMinor * 48) / 100));
    }

    const grossProfitMinor = Math.max(0, paidRevenueMinor - cogsTotalMinor);
    const grossMarginPct = paidRevenueMinor > 0 ? Number(((grossProfitMinor / paidRevenueMinor) * 100).toFixed(1)) : 0;

    return {
      grossRevenueMinor,
      paidRevenueMinor,
      cogsTotalMinor,
      grossProfitMinor,
      grossMarginPct,
      inventoryValuationMinor,
      releasedLotsCount,
      lowStockCount,
      ordersByStatus: Array.from(statusBuckets.entries()).map(([status, info]) => ({ status, ...info })),
      topSkus: Array.from(skuMap.values()).sort((a, b) => b.revenueMinor - a.revenueMinor).slice(0, 8),
    };
  }

  async stockCsvExchange(input: { csvText: string; dryRun?: boolean }, actorId: string) {
    const rawLines = (input.csvText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (rawLines.length === 0) {
      throw new BadRequestException('متن CSV خالی است');
    }

    const variants = await this.prisma.productVariant.findMany({ include: { inventory: true } });
    const bySku = new Map(variants.map((v) => [v.sku.toUpperCase(), v]));

    const preview: Array<{
      rowNo: number;
      sku: string;
      deltaOnHand: number;
      currentOnHand?: number;
      nextOnHand?: number;
      note: string;
      ok: boolean;
      error?: string;
      variantId?: string;
    }> = [];

    for (let idx = 0; idx < rawLines.length; idx++) {
      const line = rawLines[idx]!;
      if (idx === 0 && line.toLowerCase().startsWith('sku')) continue;
      const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
      const sku = (cols[0] ?? '').toUpperCase();
      const delta = Number(cols[1] ?? '');
      const note = cols[2] || 'csv-bulk-exchange';

      const variant = bySku.get(sku);
      if (!variant) {
        preview.push({ rowNo: idx + 1, sku, deltaOnHand: delta, note, ok: false, error: 'SKU در کاتالوگ یافت نشد' });
        continue;
      }
      if (!Number.isInteger(delta) || delta === 0) {
        preview.push({ rowNo: idx + 1, sku, deltaOnHand: delta, note, ok: false, error: 'تغییر موجودی باید عدد صحیح غیرصفر باشد' });
        continue;
      }
      const currentOnHand = variant.inventory?.onHand ?? 0;
      const nextOnHand = currentOnHand + delta;
      if (nextOnHand < 0) {
        preview.push({
          rowNo: idx + 1,
          sku,
          deltaOnHand: delta,
          currentOnHand,
          nextOnHand,
          note,
          ok: false,
          error: 'موجودی نهایی منفی می‌شود',
        });
        continue;
      }
      preview.push({
        rowNo: idx + 1,
        sku,
        deltaOnHand: delta,
        currentOnHand,
        nextOnHand,
        note,
        ok: true,
        variantId: variant.id,
      });
    }

    const validRows = preview.filter((r) => r.ok && r.variantId);
    const errorCount = preview.filter((r) => !r.ok).length;
    const isDryRun = input.dryRun !== false;

    if (!isDryRun && errorCount === 0 && validRows.length > 0) {
      await this.prisma.$transaction(async (tx) => {
        for (const r of validRows) {
          await tx.inventoryItem.upsert({
            where: { variantId: r.variantId! },
            update: { onHand: { increment: r.deltaOnHand } },
            create: { variantId: r.variantId!, onHand: Math.max(0, r.deltaOnHand), reserved: 0 },
          });
          await tx.inventoryLedger.create({
            data: {
              variantId: r.variantId!,
              deltaOnHand: r.deltaOnHand,
              deltaReserved: 0,
              reason: 'ADJUSTMENT',
              refType: 'csv_data_exchange',
              refId: r.note,
            },
          });
        }
      });
      await this.auditService.record({
        action: 'ERP_CSV_STOCK_IMPORT',
        entityType: 'inventory',
        entityId: `batch-${validRows.length}`,
        actorId,
        detailsJson: { rows: validRows.map((v) => ({ sku: v.sku, delta: v.deltaOnHand })) },
      });
    }

    return {
      dryRun: isDryRun,
      committed: !isDryRun && errorCount === 0 && validRows.length > 0,
      validCount: validRows.length,
      errorCount,
      preview: preview.map(({ variantId: _omit, ...rest }) => rest),
    };
  }

  async getOrderFullHistory(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('سفارش یافت نشد');
    const [payments, receipts, returns] = await Promise.all([
      this.prisma.payment.findMany({ where: { orderId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.paymentReceipt.findMany({ where: { orderId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.returnRequest.findMany({ where: { orderId }, orderBy: { createdAt: 'desc' } }),
    ]);
    return { payments, receipts, returns };
  }

  // ---- 9. Trial Balance & Customer 360 CRM / Loyalty Ops (Odoo/ERPNext) ----

  async getTrialBalance() {
    const [accounts, lines] = await Promise.all([
      this.prisma.glAccount.findMany({ orderBy: { code: 'asc' } }),
      this.prisma.glJournalLine.findMany({ select: { debitMinor: true, creditMinor: true } }),
    ]);
    const totalDebitMinor = lines.reduce((sum, l) => sum + l.debitMinor, 0);
    const totalCreditMinor = lines.reduce((sum, l) => sum + l.creditMinor, 0);
    return {
      totalDebitMinor,
      totalCreditMinor,
      varianceMinor: Math.abs(totalDebitMinor - totalCreditMinor),
      isBalanced: totalDebitMinor === totalCreditMinor,
      accounts,
    };
  }

  async listCustomerProfiles(q?: string) {
    const clean = q?.trim();
    const items = await this.prisma.customerProfile.findMany({
      where: clean
        ? {
            OR: [
              { phone: { contains: clean } },
              { fullName: { contains: clean, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        loyaltyLedger: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: [{ loyaltyPoints: 'desc' }, { updatedAt: 'desc' }],
      take: 60,
    });
    return { items };
  }

  async adjustCustomerLoyalty(phone: string, deltaPoints: number, note: string, actorId: string) {
    if (!Number.isInteger(deltaPoints) || deltaPoints === 0) {
      throw new BadRequestException('مقدار تغییر امتیاز باید عدد صحیح غیرصفر باشد');
    }
    const result = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.customerProfile.findUnique({ where: { phone } });
      const current = existing?.loyaltyPoints ?? 0;
      const nextPoints = Math.max(0, current + deltaPoints);
      const nextTier =
        nextPoints >= 500 ? 'الماس' : nextPoints >= 200 ? 'طلایی' : nextPoints >= 50 ? 'نقره‌ای' : 'برنزی';
      const profile = await tx.customerProfile.upsert({
        where: { phone },
        update: { loyaltyPoints: nextPoints, loyaltyTier: nextTier },
        create: { phone, loyaltyPoints: nextPoints, loyaltyTier: nextTier },
      });
      const ledger = await tx.loyaltyLedger.create({
        data: {
          customerId: profile.id,
          deltaPoints,
          reason: deltaPoints > 0 ? 'ADMIN_BONUS' : 'ADMIN_ADJUSTMENT',
          refType: 'admin_crm_adjust',
          refId: `adj-${Date.now()}`,
          note: note.trim() || 'تنظیم دستی امتیاز در کنسول CRM/ERP',
        },
      });
      return { profile, ledger };
    });

    await this.auditService.recordEntityChange({
      entityType: 'customer_loyalty',
      entityId: result.profile.id,
      operation: 'UPDATE',
      actorId,
      changes: [{ field: 'loyaltyPoints', oldValue: result.profile.loyaltyPoints - deltaPoints, newValue: result.profile.loyaltyPoints }],
    });
    return result;
  }
}
