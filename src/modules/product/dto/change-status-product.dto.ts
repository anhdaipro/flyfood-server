import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class ChangeStatusProductDto {
    @ApiProperty({ type: Number, description: 'Trạng thái: 0-inactive, 1-active', example: 1 })
    @IsNotEmpty()
    @IsEnum([0, 1], { message: 'Status must be either 0 (inactive) or 1 (active).' })
    status: number;
}
