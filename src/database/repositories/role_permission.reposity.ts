import { RoleEntity } from '@database/entities/role.entity';
import { RolePermissionEntity } from '@database/entities/role_permissions.entity';
import { Supplier } from '@database/entities/supplier.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class RolePermissionRepository extends Repository<RolePermissionEntity> {
  constructor(readonly dataSource: DataSource) {
    super(RolePermissionEntity, dataSource.createEntityManager());
  }
}