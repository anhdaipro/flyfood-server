import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, ValidateNested } from 'class-validator';
import { ProductSkuAttributeDto } from '../../product/dto/create-product.dto';
import { Type } from 'class-transformer';

export class ProductSkuDto {
    @ApiProperty({ type: [ProductSkuAttributeDto], description: 'Danh sách thuộc tính của biến thể sản phẩm' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductSkuAttributeDto)
    attributes: ProductSkuAttributeDto[];

    @ApiProperty({
        description: 'Giá của sản phẩm sku',
        example: 100.0,
    })
    @IsNotEmpty({ message: 'price is required' })
    @IsPositive({ message: 'Price must be a positive number with up to 20 digits' })
    price: number;

    @ApiProperty({
        description: 'URL hình ảnh của sản phẩm',
        example: ['https://example.com/image.jpg'],
    })
    @IsArray()
    @IsString({ each: true })
    images: string[];
}

export class CreateProductSkuDto {
    @ApiProperty({
        description: 'ID của sản phẩm gốc được chọn',
        example: 1,
    })
    @IsInt({ message: 'product_id must be a number' })
    product_id: number;

    @IsPositive({message: 'branch không hợp lệ'})
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'ID chi nhánh',
        required: true,
    })
    branch_id: number;

    @ApiProperty({ type: [ProductSkuDto], description: 'Danh sách biến thể của sản phẩm' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductSkuDto)
    skus: ProductSkuDto[];
}
export class UpdateProductSkuDto extends CreateProductSkuDto {
    @ApiProperty({
        description: 'ID của sku',
        example: 1,
    })
    @IsInt({ message: 'Sku không hợp lệ' })
    id: number;
}
export class ProductSkuDtoGrpc {
    @ApiProperty({ type: [ProductSkuAttributeDto], description: 'Danh sách thuộc tính của biến thể sản phẩm' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductSkuAttributeDto)
    attributes: ProductSkuAttributeDto[];

    @ApiProperty({
        description: 'ID của sku',
        example: 1,
        required: false,
    })
    @IsOptional()
    @IsInt({ message: 'product_id must be a number' })
    id?: number;

    @ApiProperty({
        description: 'Giá của sản phẩm sku',
        example: 100.0,
    })
    @IsNotEmpty({ message: 'price is required' })
    @IsPositive({ message: 'Price must be a positive number with up to 20 digits' })
    price: number;

    @ApiProperty({
        description: 'URL hình ảnh của sản phẩm',
        example: ['https://example.com/image.jpg'],
    })
    @IsArray()
    @IsString({ each: true })
    images: string[];

    @ApiProperty({
        description: 'Cân nặng của sản phẩm',
        example: 100.0,
    })
    weight: number;
    @ApiProperty({
        description: 'Kích thước của sản phẩm',
        example: 10,
    })
    dimension_length: number;
    @ApiProperty({
        description: 'Kích thước của sản phẩm',
        example: 10,
    })
    dimension_width: number;
    @ApiProperty({
        description: 'Kích thước của sản phẩm',
        example: 10,
    })
    dimension_height: number;
}