import { ApiProperty } from '@nestjs/swagger';
import { PutawayLogEntity } from '@database/entities/putaway_log.entity';

export class PutawayResponseDto {
  @ApiProperty()
  data: PutawayLogEntity[];

  @ApiProperty()
  total_record: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;
}
