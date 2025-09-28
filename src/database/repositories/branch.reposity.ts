
import { BranchEntity } from '@database/entities/branch.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class BranchRepository extends Repository<BranchEntity> {
  constructor(readonly dataSource: DataSource) {
    super(BranchEntity, dataSource.createEntityManager());
  }

}