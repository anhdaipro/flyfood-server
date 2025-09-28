import { PurchaseOrderItem } from '@database/entities/purchase_order_item.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class PurchaseOrderItemRepository extends Repository<PurchaseOrderItem> {
  constructor(readonly dataSource: DataSource) {
    super(PurchaseOrderItem, dataSource.createEntityManager());
  }
  
  async findById(purchase_order_id: number): Promise<PurchaseOrderItem[]> {
    return this.find({ where: { purchase_order_id} });
  }
}