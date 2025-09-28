import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, Length, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBranchDto {
  @ApiProperty({ 
    description: 'Tên chi nhánh',
    example: 'Chi nhánh Hà Nội',
    minLength: 2,
    maxLength: 100 
  })
  @IsNotEmpty()
  @IsString()
  @Length(2, 100)
  name: string;

  @ApiProperty({ 
    description: 'Địa chỉ chi nhánh',
    example: '123 Đường ABC, Hà Nội',
    required: false 
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ 
    description: 'Trạng thái chi nhánh',
    example: 1,
    required: false 
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  status?: number;

  @ApiProperty({ 
    description: 'Số điện thoại chi nhánh',
    example: '0123456789',
    required: false 
  })
  @IsOptional()
  @IsString()
  @Length(10, 55)
  phone?: string;

  @ApiProperty({ 
    description: 'Mô tả chi nhánh',
    example: 'Chi nhánh chính tại Hà Nội',
    required: false 
  })
  @IsOptional()
  @IsString()
  description?: string;
}