import { IsOptional, IsInt, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterPurchaseOrderDto {
  @ApiPropertyOptional({ description: 'Tìm theo mã đơn hàng' })
  @IsString()
  @IsOptional()
  order_number?: string;

  @ApiPropertyOptional({ description: 'Tìm theo ID nhà cung cấp' })
  @IsInt()
  @IsOptional()
  supplier_id?: number;

  @ApiPropertyOptional({ description: 'Trang hiện tại, bắt đầu từ 1', default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  page: number = 1;  // default = 1

  @ApiPropertyOptional({ description: 'Số bản ghi mỗi trang', default: 20 })
  @IsInt()
  @Min(1)
  @IsOptional()
  limit: number = 20;  // default = 20
}
