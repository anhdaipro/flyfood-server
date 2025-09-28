// src/production-tracking/production-tracking.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductionTrackingService } from './production-tracking.service';
import { ProductionTrackingController } from './production-tracking.controller';
import { TeamTransfersService } from '@modules/team-transfers/team-transfers.service';
import { ProductRepository } from '@database/repositories/product.reposity';
import { ProcessingStageRepository } from '@database/repositories/processing_stage.reposity';
import { ProductionTrackingRepository } from '@database/repositories/production_tracking.reposity';
import { OrderItemRepository } from '@database/repositories/order_item.reposity';
import { ProcessingStagesModule } from '@modules/processing_stages/processing-stages.module';
import { OrdersModule } from '@modules/orders/orders.module';
import { TeamTransfersModule } from '@modules/team-transfers/team-transfers.module';

@Module({
  imports: [
    ProcessingStagesModule,
    
    TeamTransfersModule
  ],
  controllers: [ProductionTrackingController],
  providers: [
    ProductionTrackingService, 
    ProductionTrackingRepository, 
    ProductRepository, 
    OrderItemRepository
  ],
  exports: [ProductionTrackingService, ProductionTrackingRepository],
})
export class ProductionTrackingModule {}