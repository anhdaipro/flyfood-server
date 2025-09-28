// src/order-items/dto/update-order-item.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, IsOptional } from 'class-validator';

export class UpdateOrderItemDto {
  @ApiProperty({ description: 'Quantity', example: 15, required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @ApiProperty({ description: 'Price per unit', example: 90.00, required: false })
  @IsOptional()
  price?: number;

  @ApiProperty({ description: 'Total discount', example: 10, required: false })
  @IsOptional()
  @IsInt()
  total_discount?: number;
}