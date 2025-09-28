import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Min, IsDateString } from 'class-validator';

export class FilterGoodsReceiptDto {
  @ApiPropertyOptional({ description: 'ID nhà cung cấp để lọc' })
  @IsOptional()
  @IsInt()
  supplier_id?: number;

  @ApiPropertyOptional({ description: 'Trạng thái phiếu nhập để lọc' })
  @IsOptional()
  @IsInt()
  status?: number;

  @ApiPropertyOptional({ description: 'Ngày bắt đầu lọc (ISO string)' })
  @IsOptional()
  @IsDateString()
  date_from?: string;

  @ApiPropertyOptional({ description: 'Ngày kết thúc lọc (ISO string)' })
  @IsOptional()
  @IsDateString()
  date_to?: string;

  @ApiPropertyOptional({ description: 'Trang hiện tại, bắt đầu từ 1', default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Số bản ghi mỗi trang', default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
