import { ProductEntity } from '@database/entities/product.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';

@Injectable()
export class ProductRepository extends Repository<ProductEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProductEntity, dataSource.createEntityManager());
  }
  
  async getUnitBase(aId: number[]): Promise<{ id: number; base_unit_id: number}[]> {
        return await this.find({
            where: {
                id: In(aId)
            },
            select: ['id', 'base_unit_id']
        })
    }
}