import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt } from 'class-validator';

export class QueryUnitDto {
  @ApiPropertyOptional({ description: 'Trang hiện tại', default: 1 })
  @IsOptional()
  @IsInt()
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Số bản ghi mỗi trang', default: 20 })
  @IsOptional()
  @IsInt()
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Tìm kiếm theo mã hoặc tên' })
  @IsOptional()
  @IsString()
  keyword?: string;
}
