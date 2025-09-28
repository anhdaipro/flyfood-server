import { ProcessingStageEntity } from '@database/entities/processing_stages.entity';
import { ProductEntity } from '@database/entities/product.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';

@Injectable()
export class ProcessingStageRepository extends Repository<ProcessingStageEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProcessingStageEntity, dataSource.createEntityManager());
  }

}