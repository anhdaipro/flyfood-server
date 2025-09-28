import { PaginatedResponse } from '@common/dto';
import { ApiProperty } from '@nestjs/swagger';

export class CategoryBaseResponse {
    id: number;
    name: string;
    parent_id: number;
    status: number;
    created_at: string;
    updated_at: string;
    type:number;

    constructor(category: Partial<CategoryBaseResponse>) {
        Object.assign(this, category);
    }
}
export class CategoryAttributeMapResponse extends CategoryBaseResponse {
    @ApiProperty({ type: Number, description: 'Thứ tự thuộc tính' })
    display_order: number;

    constructor(category: Partial<CategoryAttributeMapResponse>) {
        super(category);
        this.display_order = category.display_order || 0;
    }
}

export class ListCategoryTableResponse extends CategoryBaseResponse {
    @ApiProperty({ type: Number, example: 1, description: 'Số lượng thuộc tính map với danh mục' })
    attribute_count: number;

    // Optionally, you can add a constructor to easily create instances of this class
    constructor(category: Partial<ListCategoryTableResponse>) {
        super(category);
        this.attribute_count = category.attribute_count || 0;
    }
}
export class ListCategoryTableResponseNew extends CategoryBaseResponse {
    @ApiProperty({ type: String, example: 'Giặt ủi', description: 'Tên parent' })
    parent_name: string;

    // Optionally, you can add a constructor to easily create instances of this class
    constructor(data: Partial<ListCategoryTableResponseNew>) {
        super(data);
        this.parent_name = data.parent_name || '';
    }
}



export class CategoryDetailResponse extends CategoryBaseResponse {
    @ApiProperty({
        type: CategoryBaseResponse,
        description: 'Danh mục cha',
    })
    parent_category: CategoryBaseResponse | null;


    constructor(
        category: Partial<CategoryDetailResponse>,
    ) {
        super(category);
        this.parent_category = category.parent_category || null;
    }
}

export class ProductItemResponse {
    @ApiProperty({ type: Number, description: 'ID sản phẩm' })
    id: number;
    @ApiProperty({ type: String, description: 'Tên sản phẩm' })
    name: string;
    @ApiProperty({ type: String, description: 'Mã sản phẩm' })
    code: string;
    @ApiProperty({ type: String, description: 'Mô tả sản phẩm' })
    description: string;
    @ApiProperty({ type: String, description: 'Mô tả ngắn sản phẩm' })
    short_description: string;
    @ApiProperty({ type: String, description: 'Hình ảnh di động sản phẩm' })
    images_mobile: string[];
    @ApiProperty({ type: Number, description: 'Giá sản phẩm' })
    price_min: number;
    @ApiProperty({ type: Number, description: 'Giá sản phẩm' })
    price_max: number;
    @ApiProperty({ type: Number, description: 'Trạng thái sản phẩm' })
    status: number;
    @ApiProperty({ type: Number, description: 'Sản phẩm combo' })
    is_combo: number;
    @ApiProperty({ type: Number, description: 'Sắp xếp' })
    sort_index: number;
    @ApiProperty({ type: Number, description: 'Sản phẩm mini app' })
    is_mini_app: number;
    @ApiProperty({ type: String, description: 'Ngày tạo' })
    created_at: string;
    @ApiProperty({ type: String, description: 'Ngày cập nhật' })
    updated_at: string;
    @ApiProperty({ type: Number, description: 'Số lượng SKU' })
    sku_count: number;
    @ApiProperty({ type: Number, description: 'ID danh mục' })
    category_id: number;
    @ApiProperty({ type: Number, description: 'ID công ty' })
    company_id: number;
    @ApiProperty({ type: String, description: 'Tên danh mục' })
    category_name: string;
    @ApiProperty({ type: String, description: 'Đường dẫn danh mục' })
    category_path: string;
    @ApiProperty({ type: String, description: 'Danh sách SKU' })
    product_sku_ids: number[];
    @ApiProperty({ type: Number, description: 'Giảm giá' })
    discount_amount: number;
    @ApiProperty({ type: Number, description: 'Phần trăm giảm giá' })
    discount_percent: number;
    @ApiProperty({ type: Number, description: 'Tổng giá' })
    total_amount: number;
    @ApiProperty({ type: Number, description: 'Giá gốc' })
    price_original: number;
    @ApiProperty({ type: Number, description: 'ID sản phẩm tham chiếu' })
    reference_product_id: number;
    @ApiProperty({ type: Number, description: 'Loại sản phẩm' })
    product_type: number;
    @ApiProperty({ type: Number, description: 'Loại nguồn' })
    source_type: number;
    @ApiProperty({ type: Array, description: 'Sản phẩm combo' })
    product_combo: ProductComboItem[];
    @ApiProperty({ type: Array, description: 'Hình ảnh web' })
    images_web: string[];
    @ApiProperty({ type: Number, description: 'Sản phẩm tặng' })
    is_gift: number;

