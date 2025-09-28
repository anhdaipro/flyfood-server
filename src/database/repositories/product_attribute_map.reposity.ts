import { ProductAttributeMapEntity } from '@database/entities/product_attribute_map.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class ProductAttributeMapRepository extends Repository<ProductAttributeMapEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProductAttributeMapEntity, dataSource.createEntityManager());
  }
  
}