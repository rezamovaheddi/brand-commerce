import { createHash } from 'crypto';
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { StaffActor, StaffRole } from '@bc/contracts';
import { PrismaService } from '../../prisma/prisma.service';

const VALID_ROLES = new Set<string>([
  'SUPER_ADMIN',
  'OPS_MANAGER',
  'CMS_EDITOR',
  'QA_REVIEWER',
  'FINANCE_MANAGER',
  'SUPPORT_AGENT',
]);

function normalizeRole(role?: string): StaffRole {
  if (!role || !VALID_ROLES.has(role)) {
    throw new ForbiddenException('نقش کاربری معتبر نیست');
  }
  return role as StaffRole;
}

export function hashStaffToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

/**
 * Unified Backoffice Guard:
 *  - Accepts named operator session tokens (`x-staff-token` or Bearer token) backed by StaffSession/StaffUser
 *  - Preserves backward-compatible `x-admin-key` bootstrap authentication against ADMIN_API_KEY
 *  - Attaches resolved `request.staffActor` so AuditService & EntityChangeLog record the true actor
 */
@Injectable()
export class AdminKeyGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    @Optional() private readonly prisma?: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const headers = request.headers || {};

    const authHeader = typeof headers['authorization'] === 'string' ? headers['authorization'] : '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const staffToken =
      (typeof headers['x-staff-token'] === 'string' && headers['x-staff-token'].trim()) || bearer;

    if (staffToken && this.prisma?.staffSession) {
      const tokenHash = hashStaffToken(staffToken);
      const session = await this.prisma.staffSession.findUnique({
        where: { tokenHash },
        include: { staffUser: true },
      });
      if (
        !session ||
        session.revokedAt !== null ||
        session.expiresAt.getTime() <= Date.now() ||
        !session.staffUser?.isActive
      ) {
        throw new UnauthorizedException('نشست مدیریتی معتبر نیست یا منقضی شده است');
      }
      const actor: StaffActor = {
        id: session.staffUser.id,
        username: session.staffUser.username,
        displayName: session.staffUser.displayName,
        role: normalizeRole(session.staffUser.role),
        authMode: 'staff_session',
      };
      request.staffActor = actor;
      request.staffTokenHash = tokenHash;
      return true;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new UnauthorizedException('ورود با کلید ادمین در محیط عملیاتی غیرفعال است');
    }

    const configured = this.config.get<string>('ADMIN_API_KEY');
    if (!configured) {
      throw new NotFoundException();
    }
    const provided = headers['x-admin-key'];
    if (typeof provided !== 'string' || provided.length === 0) {
      throw new UnauthorizedException('کلید ادمین یا توکن نشست ارسال نشده است');
    }
    if (provided !== configured) {
      throw new UnauthorizedException('کلید ادمین معتبر نیست');
    }
    request.staffActor = {
      id: 'operator',
      username: 'operator',
      displayName: 'اپراتور کلید اصلی',
      role: 'SUPER_ADMIN',
      authMode: 'admin_key',
    } satisfies StaffActor;
    return true;
  }
}
