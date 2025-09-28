
import { ProductComboMapEntity } from '@database/entities/product_combo_map.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class ProductComboMapRepository extends Repository<ProductComboMapEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProductComboMapEntity, dataSource.createEntityManager());
  }
  
}