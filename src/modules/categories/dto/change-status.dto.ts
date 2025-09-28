import { IsEnum } from 'class-validator';

import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { CATEGORY_STATUS } from '@common/constant/category';

export class ChangeStatusDto {
    @ApiProperty({ enum: CATEGORY_STATUS })
    @Type(() => Number)
    @IsEnum([0, 1], { message: 'Chỉ được chuyển trạng thái Bật hoặc Tắt' })
    status: CATEGORY_STATUS;
}
