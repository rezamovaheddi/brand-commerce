import { Module } from '@nestjs/common';
import { B2bModule } from '../b2b/b2b.module';
import { InventoryModule } from '../inventory/inventory.module';
import { OrdersModule } from '../orders/orders.module';
import { SupportModule } from '../support/support.module';
import { AdminKeyGuard } from './admin-key.guard';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AuditService } from './audit.service';

@Module({
  imports: [B2bModule, InventoryModule, OrdersModule, SupportModule],
  controllers: [AdminController],
  providers: [AdminService, AuditService, AdminKeyGuard],
  exports: [AdminService, AuditService, AdminKeyGuard],
})
export class AdminModule {}
