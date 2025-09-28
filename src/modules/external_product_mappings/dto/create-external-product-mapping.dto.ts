import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateExternalProductMappingDto {
  @ApiProperty({ description: 'ID sản phẩm bên ngoài' })
  @IsString()
  @IsNotEmpty()
  external_product_id: string;

  @ApiProperty({ description: 'Tên sản phẩm bên ngoài' })
  @IsString()
  @IsNotEmpty()
  external_name: string;

  @ApiPropertyOptional({ description: 'Thuộc tính sản phẩm bên ngoài (JSON)' })
  @IsOptional()
  attributes?: any;

  @ApiProperty({ description: 'ID sản phẩm nội bộ' })
  @IsInt()
  product_id: number;

  @ApiProperty({ description: 'ID SKU sản phẩm nội bộ' })
  @IsInt()
  product_sku_id: number;

  @ApiProperty({ description: 'Nguồn dữ liệu sản phẩm bên ngoài' })
  @IsString()
  source: string;
}
