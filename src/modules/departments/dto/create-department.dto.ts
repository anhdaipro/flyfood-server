import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, Min, IsOptional, IsEnum, Length } from 'class-validator';
import { Type } from 'class-transformer';
import { DepartmentStatus } from '@common/constant/department';



export class CreateDepartmentDto {
  @ApiProperty({ 
    description: 'ID chi nhánh',
    example: 1 
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  branch_id: number;

  @ApiProperty({ 
    description: 'Tên phòng ban',
    example: 'Phòng Kế toán',
    minLength: 2,
    maxLength: 255 
  })
  @IsNotEmpty()
  @IsString()
  @Length(2, 255)
  name: string;

  @ApiProperty({ 
    description: 'Mô tả phòng ban',
    example: 'Phòng Kế toán chịu trách nhiệm quản lý tài chính',
    required: false 
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ 
    description: 'Trạng thái phòng ban',
    enum: DepartmentStatus,
    example: DepartmentStatus.ACTIVE,
    required: false 
  })
  @IsOptional()
  @IsEnum(DepartmentStatus)
  status?: DepartmentStatus;
}