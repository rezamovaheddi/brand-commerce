import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  Category,
  Product,
  ProductListQuery,
  ProductListResponse,
} from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';
import { toContract } from './product.mapper';

export function computeSearchRelevance(
  product: { nameFa: string; nameEn: string; descriptionFa?: string | null; descriptionEn?: string | null },
  query: string,
): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const fa = (product.nameFa || '').trim().toLowerCase();
  const en = (product.nameEn || '').trim().toLowerCase();

  let score = 0;
  if (fa === q || en === q) {
    score = 100;
  } else if (fa.startsWith(q) || en.startsWith(q)) {
    score = 60;
  } else if (fa.includes(q) || en.includes(q)) {
    score = 30;
  } else if (
    (product.descriptionFa && product.descriptionFa.toLowerCase().includes(q)) ||
    (product.descriptionEn && product.descriptionEn.toLowerCase().includes(q))
  ) {
    score = 10;
  }
  return score;
}

/** Read model for the public catalog: only ACTIVE rows are ever exposed. */
@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getClaimAndRecallMeta(skus: string[]): Promise<{
    claimsBySku: Map<string, number>;
    recalledSkus: Set<string>;
  }> {
    const claimsBySku = new Map<string, number>();
    const recalledSkus = new Set<string>();
    if (skus.length === 0) return { claimsBySku, recalledSkus };

    const claimRepo = (this.prisma as unknown as {
      clinicalClaim?: {
        findMany: (args: Record<string, unknown>) => Promise<
          Array<{ productSku: string | null; status: string }>
        >;
      };
    }).clinicalClaim;

    if (claimRepo) {
      const claims = await claimRepo.findMany({
        where: { productSku: { in: skus } },
        select: { productSku: true, status: true },
      });
      for (const c of claims) {
        if (!c.productSku) continue;
        if (c.status === 'PUBLISHED' || c.status === 'APPROVED') {
          claimsBySku.set(c.productSku, (claimsBySku.get(c.productSku) ?? 0) + 1);
        }
        if (c.status === 'RECALLED') {
          recalledSkus.add(c.productSku);
        }
      }
    }

    return { claimsBySku, recalledSkus };
  }

  async list(query: ProductListQuery): Promise<ProductListResponse> {
    const { page, limit, category, q } = query;

    const where: Prisma.ProductWhereInput = {
      status: 'ACTIVE',
      isSample: false,
      ...(category !== undefined ? { category: { is: { slug: category } } } : {}),
      ...(q !== undefined ? { OR: this.buildNameSearch(q) } : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { variants: { include: { inventory: true } }, category: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    const allSkus = rows.flatMap((r) => r.variants.map((v) => v.sku));
    const { claimsBySku, recalledSkus } = await this.getClaimAndRecallMeta(allSkus);

    const items = rows.map((row) => {
      const rowSkus = row.variants.map((v) => v.sku);
      const activeClaimsCount = rowSkus.reduce((s, sku) => s + (claimsBySku.get(sku) ?? 0), 0);
      const hasRecalledBatch = rowSkus.some((sku) => recalledSkus.has(sku));
      return toContract(
        row as unknown as Parameters<typeof toContract>[0],
        activeClaimsCount > 0 || hasRecalledBatch ? { activeClaimsCount, hasRecalledBatch } : undefined,
      );
    });

    if (q) {
      items.sort((a, b) => computeSearchRelevance(b, q) - computeSearchRelevance(a, q));
    }

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findBySlug(slug: string): Promise<Product | null> {
    const row = await this.prisma.product.findUnique({
      where: { slug },
      include: { variants: { include: { inventory: true } }, category: true },
    });
    if (!row || row.status !== 'ACTIVE' || row.isSample) {
      return null;
    }
    const rowSkus = row.variants.map((v) => v.sku);
    const { claimsBySku, recalledSkus } = await this.getClaimAndRecallMeta(rowSkus);
    const activeClaimsCount = rowSkus.reduce((s, sku) => s + (claimsBySku.get(sku) ?? 0), 0);
    const hasRecalledBatch = rowSkus.some((sku) => recalledSkus.has(sku));
    return toContract(
      row as unknown as Parameters<typeof toContract>[0],
      activeClaimsCount > 0 || hasRecalledBatch ? { activeClaimsCount, hasRecalledBatch } : undefined,
    );
  }

  async listCategories(): Promise<Category[]> {
    const rows = await this.prisma.category.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: { where: { status: 'ACTIVE', isSample: false } } } } },
    });

    return rows.map((row) => ({
      slug: row.slug,
      nameFa: row.nameFa,
      nameEn: row.nameEn,
      productCount: row._count.products,
    }));
  }

  private buildNameSearch(q: string): Prisma.ProductWhereInput[] {
    return [
      { nameFa: { contains: q, mode: 'insensitive' } },
      { nameEn: { contains: q, mode: 'insensitive' } },
    ];
  }
}
