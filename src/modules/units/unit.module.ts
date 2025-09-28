import { UnitRepository } from '@database/repositories/unit.reposity';
import { Module } from '@nestjs/common';
import { UnitController } from './unit.controller';
import { UnitService } from './unit.service';

@Module({
  imports: [],
  controllers: [UnitController],
  providers: [UnitRepository, UnitService],
  exports: [UnitRepository],
})
export class UnitModule {}