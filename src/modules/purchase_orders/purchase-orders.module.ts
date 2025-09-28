import { Module } from '@nestjs/common';
import { PurchaseOrdersService } from './purchase-orders.service';
import { PurchaseOrdersController } from './purchase-orders.controller';
import { SuppliersModule } from '@modules/suppliers/suppliers.module';
import { PurchaseOrderItemRepository } from '@database/repositories/purchase_order_item.reposity';
import { PurchaseOrderRepository } from '@database/repositories/purchase_order.reposity';

@Module({
  imports: [
    SuppliersModule,
  ],
  providers: [PurchaseOrdersService, PurchaseOrderItemRepository, PurchaseOrderRepository],
  controllers: [PurchaseOrdersController],
  exports: [PurchaseOrdersService, PurchaseOrderItemRepository, PurchaseOrderRepository],
})
export class PurchaseOrdersModule {}