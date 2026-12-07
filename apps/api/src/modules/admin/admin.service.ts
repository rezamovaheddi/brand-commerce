import { createHash, randomBytes } from 'crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  AdminInventoryItem,
  AdminLedgerResponse,
  AdminOrderListResponse,
  AdjustStock,
  AssignOrderSpecialist,
  AuditLog,
  B2BApplication,
  CreateOrgMember,
  CustomerProfile,
  Lead,
  Order,
  OrderStatus,
  OrgMember,
  Ticket,
} from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import { B2bService } from '../b2b/b2b.service';
import { InventoryService } from '../inventory/inventory.service';
import { OrdersService } from '../orders/orders.service';
import { SupportService } from '../support/support.service';
import { AuditService } from './audit.service';
import type { AdminLeadUpdate, AdminTicketUpdate, TicketReply } from '@bc/contracts';
import type { Rfq } from '@bc/contracts';

interface MembershipRow {
  id: string;
  organizationId: string;
  contactName: string;
  contactPhone: string;
  email: string | null;
  role: 'OWNER' | 'BUYER' | 'ACCOUNTANT';
  keyHash: string | null;
  keyLast4: string | null;
  keyRevokedAt: Date | null;
  createdAt: Date;
}

function toOrgMemberContract(row: MembershipRow): OrgMember {
  return {
    id: row.id,
    organizationId: row.organizationId,
    contactName: row.contactName,
    contactPhone: row.contactPhone,
    email: row.email ?? '',
    role: row.role,
    hasKey: row.keyHash !== null,
    keyLast4: row.keyLast4,
    keyRevokedAt: row.keyRevokedAt ? row.keyRevokedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

const ORDER_INCLUDE = { lines: true } as const;

/**
 * Operator console queries (bootstrap backoffice). Read-heavy; the single
 * write is a guarded, ledgered stock ADJUSTMENT.
 */
@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly b2bService: B2bService,
    private readonly ordersService: OrdersService,
    private readonly inventoryService: InventoryService,
    private readonly supportService: SupportService,
    private readonly auditService: AuditService,
  ) {}

  async listOrders(
    page: number,
    limit: number,
    status?: string,
  ): Promise<AdminOrderListResponse> {
    const where: Prisma.OrderWhereInput = status ? { status: status as Prisma.EnumOrderStatusFilter['equals'] } : {};
    const rows = await this.prisma.order.findMany({
      where,
      include: {
        ...ORDER_INCLUDE,
        specialist: { select: { id: true, fullName: true, titleFa: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const total = await this.prisma.order.count({ where });
    return {
      items: rows.map((row) => ({
        id: row.id,
        status: row.status,
        itemCount: row.itemCount,
        subtotalMinor: row.subtotalMinor,
        discountMinor: row.discountMinor,
        shippingMinor: row.shippingMinor,
        totalMinor: row.totalMinor,
        currency: row.currency,
        customerName: row.fullName,
        customerPhone: row.phone,
        specialistId: row.specialistId,
        specialistNote: row.specialistNote,
        specialist: row.specialist,
        lineCount: row.lines.length,
        createdAt: row.createdAt.toISOString(),
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async listInventory(): Promise<AdminInventoryItem[]> {
    const rows = await this.prisma.inventoryItem.findMany({
      include: {
        variant: { include: { product: { select: { nameFa: true } } } },
      },
      orderBy: { variantId: 'asc' },
    });
    return rows.map((row) => ({
      variantId: row.variantId,
      sku: row.variant?.sku ?? '',
      productNameFa: row.variant?.product?.nameFa ?? '',
      onHand: row.onHand,
      reserved: row.reserved,
      availableToSell: Math.max(0, row.onHand - row.reserved),
    }));
  }

  /** Guarded, ledgered stock adjustment (operator correction). */
  async adjustStock(variantId: string, input: AdjustStock): Promise<AdminInventoryItem> {
    const inventory = await this.prisma.inventoryItem.findUnique({
      where: { variantId },
    });
    if (!inventory) {
      throw new NotFoundException('این واریانت موجودی ثبت‌شده ندارد');
    }
    if (inventory.onHand + input.deltaOnHand < 0) {
      throw new BadRequestException('موجودی نهایی نمی‌تواند منفی شود');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.inventoryItem.update({
        where: { variantId },
        data: { onHand: { increment: input.deltaOnHand } },
      });
      await tx.inventoryLedger.create({
        data: {
          variantId,
          deltaOnHand: input.deltaOnHand,
          deltaReserved: 0,
          reason: 'ADJUSTMENT',
          refType: 'admin',
          refId: input.note,
        },
      });
    });

    await this.auditService.record({
      action: 'STOCK_ADJUST',
      entityType: 'InventoryItem',
      entityId: variantId,
      actorId: 'operator',
      detailsJson: { deltaOnHand: input.deltaOnHand, note: input.note },
    });
    const updated = await this.prisma.inventoryItem.findUniqueOrThrow({
      where: { variantId },
      include: { variant: { include: { product: { select: { nameFa: true } } } } },
    });
    return {
      variantId,
      sku: updated.variant?.sku ?? '',
      productNameFa: updated.variant?.product?.nameFa ?? '',
      onHand: updated.onHand,
      reserved: updated.reserved,
      availableToSell: Math.max(0, updated.onHand - updated.reserved),
    };
  }

  async listLedger(variantId?: string): Promise<AdminLedgerResponse> {
    const rows = await this.prisma.inventoryLedger.findMany({
      where: variantId ? { variantId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return {
      items: rows.map((row) => ({
        id: row.id,
        variantId: row.variantId,
        deltaOnHand: row.deltaOnHand,
        deltaReserved: row.deltaReserved,
        reason: row.reason,
        refType: row.refType,
        refId: row.refId,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  }

  // ---- B2B application review ---------------------------------------------

  async listB2BApplications(status?: string): Promise<{ items: B2BApplication[] }> {
    return this.b2bService.list(status);
  }

  async approveB2B(id: string, note: string): Promise<B2BApplication> {
    return this.b2bService.approve(id, note);
  }

  async rejectB2B(id: string, note: string): Promise<B2BApplication> {
    return this.b2bService.reject(id, note);
  }

  async requestInfoB2B(id: string, note: string): Promise<B2BApplication> {
    return this.b2bService.requestInfo(id, note);
  }

  async listRfqs(status?: string): Promise<{ items: Rfq[] }> {
    return this.b2bService.listRfqs(status);
  }

  async issueQuote(id: string, input: Parameters<B2bService['issueQuote']>[1]): Promise<unknown> {
    return this.b2bService.issueQuote(id, input);
  }

  async addRevision(id: string, input: Parameters<B2bService['addRevision']>[1]): Promise<unknown> {
    return this.b2bService.addRevision(id, input);
  }

  async downloadRfqAttachment(
    rfqId: string,
    attachmentId: string,
  ): Promise<{ meta: { filename: string; mime: string }; data: Buffer }> {
    return this.b2bService.getRfqAttachment(rfqId, attachmentId);
  }

  async downloadApplicationAttachment(
    applicationId: string,
    attachmentId: string,
  ): Promise<{ meta: { filename: string; mime: string }; data: Buffer }> {
    return this.b2bService.getApplicationAttachment(applicationId, attachmentId);
  }

  // ---- Organization members + access keys (N16) ------------------------------

  async listOrganizations(): Promise<{
    items: Array<{ id: string; name: string; isSample: boolean; status: string; memberCount: number; createdAt: string }>;
  }> {
    const rows = await this.prisma.organization.findMany({
      include: { _count: { select: { members: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return {
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        isSample: row.isSample,
        status: row.status,
        memberCount: row._count.members,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  }

  async listOrgMembers(organizationId: string): Promise<{ items: OrgMember[] }> {
    const rows = await this.prisma.organizationMembership.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    return { items: rows.map((row) => toOrgMemberContract(row as unknown as MembershipRow)) };
  }

  /**
   * Creates a member and issues their access key. The plaintext key is
   * returned EXACTLY ONCE here — only the SHA-256 hash is stored, so a lost
   * key is replaced (re-issued), never recovered.
   */
  async createOrgMember(organizationId: string, input: CreateOrgMember): Promise<OrgMember & { accessKey: string }> {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) {
      throw new NotFoundException('سازمان یافت نشد');
    }
    const accessKey = `dvorg_${randomBytes(16).toString('hex')}`;
    let row: MembershipRow;
    try {
      const created = await this.prisma.organizationMembership.create({
        data: {
          organizationId,
          contactName: input.contactName,
          contactPhone: input.contactPhone,
          email: input.email,
          role: input.role,
          keyHash: createHash('sha256').update(accessKey).digest('hex'),
          keyLast4: accessKey.slice(-4),
        },
      });
      row = created as unknown as MembershipRow;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('عضوی با این شماره/نقش یا ایمیل در سازمان وجود دارد');
      }
      throw error;
    }
    return { ...toOrgMemberContract(row), accessKey };
  }

  /** Re-issues a member's key: old key stops working immediately. */
  async issueOrgMemberKey(memberId: string): Promise<OrgMember & { accessKey: string }> {
    const member = await this.prisma.organizationMembership.findUnique({ where: { id: memberId } });
    if (!member) {
      throw new NotFoundException('عضو یافت نشد');
    }
    const accessKey = `dvorg_${randomBytes(16).toString('hex')}`;
    const updated = await this.prisma.organizationMembership.update({
      where: { id: memberId },
      data: {
        keyHash: createHash('sha256').update(accessKey).digest('hex'),
        keyLast4: accessKey.slice(-4),
        keyRevokedAt: null,
      },
    });
    return { ...toOrgMemberContract(updated as unknown as MembershipRow), accessKey };
  }

  async revokeOrgMemberKey(memberId: string): Promise<OrgMember> {
    const member = await this.prisma.organizationMembership.findUnique({ where: { id: memberId } });
    if (!member) {
      throw new NotFoundException('عضو یافت نشد');
    }
    if (member.keyRevokedAt !== null) {
      throw new BadRequestException('کلید این عضو قبلاً باطل شده است');
    }
    if (member.keyHash === null) {
      throw new BadRequestException('این عضو کلید سازمانی ندارد');
    }
    const updated = await this.prisma.organizationMembership.update({
      where: { id: memberId },
      data: { keyRevokedAt: new Date() },
    });
    return toOrgMemberContract(updated as unknown as MembershipRow);
  }

  // ---- CRM-lite (TASK-099 + K3) ------------------------------------------------

  async listTickets(status?: string): Promise<{ items: Ticket[] }> {
    return this.supportService.listTickets(status);
  }

  async replyTicket(id: string, input: TicketReply): Promise<Ticket> {
    return this.supportService.replyAsAgent(id, input);
  }

  async updateTicket(id: string, input: AdminTicketUpdate): Promise<Ticket> {
    return this.supportService.updateTicket(id, input);
  }

  async listLeads(status?: string): Promise<{ items: Lead[] }> {
    return this.supportService.listLeads(status);
  }

  async updateLead(id: string, input: AdminLeadUpdate): Promise<Lead> {
    return this.supportService.updateLead(id, input);
  }

  async customerProfile(phone: string): Promise<CustomerProfile> {
    return this.supportService.customerProfile(phone);
  }

  /** Lists immutable audit log records (GAP-031). */
  async listAuditLogs(entityType?: string, action?: string, limit?: number): Promise<{ items: AuditLog[] }> {
    return this.auditService.list({ entityType, action, limit });
  }

  // ---- ERP Summary, Order Fulfillment & CMS Catalog Management --------------

  async getSummary(): Promise<{
    ordersTotal: number;
    ordersPaid: number;
    ordersPending: number;
    ordersShipped: number;
    ordersDelivered: number;
    revenuePaidMinor: number;
    lowStockCount: number;
    totalOnHand: number;
    totalReserved: number;
    openTicketsCount: number;
    pendingB2BCount: number;
    pendingRfqCount: number;
    activeProductsCount: number;
  }> {
    const [orders, inv, openTicketsCount, pendingB2BCount, pendingRfqCount, activeProductsCount] = await Promise.all([
      this.prisma.order.findMany({ select: { status: true, subtotalMinor: true, totalMinor: true } }),
      this.prisma.inventoryItem.findMany({ select: { onHand: true, reserved: true } }),
      this.prisma.supportTicket.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS'] } } }),
      this.prisma.b2BApplication.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
      this.prisma.rfq.count({ where: { status: { in: ['SUBMITTED', 'PRICED'] } } }),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
    ]);

    let ordersPaid = 0;
    let ordersPending = 0;
    let ordersShipped = 0;
    let ordersDelivered = 0;
    let revenuePaidMinor = 0;
    for (const o of orders) {
      if (o.status === 'PAID') {
        ordersPaid += 1;
        revenuePaidMinor += o.totalMinor ?? o.subtotalMinor;
      } else if (o.status === 'SHIPPED') {
        ordersShipped += 1;
        revenuePaidMinor += o.totalMinor ?? o.subtotalMinor;
      } else if (o.status === 'DELIVERED') {
        ordersDelivered += 1;
        revenuePaidMinor += o.totalMinor ?? o.subtotalMinor;
      } else if (o.status === 'DRAFT' || o.status === 'AWAITING_PAYMENT') {
        ordersPending += 1;
      }
    }

    let lowStockCount = 0;
    let totalOnHand = 0;
    let totalReserved = 0;
    for (const row of inv) {
      totalOnHand += row.onHand;
      totalReserved += row.reserved;
      if (row.onHand - row.reserved <= 5) lowStockCount += 1;
    }

    return {
      ordersTotal: orders.length,
      ordersPaid,
      ordersPending,
      ordersShipped,
      ordersDelivered,
      revenuePaidMinor,
      lowStockCount,
      totalOnHand,
      totalReserved,
      openTicketsCount,
      pendingB2BCount,
      pendingRfqCount,
      activeProductsCount,
    };
  }

  async transitionOrder(id: string, to: OrderStatus): Promise<Order> {
    const prev = await this.ordersService.get(id);
    const updated = await this.ordersService.transition(id, to);
    if (to === 'PAID') {
      await this.inventoryService.convertToSale(id);
    } else if (to === 'CANCELLED') {
      await this.inventoryService.releaseForOrder(id);
    } else if (to === 'REFUNDED') {
      await this.inventoryService.restockForOrder(id);
    }
    await this.auditService.record({
      action: 'ORDER_STATUS_TRANSITION',
      entityType: 'Order',
      entityId: id,
      actorId: 'operator',
      detailsJson: { from: prev.status, to: updated.status },
    });
    return updated;
  }

  async assignSpecialist(id: string, input: AssignOrderSpecialist) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException('سفارش یافت نشد');
    }
    if (input.specialistId !== null) {
      const specialist = await this.prisma.specialist.findUnique({
        where: { id: input.specialistId },
        select: { id: true, isActive: true },
      });
      if (!specialist || !specialist.isActive) {
        throw new NotFoundException('متخصص فعال یافت نشد');
      }
    }
    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        specialistId: input.specialistId,
        ...(input.specialistNote !== undefined ? { specialistNote: input.specialistNote } : {}),
      },
      include: {
        ...ORDER_INCLUDE,
        specialist: { select: { id: true, fullName: true, titleFa: true } },
      },
    });
    await this.auditService.record({
      action: 'ORDER_ASSIGN_SPECIALIST',
      entityType: 'Order',
      entityId: id,
      actorId: 'operator',
      detailsJson: { specialistId: input.specialistId, specialistNote: input.specialistNote ?? null },
    });
    return updated;
  }

  async listCatalogForAdmin() {
    const rows = await this.prisma.product.findMany({
      include: {
        category: true,
        variants: { include: { inventory: true }, orderBy: { createdAt: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return {
      items: rows.map((p) => ({
        id: p.id,
        slug: p.slug,
        nameFa: p.nameFa,
        nameEn: p.nameEn,
        descriptionFa: p.descriptionFa,
        status: p.status,
        isSample: p.isSample,
        categoryNameFa: p.category?.nameFa ?? null,
        categorySlug: p.category?.slug ?? null,
        volumeLabel: p.volumeLabel ?? null,
        phLevel: p.phLevel ?? null,
        inciText: p.inciText ?? null,
        originCountry: p.originCountry ?? null,
        imageUrl: p.imageUrl ?? null,
        badgeFa: p.badgeFa ?? null,
        brand: p.brand,
        compareAtPriceMinor: p.compareAtPriceMinor ?? null,
        usageFa: p.usageFa ?? null,
        cautionsFa: p.cautionsFa ?? null,
        skinTypesJson: Array.isArray(p.skinTypesJson) ? p.skinTypesJson : [],
        concernsJson: Array.isArray(p.concernsJson) ? p.concernsJson : [],
        benefitsJson: Array.isArray(p.benefitsJson) ? p.benefitsJson : [],
        isFeatured: p.isFeatured,
        isNew: p.isNew,
        variants: p.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          titleFa: v.titleFa,
          priceMinor: v.priceMinor,
          unitCostMinor: v.unitCostMinor,
          compareAtPriceMinor: v.compareAtPriceMinor ?? null,
          isColdChain: v.isColdChain,
          currency: v.currency,
          status: v.status,
          onHand: v.inventory?.onHand ?? 0,
          reserved: v.inventory?.reserved ?? 0,
        })),
      })),
    };
  }

  async updateProductCms(
    productId: string,
    input: { status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED'; nameFa?: string; descriptionFa?: string },
  ) {
    const existing = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!existing) {
      throw new NotFoundException('محصول یافت نشد');
    }
    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: {
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.nameFa !== undefined ? { nameFa: input.nameFa.trim() } : {}),
        ...(input.descriptionFa !== undefined ? { descriptionFa: input.descriptionFa.trim() } : {}),
      },
    });
    await this.auditService.record({
      action: 'PRODUCT_CMS_UPDATE',
      entityType: 'Product',
      entityId: productId,
      actorId: 'operator',
      detailsJson: { status: updated.status, slug: updated.slug },
    });
    return updated;
  }

  async updateVariantErp(
    variantId: string,
    input: { priceMinor?: number; status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED' },
  ) {
    const existing = await this.prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!existing) {
      throw new NotFoundException('واریانت یافت نشد');
    }
    const updated = await this.prisma.productVariant.update({
      where: { id: variantId },
      data: {
        ...(input.priceMinor !== undefined ? { priceMinor: input.priceMinor } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
      },
    });
    await this.auditService.record({
      action: 'VARIANT_ERP_UPDATE',
      entityType: 'ProductVariant',
      entityId: variantId,
      actorId: 'operator',
      detailsJson: { sku: updated.sku, priceMinor: updated.priceMinor, status: updated.status },
    });
    return updated;
  }
}
