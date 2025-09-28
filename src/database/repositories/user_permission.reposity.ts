import { RoleEntity } from '@database/entities/role.entity';
import { Supplier } from '@database/entities/supplier.entity';
import { UserPermissionEntity } from '@database/entities/user_permissions.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class UserPermissionRepository extends Repository<UserPermissionEntity> {
  constructor(readonly dataSource: DataSource) {
    super(UserPermissionEntity, dataSource.createEntityManager());
  }
  
}