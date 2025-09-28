import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsDateString, IsOptional, IsInt, Min } from 'class-validator';

export class CreateBatchDto {
  @ApiProperty({ 
    description: 'ID sản phẩm',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  product_id: number;

  @ApiProperty({ 
    description: 'ID SKU sản phẩm',
    example: 1 
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  product_sku_id: number;

  @ApiProperty({ 
    description: 'Mã lô hàng (duy nhất)',
    example: 'BATCH-2024-001' 
  })
  @IsString()
  @IsNotEmpty()
  code_no: string;

  @ApiProperty({ 
    description: 'Ngày hết hạn',
    example: '2025-12-31',
    required: false 
  })
  @IsOptional()
  @IsDateString()
  expiration_date?: string;

  @ApiProperty({ 
    description: 'Ngày sản xuất',
    example: '2024-01-01',
    required: false 
  })
  @IsOptional()
  @IsDateString()
  manufacture_date?: string;

  @ApiProperty({ 
    description: 'Ngày nhận hàng',
    example: '2024-01-15T10:30:00Z',
    required: false 
  })
  @IsOptional()
  @IsDateString()
  received_date?: string;
}