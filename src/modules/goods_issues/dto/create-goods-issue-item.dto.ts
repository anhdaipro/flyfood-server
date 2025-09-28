import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsNumber } from 'class-validator';

export class CreateGoodsIssueItemDto {
  @ApiProperty()
  @IsInt()
  warehouse_id: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  employee_id?: number;

  @ApiProperty()
  @IsInt()
  product_id: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  product_sku_id?: number;

  @ApiProperty()
  @IsInt()
  unit_id: number;

  @ApiProperty()
  @IsNumber()
  quantity: number;
}
