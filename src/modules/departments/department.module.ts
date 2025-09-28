import { Module } from '@nestjs/common';
import { DepartmentService } from './department.service';
import { DepartmentController } from './department.controller';
import { BranchModule } from '@modules/branches/branch.module';
import { DepartmentRepository } from '@database/repositories/department.reposity';


@Module({
  imports: [
    BranchModule
  ],
  controllers: [DepartmentController],
  providers: [DepartmentService, DepartmentRepository],
  exports: [DepartmentService, DepartmentRepository],
})
export class DepartmentModule {}