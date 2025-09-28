import { PurchaseOrder } from '@database/entities/purchase_order.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class PurchaseOrderRepository extends Repository<PurchaseOrder> {
  constructor(readonly dataSource: DataSource) {
    super(PurchaseOrder, dataSource.createEntityManager());
  }
}