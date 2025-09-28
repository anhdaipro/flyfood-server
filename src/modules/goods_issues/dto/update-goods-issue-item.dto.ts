import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsNumber } from 'class-validator';

export class UpdateGoodsIssueItemDto {
  @ApiPropertyOptional({ description: 'ID item, cần có nếu update item hiện có' })
  @IsOptional()
  @IsInt()
  id?: number;

  @ApiPropertyOptional({ description: 'ID kho', default:0 })
  @IsInt()
  warehouse_id: number;

  @ApiPropertyOptional({ description: 'ID nhân viên', default:0 })
  @IsInt()
  employee_id: number;

  @ApiPropertyOptional({ description: 'ID sản phẩm' })
  @IsInt()
  product_id: number;

  @ApiPropertyOptional({ description: 'ID SKU sản phẩm' })
  @IsInt()
  product_sku_id: number;

  @ApiPropertyOptional({ description: 'ID đơn vị tính' })
  
  @IsInt()
  unit_id: number;

  @ApiPropertyOptional({ description: 'Số lượng' })
  @IsNumber()
  quantity: number;
}
