import { ApiProperty } from '@nestjs/swagger';
import { ATTRIBUTE_STATUS } from '@common/constant/attribute';
import { AttributeOptionEntity } from '@database/entities/attribute_option.entity';
import * as moment from 'moment';
import { Transform } from 'class-transformer';
import { AttributeOptionBaseResponse } from './attribute_option.response';

export class AttributeBaseResponse {
    @ApiProperty({ description: 'ID tự sinh của attribute' })
    id: number;

    @ApiProperty({ description: 'Tên của attribute' })
    name: string;

    @ApiProperty({
        type: Number,
        description: 'Có thể lọc',
        example: 1,
    })
    is_filterable: number;

    @ApiProperty({ description: 'Loại attribute, 0 = mặc định, 1 = kiểu khác', default: 0 })
    type: number;


    @ApiProperty({
        description: 'Trạng thái: 0-inactive, 1-active, 2-deleted',
        enum: ATTRIBUTE_STATUS,
    })
    status: ATTRIBUTE_STATUS;

    @ApiProperty({
        type: String,
        description: 'Mô tả',
        example: 'Thuộc tính màu sắc của sản phẩm',
    })
    description: string;

    @ApiProperty({
        type: String,
        description: 'Thời gian tạo DD/MM/YYYY HH:mm',
        example: '01/01/2024 20:00',
    })
    @Transform(({value}) => moment(value).format("DD/MM/YYYY HH:mm"))
    created_at: string;

    @ApiProperty({
        type: String,
        description: 'Thời gian cập nhật DD/MM/YYYY HH:mm',
        example: '01/01/2024 20:00',
    })
    @Transform(({value}) => moment(value).format("DD/MM/YYYY HH:mm"))
    updated_at: string;

    constructor(partial: Partial<AttributeBaseResponse>) {
        Object.assign(this, partial);
    }
}
export class AttributeResponse extends AttributeBaseResponse{
    @ApiProperty({
        type: [AttributeOptionBaseResponse],
    })
    attribute_options: AttributeOptionBaseResponse[];
    constructor(partial: Partial<AttributeResponse>) {
    super(partial); // cần gọi super() nếu extend
    Object.assign(this, partial);
  }
}

export class AttributeListResponse extends AttributeBaseResponse {
    @ApiProperty({ example: 10 })
    total_option: number;
    constructor(partial: Partial<AttributeListResponse>) {
        super(partial); // cần gọi super() nếu extend
        this.total_option = partial.total_option || 0;
    }
}

export class AttributeListResponsePagination {
    @ApiProperty({example: 10})
    limit: number;
    @ApiProperty({example: 10})
    total_record: number;
    @ApiProperty({
        type: [AttributeListResponse],
        description: "List thuộc tính"
    })
    list: AttributeListResponse[];
}

export class AttributeCountResponse {
    @ApiProperty({ example: 10 })
    total_active: number;
    @ApiProperty({ example: 10 })
    total_inactive: number;

    constructor(init?: any) {
        this.total_active = init?.total_active || 0;
        this.total_inactive = init?.total_inactive || 0;
    }
}
export class AttributeCountResponseNew {
    @ApiProperty({ example: 10 })
    id: number;
    @ApiProperty({ example: 10 })
    name: string;
    @ApiProperty({ example: {
      "id": 1,
      "value": "Đỏ",
      "display_order": 1,
      "status": 1
    } })
    attribute_options:AttributeOptionEntity[]
    constructor(data: AttributeCountResponseNew) {
        Object.assign(this, data);
    }
}

export class AttributeWithOptionResponse extends AttributeBaseResponse{
    @ApiProperty({
        type: [AttributeOptionBaseResponse],
    })
    attribute_options_active: AttributeOptionBaseResponse[];

    @ApiProperty({
        type: [AttributeOptionBaseResponse],
    })
    attribute_options_inactive: AttributeOptionBaseResponse[];

    constructor(partial: Partial<AttributeWithOptionResponse>) {
        super(partial); // cần gọi super() nếu extend
        this.attribute_options_active = partial.attribute_options_active || [];
        this.attribute_options_inactive = partial.attribute_options_inactive || [];
    }
}

