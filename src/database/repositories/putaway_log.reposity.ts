import { CATEGORY_STATUS } from '@common/constant/category';
import { CategoryEntity } from '@database/entities/category.entity';
import { PutawayLogEntity } from '@database/entities/putaway_log.entity';
import { HttpException, HttpStatus, Injectable, Put } from '@nestjs/common';
import { DataSource, EntityManager, Not, Repository } from 'typeorm';

@Injectable()
export class PutawayLogRepository extends Repository<PutawayLogEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(PutawayLogEntity, manager || dataSource.createEntityManager());
  }

}