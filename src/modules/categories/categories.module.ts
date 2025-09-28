import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { AttributesModule } from '@modules/attributes/attributes.module';
import { CategoryRepository } from '@database/repositories/category.reposity';
import { ProductRepository } from '@database/repositories/product.reposity';
import { ProductComboMapRepository } from '@database/repositories/product_combo_map.reposity';
import { ProductModule } from '@modules/product/product.module';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';

@Module({
    imports: [
        AttributesModule,
        
    ],
    controllers: [CategoriesController],
    providers: [
        CategoriesService,
        CategoryRepository,
        ProductRepository,
        ProductComboMapRepository
    ],
    exports: [CategoriesService, CategoryRepository,],
})
export class CategoriesModule { }
