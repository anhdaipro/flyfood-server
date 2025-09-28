import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { PaginationDto } from '@common/dto';

export class BatchSearchDto extends PaginationDto {
  @ApiPropertyOptional({ 
    description: 'Từ khóa tìm kiếm (mã lô, tên sản phẩm, SKU)',
    example: 'BATCH-2024' 
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'ID sản phẩm',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  product_id?: number;

  @ApiPropertyOptional({ 
    description: 'ID SKU sản phẩm',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  product_sku_id?: number;

  @ApiPropertyOptional({ 
    description: 'Ngày hết hạn từ (YYYY-MM-DD)',
    example: '2024-01-01' 
  })
  @IsOptional()
  @IsDateString()
  expiration_date_from?: string;

  @ApiPropertyOptional({ 
    description: 'Ngày hết hạn đến (YYYY-MM-DD)',
    example: '2024-12-31' 
  })
  @IsOptional()
  @IsDateString()
  expiration_date_to?: string;

  @ApiPropertyOptional({ 
    description: 'Ngày sản xuất từ (YYYY-MM-DD)',
    example: '2024-01-01' 
  })
  @IsOptional()
  @IsDateString()
  manufacture_date_from?: string;

  @ApiPropertyOptional({ 
    description: 'Ngày sản xuất đến (YYYY-MM-DD)',
    example: '2024-12-31' 
  })
  @IsOptional()
  @IsDateString()
  manufacture_date_to?: string;

  @ApiPropertyOptional({ 
    description: 'Ngày nhận hàng từ (YYYY-MM-DD)',
    example: '2024-01-01' 
  })
  @IsOptional()
  @IsDateString()
  received_date_from?: string;

  @ApiPropertyOptional({ 
    description: 'Ngày nhận hàng đến (YYYY-MM-DD)',
    example: '2024-12-31' 
  })
  @IsOptional()
  @IsDateString()
  received_date_to?: string;

}