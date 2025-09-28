import { PickingLogEntity } from '@database/entities/picking_log.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class PickingLogRepository extends Repository<PickingLogEntity> {
  constructor(readonly dataSource: DataSource) {
    super(PickingLogEntity, dataSource.createEntityManager());
  }
  
}