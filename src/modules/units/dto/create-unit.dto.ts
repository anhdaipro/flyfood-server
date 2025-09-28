import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateUnitDto {
  @ApiProperty({ description: 'Mã đơn vị tính', example: 'PCS' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  code: string;

  @ApiProperty({ description: 'Tên đơn vị tính', example: 'Cái' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;
}
