import { IsString, IsOptional, IsEmail, IsUrl, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty({ description: 'Tên nhà cung cấp' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Số điện thoại nhà cung cấp' })
  @IsString()
  phone: string;

  @ApiProperty({ description: 'Email nhà cung cấp' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ description: 'Địa chỉ nhà cung cấp' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Website nhà cung cấp' })
  @IsUrl()
  @IsOptional()
  web_url?: string;

  @ApiProperty({ description: 'Trạng thái nhà cung cấp, mặc định 1' })
  @IsInt()
  @Min(0)
  status: number;

  @ApiPropertyOptional({ description: 'Mô tả nhà cung cấp' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Thuế (tax) của nhà cung cấp' })
  @IsString()
  tax: string;
}
