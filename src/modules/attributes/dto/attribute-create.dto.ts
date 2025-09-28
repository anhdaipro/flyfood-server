import { IsArray, IsEnum, IsNumber, IsString, Min, ValidateNested,IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ATTRIBUTE_TYPE } from '@common/constant/attribute';
import { BOOLEAN } from '@common/constant';

export class AttributeOptionCreateDto {
    @IsNotEmpty()
    @IsString({ message: 'value phải là chuỗi' })
    value: string;

    @IsNotEmpty()
    @IsNumber({}, { message: 'display_order phải là số' })
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'Thứ tự hiển thị của giá trị',
    })
    @Min(1, { message: 'display_order phải lớn hơn hoặc bằng 1' })
    display_order: number;
}

export class AttributeDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({
        type: String,
        example: 'Size',
        description: 'Tên thuộc tính',
        required: true,
    })
    name: string;

    @IsString()
    @ApiProperty({
        type: String,
        example: 'Thuộc tính size của sản phẩm',
        description: 'Mô tả',
        required: false,
    })
    description: string;

    @IsNumber({},{message: 'branch không hợp lệ'})
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'ID chi nhánh',
        required: true,
    })
    branch_id: number;
    @ApiProperty({
        type: Boolean,
        example: 1,
        description: 'Có được lọc hay không',
        required: true,
    })
    @IsNumber({}, { message: 'is_filterable phải là số' })
    @IsNotEmpty({ message: 'is_filterable không được để trống' })
    @IsEnum([0, 1], { message: 'is_filterable phải truyền 0 hoặc 1' })
    is_filterable: BOOLEAN;
}

export class AttributeCreateDto extends AttributeDto {
    @IsNumber()
    @IsNotEmpty()
    @ApiProperty({
        type: Number,
        example: 1,
        description: `
        TEXT = 1,\n
        SELECT = 2,\n
        NUMBER = 3,`,
        required: true,
        enum: ATTRIBUTE_TYPE,
        enumName: 'ATTRIBUTE_TYPE',
    })
    type: number;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AttributeOptionCreateDto)
    @ApiProperty({
        type: [AttributeOptionCreateDto],
        example: [
            { value: 'S', display_order: 1 },
            { value: 'M', display_order: 2 },
            { value: 'L', display_order: 3 },
        ],
        description: 'Danh sách giá trị của thuộc tính',
    })
    attribute_options: AttributeOptionCreateDto[];
}

export class AttributeUpdateDto extends AttributeDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AttributeOptionUpdateDto)
    @ApiProperty({
        type: [String],
        example: [
            { id: 1, value: 'S', display_order: 1 },
            { id: 2, value: 'M', display_order: 2 },
            { id: 3, value: 'L', display_order: 3 },
        ],
        description: 'Danh sách giá trị của thuộc tính',
        required: false,
    })
    attribute_options: AttributeOptionUpdateDto[];

    @IsArray()
    @ApiProperty({
        type: [Number],
        example: [10, 11],
        description: 'Danh sách id của các giá trị cần xóa',
        required: false,
    })
    remove_attribute_options: number[];
}

export class AttributeOptionUpdateDto {
    @IsNumber()
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'ID thuộc tính',
        required: true,
    })
    id: number;

    @IsString()
    @IsNotEmpty()
    value: string;

    @IsNumber()
    @IsNotEmpty()
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'Thứ tự hiển thị của giá trị',
    })
    @Min(1, { message: 'display_order phải lớn hơn hoặc bằng 1' })
    display_order: number;
}

export class IdAttributeDto {
    @IsNumber()
    @ApiProperty({
        type: Number,
        example: 1,
        description: 'ID thuộc tính',
        required: true,
    })
    attribute_id: number;
}