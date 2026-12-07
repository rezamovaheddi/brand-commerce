import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import {
  ClaimStatusSchema,
  UpsertClaimSchema,
  UpsertCmsArticleSchema,
  UpsertCmsPageSchema,
  UpsertFaqItemSchema,
  UpsertMenuItemSchema,
  UpsertSiteBlockSchema,
  type StaffActor,
} from '@bc/contracts';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { AdminKeyGuard } from '../admin/admin-key.guard';
import { CmsService } from './cms.service';

const TransitionClaimSchema = z.object({
  status: ClaimStatusSchema,
  reviewerNote: z.string().max(400).optional(),
});

const UploadMediaSchema = z.object({
  filename: z.string().min(1).max(200),
  titleFa: z.string().min(1).max(200),
  altFa: z.string().max(200).optional(),
  folder: z.string().max(60).optional(),
  mime: z.string().min(3).max(100),
  url: z.string().max(500).optional(),
  base64: z.string().optional(),
});

const UpsertRedirectSchema = z.object({
  sourcePath: z.string().min(1).max(300),
  targetPath: z.string().min(1).max(300),
  statusCode: z.coerce.number().int().min(300).max(399).optional(),
  isActive: z.boolean().optional(),
});

interface RequestWithActor {
  staffActor?: StaffActor;
}

@ApiTags('admin-cms')
@ApiHeader({ name: 'x-admin-key', required: false })
@ApiHeader({ name: 'x-staff-token', required: false })
@UseGuards(AdminKeyGuard)
@Controller('admin/cms')
export class CmsAdminController {
  constructor(private readonly cmsService: CmsService) {}

  private actorId(req: RequestWithActor): string {
    return req.staffActor?.username ?? 'operator';
  }

  @Get('blocks')
  @ApiOperation({ summary: 'لیست بلوک‌های تنظیمات و محتوای کل سایت' })
  listBlocks() {
    return this.cmsService.listSiteBlocks();
  }

  @Post('blocks')
  @ApiOperation({ summary: 'ایجاد یا بروزرسانی بلوک سایت / تم DTCG' })
  upsertBlock(
    @Body(new ZodValidationPipe(UpsertSiteBlockSchema)) body: ReturnType<typeof UpsertSiteBlockSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertSiteBlock(body, this.actorId(req));
  }

  @Get('pages')
  listPages() {
    return this.cmsService.listPages(true);
  }

  @Get('pages/:slug')
  getPage(@Param('slug') slug: string) {
    return this.cmsService.getPageBySlug(slug, true);
  }

  @Post('pages')
  upsertPage(
    @Body(new ZodValidationPipe(UpsertCmsPageSchema)) body: ReturnType<typeof UpsertCmsPageSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertPage(body, this.actorId(req));
  }

  @Post('pages/:id/restore/:revisionNo')
  restorePage(
    @Param('id') id: string,
    @Param('revisionNo') revisionNo: string,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.restorePageRevision(id, Number(revisionNo), this.actorId(req));
  }

  @Delete('pages/:id')
  deletePage(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.cmsService.deletePage(id, this.actorId(req));
  }

  @Get('articles')
  listArticles(@Query('category') category?: string) {
    return this.cmsService.listArticles(true, category);
  }

  @Get('articles/:slug')
  getArticle(@Param('slug') slug: string) {
    return this.cmsService.getArticleBySlug(slug, true);
  }

  @Post('articles')
  upsertArticle(
    @Body(new ZodValidationPipe(UpsertCmsArticleSchema)) body: ReturnType<typeof UpsertCmsArticleSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertArticle(body, this.actorId(req));
  }

  @Post('articles/:id/restore/:revisionNo')
  restoreArticle(
    @Param('id') id: string,
    @Param('revisionNo') revisionNo: string,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.restoreArticleRevision(id, Number(revisionNo), this.actorId(req));
  }

  @Delete('articles/:id')
  deleteArticle(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.cmsService.deleteArticle(id, this.actorId(req));
  }

