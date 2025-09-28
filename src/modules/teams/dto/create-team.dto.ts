import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsInt } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty({ description: 'Tên team' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Mô tả team', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Trạng thái team (1=active, 0=inactive)', default: 1 })
  @IsOptional()
  @IsInt()
  status?: number;

  @ApiProperty({ description: 'ID phòng ban liên kết', default: 0 })
  @IsInt()
  department_id: number;
}
