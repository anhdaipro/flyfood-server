// src/production-tracking/dto/production-progress.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ProductionProgressDto {
  @ApiProperty({ description: 'Percentage complete', example: 50 })
  percentage: number;

  @ApiProperty({ description: 'Current stage name', example: 'Assembly' })
  current_stage: string;

  @ApiProperty({ description: 'Next stage name', example: 'Testing', nullable: true })
  next_stage: string | null;

  @ApiProperty({ description: 'Is delayed', example: false })
  is_delayed: boolean; // Assuming logic for delay
}