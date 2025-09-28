// src/production-tracking/dto/team-completion.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class TeamCompletionDto {
  @ApiProperty({ description: 'ID của tổ sản xuất', example: 1 })
  team_id: number;

  @ApiProperty({ description: 'Tổng số lượng món ăn được đặt', example: 50 })
  total_quantity_ordered: number;

  @ApiProperty({ description: 'Tổng số lượng món ăn đã hoàn thành', example: 30 })
  total_quantity_completed: number;

  @ApiProperty({ description: 'Tổng số lượng nguyên liệu phát ra', example: 50 })
  total_quantity_issued: number;

  @ApiProperty({ description: 'Tổ đã hoàn thành toàn bộ công việc chưa', example: false })
  is_team_complete: boolean;

  @ApiProperty({ description: 'Chi tiết các món ăn theo SKU', type: 'array', items: { type: 'object' } })
  dish_details: Array<{
    dish_name: string;
    product_sku_id: number;
    quantity_ordered: number;
    quantity_completed: number;
    quantity_issued: number;
    is_complete: boolean;
  }>;
}