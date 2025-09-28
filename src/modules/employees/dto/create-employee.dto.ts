import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEnum, IsOptional, IsInt, Min, IsEmail, Length } from 'class-validator';
import { Type } from 'class-transformer';
import { EmployeeRole } from '@common/constant/employee';


export class CreateEmployeeDto {
  @ApiProperty({ 
    description: 'Tên nhân viên',
    example: 'Nguyễn Văn A',
    minLength: 2,
    maxLength: 255 
  })
  @IsNotEmpty()
  @IsString()
  @Length(2, 255)
  name: string;

  @ApiProperty({ 
    description: 'Vai trò nhân viên',
    enum: EmployeeRole,
    example: EmployeeRole.CHEF 
  })
  @IsNotEmpty()
  @IsEnum(EmployeeRole)
  role_id: EmployeeRole;

  @ApiProperty({ 
    description: 'ID nhóm bếp',
    example: 1,
    required: false 
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  department_id: number;

  @ApiProperty({ 
    description: 'Tên đăng nhập',
    example: 'employee001',
    required: false 
  })
  @IsOptional()
  @IsString()
  @Length(3, 255)
  username?: string;

  @ApiProperty({ 
    description: 'Mật khẩu',
    example: 'password123',
    required: false 
  })
 
  @IsString()
  @Length(6, 255)
  password: string;

  @ApiProperty({ 
    description: 'Email',
    example: 'employee@example.com',
    required: false 
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ 
    description: 'Vai trò hệ thống',
    example: 1,
    required: false 
  })
  
  @ApiProperty({ 
    description: 'Trạng thái hoạt động',
    example: true,
    required: false 
  })
  @IsOptional()
  is_active?: boolean;
}