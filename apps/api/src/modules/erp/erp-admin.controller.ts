import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { extname, resolve } from 'path';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  AdjustCustomerLoyaltySchema,
  CreateCategorySchema,
  CreateManualJournalSchema,
  CreateProductAdminSchema,
  CreatePurchaseOrderSchema,
  CreateSupplierSchema,
  CreateVariantSchema,
  CreateWarehouseSchema,
  RecallLotSchema,
  ReceiveInventoryLotSchema,
  ReceivePurchaseOrderSchema,
  ResolveReturnSchema,
  ReviewReceiptSchema,
  ShipOrderSchema,
  StaffRoleSchema,
  UpdateCategorySchema,
  UpdateProductAdminSchema,
  UpdateSupplierSchema,
  UpdateVariantSchema,
  UpdateWarehouseSchema,
  UpsertCustomerAdminSchema,
  UpsertLoyaltyRewardSchema,
  UpsertPromoCouponSchema,
  UpsertSpecialistSchema,
  type StaffActor,
} from '@bc/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { AdminKeyGuard } from '../admin/admin-key.guard';
import { AuditService } from '../admin/audit.service';
import { ErpService } from './erp.service';

const CreateStaffSchema = z.object({
  username: z.string().min(2).max(80),
  displayName: z.string().min(2).max(120),
  email: z.string().email().optional(),
  role: StaffRoleSchema,
  password: z.string().min(6).max(120),
});

const ToggleStaffSchema = z.object({
  isActive: z.boolean().optional(),
  role: StaffRoleSchema.optional(),
});

const UpdateProductRequestSchema = UpdateProductAdminSchema.extend({
  slug: z.string().min(2).max(120).optional(),
  categorySlug: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  originCountry: z.string().max(120).nullable().optional(),
});

const UpdateVariantRequestSchema = UpdateVariantSchema.extend({
  compareAtPriceMinor: z.coerce.number().int().nonnegative().nullable().optional(),
  stock: z.coerce.number().int().nonnegative().optional(),
  sku: z.string().min(2).max(60).optional(),
});

const ResolveReturnRequestSchema = ResolveReturnSchema.extend({
  status: z.enum(['APPROVED', 'APPROVED_RESTOCK', 'APPROVED_QUARANTINE', 'REJECTED', 'REFUNDED']),
});

const AdjustCustomerLoyaltyRequestSchema = AdjustCustomerLoyaltySchema.extend({
  reason: z.string().min(2).max(120).optional(),
});

interface RequestWithActor {
  staffActor?: StaffActor;
  staffTokenHash?: string;
}

@ApiTags('admin-erp')
@ApiHeader({ name: 'x-admin-key', required: false })
@ApiHeader({ name: 'x-staff-token', required: false })
@UseGuards(AdminKeyGuard)
@Controller('admin')
export class ErpAdminController {
  constructor(
    private readonly erpService: ErpService,
    private readonly auditService: AuditService,
  ) {}

  private actorId(req: RequestWithActor): string {
    return req.staffActor?.username ?? 'operator';
  }

  @Get('auth/me')
  @ApiOperation({ summary: 'مشخصات اپراتور یا سشن فعال' })
  me(@Req() req: RequestWithActor) {
    return { actor: req.staffActor ?? null };
  }

  @Post('auth/logout')
  logout(@Req() req: RequestWithActor) {
    return this.erpService.logoutStaff(req.staffTokenHash);
  }

  @Get('erp/staff')
  listStaff() {
    return this.erpService.listStaff();
  }

  @Post('erp/staff')
  createStaff(
    @Body(new ZodValidationPipe(CreateStaffSchema)) body: ReturnType<typeof CreateStaffSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createStaffUser(body, this.actorId(req));
  }

