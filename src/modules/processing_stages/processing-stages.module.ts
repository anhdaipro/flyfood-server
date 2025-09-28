// src/processing-stages/processing-stages.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProcessingStagesService } from './processing-stages.service';
import { ProcessingStagesController } from './processing-stages.controller';
import { ProductModule } from '@modules/product/product.module';
import { ProductSkuModule } from '@modules/product_sku/product_sku.module';
import { ProcessingStageRepository } from '@database/repositories/processing_stage.reposity';


@Module({
  imports: [
    ProductModule,
    ProductSkuModule,
  ],
  controllers: [ProcessingStagesController],
  providers: [ProcessingStagesService, ProcessingStageRepository],
  exports: [ProcessingStagesService, ProcessingStageRepository],
})
export class ProcessingStagesModule {}