import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { RoleRepository } from '@database/repositories/role.reposity';

@Module({
  imports: [],
  controllers: [RoleController],
  providers: [RoleService, RoleRepository],
})
export class RoleModule {}