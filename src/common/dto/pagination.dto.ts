import { IsOptional, IsInt, Min, Max, IsString, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}
export class PaginationDto {
  @ApiPropertyOptional({ default: 1, minimum: 1, description: 'Trang số ' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100, description: 'Số bản ghi mỗi trang' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiPropertyOptional({ 
    description: 'Trường để sắp xếp',
    example: 'created_at' 
  })
  @IsOptional()
  @IsString()
  // @Transform(({ value }) => value || 'createdAt')
  sort_by?: string = 'created_at';

  @ApiPropertyOptional({ 
    description: 'Thứ tự sắp xếp',
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC 
  })

  @IsOptional()
  @IsEnum(SortOrder)
  @Transform(({ value }) => value || SortOrder.DESC)
  sort_order: SortOrder = SortOrder.DESC;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export class PaginatedResponse<T> {
  list: T[];

  @ApiProperty({ 
    description: 'Tổng số bản ghi',
    example: 100 
  })
  total_record: number;

  @ApiProperty({ 
    description: 'Số lượng bản ghi mỗi trang',
    example: 10 
  })
  limit: number;
  constructor(data: PaginatedResponse<T>) {
       Object.assign(this, data);
    }

}