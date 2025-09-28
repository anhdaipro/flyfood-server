// src/logs/log.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Log, LogDocument } from '@database/schames/log.schame';
import { RedisClientService } from 'src/redis-client/redis-client.service';
import { RequestContextService } from '@common/request-context/request-context.service';

@Injectable()
export class LogService {
  constructor(
    @InjectModel(Log.name) 
    private logModel: Model<LogDocument>,
    private readonly ctx: RequestContextService
) {}

  async createLog(data: Partial<Log>) {
    const log = new this.logModel(data);
    await log.save();
  }

  async createInsertLog(entityName: string, entityId: number, newData: any) {
    const user = this.ctx;
    const user_id = user.userId || 0;
    return this.createLog({
      action: 'CREATE',
      entity_name: entityName,
      related_id: entityId,
      new_data: newData,
      user_id,
      ip_address: this.ctx.ip,
      user_agent: this.ctx.userAgent,
    });
  }

  async createUpdateLog(entityName: string, entityId: number, oldData: any, newData: any) {
    const user = this.ctx;
    const user_id = user.userId || 0;
    return this.createLog({
      action: 'UPDATE',
      entity_name: entityName,
      related_id: entityId,
      old_data: oldData,
      new_data: newData,
      user_id,
      ip_address: this.ctx.ip,
      user_agent: this.ctx.userAgent,
    });
  }

  async createDeleteLog(entityName: string, entityId: number, oldData: any) {
    const user = this.ctx;
    const user_id = user.userId || 0;
    return this.createLog({
      action: 'DELETE',
      entity_name: entityName,
      related_id: entityId,
      old_data: oldData,
      user_id,
      ip_address: this.ctx.ip,
      user_agent: this.ctx.userAgent,
    });
  }
}
