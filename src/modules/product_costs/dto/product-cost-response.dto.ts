// src/product-costs/dto/product-cost-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ProductCostResponseDto {
  @ApiProperty({ description: 'ID của chi phí sản phẩm', example: 1 })
  id: number;

  @ApiProperty({ description: 'ID của SKU sản phẩm', example: 1 })
  product_sku_id: number;

  @ApiProperty({ description: 'Chi phí nguyên liệu', example: 61.00 })
  material_cost: number;

  @ApiProperty({ description: 'Chi phí lao động', example: 20.00 })
  labor_cost: number;

  @ApiProperty({ description: 'Tổng chi phí', example: 81.00 })
  total_cost: number;

  @ApiProperty({ description: 'Ngày tính chi phí', example: '2025-09-25T15:15:00.000Z' })
  calculated_at: string;

  @ApiProperty({ description: 'Ngày tạo', example: '2025-09-25T15:15:00.000Z' })
  created_at: string;

  @ApiProperty({ description: 'Ngày cập nhật', example: '2025-09-25T15:15:00.000Z' })
  updated_at: string;
}