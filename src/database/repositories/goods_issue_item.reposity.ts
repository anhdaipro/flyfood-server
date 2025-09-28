import { GoodsIssueItemEntity } from '@database/entities/goods_issue_items.entity';
import { GoodsIssueEntity } from '@database/entities/goods_issues.entity';
import { ProductEntity } from '@database/entities/product.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager, In, Repository } from 'typeorm';

@Injectable()
export class GoodsIssueItemRepository extends Repository<GoodsIssueItemEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(GoodsIssueItemEntity, manager || dataSource.createEntityManager());
  }
}