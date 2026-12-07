import { UnauthorizedException } from '@nestjs/common';
import { CustomerAuthService } from './customer-auth.service';

describe('CustomerAuthService', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalCustomerSecret = process.env.CUSTOMER_AUTH_SECRET;
  const originalAdminKey = process.env.ADMIN_API_KEY;

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
    if (originalCustomerSecret === undefined) {
      delete process.env.CUSTOMER_AUTH_SECRET;
    } else {
      process.env.CUSTOMER_AUTH_SECRET = originalCustomerSecret;
    }
    if (originalAdminKey === undefined) {
      delete process.env.ADMIN_API_KEY;
    } else {
      process.env.ADMIN_API_KEY = originalAdminKey;
    }
  });

  const createMockPrisma = () => {
    const mockPrisma: Record<string, unknown> = {
      customerProfile: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: 'cust-1',
          phone: '09123456789',
          loyaltyPoints: 50,
          loyaltyTier: 'نقره‌ای',
          referralCode: 'DL-TEST01',
        }),
        update: jest.fn(),
      },
      loyaltyLedger: {
        create: jest.fn().mockResolvedValue({ id: 'led-1' }),
      },
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(mockPrisma)),
    };
    return mockPrisma as unknown as ConstructorParameters<typeof CustomerAuthService>[0];
  };

  it('throws in NODE_ENV === production when CUSTOMER_AUTH_SECRET and ADMIN_API_KEY are unset', () => {
    process.env.NODE_ENV = 'production';
    delete process.env.CUSTOMER_AUTH_SECRET;
    delete process.env.ADMIN_API_KEY;

    const service = new CustomerAuthService(createMockPrisma());

    expect(() => service.signToken({ phone: '09123456789', exp: Date.now() + 60_000 })).toThrow(
      'CUSTOMER_AUTH_SECRET (or ADMIN_API_KEY) must be configured in production.',
    );
  });

  it('invalidates the OTP after 5 failed attempts in verifyOtp()', async () => {
    process.env.NODE_ENV = 'test';
    const service = new CustomerAuthService(createMockPrisma());
    const { devOtp } = service.requestOtp('09123456789');
    expect(devOtp).toBeDefined();

    const wrongOtp = devOtp === '000000' ? '111111' : '000000';

    for (let i = 0; i < 5; i += 1) {
      await expect(service.verifyOtp('09123456789', wrongOtp)).rejects.toThrow(UnauthorizedException);
    }

    // 6th attempt (even with the correct OTP) must fail because the OTP was invalidated
    await expect(service.verifyOtp('09123456789', devOtp!)).rejects.toThrow(UnauthorizedException);
  });
});
