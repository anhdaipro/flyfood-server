import { DepartmentEntity } from '@database/entities/department.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class DepartmentRepository extends Repository<DepartmentEntity> {
  constructor(readonly dataSource: DataSource) {
    super(DepartmentEntity, dataSource.createEntityManager());
  }

}