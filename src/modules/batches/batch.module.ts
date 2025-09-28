import { Module } from '@nestjs/common';
import { BatchService } from './batch.service';
import { BatchController } from './batch.controller';
import { BatchRepository } from '@database/repositories/batch.reposity';


@Module({
  imports: [],
  controllers: [BatchController],
  providers: [BatchService, BatchRepository],
  exports: [BatchService, BatchRepository],
})
export class BatchModule {}