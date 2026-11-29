import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { CmsAdminController } from './cms-admin.controller';
import { CmsController } from './cms.controller';
import { CmsService } from './cms.service';

@Module({
  imports: [AdminModule],
  controllers: [CmsController, CmsAdminController],
  providers: [CmsService],
  exports: [CmsService],
})
export class CmsModule {}
