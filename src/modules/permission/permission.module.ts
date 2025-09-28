import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionService } from './permission.service';
import { PermissionController } from './permission.controller';
import { UserPermissionRepository } from '@database/repositories/user_permission.reposity';
import { RolePermissionRepository } from '@database/repositories/role_permission.reposity';
import { ActionRepository } from '@database/repositories/action.reposity';
import { SwaggerService } from 'src/swagger.service';
import { PermissionScanner } from './permission.scan';
import { DiscoveryService } from '@nestjs/core';


@Module({
  imports: [],
  providers: [PermissionService, UserPermissionRepository, 
    PermissionScanner,
    DiscoveryService,
    RolePermissionRepository, 
    ActionRepository, 
    SwaggerService],
  controllers: [PermissionController],
  exports:[PermissionService]
})
export class PermissionModule {}