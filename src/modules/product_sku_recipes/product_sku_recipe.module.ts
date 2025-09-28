import { ProductSkuRecipeRepository } from '@database/repositories/product_sku_recipe.reposity';
import { Module } from '@nestjs/common';
import { ProductSkuRecipesController } from './product_sku_recipe.controller';
import { ProductSkuRecipesService } from './product_sku_recipe.service';
import { UnitModule } from '@modules/units/unit.module';
import { ProductSkuModule } from '@modules/product_sku/product_sku.module';


@Module({
  imports: [
    UnitModule,
    ProductSkuModule,
  ],
  controllers: [ProductSkuRecipesController],
  providers: [ProductSkuRecipeRepository, ProductSkuRecipesService],
  exports: [ProductSkuRecipeRepository, ProductSkuRecipesService],
})
export class ProductSkuRecipesModule {}