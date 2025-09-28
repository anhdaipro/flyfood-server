import { IsInt, IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateGoodsReceiptItemDto } from './create-goods-receipt-item.dto';

export class CreateGoodsReceiptDto {
  @ApiProperty({ description: 'Mã đơn nhập hàng, duy nhất' })
  @IsString()
  receipt_number: string;

  @ApiPropertyOptional({ description: 'ID đơn mua liên quan (nếu có)' })
  @IsInt()
  @IsOptional()
  purchase_order_id?: number;

  @ApiProperty({ description: 'ID nhà cung cấp' })
  @IsInt()
  supplier_id: number;

  @ApiProperty({ description: 'ID kho nhập hàng' })
  @IsInt()
  warehouse_id: number;

  @ApiProperty({ description: 'Danh sách sản phẩm trong đơn', type: () => [CreateGoodsReceiptItemDto] })
  @IsArray()
  items: CreateGoodsReceiptItemDto[];
}
