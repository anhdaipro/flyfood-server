import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber, IsOptional, IsDateString } from 'class-validator';

export class CreatePutawayDto {
  @ApiProperty({ description: 'ID phiếu nhập kho liên quan', default: 0 })
  @IsInt()
  inbound_receipt_id: number;

  @ApiProperty({ description: 'ID kho', default: 0 })
  @IsInt()
  warehouse_id: number;

  @ApiProperty({ description: 'ID sản phẩm', default: 0 })
  @IsInt()
  product_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm', default: 0 })
  @IsInt()
  product_sku_id: number;

  @ApiProperty({ description: 'ID vị trí kho', default: 0 })
  @IsInt()
  warehouse_location_id: number;

  @ApiProperty({ description: 'Số lượng nhập' })
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'ID đơn vị tính', default: 0 })
  @IsInt()
  unit_id: number;

  @ApiProperty({ description: 'Id Mã lô hàng', default: 0, required: false })
  @IsOptional()
  @IsInt()
  batch_id?: number;

  @ApiProperty({ description: 'Ngày hết hạn', required: false })
  @IsOptional()
  @IsDateString()
  expiration_date?: string;

  @ApiProperty({ description: 'ID nhân viên', default: 0 })
  @IsInt()
  employee_id: number;
}
