import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayUnique, IsArray, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Matches, Min, ValidateNested } from 'class-validator';

import { ProductAttributeDto, ProductSkuAttributeDto, ProductSkuDto } from './create-product.dto';
import { PRODUCT_TYPE } from '@common/constant/product.enum';

export class UpdateProductAttributeDto extends ProductAttributeDto {
    @ApiProperty({ type: Number, description: 'Unique identifier for the product attribute', example: 1, required: false })
    @IsOptional()
    @IsNumber()
    id?: number;
}

export class UpdateProductSkuAttributeDto extends ProductSkuAttributeDto {
    @ApiProperty({ type: Number, description: 'Unique identifier for the sku attribute', example: 1 })
    @IsNotEmpty()
    @IsNumber()
    id: number;
}

export class UpdateProductSkuDto extends ProductSkuDto {
    @ApiProperty({ type: Number, description: 'Unique identifier for the product sku', example: 1 })
    @IsOptional()
    @IsNumber()
    id?: number;

    @ApiProperty({
        type: Number,
        description: 'Cân nặng của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    weight: number;

    @ApiProperty({ enum: PRODUCT_TYPE, description: 'Loại sản phẩm' })
    @IsEnum(PRODUCT_TYPE)
    type: PRODUCT_TYPE;

    @ApiProperty({
        type: Number,
        description: 'Chiều dài của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    dimension_length: number;

    @ApiProperty({
        type: Number,
        description: 'Độ rộng của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    dimension_width: number;

    @ApiProperty({
        type: Number,
        description: 'Chiều cao của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    dimension_height: number;

}

export class UpdateProductDto {
    @ApiProperty({ type: String, description: 'Name of the product', example: 'Smartphone' })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({ type: String, description: 'Code không được có khoảng trắng', example: 'PROD001' })
    // @IsNotEmpty()
    @IsString()
    @Matches(/^[^\s]*$/, { message: 'Code không được có khoảng trắng' })
    code: string;

    @ApiProperty({
    type: Number,
    description: 'Chi nhánh',
    example: 1,
    })
    @IsInt()
    @Type(() => Number)
    branch_id: number;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Description of the product',
        example: 'Latest model of our smartphone line',
    })
    @IsOptional()
    @IsString()
    description: string;

    @ApiProperty({ type: [String], description: 'List of image URLs for the product', example: ['http://example.com/image2.jpg'] })
    @IsArray()
    @IsString({ each: true })
    images: string[];

    @ApiProperty({ type: Number, required: false, description: 'Optional price of the product if applicable', example: 299 })
    @IsOptional()
    @IsNumber()
    price: number;

    @ApiProperty({ type: Number, description: 'Category identifier for the product', example: 5 })
    @IsNotEmpty()
    @IsNumber()
    category_id: number;

    @ApiProperty({ type: [UpdateProductAttributeDto], description: 'Attributes associated with the product' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateProductAttributeDto)
    attributes: UpdateProductAttributeDto[];

    @ApiProperty({ type: [UpdateProductSkuDto], description: 'Skus of the product' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateProductSkuDto)
    skus: UpdateProductSkuDto[];

    @ApiProperty({ type: [Number], required: false, description: 'List of attribute IDs to remove', example: [1, 2] })
    @IsOptional()
    @IsArray()
    @IsNumber({}, { each: true })
    remove_attributes: number[];

    // @ApiProperty({ type: [Number], required: false, description: 'List of sku IDs to remove', example: [1, 2] })
    // @IsOptional()
    // @IsArray()
    // @IsNumber({}, { each: true })
    // remove_skus: number[];
}

export class ProductComboUpdateDto {
    @ApiProperty({ type: Number, description: 'Id of the product combo', example: 1 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    id: number;

    @ApiProperty({ type: Number, description: 'Id of the product sku', example: 1 })
    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    product_skus_id: number;

    @ApiProperty({ type: Number, description: 'Quantity of the product', example: 1 })
    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    @Min(1, { message: 'Quantity must be greater than 0' })
    quantity: number;
}

export class UpdateProductSkuDefaultDto {
    @ApiProperty({ type: Number, description: 'Unique identifier for the product sku', example: 1 })
    @IsNotEmpty()
    @IsNumber()
    sku_id: number;

    @ApiProperty({
        type: Number,
        description: 'Cân nặng của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    weight: number;

    @ApiProperty({
        type: Number,
        description: 'Chiều dài của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    dimension_length: number;

    @ApiProperty({
        type: Number,
        description: 'Độ rộng của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    dimension_width: number;

    @ApiProperty({
        type: Number,
        description: 'Chiều cao của sản phẩm',
        example: 100.0,
    })
    @IsOptional()
    @IsNumber()
    dimension_height: number;

    @ApiProperty({
        type: Number,
        description: 'Discount amount for the product',
        example: 100000,
    })
    @IsOptional()
    @IsNumber()
    discount_amount: number;

    @ApiProperty({ type: Number, description: 'Phân loại sản phẩm', example: PRODUCT_TYPE.FINISHED })
    @IsNotEmpty()
    @IsNumber()
    @IsEnum(PRODUCT_TYPE)
    product_type: PRODUCT_TYPE;

    @ApiProperty({ type: [ProductComboUpdateDto], description: 'Combo của sản phẩm' })
    @IsOptional()
    @ValidateNested({ each: true })
    @Type(() => ProductComboUpdateDto)
    product_combo: ProductComboUpdateDto[];

    @ApiProperty({ type: [String], description: 'List of image URLs for the product', example: ['http://example.com/image2.jpg'] })
    // @ArrayMinSize(1)
    // @IsArray()
    // @ArrayUnique()
    @IsString({ each: true })
    @Type(() => String)
    // @MinLength(1, { each: true })
    images: string[];

    @ApiProperty({ type: [String], description: 'List of image URLs for the product', example: ['http://example.com/image2.jpg'] })
    // @ArrayMinSize(1)
    // @IsArray()
    // @ArrayUnique()
    @IsString({ each: true })
    @Type(() => String)
    // @MinLength(1, { each: true })
    images_mobile: string[];

    @ApiProperty({
        type: String,
        required: false,
        description: 'Description of the product',
        example: 'Latest model of our smartphone line',
    })
    @IsOptional()
    @IsString()
    short_description: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Mã SKU của sản phẩm',
        example: 'ABC-123',
    })
    @IsOptional()
    @IsString()
    sku_code: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Mã khóa học của sản phẩm',
        example: 'ABC-123',
    })
    @IsOptional()
    @IsString()
    course_id: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Mã khóa học của sản phẩm',
        example: 'ABC-123',
    })
    @IsOptional()
    @IsString()
    course_setup: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Id reference product',
        example: 1,
    })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    reference_product_id: string;

    @ApiProperty({
        type: Number,
        required: false,
        description: 'Loại sản phẩm',
        example: 1,
    })
    @IsNumber()
    category_id: number;

    @ApiProperty({
        type: String,
        description: 'Tên sản phẩm',
    })
    @IsString()
    name: string;

    @ApiProperty({
        type: Number,
        description: 'Giá sản phẩm',
    })
    @IsNumber()
    price: number;

    @ApiProperty({
        type: String,
        description: 'Mô tả sản phẩm',
    })
    description: string;

    @ApiProperty({
        type: Number,
        description: 'Product app',
        example: [1, 2, 3],
    })
    @IsOptional()
    @IsArray({ message: 'Vui lòng nhập mảng số' })
    @IsNumber({}, { each: true, message: 'Vui lòng nhập số' })
    @ArrayUnique({}, { message: 'Không được trùng nhau' })
    app_ids?: number[] = [];
}

class changeSort {
    @ApiProperty({ type: Number, description: 'Id of the product', example: 1 })
    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    id: number;

}

export class ChangeSortDto {
    @ApiProperty({ type: [changeSort], description: 'List of products to change sort' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => changeSort)
    change_sort: changeSort[];
}
