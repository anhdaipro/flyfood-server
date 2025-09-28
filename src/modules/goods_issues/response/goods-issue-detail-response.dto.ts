import { GoodsIssueItemEntity } from '@database/entities/goods_issue_items.entity';
import { GoodsIssueEntity } from '@database/entities/goods_issues.entity';
import { ApiProperty } from '@nestjs/swagger';

export class GoodsIssueDetailResponseDto {
  @ApiProperty({ description: 'Thông tin phiếu xuất kho' })
  issue: GoodsIssueEntity;

  @ApiProperty({ description: 'Danh sách item trong phiếu', type: [GoodsIssueItemEntity] })
  items: GoodsIssueItemEntity[];
}
