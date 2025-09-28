import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsInt, IsString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '@common/dto';

export class SearchOrderDto extends PaginationDto{
  @ApiProperty({ description: 'Tìm kiếm theo mã đơn hàng hoặc tên khách hàng', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Lọc theo trạng thái đơn hàng', required: false, enum: ['new', 'processing', 'completed', 'cancelled'] })
  @IsOptional()
  @IsEnum(['new', 'processing', 'completed', 'cancelled'])
  status?: number;

  @ApiProperty({ description: 'Lọc theo ID thương hiệu', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  brand_id?: number;
}