import { ActionEntity } from '@database/entities/action.entity';
import {BatchEntity} from '@database/entities/batches.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class ActionRepository extends Repository<ActionEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ActionEntity, dataSource.createEntityManager());
  }

}