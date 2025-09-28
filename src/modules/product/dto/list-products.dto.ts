import { BOOLEAN } from '@common/constant';
import { PRODUCT_STATUS } from '@common/constant/product';
import { PRODUCT_TYPE } from '@common/constant/product.enum';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString, Max, Min, ValidateIf } from 'class-validator';

export enum DiscountType {
    /** Không lọc */
    GET_ALL = -1,
    /** Không giảm giá */
    NOT_DISCOUNT = 0,
    /** Giảm giá */
    DISCOUNT = 1,
}

export enum PriceSort {
    /** Lấy giá tăng dần */
    PRICE_ASC = 0,
    /** Lấy giá giảm dần */
    PRICE_DESC = 1,
}

export enum BestSellingSort {
    /** Không lọc best selling */
    NOT_BEST_SELLING = 0,
    /** Lọc best selling */
    BEST_SELLING = 1,
}

export class GetProductsDto {
    @ApiProperty({ type: Number, description: 'Trạng thái: 0-inactive, 1-active', example: 1 })
    @IsNotEmpty()
    @IsEnum(PRODUCT_STATUS)
    @ValidateIf((o: GetProductsDto) => o.status != -1)
    @Type(() => Number)
    status: number = -1;

    @ApiProperty({ type: Number, description: 'Trạng thái: 0-inactive, 1-active', example: 1 })
    @IsNotEmpty()
    @Type(() => Number)
    category_id: number = -1;

    @ApiProperty({ type: Number, description: 'Giá từ', example: 1 })
    @IsNotEmpty()
    @Type(() => Number)
    price_from: number = 0;

    @ApiProperty({ type: Number, description: 'Giá đến', example: 1 })
    @IsNotEmpty()
    @Type(() => Number)
    price_to: number = 0;

    @ApiProperty({ enum: DiscountType, description: 'Giảm giá', example: -1 })
    @IsOptional()
    @Type(() => Number)
    discount: DiscountType = DiscountType.GET_ALL;

    @ApiProperty({ enum: PriceSort, description: 'Sắp xếp theo Giá', example: -1 })
    @IsOptional()
    @Type(() => Number)
    price_sort: PriceSort = PriceSort.PRICE_ASC;

    @ApiProperty({ enum: BestSellingSort, description: 'Sắp xếp theo sản phẩm bán chạy', example: 0 })
    @IsOptional()
    @Type(() => Number)
    best_selling_sort: BestSellingSort = BestSellingSort.NOT_BEST_SELLING;

    @ApiProperty({ enum: PRODUCT_TYPE, description: 'Loại sản phẩm', example: PRODUCT_TYPE.INGREDIENT })
    @IsOptional()
    @Type(() => Number)
    product_type: number = -1;

    @ApiProperty({ enum: BOOLEAN, description: 'Sản phẩm combo', example: BOOLEAN.FALSE, required: false })
    @IsOptional()
    @Type(() => Number)
    is_combo: BOOLEAN = BOOLEAN.FALSE;

    @ApiProperty({ enum: BOOLEAN, description: 'Sản phẩm quà tặng', example: BOOLEAN.FALSE, required: false })
    @IsOptional()
    @Type(() => Number)
    is_gift?: number = -1;

    @ApiProperty({ type: Number, description: 'ID ứng dụng', example: 1 })
    @IsOptional()
    @Type(() => Number)
    app_id: number = -1;

    @ApiProperty({type: Number, description: "Sản phẩm có được gán cho khóa học chưa"})
    @IsOptional()
    is_course_assigned: number = -1;

    @ApiProperty({ type: String, description: 'Từ khóa tìm kiếm', required: false })
    @IsString({ message: 'key_search phải là chuỗi' })
    key_search: string = '';

    @ApiProperty({ type: Number, description: 'Số bản ghi bỏ qua', example: 0 })
    @Type(() => Number)
    page: number = 1;

    @Type(() => Number)
    @ApiProperty({ type: Number, description: 'Số bản ghi lấy', example: 10 })
    @Min(1)
    @Max(500)
    limit: number = 10;
}

export class CountTabDTO {
    @ApiPropertyOptional({
        type: Number,
        description: 'ID danh mục',
        example: -1,
    })
    @IsOptional()
    @Type(() => Number)
    category_id: number;

    @ApiPropertyOptional({
        type: Number,
        description: 'Giá bắt đầu từ',
        example: 100,
    })
    @IsOptional()
    @Type(() => Number)
    price_from: number;

    @ApiPropertyOptional({
        type: Number,
        description: 'Giá kết thúc',
        example: 100,
    })
    @IsOptional()
    @Type(() => Number)
    price_to: number;

    @ApiPropertyOptional({
        type: Number,
        description: 'Lọc giảm giá',
        example: -1,
    })
    @IsOptional()
    @Type(() => Number)
    discount: number;

    @ApiPropertyOptional({ enum: BOOLEAN, description: 'Sản phẩm combo', example: BOOLEAN.FALSE, required: false })
    @IsOptional()
    @Type(() => Number)
    is_combo?: number = -1;

    @ApiProperty({ enum: BOOLEAN, description: 'Sản phẩm quà tặng', example: BOOLEAN.FALSE, required: false })
    @IsOptional()
    @Type(() => Number)
    is_gift?: number = -1;

    @ApiPropertyOptional({ enum: BOOLEAN, description: 'Loại sản phẩm', example: PRODUCT_TYPE.INGREDIENT, required: false })
    @IsOptional()
    @Type(() => Number)
    product_type: number;

    @ApiPropertyOptional({
        description: 'Search theo code, tên',
    })
    @IsOptional()
    @IsString()
    key_search?: string;
}
