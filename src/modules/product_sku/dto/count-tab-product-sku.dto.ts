import { ApiProperty } from '@nestjs/swagger';

export class CountTabProductSkuResponse {
    @ApiProperty({
        description: 'Tổng số biến thể đang hoạt động',
        example: 34,
    })
    total_active: number;

    @ApiProperty({
        description: 'Tổng số biến thể không hoạt động',
        example: 4,
    })
    total_inactive: number;
}
