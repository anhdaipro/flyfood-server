import { RoleEntity } from '@database/entities/role.entity';
import { Supplier } from '@database/entities/supplier.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class RoleRepository extends Repository<RoleEntity> {
  constructor(readonly dataSource: DataSource) {
    super(RoleEntity, dataSource.createEntityManager());
  }

  
}