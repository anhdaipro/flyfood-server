// src/processing-stages/dto/reorder-stages.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt } from 'class-validator';

export class ReorderStagesDto {
  @ApiProperty({ description: 'Array of stage IDs in new order', example: [1, 2, 3] })
  @IsArray()
  @IsInt({ each: true })
  stage_ids: number[];
}