    constructor(data: ProductItemResponse) {
        this.id = data.id || 0;
        this.company_id = data.company_id || 0;
        this.code = data.code || '';
        this.name = data.name || '';
        this.description = data.description || '';
        this.short_description = data.short_description || '';
        this.images_mobile = Array.isArray(data.images_mobile) ? data.images_mobile : [];
        this.price_min = data.price_min || 0;
        this.price_max = data.price_max || 0;
        this.status = data.status || 0;
        this.is_combo = data.is_combo || 0;
        this.sort_index = data.sort_index || 0;
        this.is_mini_app = data.is_mini_app || 0;
        this.sku_count = data.sku_count || 0;
        this.category_name = data.category_name || '';
        this.category_path = data.category_path || '';
        this.product_sku_ids = Array.isArray(data.product_sku_ids) ? data.product_sku_ids : [];
        this.discount_amount = data.discount_amount || 0;
        this.discount_percent = data.discount_percent || 0;
        this.total_amount = data.total_amount || 0;
        this.price_original = data.price_original || 0;
        this.reference_product_id = data.reference_product_id || 0;
        this.product_type = data.product_type || 0;
        this.source_type = data.source_type || 0;
        this.product_combo = Array.isArray(data.product_combo)
            ? data.product_combo.map(combo => new ProductComboItem(combo))
            : [];
        this.is_gift = data.is_gift || 0;
    }
}

export class ProductComboItem {
    id: number;
    product_id: number;
    name: string;
    price: number;
    quantity: number;

    constructor(data: ProductComboItem) {
        this.id = data.id;
        this.product_id = data.product_id;
        this.name = data.name || '';
        this.price = data.price || 0;
        this.quantity = data.quantity || 0;
    }
}
export class CategoryProductsResponse {
    @ApiProperty({ type: Number, description: 'ID danh mục' })
    category_id: number;
    @ApiProperty({ type: String, description: 'Tên danh mục' })
    category_name: string;
    @ApiProperty({ type: Number, description: 'Tổng số sản phẩm' })
    total_products: number;
    @ApiProperty({ type: [ProductItemResponse], description: 'Danh sách sản phẩm' })
    products: ProductItemResponse[];

    constructor(data: {
        category_id: number;
        category_name: string;
        total_products: number;
        products: ProductItemResponse[];
    }) {
        this.category_id = data.category_id;
        this.category_name = data.category_name;
        this.total_products = data.total_products;
        this.products = data.products.map(product => new ProductItemResponse(product));
    }
}
export class CategoryActiveResponse {
    name:string;
    id:number;
    constructor(data: CategoryActiveResponse) {
    Object.assign(this, data);
  }
}
export class CategorySearchResponse {
    label:string;
    id:number;
    value:string;
    constructor(data: CategorySearchResponse) {
    Object.assign(this, data);
  }
}
export class CategoryPaginationResponse extends PaginatedResponse<CategoryBaseResponse> {
    constructor(data: PaginatedResponse<CategoryBaseResponse>) {
        super(data); // tùy PaginatedResponse khai báo
    }
}