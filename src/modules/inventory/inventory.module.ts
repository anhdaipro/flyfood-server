import { Module } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { InventoryRepository } from '@database/repositories/inventory.reposity';
import { NotificationModule } from '@modules/notifications/notification.module';
import { ProductModule } from '@modules/product/product.module';
import { ExternalProductMappingModule } from '@modules/external_product_mappings/external_product_mapping.module';
import { UnitModule } from '@modules/units/unit.module';
import { ProductSkuModule } from '@modules/product_sku/product_sku.module';
import { MaterialsConversionModule } from '@modules/materials_conversion/materials_conversion.module';
import { ProductSkuRecipesModule } from '@modules/product_sku_recipes/product_sku_recipe.module';


@Module({
  imports: [
    NotificationModule, 
    ProductModule, 
    ExternalProductMappingModule, 
    UnitModule,
    ProductSkuModule,
    MaterialsConversionModule,
    ProductSkuRecipesModule,

  ],
  providers: [InventoryService, InventoryRepository],
  controllers: [],
  exports: [InventoryService, InventoryRepository],
})
export class InventoryModule {}