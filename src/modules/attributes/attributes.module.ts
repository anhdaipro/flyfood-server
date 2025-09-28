import { Module } from '@nestjs/common';
import { AttributesService } from './attributes.service';
import { AttributesController } from './attributes.controller';
import { AttributeRepository } from '@database/repositories/attribute.reposity';
import { AttributeOptionRepository } from '@database/repositories/attribute_option.reposity';
import { ProductAttributeMapRepository } from '@database/repositories/product_attribute_map.reposity';
import { ProductSkuAttributeMapRepository } from '@database/repositories/product_sku_attribute_map.entity';
import { CategoryRepository } from '@database/repositories/category.reposity';

@Module({
    imports: [
        
    ],
    controllers: [AttributesController],
    providers: [
        AttributesService,
        AttributeRepository,
        AttributeOptionRepository,
        ProductAttributeMapRepository,
        ProductSkuAttributeMapRepository,
        CategoryRepository,
    ],
    exports: [AttributesService, AttributeRepository, AttributeOptionRepository],
})
export class AttributesModule {}
