import { ApiProperty } from '@nestjs/swagger'; // Make sure to import ApiProperty
import { Type } from 'class-transformer';
import {IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';


export class CreateCategoryDto {
    @ApiProperty({
        type: String,
        description: 'Mã danh mục duy nhất của danh mục',
        example: 'CAT001',
    })
    @IsString()
    code: string;

    @ApiProperty({
        type: String,
        description: 'Tên của danh mục',
        example: 'Điện tử',
    })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({
        type: String,
        description: 'Mô tả của danh mục',
        example: 'Danh mục này bao gồm tất cả các sản phẩm điện tử',
    })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({
        type: Number,
        description: 'ID của danh mục cha',
        example: 1,
    })
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    parent_id?: number;

    @ApiProperty({
        type: Number,
        description: 'Chi nhánh',
        example: 1,
    })
    @IsInt()
    @Type(() => Number)
    @Min(1)
    branch_id: number;
   

}

export class CreateSimpleCategoryDTO {
    @ApiProperty({
        type: Number,
        description: 'Mã danh mục duy nhất của danh mục',
        example: 'CAT001',
    })
    @IsNotEmpty()
    @IsInt()
    @Type(() => Number)
    id: number;

    @ApiProperty({
        type: String,
        description: 'Mã danh mục duy nhất của danh mục',
        example: 'CAT001',
    })
    @IsNotEmpty()
    @IsString()
    code: string;

    @ApiProperty({
        type: String,
        description: 'Tên của danh mục',
        example: 'Điện tử',
    })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({
        type: String,
        description: 'Mô tả của danh mục',
        example: 'Danh mục này bao gồm tất cả các sản phẩm điện tử',
    })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({
        type: Number,
        description: 'ID của danh mục cha',
        example: 1,
    })
    @IsOptional()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    parent_id?: number;

    @IsNotEmpty()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    company_id: number;

    @IsNotEmpty()
    @IsInt()
    @Type(() => Number)
    @Min(0)
    user_id: number;
}