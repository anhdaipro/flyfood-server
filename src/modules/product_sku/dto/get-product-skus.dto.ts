import { PaginationDto } from '@common/dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class GetProductSkusDto extends PaginationDto {
    @ApiProperty({
        description: 'Loại thuộc tính',
        example: 1,
        required: false,
    })
    @IsOptional()
    attribute_id: number;

    @ApiProperty({
        description: 'Id sản phẩm',
        example: 1,
        required: false,
    })
    @IsOptional()
    product_id: number;

    @ApiProperty({
        description: 'Từ khóa tìm kiếm',
        example: 'Từ khóa tìm kiếm',
        required: false,
    })
    @IsString({ message: 'key_search must be a string' })
    @IsOptional()
    key_search: string;

    @ApiProperty({
        description: 'Trạng thái',
        example: 1,
        required: false,
    })
    @IsOptional()
    status: number;
}

export class CountTabProductSkusDto {
    @ApiProperty({
        description: 'Từ khóa tìm kiếm',
        example: 'Từ khóa tìm kiếm',
        required: false,
    })
    @IsString({ message: 'key_search must be a string' })
    @IsOptional()
    key_search: string;

    @ApiProperty({
        description: 'Loại thuộc tính',
        example: 1,
        required: false,
    })
    @IsOptional()
    attribute_id: number;

    @ApiProperty({
        description: 'Id sản phẩm',
        example: 1,
        required: false,
    })
    @IsOptional()
    product_id: number;
}
