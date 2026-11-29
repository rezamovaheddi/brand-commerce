import { Controller, Get, Header, Param, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CmsService } from './cms.service';

@ApiTags('cms')
@Controller('cms')
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Get('bootstrap')
  @ApiOperation({ summary: 'دریافت تنظیمات زنده CMS، منوها، تم و محتوای پایه سایت' })
  bootstrap() {
    return this.cmsService.getBootstrap();
  }

  @Get('articles')
  @ApiOperation({ summary: 'لیست مقالات منتشرشده مجله علمی' })
  listArticles(@Query('category') category?: string) {
    return this.cmsService.listArticles(false, category);
  }

  @Get('articles/:slug')
  @ApiOperation({ summary: 'دریافت مقاله منتشرشده با نامک' })
  getArticle(@Param('slug') slug: string) {
    return this.cmsService.getArticleBySlug(slug, false);
  }

  @Get('pages')
  @ApiOperation({ summary: 'لیست صفحات ساخته‌شده در Page Builder' })
  listPages() {
    return this.cmsService.listPages(false);
  }

  @Get('pages/:slug')
  @ApiOperation({ summary: 'دریافت صفحه منتشرشده CMS با نامک' })
  getPage(@Param('slug') slug: string) {
    return this.cmsService.getPageBySlug(slug, false);
  }

  @Get('claims/public')
  @ApiOperation({ summary: 'ادعاهای علمی منتشرشده و وضعیت بچ‌ها' })
  listPublicClaims() {
    return this.cmsService.listClaims(false);
  }

  @Get('faqs')
  @ApiOperation({ summary: 'سوالات متداول منتشرشده' })
  listFaqs(@Query('category') category?: string) {
    return this.cmsService.listFaqs(category, false);
  }

  @Get('media/:id')
  @Header('Cache-Control', 'public, max-age=3600')
  @ApiOperation({ summary: 'سرو تصویر/فایل ذخیره شده در کتابخانه رسانه' })
  async getMedia(@Param('id') id: string, @Res() res: Response) {
    const asset = await this.cmsService.getMediaBinary(id);
    if (asset.dataBytes) {
      res.setHeader('Content-Type', asset.mime);
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(asset.filename)}"`);
      return res.send(Buffer.from(asset.dataBytes));
    }
    if (asset.url) {
      return res.redirect(asset.url);
    }
    return res.status(404).json({ message: 'محتوای فایل یافت نشد' });
  }
}