  @Post('erp/staff/:id/toggle')
  toggleStaff(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(ToggleStaffSchema)) body: ReturnType<typeof ToggleStaffSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.toggleStaffUser(id, body, this.actorId(req));
  }

  @Get('erp/analytics')
  getAnalytics() {
    return this.erpService.getErpAnalytics();
  }

  @Post('erp/exchange/stock-import')
  stockImport(
    @Body() body: { csvText: string; dryRun?: boolean },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.stockCsvExchange(body, this.actorId(req));
  }

  @Get('erp/alerts')
  getAlerts(@Req() req: RequestWithActor) {
    return this.erpService.getOperationalAlerts(req.staffActor);
  }

  @Get('erp/changes')
  listChanges(
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
  ) {
    return this.auditService.listEntityChanges({ entityType, entityId });
  }

  @Post('erp/upload-image')
  uploadProductImage(
    @Body() body: { filename?: string; dataUrl?: string },
  ) {
    const raw = (body?.dataUrl ?? '').trim();
    const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i.exec(raw);
    if (!match) {
      throw new BadRequestException('فرمت تصویر نامعتبر است. فقط PNG، JPG، WEBP یا GIF مجاز است.');
    }
    const mimeExt = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 1_500_000) {
      throw new BadRequestException('حجم تصویر باید کمتر از ۱.۵ مگابایت باشد.');
    }
    const baseName = (body.filename ?? 'product')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40) || 'product';
    const fileExt = extname(body.filename ?? '').toLowerCase();
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(fileExt)
      ? (fileExt === '.jpeg' ? '.jpg' : fileExt)
      : `.${mimeExt}`;
    const filename = `${baseName}-${Date.now()}${safeExt}`;
    const uploadDir = resolve(process.cwd(), '..', 'storefront', 'public', 'uploads', 'products');
    const altUploadDir = resolve(process.cwd(), 'apps', 'storefront', 'public', 'uploads', 'products');
    const targetDir = existsSync(resolve(process.cwd(), '..', 'storefront')) ? uploadDir : altUploadDir;
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(resolve(targetDir, filename), buffer);
    return { url: `/uploads/products/${filename}`, sizeBytes: buffer.length };
  }

  // ---- PIM Catalog CRUD ----

  @Get('erp/categories')
  listCategories() {
    return this.erpService.listCategories();
  }

  @Post('erp/categories')
  upsertCategory(
    @Body(new ZodValidationPipe(CreateCategorySchema)) body: ReturnType<typeof CreateCategorySchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createOrUpdateCategory(body, this.actorId(req));
  }

  @Put('erp/categories/:id')
  updateCategory(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateCategorySchema)) body: ReturnType<typeof UpdateCategorySchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateCategory(id, body, this.actorId(req));
  }

  @Delete('erp/categories/:id')
  deleteCategory(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.erpService.deleteCategory(id, this.actorId(req));
  }

  @Post('erp/products')
  createProduct(
    @Body(new ZodValidationPipe(CreateProductAdminSchema)) body: ReturnType<typeof CreateProductAdminSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createProduct(body, this.actorId(req));
  }

  @Post('erp/products/:id')
  updateProduct(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateProductRequestSchema)) body: ReturnType<typeof UpdateProductRequestSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateProductExtended(id, body, this.actorId(req));
  }

  @Delete('erp/products/:id')
  deleteProduct(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.erpService.deleteProduct(id, this.actorId(req));
  }

  @Post('erp/products/:productId/variants')
  createVariant(
    @Param('productId') productId: string,
    @Body(new ZodValidationPipe(CreateVariantSchema)) body: ReturnType<typeof CreateVariantSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createVariant(productId, body, this.actorId(req));
  }

  @Post('erp/variants/:id')
  updateVariant(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateVariantRequestSchema)) body: ReturnType<typeof UpdateVariantRequestSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateVariantCostAndPrice(id, body, this.actorId(req));
  }

  // ---- Warehouses & FEFO Lots ----

  @Get('erp/warehouses')
  listWarehouses() {
    return this.erpService.listWarehouses();
  }

  @Post('erp/warehouses')
  createWarehouse(
    @Body(new ZodValidationPipe(CreateWarehouseSchema)) body: ReturnType<typeof CreateWarehouseSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createWarehouse(body, this.actorId(req));
  }

  @Put('erp/warehouses/:id')
  updateWarehouse(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateWarehouseSchema)) body: ReturnType<typeof UpdateWarehouseSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateWarehouse(id, body, this.actorId(req));
  }

  @Get('erp/lots')
  listLots() {
    return this.erpService.listLots();
  }

  @Post('erp/lots')
  receiveLot(
    @Body(new ZodValidationPipe(ReceiveInventoryLotSchema)) body: ReturnType<typeof ReceiveInventoryLotSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.receiveLot(body, this.actorId(req));
  }

  @Post('erp/lots/:id/release')
  releaseLot(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.erpService.releaseLot(id, this.actorId(req));
  }

  @Post('erp/lots/:id/recall')
  recallLot(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(RecallLotSchema)) body: ReturnType<typeof RecallLotSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.recallLot(id, body.reason, this.actorId(req));
  }

  // ---- Suppliers & Purchase Orders (GRN + 3-Way Match) ----

  @Get('erp/suppliers')
  listSuppliers() {
    return this.erpService.listSuppliers();
  }

  @Post('erp/suppliers')
  createSupplier(
    @Body(new ZodValidationPipe(CreateSupplierSchema)) body: ReturnType<typeof CreateSupplierSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createSupplier(body, this.actorId(req));
  }

  @Put('erp/suppliers/:id')
  updateSupplier(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateSupplierSchema)) body: ReturnType<typeof UpdateSupplierSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateSupplier(id, body, this.actorId(req));
  }

  @Get('erp/purchase-orders')
  listPurchaseOrders() {
    return this.erpService.listPurchaseOrders();
  }

  @Post('erp/purchase-orders')
  createPurchaseOrder(
    @Body(new ZodValidationPipe(CreatePurchaseOrderSchema)) body: ReturnType<typeof CreatePurchaseOrderSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createPurchaseOrder(body, this.actorId(req));
  }

  @Post('erp/purchase-orders/:id/receive')
  receivePurchaseOrder(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(ReceivePurchaseOrderSchema)) body: ReturnType<typeof ReceivePurchaseOrderSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.receivePurchaseOrder(id, body, this.actorId(req));
  }

  // ---- Returns / RMA ----

  @Get('erp/returns')
  listReturns() {
    return this.erpService.listReturns();
  }

  @Post('erp/returns/:id/resolve')
  resolveReturn(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(ResolveReturnRequestSchema)) body: ReturnType<typeof ResolveReturnRequestSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.resolveReturn(id, body, this.actorId(req));
  }

  // ---- Promos & Accounting GL & Receipts ----

  @Get('erp/coupons')
  listCoupons() {
    return this.erpService.listCoupons();
  }

  @Post('erp/coupons')
  upsertCoupon(
    @Body(new ZodValidationPipe(UpsertPromoCouponSchema)) body: ReturnType<typeof UpsertPromoCouponSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.upsertCoupon(body, this.actorId(req));
  }

  @Put('erp/coupons/:id')
  updateCoupon(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpsertPromoCouponSchema.partial()))
    body: Partial<ReturnType<typeof UpsertPromoCouponSchema.parse>>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updatePromoCoupon(id, body, this.actorId(req));
  }

  @Get('erp/coupons/:id/history')
  @ApiOperation({ summary: 'دریافت تاریخچه استفاده، سفارش‌ها و پورسانت معرفی یک کد تخفیف' })
  getCouponHistory(@Param('id') id: string) {
    return this.erpService.getCouponHistory(id);
  }

  @Delete('erp/coupons/:id')
  deleteCoupon(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.erpService.deletePromoCoupon(id, this.actorId(req));
  }

  @Get('erp/gl/accounts')
  listGlAccounts() {
    return this.erpService.listGlAccounts();
  }

  @Get('erp/gl/journals')
  listGlJournals() {
    return this.erpService.listGlJournals();
  }

  @Post('erp/gl/journals')
  createManualJournal(
    @Body(new ZodValidationPipe(CreateManualJournalSchema)) body: ReturnType<typeof CreateManualJournalSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createManualJournal(body, this.actorId(req));
  }

  @Get('erp/receipts')
  listReceipts() {
    return this.erpService.listPaymentReceipts();
  }

  @Post('erp/receipts/:id/review')
  reviewReceipt(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(ReviewReceiptSchema)) body: ReturnType<typeof ReviewReceiptSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.reviewPaymentReceipt(id, body.decision, body.reviewNote, this.actorId(req));
  }

  @Post('erp/orders/:id/ship')
  shipOrder(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(ShipOrderSchema)) body: ReturnType<typeof ShipOrderSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.shipOrderWithTracking(id, body, this.actorId(req));
  }

  @Get('erp/gl/trial-balance')
  @ApiOperation({ summary: 'تراز آزمایشی دفترکل دوطرفه (مجموع بدهکار و بستانکار)' })
  getTrialBalance() {
    return this.erpService.getTrialBalance();
  }

  @Get('erp/customers')
  @ApiOperation({ summary: 'فهرست مشتریان 360 و امتیازات باشگاه درماکلاب' })
  listCustomers(@Query('q') q?: string) {
    return this.erpService.listCustomerProfiles(q);
  }

  @Post('erp/customers')
  @ApiOperation({ summary: 'ایجاد یا بروزرسانی پروفایل مشتری توسط ادمین' })
  upsertCustomer(
    @Body(new ZodValidationPipe(UpsertCustomerAdminSchema)) body: ReturnType<typeof UpsertCustomerAdminSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.adminUpsertCustomer(body, this.actorId(req));
  }

  @Put('erp/customers/:phone')
  @ApiOperation({ summary: 'ویرایش پروفایل مشتری توسط ادمین' })
  updateCustomer(
    @Param('phone') phone: string,
    @Body(new ZodValidationPipe(UpsertCustomerAdminSchema.partial()))
    body: Partial<ReturnType<typeof UpsertCustomerAdminSchema.parse>>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.adminUpdateCustomer(phone, body, this.actorId(req));
  }

  @Post('erp/customers/:phone/loyalty-adjust')
  @ApiOperation({ summary: 'افزایش یا تعدیل امتیاز وفاداری مشتری با ثبت در دفترکل' })
  adjustCustomerLoyalty(
    @Param('phone') phone: string,
    @Body(new ZodValidationPipe(AdjustCustomerLoyaltyRequestSchema))
    body: ReturnType<typeof AdjustCustomerLoyaltyRequestSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.adjustCustomerLoyalty(
      phone,
      body.deltaPoints,
      body.note ?? '',
      this.actorId(req),
      body.reason,
    );
  }

  @Get('erp/customers/:phone/referral-report')
  @ApiOperation({ summary: 'گزارش جامع معرفی، کدهای تخفیف صادرشده/اختصاصی و دفترکل وفاداری مشتری' })
  getCustomerReferralReport(@Param('phone') phone: string) {
    return this.erpService.getReferralAndCouponReport(phone);
  }

  // ---- Loyalty Rewards Catalog ----

  @Get('erp/loyalty/rewards')
  listLoyaltyRewards() {
    return this.erpService.listLoyaltyRewards(true);
  }

  @Post('erp/loyalty/rewards')
  upsertLoyaltyReward(
    @Body(new ZodValidationPipe(UpsertLoyaltyRewardSchema)) body: ReturnType<typeof UpsertLoyaltyRewardSchema.parse>,
    @Query('id') id: string | undefined,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.upsertLoyaltyReward({ ...body, ...(id ? { id } : {}) }, this.actorId(req));
  }

  @Delete('erp/loyalty/rewards/:id')
  deleteLoyaltyReward(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.erpService.deleteLoyaltyReward(id, this.actorId(req));
  }

  // ---- Specialists (کارشناسان) ----

  @Get('erp/specialists')
  listSpecialists() {
    return this.erpService.listSpecialists();
  }

  @Post('erp/specialists')
  createSpecialist(
    @Body(new ZodValidationPipe(UpsertSpecialistSchema)) body: ReturnType<typeof UpsertSpecialistSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createSpecialist(body, this.actorId(req));
  }

  @Put('erp/specialists/:id')
  updateSpecialist(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpsertSpecialistSchema.partial()))
    body: Partial<ReturnType<typeof UpsertSpecialistSchema.parse>>,
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateSpecialist(id, body, this.actorId(req));
  }

  @Delete('erp/specialists/:id')
  deleteSpecialist(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.erpService.deleteSpecialist(id, this.actorId(req));
  }
}
