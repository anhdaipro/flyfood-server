import { ApiProperty } from '@nestjs/swagger';
import { MaterialsConversionEntity } from '@database/entities/materials_conversion.entity';

export class MaterialsConversionResponseDto {
  @ApiProperty({ description: 'Danh sách bản ghi' })
  data: MaterialsConversionEntity[];

  @ApiProperty({ description: 'Tổng số bản ghi' })
  total_record: number;

  @ApiProperty({ description: 'Trang hiện tại' })
  page: number;

  @ApiProperty({ description: 'Số bản ghi mỗi trang' })
  limit: number;
}
