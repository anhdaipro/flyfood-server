import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, IsOptional } from 'class-validator';

export class CreateProductionTrackingDto {
  @ApiProperty({ description: 'ID of the order item', example: 1 })
  @IsInt()
  order_item_id: number;

  @ApiProperty({ description: 'ID of the processing stage', example: 1 })
  @IsInt()
  processing_stage_id: number;

  @ApiProperty({ description: 'Status of the production stage', example: 0 })
  @IsInt()
  @Min(0)
  status: number;

  @ApiProperty({ description: 'Start timestamp', type: String, format: 'date-time', required: false })
  @IsOptional()
  started_at: string;

  @ApiProperty({ description: 'Finish timestamp', type: String, format: 'date-time', required: false })
  @IsOptional()
  finished_at?: string;
}