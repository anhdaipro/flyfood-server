import { Notification } from '@database/entities/notification.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class NotificationRepository extends Repository<Notification> {
  constructor(readonly dataSource: DataSource) {
    super(Notification, dataSource.createEntityManager());
  }
}