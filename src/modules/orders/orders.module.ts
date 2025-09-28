import { forwardRef, Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrderRepository } from '@database/repositories/order.reposity';
import { OrderItemRepository } from '@database/repositories/order_item.reposity';
import { NotificationModule } from '@modules/notifications/notification.module';
import { InventoryModule } from '@modules/inventory/inventory.module';
import { OrderItemsService } from './order_items.service';
import { ProductionTrackingService } from '@modules/production-tracking/production-tracking.service';
import { ProductionTrackingModule } from '@modules/production-tracking/production-tracking.module';
import { ProcessingStageRepository } from '@database/repositories/processing_stage.reposity';
import { TeamTransfersModule } from '@modules/team-transfers/team-transfers.module';
import { ProductModule } from '@modules/product/product.module';

@Module({
  imports: [NotificationModule, InventoryModule, ProductionTrackingModule, TeamTransfersModule, ProductModule],
  providers: [OrdersService, OrderRepository, OrderItemRepository, OrderItemsService, ProductionTrackingService, ProcessingStageRepository],
  controllers: [OrdersController],
  exports:[OrderRepository, OrderItemRepository, OrdersService, OrderItemsService]
})
export class OrdersModule {}