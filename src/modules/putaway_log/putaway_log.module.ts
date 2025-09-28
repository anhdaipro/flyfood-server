import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PutawayService } from './putaway_log.service';
import { PutawayController } from './putaway_log.controller';
import { PutawayLogRepository } from '@database/repositories/putaway_log.reposity';

@Module({
  imports: [],
  providers: [PutawayService, PutawayLogRepository],
  controllers: [PutawayController],
  exports: [PutawayService, PutawayLogRepository],
})
export class PutawayModule {}
