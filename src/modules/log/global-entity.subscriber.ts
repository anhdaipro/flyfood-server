// src/logs/global-entity.subscriber.ts
import {
  EventSubscriber,
  EntitySubscriberInterface,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
} from 'typeorm';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { LogService } from './log.service';

@Injectable()
@EventSubscriber()
export class GlobalEntitySubscriber implements EntitySubscriberInterface {
  constructor(
    private dataSource: DataSource, 
    private logService: LogService) {
    this.dataSource.subscribers.push(this);
  }

  listenTo() {
    return Object; // listen tất cả entity
  }

  async afterInsert(event: InsertEvent<any>) {
    console.log(event.entity)
    if (!event.entity) return;
    console.log(123)
    await this.logService.createInsertLog(
      event.metadata.tableName,
      event.entity.id,
      event.entity,
    );
  }

  async afterUpdate(event: UpdateEvent<any>) {
    if (!event.entity) return;
    await this.logService.createUpdateLog(
      event.metadata.tableName,
      event.entity.id,
      event.databaseEntity,
      event.entity,
    );
  }

  async afterRemove(event: RemoveEvent<any>) {
    if (!event.entity) return;
    await this.logService.createDeleteLog(
      event.metadata.tableName,
      event.entityId,
      event.entity,
    );
  }
}
