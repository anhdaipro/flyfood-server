// src/production-tracking/dto/start-stage.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class StartStageDto {
  @ApiProperty({ description: 'Start timestamp', type: String, format: 'date-time', required: false })
  started_at: string;
}