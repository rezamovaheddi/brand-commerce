import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { AuditLog } from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';

interface RecordAuditInput {
  action: string;
  entityType: string;
  entityId: string;
  actorId?: string | null;
  ipAddress?: string | null;
  detailsJson?: unknown;
}

export interface FieldChangeEntry {
  field: string;
  oldValue: unknown;
  newValue: unknown;
}

interface RecordEntityChangeInput {
  entityType: string;
  entityId: string;
  operation: 'CREATE' | 'UPDATE' | 'DELETE' | 'STATUS_CHANGE';
  actorId?: string | null;
  changes: FieldChangeEntry[];
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: RecordAuditInput): Promise<AuditLog> {
    const row = await this.prisma.auditLog.create({
      data: {
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        actorId: input.actorId ?? 'system',
        ipAddress: input.ipAddress ?? null,
        detailsJson: (input.detailsJson as Prisma.InputJsonValue) ?? undefined,
      },
    });

    return {
      id: row.id,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      actorId: row.actorId,
      ipAddress: row.ipAddress,
      detailsJson: row.detailsJson,
      createdAt: row.createdAt.toISOString(),
    };
  }

  /**
   * Field-level ERP & CMS entity change log (inspired by aroux30-site EntityChangeLog).
   * Gracefully skips if running against minimal in-memory unit doubles.
   */
  async recordEntityChange(input: RecordEntityChangeInput): Promise<void> {
    const repo = (this.prisma as unknown as {
      entityChangeLog?: { create: (args: { data: Record<string, unknown> }) => Promise<unknown> };
    }).entityChangeLog;
    if (!repo || input.changes.length === 0) return;
    await repo.create({
      data: {
        entityType: input.entityType,
        entityId: input.entityId,
        operation: input.operation,
        actorId: input.actorId ?? 'system',
        changesJson: input.changes as unknown as Prisma.InputJsonValue,
      },
    });
  }

  async list(filter?: { entityType?: string; action?: string; limit?: number }): Promise<{ items: AuditLog[] }> {
    const limit = filter?.limit ?? 50;
    const where: Prisma.AuditLogWhereInput = {
      ...(filter?.entityType ? { entityType: filter.entityType } : {}),
      ...(filter?.action ? { action: filter.action } : {}),
    };

    const rows = await this.prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 200),
    });

    return {
      items: rows.map((r) => ({
        id: r.id,
        action: r.action,
        entityType: r.entityType,
        entityId: r.entityId,
        actorId: r.actorId,
        ipAddress: r.ipAddress,
        detailsJson: r.detailsJson,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  async listEntityChanges(filter?: { entityType?: string; entityId?: string; limit?: number }) {
    const repo = (this.prisma as unknown as {
      entityChangeLog?: {
        findMany: (args: Record<string, unknown>) => Promise<
          Array<{
            id: string;
            entityType: string;
            entityId: string;
            operation: string;
            actorId: string;
            changesJson: unknown;
            createdAt: Date;
          }>
        >;
      };
    }).entityChangeLog;
    if (!repo) return { items: [] };
    const rows = await repo.findMany({
      where: {
        ...(filter?.entityType ? { entityType: filter.entityType } : {}),
        ...(filter?.entityId ? { entityId: filter.entityId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(filter?.limit ?? 60, 200),
    });
    return {
      items: rows.map((r) => ({
        id: r.id,
        entityType: r.entityType,
        entityId: r.entityId,
        operation: r.operation,
        actorId: r.actorId,
        changes: r.changesJson,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }
}
