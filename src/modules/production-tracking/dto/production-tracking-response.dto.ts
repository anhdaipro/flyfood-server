import { ApiProperty } from '@nestjs/swagger';

export class ProductionTrackingResponseDto {
  @ApiProperty({ description: 'ID of the production tracking entry', example: 1 })
  id: number;

  @ApiProperty({ description: 'ID of the order item', example: 1 })
  order_item_id: number;

  @ApiProperty({ description: 'ID of the processing stage', example: 1 })
  processing_stage_id: number;

  @ApiProperty({ description: 'Số lượng hoàn thành', example: 1 })
  quantity_completed: number;

  @ApiProperty({ description: 'Status of the production stage', example: 0 })
  status: number;

  @ApiProperty({ description: 'Start timestamp', type: String, format: 'date-time', nullable: true })
  started_at: string;

  @ApiProperty({ description: 'Finish timestamp', type: String, format: 'date-time', nullable: true })
  finished_at?: string;

  @ApiProperty({ description: 'Ngày tạo', example: '2025-09-25T15:15:00.000Z' })
  created_at: string;

  @ApiProperty({ description: 'Ngày cập nhật', example: '2025-09-25T15:15:00.000Z' })
  updated_at: string;
}