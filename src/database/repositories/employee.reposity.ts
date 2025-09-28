import { EmployeeEntity } from '@database/entities/employee.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class EmployeeRepository extends Repository<EmployeeEntity> {
  constructor(readonly dataSource: DataSource) {
    super(EmployeeEntity, dataSource.createEntityManager());
  }

}