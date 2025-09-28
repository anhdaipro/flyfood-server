import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsPositive, IsString, ValidateNested } from 'class-validator';
import { ProductSkuAttributeDto } from '../../product/dto/create-product.dto';

export class UpdateProductSkuDto {
    @ApiProperty({
        description: 'Giá của sản phẩm sku',
        example: 100.0,
    })
    @IsNotEmpty({ message: 'price is required' })
    @IsPositive({ message: 'Price must be a positive number with up to 20 digits' })
    price: number;

    @ApiProperty({ type: [ProductSkuAttributeDto], description: 'Danh sách thuộc tính của biến thể sản phẩm' })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProductSkuAttributeDto)
    attributes: ProductSkuAttributeDto[];

    @ApiProperty({
        description: 'URL hình ảnh của sản phẩm',
        example: ['https://example.com/image.jpg'],
    })
    @IsArray()
    @IsString({ each: true })
    images: string[];
}
