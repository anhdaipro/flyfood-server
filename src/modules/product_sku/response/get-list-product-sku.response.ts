import { ATTRIBUTE_STATUS, ATTRIBUTE_TYPE } from '@common/constant/attribute';
import { ApiProperty } from '@nestjs/swagger';


class ProductSkuAttributeOptionResponse {
    @ApiProperty({ example: 2 })
    id: number;

    @ApiProperty({ example: 19 })
    attribute_id: number;

    @ApiProperty({ example: 'M' })
    value: string;

    @ApiProperty({ example: 1 })
    display_order: number;

    @ApiProperty({ example: 1, enum: ATTRIBUTE_STATUS })
    status: number;

    constructor(data: Partial<ProductSkuAttributeOptionResponse>) {
        Object.assign(this, data);
    }
}

export class ProductSkuAttributeResponse {
    @ApiProperty({ example: 1 })
    id: number;

    @ApiProperty({ example: 'Size' })
    name: string;

    @ApiProperty({ example: 'Thuộc tính size của sản phẩm' })
    description: string;

    @ApiProperty({ example: ATTRIBUTE_STATUS.ACTIVE, enum: ATTRIBUTE_STATUS })
    status: number;

    @ApiProperty({ example: ATTRIBUTE_TYPE.SELECT, enum: ATTRIBUTE_TYPE })
    type: number;

    @ApiProperty({ example: 'size' })
    normalized_value: string;

    @ApiProperty({ example: 1 })
    is_filterable: number;

    @ApiProperty({ type: ProductSkuAttributeOptionResponse })
    attribute_option: ProductSkuAttributeOptionResponse;

    constructor(data: Partial<ProductSkuAttributeResponse>) {
        Object.assign(this, data);
    }
}

export class ProductResponse {
    @ApiProperty({ example: 5 })
    id: number;

    @ApiProperty({ example: 0 })
    company_id: number;

    @ApiProperty({ example: 0 })
    category_id: number;

    @ApiProperty({ example: 'PROD001' })
    code: string;

    @ApiProperty({ example: 'Smartphone' })
    name: string;

    @ApiProperty({ example: 'Latest model of our smartphone line' })
    description: string;

    @ApiProperty({ example: ['http://example.com/image2.jpg'] })
    images: string[];

    @ApiProperty({ example: '100' })
    price_min: string;

    @ApiProperty({ example: '100' })
    price_max: string;

    @ApiProperty({ example: 1 })
    status: number;

    constructor(data: {
        id: number;
        company_id: number;
        category_id: number;
        code: string;
        name: string;
        description: string;
        images: string[];
        price_min: string;
        price_max: string;
        status: number;
    }) {
        this.id = data?.id || 0;
        this.company_id = data?.company_id || 0;
        this.category_id = data?.category_id || 0;
        this.code = data?.code || '';
        this.name = data?.name || '';
        this.description = data?.description || '';
        try {
            this.images = typeof data?.images === 'string' ? JSON.parse(data?.images) : [];
        } catch (error) {
            this.images = [];
        }
        this.price_min = data?.price_min || '';
        this.price_max = data?.price_max || '';
        this.status = data?.status || 0;
    }
}

export class ProductSkuResponse {
    @ApiProperty({ example: '2' })
    id: string;

    @ApiProperty({ example: 1 })
    company_id: number;

    @ApiProperty({ example: 'CAT001PROD00111' })
    sku: string;

    @ApiProperty({ example: 100 })
    price: number;

    @ApiProperty({ example: ['http://example.com/image1.jpg'] })
    images: string[];

    @ApiProperty({ example: 1 })
    status: number;

    @ApiProperty({ example: 0 })
    is_default: number;

    @ApiProperty({ type: [ProductSkuAttributeResponse] })
    attributes: ProductSkuAttributeResponse[];

    @ApiProperty({ type: ProductResponse })
    product: ProductResponse;

    constructor(productSku: ProductSkuResponse, attributes: ProductSkuAttributeResponse[], product: ProductResponse) {
        this.id = productSku.id || '0';
        this.company_id = productSku.company_id || 0;
        this.sku = productSku.sku || '';
        this.price = productSku.price || 0;
        try {
            this.images = typeof productSku.images === 'string' ? JSON.parse(productSku.images) : [];
        } catch (error) {
            this.images = [];
        }
        this.status = productSku.status || 0;
        this.is_default = productSku.is_default || 0;
        this.attributes = attributes;
        this.product = product;
    }
}

export class BaseListProductSkuResponseData {
    @ApiProperty({ type: [ProductSkuResponse], description: 'List danh mục' })
    list: ProductSkuResponse[];

    @ApiProperty({ example: 10 })
    limit: number;

    @ApiProperty({ example: 10 })
    total_record: number;
}
