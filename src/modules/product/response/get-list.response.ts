import { ApiProperty } from '@nestjs/swagger';
import { ProductEntity } from '../../../database/entities/product.entity';

export class ProductComboResponse {
    @ApiProperty({ type: Number, description: 'ID' })
    id: number;

    @ApiProperty({ type: Number, description: 'ID biến thể sản phẩm' })
    product_skus_id: number;

    @ApiProperty({ type: String, description: 'Tên' })
    name: string;

    @ApiProperty({ type: Number, description: 'Giá' })
    price: number;

    @ApiProperty({ type: Number, description: 'Số lượng' })
    quantity: number;

    @ApiProperty({ type: Number, description: 'Tổng tiền' })
    total_price: number;

    @ApiProperty({ type: Number, description: 'ID sản phẩm tham chiếu' })
    reference_product_id: number;

    @ApiProperty({ type: Number, description: 'Loại sản phẩm' })
    product_type: number;

    @ApiProperty({ type: Number, description: 'Loại nguồn' })
    source_type: number;

    @ApiProperty({ type: String, description: 'ID khóa học' })
    course_id: string;
    @ApiProperty({ type: String, description: 'Cài đặt khóa học' })
    course_setup: string;

    constructor(productCombo: ProductComboResponse) {
        this.id = +productCombo.id || 0;
        this.product_skus_id = +productCombo.product_skus_id || 0;
        this.name = productCombo.name || '';
        this.price = +productCombo.price || 0;
        this.quantity = +productCombo.quantity || 0;
        this.total_price = +productCombo.price * productCombo.quantity || 0;
        this.reference_product_id = +productCombo.reference_product_id || 0;
        this.product_type = +productCombo.product_type || 0;
        this.source_type = +productCombo.source_type || 0;
        this.course_id = productCombo.course_id || '';
        this.course_setup = productCombo.course_setup ? JSON.parse(productCombo.course_setup) : '';
    }
}

export class GetListProductResponse extends ProductEntity {
    @ApiProperty({ type: Number, description: 'Số lượng biến thể' })
    sku_count: number;

    @ApiProperty({ type: String, description: 'Tên danh mục' })
    category_name: string;

    @ApiProperty({ type: [Number], description: 'Số lượng biến thể' })
    product_sku_ids: number[];

    @ApiProperty({ type: Number, description: 'Số tiền giảm giá' })
    discount_amount: number;

    @ApiProperty({ type: Number, description: 'Số % giảm giá' })
    discount_percent: number;

    @ApiProperty({ type: Number, description: 'Tổng tiền' })
    total_amount: number;

    @ApiProperty({ type: Number, description: 'Giá gốc' })
    price_original: number;

    @ApiProperty({ type: Number, description: 'ID sản phẩm tham chiếu' })
    reference_product_id: number;

    @ApiProperty({ type: Number, description: 'Loại sản phẩm' })
    product_type: number;

    @ApiProperty({ type: Number, description: 'Loại nguồn' })
    source_type: number;

    @ApiProperty({ type: [ProductComboResponse], description: 'Danh sách sản phẩm kèm' })
    product_combo: ProductComboResponse[];

    @ApiProperty({ type: String, description: 'Danh sách ảnh web' })
    images_web: string[];

    @ApiProperty({ type: Number, description: 'Quà tặng kèm' })
    is_gift: number;

    constructor(product?: GetListProductResponse) {
        super();
        Object.assign(this, product);
    }
}

export interface IGetListProducts {
    id: number;
    company_id: number;
    category_id: number;
    category_path: string;
    code: string;
    name: string;
    images: string;
    images_mobile: string;
    price_min: number;
    price_max: number;
    status: number;
    category_name: string;
    product_sku_ids: string;
    discount_amount: number;
    discount_percent: number;
    total_amount: number;
    price_original: number;
    is_combo: number;
    is_mini_app: number;
    created_at: string;
    updated_at: string;
    short_description: string;
    normalized_value: string;
}
