import { IsOptional, IsString, IsNumber, IsEnum, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateOrderDto {
  @ApiProperty({ description: 'Tên khách hàng', required: false })
  @IsOptional()
  @IsString()
  customer_name?: string;

  @ApiProperty({ description: 'Số điện thoại khách hàng', required: false })
  @IsOptional()
  @IsString()
  customer_phone?: string;

  @ApiProperty({ description: 'Loại giao hàng', required: false })
  @IsOptional()
  @IsString()
  delivery_type?: string;

  @ApiProperty({ description: 'Địa chỉ giao hàng', required: false })
  @IsOptional()
  @IsString()
  delivery_address?: string;

  @ApiProperty({ description: 'Vĩ độ giao hàng', required: false })
  @IsOptional()
  @IsNumber()
  delivery_latitude?: number;

  @ApiProperty({ description: 'Kinh độ giao hàng', required: false })
  @IsOptional()
  @IsNumber()
  delivery_longitude?: number;

  @ApiProperty({ description: 'Ghi chú giao hàng', required: false })
  @IsOptional()
  @IsString()
  delivery_note?: string;

  @ApiProperty({ description: 'Tổng phụ', required: false })
  @IsOptional()
  @IsNumber()
  subtotal?: number;

  @ApiProperty({ description: 'Tổng chiết khấu', required: false })
  @IsOptional()
  @IsNumber()
  total_discount?: number;

  @ApiProperty({ description: 'Thuế', required: false })
  @IsOptional()
  @IsNumber()
  tax?: number;

  @ApiProperty({ description: 'Phí giao hàng', required: false })
  @IsOptional()
  @IsNumber()
  delivery_fee?: number;

  @ApiProperty({ description: 'Tổng số tiền', required: false })
  @IsOptional()
  @IsNumber()
  total_amount?: number;

  @ApiProperty({ description: 'Đơn vị tiền tệ', required: false })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ description: 'Ghi chú', required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ description: 'Metadata', required: false })
  @IsOptional()
  meta?: any;

  @ApiProperty({ description: 'Trạng thái đơn hàng', required: false, enum: ['new', 'processing', 'completed', 'cancelled'] })
  @IsOptional()
  @IsEnum(['new', 'processing', 'completed', 'cancelled'])
  status?: string;

  @ApiProperty({ description: 'Trạng thái sản xuất', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  production_status?: number;
}