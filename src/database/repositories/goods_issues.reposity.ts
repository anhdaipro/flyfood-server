import { GoodsIssueEntity } from '@database/entities/goods_issues.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager, In, Repository } from 'typeorm';

@Injectable()
export class GoodsIssueRepository extends Repository<GoodsIssueEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(GoodsIssueEntity, manager || dataSource.createEntityManager());
  }
}