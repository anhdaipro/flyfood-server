import { Module } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { EmployeeRepository } from '@database/repositories/employee.reposity';
import { UsersModule } from '@modules/users/users.module';
import { EmployeeController } from './employee.controller';

@Module({
  imports: [UsersModule],
  controllers: [EmployeeController],
  providers: [EmployeeService, EmployeeRepository],
  exports: [EmployeeService, EmployeeRepository],
})
export class EmployeesModule {}