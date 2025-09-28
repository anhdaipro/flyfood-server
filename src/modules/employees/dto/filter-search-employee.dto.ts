import { EmployeeRole } from '@common/constant/employee';
import { PaginationDto } from '@common/dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsString, IsInt, Min, IsEnum, IsEmail } from 'class-validator';


export class EmployeeSearchDto extends PaginationDto{
  @ApiPropertyOptional({ 
    description: 'Từ khóa tìm kiếm (tên, username, email)',
    example: 'Nguyễn' 
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'Vai trò nhân viên',
    enum: EmployeeRole,
    example: EmployeeRole.CHEF 
  })
  @IsOptional()
  @IsEnum(EmployeeRole)
  role?: EmployeeRole;

  @ApiPropertyOptional({ 
    description: 'ID nhóm bếp',
    example: 1 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  department_id?: number;

  @ApiPropertyOptional({ 
    description: 'Trạng thái hoạt động',
    example: true 
  })
  

  @ApiPropertyOptional({ 
    description: 'Email',
    example: 'employee@example.com' 
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ 
    description: 'Sắp xếp theo trường',
    enum: ['name', 'role', 'createdAt'],
    example: 'createdAt' 
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value || 'createdAt')
  sortBy?: string;

  @ApiPropertyOptional({ 
    description: 'Thứ tự sắp xếp',
    enum: ['ASC', 'DESC'],
    example: 'DESC' 
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  @Transform(({ value }) => value || 'DESC')
  sortOrder?: 'ASC' | 'DESC';
}