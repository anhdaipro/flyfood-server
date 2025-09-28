// src/processing-stages/dto/processing-stage-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ProcessingStageResponseDto {
  @ApiProperty({ description: 'ID of the stage', example: 1 })
  id: number;

  @ApiProperty({ description: 'ID of the product', example: 1 })
  product_id: number;

  @ApiProperty({ description: 'ID of the product SKU', example: 1 })
  product_sku_id: number;

  @ApiProperty({ description: 'Name of the stage', example: 'Assembly' })
  stage_name: string;

  @ApiProperty({ description: 'Order of the stage', example: 1 })
  stage_order: number;

  @ApiProperty({ description: 'ID of the team', example: 1, nullable: true })
  team_id: number | null;
}