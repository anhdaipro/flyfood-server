import { ApiProperty } from '@nestjs/swagger';
import {IsNumber, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '@common/dto';

export class AttributeListDto extends PaginationDto {
    @ApiProperty({
        required: false,
        description: 'Loại thuộc tính',
        type: Number,
        example: 1,
    })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    type: number;

    @ApiProperty({
        required: false,
        description: 'Trạng thái',
        type: Number,
        example: 1,
    })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    status: number;

    @IsNumber({},{message: 'branch không hợp lệ'})
    @IsOptional()
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'ID chi nhánh',
        required:  false,
    })
    branch_id: number;

    @ApiProperty({
        required: false,
        description: 'Có phải là filterable không',
        type: Boolean,
        example: true,
    })
    @IsOptional()
    @IsNumber()
    is_filterable: number;

    @ApiProperty({
        required: false,
        description: 'Từ khóa tìm kiếm',
        type: String,
        example: 'Từ khóa tìm kiếm',
    })
    @IsOptional()
    @IsString()
    key_search: string;
}

export class AttributeCountByTabDto {
    @ApiProperty({
        required: false,
        description: 'Loại thuộc tính',
        type: Number,
        example: 1,
        default: -1,
    })
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    type: number;

    @IsNumber({},{message: 'branch không hợp lệ'})
    @IsOptional()
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'ID chi nhánh',
        required: false,
    })
    branch_id?: number;
    
    @ApiProperty({
        required: false,
        description: 'Từ khóa tìm kiếm',
        type: String,
        example: 'Từ khóa tìm kiếm',
        default: '',
    })
    @IsOptional()
    @IsString()
    key_search: string;
}
