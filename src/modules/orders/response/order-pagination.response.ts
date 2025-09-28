import { PaginatedResponse } from '@common/dto';
import { ApiProperty } from '@nestjs/swagger';

export class OrderResponseDto {
  @ApiProperty({ description: 'ID đơn hàng' })
  id: number;

  @ApiProperty({ description: 'Mã đơn hàng tự sinh' })
  code_no: string;

  @ApiProperty({ description: 'Tên khách hàng' })
  customer_name: string;

  @ApiProperty({ description: 'Số điện thoại khách hàng' })
  customer_phone: string;

  @ApiProperty({ description: 'Trạng thái đơn hàng' })
  status: number;

  @ApiProperty({ description: 'Tổng tiền đơn hàng' })
  total_amount: number;

  @ApiProperty({ description: 'Ngày tạo' })
  created_at: string;
}

export class PaginatedOrderResponse extends PaginatedResponse<OrderResponseDto> {
  @ApiProperty({ type: [OrderResponseDto], description: 'Danh sách đơn hàng' })
  declare list: OrderResponseDto[];
}
