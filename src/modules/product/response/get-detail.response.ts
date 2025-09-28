import { ProductEntity } from '@database/entities/product.entity';
import { ProductAttributeMapEntity } from '@database/entities/product_attribute_map.entity';
import { ProductSkuEntity } from '@database/entities/product_sku.entity';
import { ApiProperty } from '@nestjs/swagger';


export class GetDetailAttributeResponse extends ProductAttributeMapEntity {
    constructor(attribute?: ProductAttributeMapEntity) {
        super();
        Object.assign(this, attribute);
    }
}
export class GetDetailProductSkuResponse extends ProductSkuEntity {
    @ApiProperty({ type: [Number] })
    attribute_option_ids: number[];

    constructor(productSku?: ProductSkuEntity, attributeOptionIds?: number[]) {
        super();
        Object.assign(this, productSku);
        this.attribute_option_ids = attributeOptionIds || [];
    }
}
export class GetDetailProductResponse extends ProductEntity {
    @ApiProperty({ type: [GetDetailProductSkuResponse] })
    skus: GetDetailProductSkuResponse[];

    @ApiProperty({ type: [GetDetailAttributeResponse] })
    attributes: GetDetailAttributeResponse[];

    constructor(product?: ProductEntity, productSku?: GetDetailProductSkuResponse[], attributes?: ProductAttributeMapEntity[]) {
        super();
        Object.assign(this, product);
        this.skus = productSku
            ? productSku.map((sku: GetDetailProductSkuResponse) => new GetDetailProductSkuResponse(sku, sku.attribute_option_ids))
            : [];
        this.attributes = attributes
            ? attributes.map((attribute: GetDetailAttributeResponse) => new GetDetailAttributeResponse(attribute))
            : [];
    }
}
