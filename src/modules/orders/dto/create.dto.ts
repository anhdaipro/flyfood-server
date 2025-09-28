import { Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CustomerDto {
  @ApiProperty({
    description: 'Tên khách hàng',
    example: 'Nguyen Van A',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Số điện thoại khách hàng',
    example: '0901234567',
  })
  @IsString()
  phone: string;
}

class DeliveryDto {
  @ApiProperty({
    description: 'Loại giao hàng (vd: home, pickup)',
    example: 'home',
  })
  @IsString()
  type: string;

  @ApiProperty({
    description: 'Địa chỉ giao hàng',
    example: '123 Đường ABC, Quận 1, TP.HCM',
  })
  @IsString()
  address: string;

  @ApiProperty({
    description: 'Vĩ độ địa chỉ giao hàng',
    example: 10.762622,
  })
  @IsNumber()
  latitude: number;

  @ApiProperty({
    description: 'Kinh độ địa chỉ giao hàng',
    example: 106.660172,
  })
  @IsNumber()
  longitude: number;

  @ApiPropertyOptional({
    description: 'Ghi chú giao hàng',
    example: 'Giao giờ hành chính',
  })
  @IsOptional()
  @IsString()
  note?: string;
}

class AttributeDto {
  @ApiProperty({
    description: 'Tên thuộc tính sản phẩm',
    example: 'Size',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Giá trị thuộc tính',
    example: 'L',
  })
  @IsString()
  value: string;
}

class ItemDto {
  @ApiProperty({
    description: 'Mã SKU sản phẩm',
    example: 'SKU12345',
  })
  @IsString()
  sku_id: string;

  @ApiProperty({
    description: 'Tên sản phẩm',
    example: 'Pizza Hải Sản',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Số lượng sản phẩm',
    example: 2,
  })
  @IsNumber()
  quantity: number;

  @ApiProperty({
    description: 'Giá sản phẩm',
    example: 150000,
  })
  @IsNumber()
  price: number;

  @ApiPropertyOptional({
    description: 'Danh sách thuộc tính sản phẩm',
    type: [AttributeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AttributeDto)
  attributes?: AttributeDto[];

  @ApiPropertyOptional({
    description: 'Danh sách modifiers (topping, thêm bớt)',
    type: [Object],
    example: [{ name: 'Thêm phô mai' }],
  })
  @IsOptional()
  @IsArray()
  modifiers?: any[];

  @ApiPropertyOptional({
    description: 'Ghi chú sản phẩm',
    example: 'Ít cay',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

class SummaryDto {
  @ApiProperty({
    description: 'Tổng tiền trước giảm giá',
    example: 300000,
  })
  @IsNumber()
  subtotal: number;

  @ApiProperty({
    description: 'Số tiền giảm giá',
    example: 20000,
  })
  @IsNumber()
  discount: number;

  @ApiProperty({
    description: 'Thuế',
    example: 30000,
  })
  @IsNumber()
  tax: number;

  @ApiProperty({
    description: 'Phí giao hàng',
    example: 15000,
  })
  @IsNumber()
  delivery_fee: number;

  @ApiProperty({
    description: 'Tổng cộng cuối cùng',
    example: 325000,
  })
  @IsNumber()
  total: number;

  @ApiProperty({
    description: 'Đơn vị tiền tệ',
    example: 'VND',
  })
  @IsString()
  currency: string;
}

class PaymentDto {
  @ApiProperty({
    description: 'Phương thức thanh toán',
    example: 'cash',
  })
  @IsString()
  method: string;

  @ApiProperty({
    description: 'Trạng thái thanh toán',
    example: 'paid',
  })
  @IsString()
  status: string;
}

export class CreateOrderDto {
  @ApiProperty({
    description: 'Mã đơn hàng trong hệ thống',
    example: 'ORD123456',
  })
  @IsString()
  order_id: string;

  @ApiProperty({
    description: 'Mã đơn hàng từ hệ thống ngoài (nếu có)',
    example: 'EXT987654',
  })
  @IsString()
  external_id: string;

  @ApiProperty({
    description: 'Nguồn đơn hàng (vd: grabfood, shopeefood)',
    example: 'grabfood',
  })
  @IsString()
  source: string;

  @ApiProperty({
    description: 'Mã kênh nguồn',
    example: 'channel_01',
  })
  @IsString()
  source_channel_id: string;

  @ApiProperty({
    description: 'Trạng thái đơn hàng',
    example: 1,
  })
  @IsNumber()
  status: number;

  @ApiProperty({
    description: 'Thông tin khách hàng',
    type: CustomerDto,
  })
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @ApiProperty({
    description: 'Thông tin giao hàng',
    type: DeliveryDto,
  })
  @ValidateNested()
  @Type(() => DeliveryDto)
  delivery: DeliveryDto;

  @ApiProperty({
    description: 'Danh sách sản phẩm trong đơn hàng',
    type: [ItemDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemDto)
  items: ItemDto[];

  @ApiProperty({
    description: 'Thông tin tổng kết hóa đơn',
    type: SummaryDto,
  })
  @ValidateNested()
  @Type(() => SummaryDto)
  summary: SummaryDto;

  @ApiProperty({
    description: 'Thông tin thanh toán',
    type: PaymentDto,
  })
  @ValidateNested()
  @Type(() => PaymentDto)
  payment: PaymentDto;

  @ApiPropertyOptional({
    description: 'Ghi chú đơn hàng',
    example: 'Khách muốn giao nhanh',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Thông tin meta bổ sung',
    type: Object,
    example: { source_ip: '127.0.0.1' },
  })
  @IsOptional()
  meta?: any;
}