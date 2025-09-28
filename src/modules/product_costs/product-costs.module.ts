// src/product-costs/product-costs.module.ts
import { Module } from '@nestjs/common';
import { ProductCostsService } from './product-costs.service';
import { ProductCostsController } from './product-costs.controller';
import { ProductCostRepository } from '@database/repositories/product_cost.reposity';

@Module({
  imports: [],
  controllers: [ProductCostsController],
  providers: [ProductCostsService, ProductCostRepository],
  exports: [ProductCostsService, ProductCostRepository],
})
export class ProductCostsModule {}