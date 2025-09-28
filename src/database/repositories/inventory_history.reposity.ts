
import { InventoryHistory } from '@database/entities/inventory_history.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class InventoryHistoryRepository extends Repository<InventoryHistory> {
  constructor(readonly dataSource: DataSource) {
    super(InventoryHistory, dataSource.createEntityManager());
  }

  async findFinishSku(product_sku_id:number){
    this.findOneBy({product_sku_id})
  } 
}