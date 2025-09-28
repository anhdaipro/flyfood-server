
import { Inventory } from '@database/entities/inventory.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';


@Injectable()
export class InventoryRepository extends Repository<Inventory> {
  constructor(readonly dataSource: DataSource) {
    super(Inventory, dataSource.createEntityManager());
  }

  async findFinishSku(product_sku_id:number){
    this.findOneBy({product_sku_id})
  } 
}