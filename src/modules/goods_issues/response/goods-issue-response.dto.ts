import { ApiProperty } from '@nestjs/swagger';
import { GoodsIssueEntity } from '@database/entities/goods_issues.entity';

export class GoodsIssueResponseDto {
  @ApiProperty({ description: 'Danh sách phiếu xuất kho' })
  data: GoodsIssueEntity[];

  @ApiProperty({ description: 'Tổng số bản ghi' })
  total_record: number;

  @ApiProperty({ description: 'Trang hiện tại' })
  page: number;

  @ApiProperty({ description: 'Số bản ghi mỗi trang' })
  limit: number;
}
