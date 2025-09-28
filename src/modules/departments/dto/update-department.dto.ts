import { PartialType } from '@nestjs/mapped-types';
import { CreateDepartmentDto } from './create-department.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, IsEnum, Length } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {
  

  @ApiPropertyOptional({ 
    description: 'ID chi nhánh mới',
    example: 2 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  branch_id?: number;

  @ApiPropertyOptional({ 
    description: 'Tên phòng ban mới',
    example: 'Phòng Nhân sự' 
  })
  @IsOptional()
  @IsString()
  @Length(2, 255)
  name?: string;

  @ApiPropertyOptional({ 
    description: 'Mô tả phòng ban mới',
    example: 'Phòng Nhân sự quản lý nhân sự công ty' 
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ 
    description: 'Trạng thái phòng ban mới',
    enum: [0, 1, 2],
    example: 1 
  })
  @IsOptional()
  @IsEnum([0, 1, 2])
  status?: number;
}