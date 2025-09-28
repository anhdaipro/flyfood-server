// src/logs/log.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LogService } from './log.service';
import { Log, LogSchema } from '@database/schames/log.schame';
import { RequestContextService } from '@common/request-context/request-context.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: Log.name, schema: LogSchema }])],
  providers: [LogService, RequestContextService],
  exports: [LogService], // export để các module khác dùng
})
export class LogModule {}
