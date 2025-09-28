import {BatchEntity} from '@database/entities/batches.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class BatchRepository extends Repository<BatchEntity> {
  constructor(readonly dataSource: DataSource) {
    super(BatchEntity, dataSource.createEntityManager());
  }

}