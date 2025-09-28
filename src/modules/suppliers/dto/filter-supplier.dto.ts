import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class FilterSupplierDto {
  @ApiPropertyOptional({ description: 'Tìm theo tên nhà cung cấp' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Tìm theo trạng thái nhà cung cấp' })
  @IsInt()
  @Min(0)
  @IsOptional()
  status?: number;

  @ApiPropertyOptional({ description: 'Số trang cho pagination (bắt đầu từ 1)' })
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ description: 'Số bản ghi mỗi trang' })
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number;
}
