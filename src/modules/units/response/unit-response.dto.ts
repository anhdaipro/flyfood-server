import { ApiProperty } from '@nestjs/swagger';
import { UnitEntity } from '@database/entities/unit.entity';
import { PaginatedResponse } from '@common/dto';

export class UnitResponseDto extends PaginatedResponse<UnitEntity> {
  @ApiProperty({ description: 'Danh sách đơn vị tính', type: [UnitEntity] })
  declare list: UnitEntity[];

}
