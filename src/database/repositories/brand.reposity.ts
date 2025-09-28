
import { BranchEntity } from '@database/entities/branch.entity';
import { HttpException, Injectable, Put } from '@nestjs/common';
import { DataSource, EntityManager,  Repository } from 'typeorm';

@Injectable()
export class BrandRepository extends Repository<BranchEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(BranchEntity, manager || dataSource.createEntityManager());
  }

}