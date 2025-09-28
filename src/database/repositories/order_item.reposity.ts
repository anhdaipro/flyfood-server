import { OrderItemEntity } from '@database/entities/order_item.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class OrderItemRepository extends Repository< OrderItemEntity> {
  constructor(readonly dataSource: DataSource) {
    super(OrderItemEntity, dataSource.createEntityManager());
  }
}