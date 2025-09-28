import { Module } from '@nestjs/common';
import { ProductGiftService } from './product-gift.service';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { AttributesModule } from '@modules/attributes/attributes.module';
import { ProductRepository } from '@database/repositories/product.reposity';
import { ProductSkuRepository } from '@database/repositories/product_sku.reposity';
import { CategoriesModule } from '@modules/categories/categories.module';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { ProductSkuModule } from '@modules/product_sku/product_sku.module';
import { ProductComboMapRepository } from '@database/repositories/product_combo_map.reposity';
@Module({
    imports : [
        AttributesModule,
        CategoriesModule,
        ProductSkuModule,
    ],
    controllers: [ProductController],
    providers: [
        ProductService,
        ProductGiftService,
        ProductRepository,
        ProductAttributeMapRepository,
        ProductComboMapRepository,
        ProductSkuAttributeMapRepository,
    ],
    exports: [
        ProductService, 
        ProductGiftService,
        ProductRepository,
        ProductAttributeMapRepository,
        ProductComboMapRepository
    ],
})
export class ProductModule { }
