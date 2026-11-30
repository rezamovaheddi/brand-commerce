import { Body, Controller, Get, Headers, Post, UnauthorizedException } from '@nestjs/common';
import { CustomerAuthService } from './customer-auth.service';

@Controller('customer/auth')
export class CustomerAuthController {
  constructor(private readonly auth: CustomerAuthService) {}

  @Post('request-otp')
  requestOtp(@Body() body: { phone?: string }) {
    return this.auth.requestOtp(body?.phone ?? '');
  }

  @Post('verify-otp')
  verifyOtp(@Body() body: { phone?: string; code?: string }) {
    return this.auth.verifyOtp(body?.phone ?? '', body?.code ?? '');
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
}
