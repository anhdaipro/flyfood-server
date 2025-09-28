// src/product-costs/dto/create-product-cost.dto.ts
import { IsInt, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductCostDto {
  @ApiProperty({ description: 'ID của SKU sản phẩm', example: 1 })
  @IsInt()
  product_sku_id: number;

  @ApiProperty({ description: 'Chi phí nguyên liệu', example: 61.00 })
  @IsNumber()
  @Min(0)
  material_cost: number;

  @ApiProperty({ description: 'Chi phí lao động', example: 20.00 })
  @IsNumber()
  @Min(0)
  labor_cost: number;

  @ApiProperty({ description: 'Tổng chi phí', example: 81.00 })
  @IsNumber()
  @Min(0)
  total_cost: number;
}