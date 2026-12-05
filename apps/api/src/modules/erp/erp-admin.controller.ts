import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateCategorySchema,
  CreateManualJournalSchema,
  CreateProductAdminSchema,
  CreatePurchaseOrderSchema,
  CreateSupplierSchema,
  ReceiveInventoryLotSchema,
  ReceivePurchaseOrderSchema,
  UpsertPromoCouponSchema,
  type StaffActor,
} from '@bc/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { AdminKeyGuard } from '../admin/admin-key.guard';
import { AuditService } from '../admin/audit.service';
import { ErpService } from './erp.service';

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
    @Body() body: { username: string; displayName: string; email?: string; role: string; password: string },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createStaffUser(body, this.actorId(req));
  }

  @Post('erp/staff/:id/toggle')
  toggleStaff(
    @Param('id') id: string,
    @Body() body: { isActive?: boolean; role?: string },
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
    @Body() body: Partial<ReturnType<typeof CreateProductAdminSchema.parse>> & { originCountry?: string | null },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.updateProductExtended(id, body, this.actorId(req));
  }

  @Post('erp/variants/:id')
  updateVariant(
    @Param('id') id: string,
    @Body()
    body: {
      priceMinor?: number;
      unitCostMinor?: number;
      compareAtPriceMinor?: number | null;
      status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
      isColdChain?: boolean;
      stock?: number;
      sku?: string;
      titleFa?: string;
    },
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
    @Body() body: { code: string; nameFa: string; city: string; isColdChain?: boolean },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.createWarehouse(body, this.actorId(req));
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
    @Body() body: { reason: string },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.recallLot(id, body.reason || 'فراخوان کنترل کیفیت کلین‌روم', this.actorId(req));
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
    @Body() body: { status: 'APPROVED_RESTOCK' | 'APPROVED_QUARANTINE' | 'REJECTED' | 'REFUNDED'; resolutionNote?: string; refundMinor?: number },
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
    @Body() body: { decision: 'APPROVED' | 'REJECTED'; reviewNote?: string },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.reviewPaymentReceipt(id, body.decision, body.reviewNote, this.actorId(req));
  }

  @Post('erp/orders/:id/ship')
  shipOrder(
    @Param('id') id: string,
    @Body() body: { carrierName: string; trackingCode: string },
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

  @Post('erp/customers/:phone/loyalty-adjust')
  @ApiOperation({ summary: 'افزایش یا تعدیل امتیاز وفاداری مشتری با ثبت در دفترکل' })
  adjustCustomerLoyalty(
    @Param('phone') phone: string,
    @Body() body: { deltaPoints: number; note?: string },
    @Req() req: RequestWithActor,
  ) {
    return this.erpService.adjustCustomerLoyalty(phone, Number(body.deltaPoints), body.note ?? '', this.actorId(req));
  }
}
