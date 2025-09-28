import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { BestSellingSort, DiscountType, PriceSort } from '../../product/dto/list-products.dto';
import { PaginationDto } from '@common/dto';
import { BOOLEAN } from '@common/constant';

export class PaginationCategoryDTO extends PaginationDto {
    @ApiPropertyOptional({
        description: 'Search theo code, tên',
    })
    @IsOptional()
    @IsString()
    key_search?: string;

    @ApiPropertyOptional({
        description: 'Trạng thái: 1: Đang hoạt động, 0: Ngưng hoạt động, 2: Đã xóa',
        example: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    status?: number;

    @ApiProperty({ type: Boolean, description: 'Sản phẩm combo', example: true, required: false })
    @Type(() => Number)
    is_combo: BOOLEAN;
}

export class CountTabResponseDTO {
    @ApiPropertyOptional({
        description: 'Search theo code, tên',
        example: 'Laptop',
    })
    @IsOptional()
    @IsString()
    key_search?: string;
}

export class GetCategoriesQueryDto {
    @ApiProperty({ type: Number, description: 'Trạng thái', example: 1, required: false })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    status?: number = 1;

    @ApiProperty({ type: Number, description: 'Loại danh mục', example: -1, required: false })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    category_id?: number = -1;

    @ApiProperty({ enum: DiscountType, description: 'Giảm giá', example: -1, required: false })
    @IsOptional()
    @Type(() => Number)
    discount: DiscountType = DiscountType.GET_ALL;

    @ApiProperty({ enum: PriceSort, description: 'Sắp xếp theo Giá', example: -1, required: false })
    @IsOptional()
    @Type(() => Number)
    price_sort: PriceSort = PriceSort.PRICE_ASC;

    @ApiProperty({ enum: BestSellingSort, description: 'Sắp xếp theo sản phẩm bán chạy', example: 0, required: false })
    @IsOptional()
    @Type(() => Number)
    best_selling_sort: BestSellingSort = BestSellingSort.NOT_BEST_SELLING;

    @ApiProperty({ type: Number, description: 'Sắp xếp theo giá', example: -1, required: false })
    @IsOptional()
    @IsString()
    product_type?: number = -1;

    @ApiProperty({ enum: BOOLEAN, description: 'Sản phẩm combo', example: BOOLEAN.FALSE, required: false })
    @IsOptional()
    @Type(() => Number)
    is_combo: BOOLEAN = BOOLEAN.FALSE;

    @ApiProperty({ enum: BOOLEAN, description: 'Sản phẩm quà tặng', example: BOOLEAN.FALSE, required: false })
    @IsOptional()
    @Type(() => Number)
    is_gift?: number = -1;

    @ApiProperty({ type: Number, description: 'ID ứng dụng', example: -1, required: false })
    @IsOptional()
    @Type(() => Number)
    app_id: number = -1;

    @ApiProperty({ type: String, description: 'Từ khóa tìm kiếm', required: false })
    @IsString({ message: 'key_search phải là chuỗi' })
    key_search: string = '';

    @ApiProperty({ type: Number, description: 'Số bản ghi bỏ qua', example: 1 })
    @Type(() => Number)
    page: number = 1;

    @Type(() => Number)
    @ApiProperty({ type: Number, description: 'Số bản ghi lấy', example: 20 })
    @Min(1)
    @Max(500)
    limit: number = 20;
}

export class ProductDto {
    id: number;
    name: string;
    price: number;
    description?: string;
    images?: string;
    is_combo?: number;
    short_description?: string;
    reference_product_id?: number;
    product_type?: string;
    source_type?: string;
}

export class CategoryWithProductsDto {
    category_id: number;
    category_name: string;
    total_products: number;
    products: ProductDto[];
}