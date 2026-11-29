import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module';
import { InventoryModule } from '../inventory/inventory.module';
import { OrdersModule } from '../orders/orders.module';
import { ErpAdminController } from './erp-admin.controller';
import { ErpPublicController } from './erp-public.controller';
import { ErpService } from './erp.service';

@Module({
  imports: [AdminModule, OrdersModule, InventoryModule],
  controllers: [ErpPublicController, ErpAdminController],
  providers: [ErpService],
  exports: [ErpService],
})
export class ErpModule {}
