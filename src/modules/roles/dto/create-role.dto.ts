import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ description: 'Tên vai trò', example: 'admin' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Mô tả vai trò', required: false, example: 'Quản trị viên hệ thống' })
  @IsOptional()
  @IsString()
  description?: string;
}
