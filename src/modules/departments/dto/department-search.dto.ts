import { PaginationDto } from '@common/dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString, IsInt, Min, IsEnum } from 'class-validator';


export enum DepartmentStatus {
  ACTIVE = 1,
  INACTIVE = 0,
  ARCHIVED = 2,
}

export class DepartmentSearchDto extends PaginationDto{
  @ApiPropertyOptional({ 
    description: 'Từ khóa tìm kiếm (tên phòng ban, mô tả)',
    example: 'kế toán' 
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'ID chi nhánh',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  branch_id?: number;

  @ApiPropertyOptional({ 
    description: 'Trạng thái phòng ban',
    enum: DepartmentStatus,
    example: DepartmentStatus.ACTIVE 
  })
  @IsOptional()
  @IsEnum(DepartmentStatus)
  status?: DepartmentStatus;

}