// src/team-transfers/dto/paginated-team-transfer-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { TeamTransferResponseDto } from './team-transfer-response.dto';
import { PaginatedResponse } from '@common/dto';

export class PaginatedTeamTransferResponseDto extends PaginatedResponse<TeamTransferResponseDto> {
  @ApiProperty({ description: 'Danh sách bản ghi giao sản phẩm', type: [TeamTransferResponseDto] })
  declare list: TeamTransferResponseDto[];
}