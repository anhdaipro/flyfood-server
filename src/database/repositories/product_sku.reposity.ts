import { ProductSkuEntity } from '@database/entities/product_sku.entity';
import { Injectable } from '@nestjs/common';
import { DataSource, In, Repository } from 'typeorm';

@Injectable()
export class ProductSkuRepository extends Repository<ProductSkuEntity> {
  constructor(readonly dataSource: DataSource) {
    super(ProductSkuEntity, dataSource.createEntityManager());
  }
  
  async getRecipesByProductSkuIds(aSkuId: number[]): Promise<ProductSkuEntity[]> {
      return await this.find({
        where: {
          id: In(aSkuId)
        }
      })
    }
}