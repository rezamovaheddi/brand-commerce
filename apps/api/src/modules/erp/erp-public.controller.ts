import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateReturnRequestSchema,
  StaffLoginSchema,
  UpsertCustomerProfileSchema,
  ValidateCouponRequestSchema,
} from '@bc/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { ErpService } from './erp.service';

@ApiTags('erp-public')
@Controller()
export class ErpPublicController {
  constructor(private readonly erpService: ErpService) {}

  @Post('admin/auth/login')
  @ApiOperation({ summary: 'ورود اپراتور با نام کاربری و رمز عبور و صدور نشست RBAC' })
  loginStaff(@Body(new ZodValidationPipe(StaffLoginSchema)) body: ReturnType<typeof StaffLoginSchema.parse>) {
    return this.erpService.loginStaff(body.username, body.password);
  }

  @Post('promos/validate')
  @ApiOperation({ summary: 'اعتبارسنجی کد تخفیف روی سرور و محاسبه مبلغ نهایی سفارش' })
  validateCoupon(
    @Body(new ZodValidationPipe(ValidateCouponRequestSchema))
    body: ReturnType<typeof ValidateCouponRequestSchema.parse>,
  ) {
    return this.erpService.validateCoupon(body);
  }

  @Get('customer/profile/:phone')
  @ApiOperation({ summary: 'دریافت پروفایل پوستی، آدرس‌ها، علاقه‌مندی‌ها و امتیاز وفاداری مشتری از دیتابیس' })
  getProfile(@Param('phone') phone: string) {
    return this.erpService.getCustomerProfile(phone);
  }

  @Put('customer/profile/:phone')
  @ApiOperation({ summary: 'ذخیره پروفایل پوستی، آدرس‌ها و علاقه‌مندی‌های مشتری در دیتابیس' })
  upsertProfile(
    @Param('phone') phone: string,
    @Body(new ZodValidationPipe(UpsertCustomerProfileSchema))
    body: ReturnType<typeof UpsertCustomerProfileSchema.parse>,
  ) {
    return this.erpService.upsertCustomerProfile(phone, body);
  }

  @Post('customer/loyalty/:phone/redeem')
  @ApiOperation({ summary: 'تبدیل امتیاز باشگاه مشتریان به کد تخفیف واقعی یک‌بارمصرف' })
  redeemLoyalty(
    @Param('phone') phone: string,
    @Body() body: { pointsToRedeem: number; rewardTitleFa: string },
  ) {
    return this.erpService.redeemLoyaltyToCoupon(phone, Number(body.pointsToRedeem), body.rewardTitleFa || 'تخفیف باشگاه');
  }

  @Post('customer/loyalty/referral/claim')
  @ApiOperation({ summary: 'ثبت کد معرف و دریافت امتیاز خوش‌آمدگویی و پاداش معرف' })
  claimReferral(@Body() body: { phone: string; referralCode: string }) {
    return this.erpService.claimReferral(body.phone ?? '', body.referralCode ?? '');
  }

  @Post('customer/loyalty/wheel/spin')
  @ApiOperation({ summary: 'چرخاندن سرورمحور گردونه شانس و صدور کد تخفیف یا امتیاز واقعی' })
  spinWheel(@Body() body: { phone?: string }) {
    return this.erpService.spinLoyaltyWheel(body.phone);
  }

  @Post('returns')
  @ApiOperation({ summary: 'ثبت درخواست مرجوعی کالا (RMA) توسط مشتری' })
  createReturn(
    @Body(new ZodValidationPipe(CreateReturnRequestSchema))
    body: ReturnType<typeof CreateReturnRequestSchema.parse>,
  ) {
    return this.erpService.createReturnRequest(body);
  }

  @Post('payments/orders/:id/receipt')
  @ApiOperation({ summary: 'ثبت فیش واریز کارت‌به‌کارت برای تایید در واحد مالی ERP' })
  submitReceipt(
    @Param('id') orderId: string,
    @Body() body: { customerPhone: string; trackingCode: string; amountMinor: number; bankLast4?: string },
  ) {
    return this.erpService.submitPaymentReceipt(orderId, body);
  }

  @Get('orders/:id/history')
  @ApiOperation({ summary: 'دریافت سابقه پرداخت‌ها، فیش‌های واریزی و مرجوعی‌های سفارش' })
  orderHistory(@Param('id') orderId: string) {
    return this.erpService.getOrderFullHistory(orderId);
  }
}
