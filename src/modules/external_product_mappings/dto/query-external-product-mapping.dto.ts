import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { PaginationDto } from '@common/dto';

export class QueryExternalProductMappingDto extends PaginationDto{
  @ApiPropertyOptional({ description: 'Từ khóa tìm kiếm theo tên hoặc external_product_id' })
  @IsOptional()
  @IsString()
  search?: string;

}
