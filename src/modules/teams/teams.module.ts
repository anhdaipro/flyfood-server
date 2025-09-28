import { Module } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { TeamsController } from './teams.controller';
import { TeamRepository } from '@database/repositories/team.reposity';
import { DepartmentRepository } from '@database/repositories/department.reposity';

@Module({
  imports: [],
  controllers: [TeamsController],
  providers: [TeamsService, TeamRepository, DepartmentRepository],
  exports: [TeamsService, TeamRepository],
})
export class TeamsModule {}
