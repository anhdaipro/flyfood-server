import { ProductSkuAttributeMapEntity } from '@database/entities/product_sku_attribute_map.entity';
import { Injectable } from '@nestjs/common';
import { DataSource,  EntityManager,  Repository } from 'typeorm';

@Injectable()
export class ProductSkuAttributeMapRepository extends Repository<ProductSkuAttributeMapEntity> {
  constructor(readonly dataSource: DataSource, manager?: EntityManager) {
    super(ProductSkuAttributeMapEntity, dataSource.createEntityManager() || manager);
  }
}