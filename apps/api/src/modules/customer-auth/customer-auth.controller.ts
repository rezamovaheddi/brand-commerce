import { Body, Controller, Get, Headers, Post, Put, UnauthorizedException } from '@nestjs/common';
import { CustomerAuthService, CustomerPrefsRecord } from './customer-auth.service';

@Controller('customer/auth')
export class CustomerAuthController {
  constructor(private readonly auth: CustomerAuthService) {}

  @Post('request-otp')
  requestOtp(@Body() body: { phone?: string }) {
    return this.auth.requestOtp(body?.phone ?? '');
  }

  @Post('verify-otp')
  verifyOtp(
    @Body() body: { phone?: string; code?: string; fullName?: string; referralCode?: string },
  ) {
    return this.auth.verifyOtp(body?.phone ?? '', body?.code ?? '', {
      fullName: body?.fullName,
      referralCode: body?.referralCode,
    });
  }

  @Get('me')
  me(
    @Headers('x-customer-token') customerToken?: string,
    @Headers('authorization') authHeader?: string,
  ) {
    const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const session = this.auth.verifyToken(customerToken || bearer);
    if (!session) {
      throw new UnauthorizedException('نشست کاربری معتبر نیست.');
    }
    return { phone: session.phone, expiresAt: new Date(session.exp).toISOString() };
  }

  private requireSession(customerToken?: string, authHeader?: string) {
    const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const session = this.auth.verifyToken(customerToken || bearer);
    if (!session) {
      throw new UnauthorizedException('نشست کاربری معتبر نیست.');
    }
    return session;
  }

  @Get('prefs')
  getPrefs(
    @Headers('x-customer-token') customerToken?: string,
    @Headers('authorization') authHeader?: string,
  ) {
    const session = this.requireSession(customerToken, authHeader);
    return this.auth.getCustomerPrefs(session.phone);
  }

  @Put('prefs')
  savePrefs(
    @Body() body: Partial<Omit<CustomerPrefsRecord, 'updatedAt'>>,
    @Headers('x-customer-token') customerToken?: string,
    @Headers('authorization') authHeader?: string,
  ) {
    const session = this.requireSession(customerToken, authHeader);
    return this.auth.saveCustomerPrefs(session.phone, body ?? {});
  }
}
