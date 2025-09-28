// src/team-transfers/dto/create-team-transfer.dto.ts
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamTransferDto {
  @ApiProperty({ description: 'ID của mục đơn hàng', example: 1 })
  @IsInt()
  order_item_id: number;

  @ApiProperty({ description: 'ID của tổ giao', example: 1 })
  @IsInt()
  from_team_id: number;

  @ApiProperty({ description: 'ID của tổ nhận', example: 2 })
  @IsInt()
  to_team_id: number;

  @ApiProperty({ description: 'ID của SKU sản phẩm', example: 1 })
  @IsInt()
  product_sku_id: number;

  @ApiProperty({ description: 'Số lượng giao', example: 5 })
  @IsInt()
  @Min(0)
  quantity_transferred: number;

  @ApiProperty({ description: 'Thời gian giao', example: '2025-09-25T15:15:00.000Z', required: false })
  transferred_at?: string;
}