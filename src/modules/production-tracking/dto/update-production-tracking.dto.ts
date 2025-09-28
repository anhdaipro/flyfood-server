import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min, IsOptional } from 'class-validator';

export class UpdateProductionTrackingDto {
  @ApiProperty({ description: 'Status of the production stage', example: 1, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  status?: number;

  @ApiProperty({ description: 'Start timestamp', type: String, format: 'date-time', required: false })
  @IsOptional()
  started_at?: string;

  @ApiProperty({ description: 'Finish timestamp', type: String, format: 'date-time', required: false })
  @IsOptional()
  finished_at?: string;
}