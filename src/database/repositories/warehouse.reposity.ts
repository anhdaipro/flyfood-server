import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';
import { UnitEntity } from '@database/entities/unit.entity';
import { WarehouseEntity } from '@database/entities/warehouse.entity';

@Injectable()
export class WarehouseRepository extends Repository<WarehouseEntity> {
  constructor(readonly dataSource: DataSource) {
    super(WarehouseEntity, dataSource.createEntityManager());
  }

}