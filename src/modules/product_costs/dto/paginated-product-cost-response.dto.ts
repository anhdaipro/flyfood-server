// src/product-costs/dto/paginated-product-cost-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { ProductCostResponseDto } from './product-cost-response.dto';
import { PaginatedResponse } from '@common/dto';

export class PaginatedProductCostResponseDto extends PaginatedResponse<ProductCostResponseDto> {
  @ApiProperty({ description: 'Danh sách chi phí sản phẩm', type: [ProductCostResponseDto] })
  declare list: ProductCostResponseDto[];

 
}