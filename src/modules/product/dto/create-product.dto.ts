import { BOOLEAN } from '@common/constant';
import { PRODUCT_TYPE } from '@common/constant/product.enum';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    ArrayMinSize,
    ArrayUnique,
    IsArray,
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsObject,
    IsOptional,
    IsString,
    Matches,
    Min,
    MinLength,
    ValidateNested,
    ValidationArguments,
} from 'class-validator';


export class ProductAttributeDto {
    @ApiProperty({ type: Number, description: 'Unique identifier for the attribute', example: 1 })
    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    attribute_id: number;

    @ApiProperty({ type: [Number], required: false, description: 'Identifier for the attribute option', example: [2, 3] })
    @IsOptional()
    @IsArray()
    @Type(() => Number)
    @IsNumber({}, { each: true, message: 'Each attribute_option_id must be a number' })
    @Min(1, { each: true })
    @ArrayUnique({
        message: (args: ValidationArguments) => `Each attribute_id in ${args.property} must be unique`,
        context: { customMessage: 'Attribute IDs must be unique within each SKU' },
    })
    attribute_option_ids?: number[];

    @ApiProperty({ type: String, description: 'Value of the attribute', example: 'Red' })
    @IsOptional()
    @IsString()
    @MinLength(0)
    value: string;
}

export class ProductSkuAttributeDto {
    @ApiProperty({ type: Number, description: 'Unique identifier for the sku attribute', example: 3 })
    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    attribute_id: number;

    @ApiProperty({ type: Number, required: false, description: 'Identifier for the sku attribute option', example: 4 })
    @IsNotEmpty()
    @Type(() => Number)
    @IsNumber({}, { each: true })
    @Min(1)
    attribute_option_id: number;
}

export class ProductSkuDto {
    @ApiProperty({ type: Number, description: 'Price of the product sku', example: 100 })
    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    @Min(0)
    price: number;

    @ApiProperty({
        type: [String],
        required: false,
        description: 'List of image URLs for the product sku',
        example: ['http://example.com/image1.jpg'],
    })
    @IsArray()
    @ArrayMinSize(1)
    @IsString({ each: true })
    @Type(() => String)
    @MinLength(1, { each: true })
    images: string[];

    @ApiProperty({
            type: Number,
            description: 'Chi nhánh',
            example: 1,
        })
    @IsInt()
    @Type(() => Number)
    @Min(1)
    branch_id: number;
    
    @ApiProperty({ type: [ProductSkuAttributeDto], description: 'Attributes associated with the product sku' })
    @IsArray()
    @ArrayUnique({
        message: 'Có thuộc tính trùng lặp trong mỗi SKU',
        context: { customMessage: 'Attribute IDs must be unique within each SKU' },
    })
    // @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => ProductSkuAttributeDto)
    attributes: ProductSkuAttributeDto[];

    @ApiProperty({ type: Number, required: false, description: 'Discount amount for the product', example: 100000 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    discount_amount: number = 0;

    @ApiProperty({ type: String, required: false, description: 'SKU code', example: 'SKU123' })
    @IsOptional()
    @IsString()
    sku_code: string;
}

export class ProductComboDto {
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

export class CreateProductDto {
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
        type: String,
        required: false,
        description: 'Description of the product',
        example: 'Latest model of our smartphone line',
    })
    @IsString()
    description: string;

    @ApiProperty({
            type: Number,
            description: 'Chi nhánh',
            example: 1,
        })
    @IsInt()
    @Type(() => Number)
    @Min(1)
    branch_id: number;

    @ApiProperty({
            type: Number,
            description: 'Đơn vị tính cơ bản',
            example: 1,
        })
    @IsInt()
    @Type(() => Number)
    @Min(1)
    base_unit_id: number;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Description of the product',
        example: 'Latest model of our smartphone line',
    })
    @IsOptional()
    @IsString()
    short_description: string;

    @ApiProperty({ type: [String], description: 'List of image URLs for the product', example: ['http://example.com/image2.jpg'] })
    @ArrayMinSize(1)
    @IsArray()
    @ArrayUnique()
    @IsString({ each: true })
    @Type(() => String)
    @MinLength(1, { each: true })
    images: string[];

    @ApiProperty({ type: [String], description: 'List of image URLs for the product', example: ['http://example.com/image2.jpg'] })
    @ArrayMinSize(1)
    @IsArray()
    @ArrayUnique()
    @IsString({ each: true })
    @Type(() => String)
    @MinLength(1, { each: true })
    images_mobile: string[];

    @ApiProperty({ type: Number, required: false, description: 'Optional price of the product if applicable', example: 299 })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    price: number;

    @ApiProperty({ type: Number, description: 'Category identifier for the product', example: 5 })
    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    category_id: number;

    @ApiProperty({ type: [ProductAttributeDto], description: 'Attributes associated with the product' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductAttributeDto)
    attributes: ProductAttributeDto[];

    @ApiProperty({ type: [ProductSkuDto], description: 'Skus of the product' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductSkuDto)
    @IsOptional()
    skus: ProductSkuDto[];

    @ApiProperty({ enum: PRODUCT_TYPE, description: 'Loại sản phẩm' })
    @IsEnum(PRODUCT_TYPE)
    type: PRODUCT_TYPE;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Mã SKU của sản phẩm',
        example: 'ABC-123',
    })
    @IsOptional()
    @IsString()
    sku_code: string;

    @ApiProperty({ type: Number, description: 'Weight of the product', example: 0.5 })
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    @Min(0)
    weight: number;

    @ApiProperty({ type: Number, description: 'Length of the product', example: 10 })
    @IsNumber()
    @Type(() => Number)
    @IsOptional()
    @Min(0)
    dimension_length: number;

    @ApiProperty({ type: Number, description: 'Width of the product', example: 10 })
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    @Min(0)
    dimension_width: number;

    @ApiProperty({ type: Number, description: 'Height of the product', example: 10 })
    @IsNumber()
    @IsOptional()
    @Type(() => Number)
    @Min(0)
    dimension_height: number;

    @ApiProperty({ type: [ProductComboDto], description: 'Combos of the product' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductComboDto)
    @IsOptional()
    product_combo: ProductComboDto[];
}
