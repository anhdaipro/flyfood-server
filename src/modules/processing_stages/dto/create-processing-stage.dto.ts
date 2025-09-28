// src/processing-stages/dto/create-processing-stage.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min } from 'class-validator';

export class CreateProcessingStageDto {
  @ApiProperty({ description: 'ID of the product', example: 1 })
  @IsInt()
  product_id: number;

  @ApiProperty({ description: 'ID of the product SKU', example: 1 })
  @IsInt()
  product_sku_id: number;

  @ApiProperty({ description: 'Name of the stage', example: 'Assembly' })
  @IsString()
  stage_name: string;

  @ApiProperty({ description: 'Order of the stage', example: 1 })
  @IsInt()
  @Min(1)
  stage_order: number;

  @ApiProperty({ description: 'ID of the team', example: 1, required: false })
  @IsInt()
  team_id?: number;
}