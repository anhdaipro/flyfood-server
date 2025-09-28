import { ProductionTrackingEntity } from '@database/entities/production_tracking.entity';
import { PurchaseOrderItem } from '@database/entities/purchase_order_item.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class ProductionTrackingRepository extends Repository<ProductionTrackingEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProductionTrackingEntity, dataSource.createEntityManager());
  }
  
}