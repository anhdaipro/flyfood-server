// src/processing-stages/dto/update-processing-stage.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min, IsOptional } from 'class-validator';

export class UpdateProcessingStageDto {
  @ApiProperty({ description: 'Tên giai đoạn', example: 'Lắp ráp (đã cập nhật)' })
  @IsString()
  stage_name: string;

  @ApiProperty({ description: 'Thứ tự giai đoạn', example: 1 })
  @IsInt()
  @Min(1)
  stage_order: number;

  @ApiProperty({ description: 'ID của tổ chế biến', example: 2 })
  @IsInt()
  team_id: number;
}