// src/production-tracking/dto/paginated-production-tracking-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { ProductionTrackingResponseDto } from './production-tracking-response.dto';
import { PaginatedResponse } from '@common/dto';

export class PaginatedProductionTrackingResponseDto extends PaginatedResponse<ProductionTrackingResponseDto>{
  @ApiProperty({ description: 'Danh sách bản ghi theo dõi sản xuất', type: [ProductionTrackingResponseDto] })
  declare list: ProductionTrackingResponseDto[];
}