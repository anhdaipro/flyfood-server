// src/team-transfers/dto/team-transfer-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class TeamTransferResponseDto {
  @ApiProperty({ description: 'ID của bản ghi giao sản phẩm', example: 1 })
  id: number;

  @ApiProperty({ description: 'ID của mục đơn hàng', example: 1 })
  order_item_id: number;

  @ApiProperty({ description: 'ID của tổ giao', example: 1 })
  from_team_id: number;

  @ApiProperty({ description: 'ID của tổ nhận', example: 2 })
  to_team_id: number;

  @ApiProperty({ description: 'ID của SKU sản phẩm', example: 1 })
  product_sku_id: number;

  @ApiProperty({ description: 'Số lượng giao', example: 5 })
  quantity_transferred: number;

  @ApiProperty({ description: 'Thời gian giao', example: '2025-09-25T15:15:00.000Z' })
  transferred_at: string;

  @ApiProperty({ description: 'Ngày tạo', example: '2025-09-25T15:15:00.000Z' })
  created_at: string;

  @ApiProperty({ description: 'Ngày cập nhật', example: '2025-09-25T15:15:00.000Z' })
  updated_at: string;
}