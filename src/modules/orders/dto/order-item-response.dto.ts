// src/order-items/dto/order-item-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemResponseDto {
  @ApiProperty({ description: 'ID of the order item', example: 1 })
  id: number;

  @ApiProperty({ description: 'ID of the order', example: 1 })
  order_id: number;

  @ApiProperty({ description: 'ID of the product', example: 1 })
  product_id: number;

  @ApiProperty({ description: 'ID of the product SKU', example: 1 })
  product_sku_id: number;

  @ApiProperty({ description: 'Quantity', example: 10 })
  quantity: number;

  @ApiProperty({ description: 'Price per unit', example: 100.00 })
  price: number;

  @ApiProperty({ description: 'Subtotal', example: 1000.00 })
  subtotal: number;

  @ApiProperty({ description: 'Total amount', example: 900 })
  total_amount: number;

  @ApiProperty({ description: 'Total discount', example: 100 })
  total_discount: number;

  @ApiProperty({ description: 'Brand ID', example: 1 })
  brand_id: number;

  @ApiProperty({ description: 'Created at', type: String, format: 'date-time' })
  created_at: string;

  @ApiProperty({ description: 'Updated at', type: String, format: 'date-time' })
  updated_at: string;
}