  @Get('menus')
  listMenus() {
    return this.cmsService.listMenus();
  }

  @Post('menus')
  upsertMenu(
    @Body(new ZodValidationPipe(UpsertMenuItemSchema)) body: ReturnType<typeof UpsertMenuItemSchema.parse>,
    @Query('id') id: string | undefined,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertMenuItem({ ...body, ...(id ? { id } : {}) }, this.actorId(req));
  }

  @Delete('menus/:id')
  deleteMenu(@Param('id') id: string) {
    return this.cmsService.deleteMenuItem(id);
  }

  @Get('faqs')
  listFaqs(@Query('category') category?: string) {
    return this.cmsService.listFaqs(category, true);
  }

  @Post('faqs')
  upsertFaq(
    @Body(new ZodValidationPipe(UpsertFaqItemSchema)) body: ReturnType<typeof UpsertFaqItemSchema.parse>,
    @Query('id') id: string | undefined,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertFaq({ ...body, ...(id ? { id } : {}) }, this.actorId(req));
  }

  @Delete('faqs/:id')
  deleteFaq(@Param('id') id: string) {
    return this.cmsService.deleteFaq(id);
  }

  @Get('claims')
  listClaims() {
    return this.cmsService.listClaims(true);
  }

  @Post('claims')
  upsertClaim(
    @Body(new ZodValidationPipe(UpsertClaimSchema)) body: ReturnType<typeof UpsertClaimSchema.parse>,
    @Query('id') id: string | undefined,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertClaim({ ...body, ...(id ? { id } : {}) }, this.actorId(req));
  }

  @Post('claims/:id/transition')
  transitionClaim(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(TransitionClaimSchema)) body: ReturnType<typeof TransitionClaimSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.transitionClaim(id, body.status, body.reviewerNote, this.actorId(req));
  }

  @Delete('claims/:id')
  deleteClaim(@Param('id') id: string, @Req() req: RequestWithActor) {
    return this.cmsService.deleteClaim(id, this.actorId(req));
  }

  @Get('media')
  listMedia(@Query('folder') folder?: string) {
    return this.cmsService.listMedia(folder);
  }

  @Post('media')
  uploadMedia(
    @Body(new ZodValidationPipe(UploadMediaSchema)) body: ReturnType<typeof UploadMediaSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.uploadMedia(body, this.actorId(req));
  }

  @Delete('media/:id')
  deleteMedia(@Param('id') id: string) {
    return this.cmsService.deleteMedia(id);
  }

  @Post('seo/score')
  analyzeSeo(
    @Body()
    body: {
      title: string;
      excerpt?: string;
      body: string;
      slug: string;
      focusKeyword?: string;
      metaTitle?: string;
      metaDescription?: string;
    },
  ) {
    return this.cmsService.analyzeSeo(body);
  }

  @Post('seo/autolink')
  autoLink(@Body() body: { bodyMd: string }) {
    return this.cmsService.autoLinkText(body.bodyMd);
  }

  @Get('redirects')
  listRedirects() {
    return this.cmsService.listRedirects();
  }

  @Post('redirects')
  upsertRedirect(
    @Body(new ZodValidationPipe(UpsertRedirectSchema)) body: ReturnType<typeof UpsertRedirectSchema.parse>,
    @Req() req: RequestWithActor,
  ) {
    return this.cmsService.upsertRedirect(body, this.actorId(req));
  }

  @Delete('redirects/:id')
  deleteRedirect(@Param('id') id: string) {
    return this.cmsService.deleteRedirect(id);
  }

  @Post('publish-scheduled')
  @ApiOperation({ summary: 'انتشار خودکار صفحات و مقالات زمان‌بندی‌شده سررسیدشده' })
  publishScheduled(@Req() req: RequestWithActor) {
    return this.cmsService.publishDueScheduledContent(this.actorId(req));
  }

  @Get('export')
  @ApiOperation({ summary: 'خروجی کامل پشتیبان JSON از تمام داده‌های CMS' })
  exportCms() {
    return this.cmsService.exportAllCmsJson();
  }
}
