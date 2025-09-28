import { ProductCostEntity } from '@database/entities/product_cost.entity';
import { Injectable } from '@nestjs/common';
import { DataSource,  EntityManager,  Repository } from 'typeorm';

@Injectable()
export class ProductCostRepository extends Repository<ProductCostEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(ProductCostEntity, dataSource.createEntityManager() || manager);
  }
}