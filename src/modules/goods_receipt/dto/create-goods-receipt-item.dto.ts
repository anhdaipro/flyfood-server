import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateGoodsReceiptItemDto {
  @ApiProperty({ description: 'ID sản phẩm' })
  @IsInt()
  product_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm (nếu có)' })
  @IsInt()
  @IsOptional()
  product_sku_id: number;

  @ApiProperty({ description: 'ID đơn vị tính của sản phẩm' })
  @IsInt()
  unit_id: number;

  @ApiProperty({ description: 'Số lượng trong đơn hàng' })
  @IsNumber()
  ordered_qty: number;

  @ApiProperty({ description: 'Số lượng nhận' })
  @IsNumber()
  received_qty: number;

  @ApiProperty({ description: 'Đơn giá sản phẩm' })
  @IsNumber()
  price: number;

  @ApiPropertyOptional({ description: 'Ghi chú cho sản phẩm' })
  @IsString()
  @IsOptional()
  note?: string;
}
