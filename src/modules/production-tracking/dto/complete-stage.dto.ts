// src/production-tracking/dto/complete-stage.dto.ts
import { ApiProperty} from '@nestjs/swagger';
import { IsInt, Min, IsOptional } from 'class-validator';
export class CompleteStageDto {
  @ApiProperty({ description: 'Số lượng hoàn thành', example: 5 })
  @IsInt()
  @Min(0)
  quantity_completed: number;


  @ApiProperty({ description: 'Finish timestamp', type: String, format: 'date-time', required: false })
  finished_at: string;
}