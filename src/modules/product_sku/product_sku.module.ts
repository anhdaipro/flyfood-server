import { ProductSkuAttributeMapEntity } from '@database/entities/product_sku_attribute_map.entity';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { Module } from '@nestjs/common';
import { ProductSkusService } from './product-skus.service';
import { ProductRepository } from '@database/repositories/product.reposity';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductComboMapRepository } from '@database/repositories/product_combo_map.reposity';
import { CategoriesModule } from '@modules/categories/categories.module';
import { AttributesModule } from '@modules/attributes/attributes.module';

@Module({
  imports: [
    CategoriesModule,
    AttributesModule,
  ],
  providers: [ProductSkuRepository, 
    ProductSkuAttributeMapRepository, 
    ProductRepository,
    ProductAttributeMapRepository,
    ProductComboMapRepository,
    ProductSkusService],
  exports: [ProductSkuRepository, 
    ProductSkuAttributeMapRepository, 
    ProductSkusService],
})
export class ProductSkuModule {}