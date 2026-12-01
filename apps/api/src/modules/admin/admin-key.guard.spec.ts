import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AdminKeyGuard, hashStaffToken } from './admin-key.guard';

function createMockContext(headers: Record<string, string | undefined>): ExecutionContext {
  const request = { headers };
  return {
    switchToHttp: () => ({
      getRequest: () => request,
    }),
  } as unknown as ExecutionContext;
}

describe('AdminKeyGuard', () => {
  const originalNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it('throws ForbiddenException for unknown or missing staff role instead of defaulting to SUPER_ADMIN', async () => {
    const config = { get: jest.fn() } as unknown as ConfigService;
    const rawToken = 'valid-staff-token';
    const baseSession = {
      tokenHash: hashStaffToken(rawToken),
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      staffUser: {
        id: 'staff-1',
        username: 'ops1',
        displayName: 'Ops User',
        isActive: true,
        role: 'UNKNOWN_ROLE',
      },
    };

    const findUnique = jest.fn().mockResolvedValue(baseSession);
    const prisma = {
      staffSession: {
        findUnique,
      },
    } as unknown as NonNullable<ConstructorParameters<typeof AdminKeyGuard>[1]>;

    const guard = new AdminKeyGuard(config, prisma);

    await expect(
      guard.canActivate(createMockContext({ 'x-staff-token': rawToken })),
    ).rejects.toThrow(ForbiddenException);

    findUnique.mockResolvedValueOnce({
      ...baseSession,
      staffUser: { ...baseSession.staffUser, role: '' },
    });

    await expect(
      guard.canActivate(createMockContext({ 'x-staff-token': rawToken })),
    ).rejects.toThrow(ForbiddenException);

    findUnique.mockResolvedValueOnce({
      ...baseSession,
      staffUser: { ...baseSession.staffUser, role: undefined },
    });

    await expect(
      guard.canActivate(createMockContext({ 'x-staff-token': rawToken })),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws UnauthorizedException for legacy x-admin-key when NODE_ENV === production', async () => {
    process.env.NODE_ENV = 'production';
    const config = {
      get: jest.fn().mockReturnValue('secret-admin-key'),
    } as unknown as ConfigService;

    const guard = new AdminKeyGuard(config);

    await expect(
      guard.canActivate(createMockContext({ 'x-admin-key': 'secret-admin-key' })),
    ).rejects.toThrow(UnauthorizedException);
  });
});
