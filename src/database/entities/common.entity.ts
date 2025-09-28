import { ApiProperty } from '@nestjs/swagger';
import { Column } from 'typeorm';
export class CommonEntity {
    @ApiProperty({
        type: String,
        description: 'Thời gian tạo DD/MM/YYYY HH:mm',
        example: '01/01/2024 20:00',
    })
    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    created_at: string;

    @ApiProperty({
        type: String,
        description: 'Thời gian cập nhật DD/MM/YYYY HH:mm',
        example: '01/01/2024 20:00',
    })
    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    updated_at: string;

}
