// dto/action-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ActionResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  controller: string;

  @ApiProperty()
  action: string;

  @ApiProperty()
  method: string;

  @ApiProperty()
  path: string;

  @ApiProperty({ required: false })
  summary?: string;

  @ApiProperty()
  assigned: boolean;
}
