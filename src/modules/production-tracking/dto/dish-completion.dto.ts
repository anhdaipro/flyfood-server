// src/production-tracking/dto/dish-completion.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class DishCompletionDto {
  @ApiProperty({ description: 'Whether the dish is fully prepared and ready to serve', example: true })
  is_dish_complete: boolean;

  @ApiProperty({ description: 'Timestamp when the dish was fully prepared', type: String, format: 'date-time', nullable: true })
  completed_at: Date | null;

  @ApiProperty({ description: 'Name of the dish (based on product SKU)', example: 'Spaghetti Carbonara' })
  dish_name: string;

  @ApiProperty({ description: 'Number of completed preparation stages', example: 3 })
  completed_stages: number;

  @ApiProperty({ description: 'Total number of preparation stages', example: 3 })
  total_stages: number;
}