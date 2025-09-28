import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNumber } from 'class-validator';

export class CreateMaterialsConversionDto {
  @ApiProperty()
  @IsInt()
  product_id: number;

  @ApiProperty()
  @IsInt()
  from_unit_id: number;

  @ApiProperty()
  @IsInt()
  to_unit_id: number;

  @ApiProperty()
  @IsNumber()
  factor: number;
}
